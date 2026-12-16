import { expect, test } from '@playwright/test';

import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import {
  FIRST_FRAME_SCREENSHOT_WIDTH_PX,
  HOME_ROUTE,
  MAX_FIRST_FRAME_DIFFERING_SHARE,
  PROJECTS_STARTING_ELSEWHERE,
  SAME_PIXEL_TOLERANCE,
} from './constants.ts';
import { getDifferingPixelShare } from './images.ts';

/** Type of the files of the project animations, which `ImageDecoder` needs to read them. */
const ANIMATION_TYPE = 'image/avif';

/** Projects of the section, in the order of their cards. */
const PROJECTS: {
  nameKey: string;
  thumbnails: { url: string; width: number; height: number }[];
  animations?: { url: string }[];
}[] = projectsData.projects;

/** Parameters of {@link readFirstFrameAndScreenshot}, the argument of `page.evaluate`. */
interface ReadFirstFrameAndScreenshotParams {
  /** Path of the animation, such as `/chess.avif`. */
  animationUrl: string;
  /** Path of the screenshot of its card, such as `/chess-480.webp`. */
  screenshotUrl: string;
  /** Type of the animation file, which `ImageDecoder` needs. */
  animationType: string;
}

/** Pixels of the first frame of an animation and of a screenshot, drawn at the same size. */
interface FirstFrameAndScreenshot {
  /** Bytes of the first frame, scaled to the size of the screenshot, 4 per pixel (RGBA). */
  frame: number[];
  /** Bytes of the screenshot, 4 per pixel (RGBA). */
  screenshot: number[];
}

/**
 * Decodes the first frame of an animation, the one that fades in over the screenshot of its card,
 * and draws it at the size of the screenshot, beside the screenshot itself. Runs in the browser,
 * passed to `page.evaluate`, so it uses nothing from outside its own body: `ImageDecoder` needs a
 * secure context, which a page of the local server is.
 */
const readFirstFrameAndScreenshot = async ({
  animationUrl,
  screenshotUrl,
  animationType,
}: ReadFirstFrameAndScreenshotParams): Promise<FirstFrameAndScreenshot> => {
  const screenshot = await createImageBitmap(await (await fetch(screenshotUrl)).blob());
  const { width, height } = screenshot;
  const draw = (image: CanvasImageSource) => {
    const context = new OffscreenCanvas(width, height).getContext('2d');
    if (!context) return [];
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);
    return Array.from(context.getImageData(0, 0, width, height).data);
  };
  const decoder = new ImageDecoder({
    data: await (await fetch(animationUrl)).arrayBuffer(),
    type: animationType,
  });
  const { image: frame } = await decoder.decode({ frameIndex: 0 });
  const pixels = { frame: draw(frame), screenshot: draw(screenshot) };
  frame.close();
  screenshot.close();
  decoder.close();
  return pixels;
};

/** Whether a project plays an animation that starts on the screenshot of its card. */
const startsOnItsScreenshot = ({ nameKey, animations = [] }: (typeof PROJECTS)[number]) =>
  animations.length > 0 && !PROJECTS_STARTING_ELSEWHERE.has(nameKey);

test.describe('the first frame of each project animation', () => {
  test('leaves out only projects that play an animation', () => {
    const hasAnimation = (nameKey: string) =>
      PROJECTS.some(project => project.nameKey === nameKey && (project.animations ?? []).length);

    expect([...PROJECTS_STARTING_ELSEWHERE].filter(nameKey => !hasAnimation(nameKey))).toEqual([]);
    expect(PROJECTS.filter(startsOnItsScreenshot).length).toBeGreaterThan(0);
  });

  for (const { nameKey, thumbnails, animations = [] } of PROJECTS.filter(startsOnItsScreenshot)) {
    for (const { url: animationUrl } of animations) {
      test(`${animationUrl} is the screenshot of the ${nameKey} card`, async ({ page }) => {
        const screenshot = thumbnails.find(
          ({ width }) => width === FIRST_FRAME_SCREENSHOT_WIDTH_PX,
        );
        expect(screenshot, `screenshot ${FIRST_FRAME_SCREENSHOT_WIDTH_PX} px wide`).toBeDefined();
        await page.goto(HOME_ROUTE);

        const { frame, screenshot: shot } = await page.evaluate(readFirstFrameAndScreenshot, {
          animationUrl,
          screenshotUrl: screenshot?.url ?? '',
          animationType: ANIMATION_TYPE,
        });

        const differingShare = getDifferingPixelShare({
          expected: shot,
          actual: frame,
          tolerance: SAME_PIXEL_TOLERANCE,
        });
        expect(differingShare).toBeLessThanOrEqual(MAX_FIRST_FRAME_DIFFERING_SHARE);
      });
    }
  }
});
