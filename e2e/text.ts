/** A text that a page shows, with the size of its font. */
export interface DrawnText {
  /** Text of a text node, without the spaces around it. */
  text: string;
  /** Font size it is drawn in, in CSS pixels. */
  fontSizePx: number;
}

/**
 * Lists the texts that an element and its content show, one per text node, with the font size
 * each is drawn in. The text nodes holding only spaces and those of hidden elements, such as the
 * closed mobile menu, are left out. Runs in the browser, passed to `locator.evaluate`, so it uses
 * nothing from outside its own body.
 *
 * @param root - Node whose texts are listed, such as `body`. A text right under a root that
 * is not an element, such as a fragment, has no element to measure, and is left out.
 * @returns The texts in the order of the document.
 *
 * @example
 * await page.locator('body').evaluate(listDrawnTexts);
 * // [{ text: 'build v1.1.0', fontSizePx: 12 }, …]
 */
export const listDrawnTexts = (root: Node): DrawnText[] => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  // A walker of SHOW_TEXT returns text nodes only, whose data is always a string
  const nextTextNode = () => walker.nextNode() as Text | null;
  const texts: DrawnText[] = [];
  for (let node = nextTextNode(); node; node = nextTextNode()) {
    const text = node.data.trim();
    const element = node.parentElement;
    const isShown = Boolean(element?.checkVisibility({ visibilityProperty: true }));
    if (!text || !element || !isShown) continue;

    texts.push({ text, fontSizePx: Number.parseFloat(getComputedStyle(element).fontSize) });
  }
  return texts;
};

/** Parameters of {@link describeSmallTexts}. */
interface DescribeSmallTextsParams {
  /** Texts of a page, as {@link listDrawnTexts} lists them. */
  texts?: readonly DrawnText[] | null;
  /** Smallest font size allowed, in CSS pixels. */
  minFontSizePx?: number;
}

/**
 * Describes the texts drawn under the smallest font size allowed, for the message of a failed
 * test, each one once however often the page shows it, such as a technology tag.
 *
 * @returns One description per small text, `<size>px: <text>`, in the order of the page; empty
 * when every text is large enough, or when the texts are not an array. A text whose font size is
 * not a number counts as small, and so does every text when the smallest size is not a number,
 * so that a broken measure fails the test.
 *
 * @example
 * describeSmallTexts({
 *   texts: [{ text: 'build v1.1.0', fontSizePx: 11 }, { text: 'Accueil', fontSizePx: 15 }],
 *   minFontSizePx: 12,
 * }); // ['11px: build v1.1.0']
 */
export const describeSmallTexts = ({
  texts,
  minFontSizePx = Number.NaN,
}: DescribeSmallTextsParams = {}): string[] => {
  const textList: readonly DrawnText[] = Array.isArray(texts) ? texts : [];
  const isReadable = ({ fontSizePx }: DrawnText) => fontSizePx >= minFontSizePx;
  const descriptions = textList
    .filter(text => !isReadable(text))
    .map(({ text, fontSizePx }) => `${fontSizePx}px: ${text}`);
  return [...new Set(descriptions)];
};
