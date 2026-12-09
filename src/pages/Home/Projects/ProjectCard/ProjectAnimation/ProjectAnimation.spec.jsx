import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { renderHydrated } from '../../../../../hydrationTestUtils.tsx';
import { stubIntersectionObserver } from '../../../../../intersectionObserverTestUtils.ts';
import { stubMatchMedia } from '../../../../../mediaQueryTestUtils.ts';
import { setReadyState } from '../../../../../pageLoadTestUtils.ts';
import { declaredStyle, serializeCssValue } from '../../../../../styleTestUtils.js';
import { REDUCED_MOTION_QUERY } from '../../../../../theme/constants.ts';
import { theme } from '../../../../../theme/index.ts';
import { ANIMATION_LOAD_DELAY_MS } from './constants.ts';
import ProjectAnimation from './ProjectAnimation.tsx';

const WIDE = '(min-width: 520px)';
const FILE = { url: '/fanal-960.avif' };
const WIDE_FILE = { url: '/fanal-1440.avif', media: WIDE };
const FILES = [FILE];

const PAUSE_NAME = 'Mettre en pause l’animation de Fanal';
const PLAY_NAME = 'Lire l’animation de Fanal';

/** Renders the animation, and gives its frame, which the observer watches. */
const renderAnimation = props => {
  const result = render(<ProjectAnimation {...props} />);
  return { ...result, frame: result.container.firstElementChild };
};

/** Lets time pass, and the timers that it reaches run. */
const advanceTime = ms => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

/** Puts the card on the screen, and keeps it there long enough for its animation to download. */
const showCard = ({ setOnScreen, frame }) => {
  setOnScreen({ element: frame, isOnScreen: true });
  advanceTime(ANIMATION_LOAD_DELAY_MS);
};

/** Whether an image shows over the screenshot: opaque and visible, as its styles declare it. */
const isShown = image =>
  declaredStyle({ element: image, property: 'opacity' }) === '1' &&
  declaredStyle({ element: image, property: 'visibility' }) === 'visible';

/** Whether an image is hidden, which shows the screenshot under it. */
const isHidden = image =>
  declaredStyle({ element: image, property: 'opacity' }) === '0' &&
  declaredStyle({ element: image, property: 'visibility' }) === 'hidden';

/** Renders the animation of Fanal, shows its card and loads its image, which then shows. */
const renderLoadedAnimation = () => {
  const { setOnScreen } = stubIntersectionObserver();
  const { frame } = renderAnimation({ files: FILES, name: 'Fanal' });
  showCard({ setOnScreen, frame });
  const image = frame.querySelector('img');
  fireEvent.load(image);
  return { frame, image, setOnScreen };
};

describe('ProjectAnimation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders nothing without props', () => {
    const { container } = render(<ProjectAnimation />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['null', null],
    ['an empty list', []],
    ['an object', FILE],
    ['files for some screens only', [WIDE_FILE]],
    ['files without a URL', [{ media: WIDE }, {}]],
  ])('renders nothing for %s', (_, files) => {
    const { container } = render(<ProjectAnimation files={files} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders an empty frame, hidden from screen readers, until its card is on the screen', () => {
    stubIntersectionObserver();

    const { frame } = renderAnimation({ files: FILES });

    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(frame).toBeEmptyDOMElement();
  });

  it('draws a decorative image of the file for every screen, once on the screen', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    showCard({ setOnScreen, frame });

    const image = frame.querySelector('picture > img');
    expect(image).toHaveAttribute('src', '/fanal-960.avif');
    expect(image).toHaveAttribute('alt', '');
    expect(image).toHaveAttribute('decoding', 'async');
    // A file for every screen needs no source
    expect(frame.querySelector('source')).toBeNull();
  });

  it('gives each file for some screens a source with its media query, before the image', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: [WIDE_FILE, FILE] });

    showCard({ setOnScreen, frame });

    const picture = frame.querySelector('picture');
    expect(
      [...picture.children].map(child => [
        child.tagName,
        child.getAttribute('srcset') ?? child.getAttribute('src'),
        child.getAttribute('media'),
      ]),
    ).toEqual([
      ['SOURCE', '/fanal-1440.avif', WIDE],
      ['IMG', '/fanal-960.avif', null],
    ]);
  });

  it('waits until its card has stayed on the screen before it downloads the image', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    setOnScreen({ element: frame, isOnScreen: true });
    advanceTime(ANIMATION_LOAD_DELAY_MS - 1);
    expect(frame).toBeEmptyDOMElement();

    advanceTime(1);
    expect(frame.querySelector('img')).toBeInTheDocument();
  });

  it('downloads nothing for a card that a scroll only passes over', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    setOnScreen({ element: frame, isOnScreen: true });
    advanceTime(ANIMATION_LOAD_DELAY_MS - 1);
    setOnScreen({ element: frame, isOnScreen: false });
    advanceTime(ANIMATION_LOAD_DELAY_MS);

    expect(frame).toBeEmptyDOMElement();
  });

  it('keeps its shown image when its card leaves the screen and comes back', () => {
    const { frame, image, setOnScreen } = renderLoadedAnimation();

    setOnScreen({ element: frame, isOnScreen: false });
    advanceTime(ANIMATION_LOAD_DELAY_MS);

    expect(frame.querySelector('img')).toBe(image);
    expect(isShown(image)).toBe(true);

    showCard({ setOnScreen, frame });

    expect(frame.querySelector('img')).toBe(image);
    expect(isShown(image)).toBe(true);
  });

  it('stays hidden until it loads, so that the screenshot shows meanwhile', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });
    showCard({ setOnScreen, frame });
    const image = frame.querySelector('img');

    expect(isHidden(image)).toBe(true);

    fireEvent.load(image);

    expect(isShown(image)).toBe(true);
  });

  it('fades in and out, and stays visible while it fades, with transitions of the theme', () => {
    const { image } = renderLoadedAnimation();
    const { durations, timingFunctions } = theme;
    const timing = `${durations.base} ${timingFunctions.standard}`;

    expect(declaredStyle({ element: image, property: 'transition' })).toBe(
      serializeCssValue({
        property: 'transition',
        value: `opacity ${timing}, visibility ${timing}`,
      }),
    );
  });

  it('shows a button once the image has loaded, out of the frame that screen readers skip', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    expect(screen.queryByRole('button')).toBeNull();

    fireEvent.load(frame.querySelector('img'));

    const button = screen.getByRole('button', { name: PAUSE_NAME });
    expect(frame).not.toContainElement(button);
    expect(button.closest('[aria-hidden="true"]')).toBeNull();
  });

  it('names its button without a project name', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });
    showCard({ setOnScreen, frame });

    fireEvent.load(frame.querySelector('img'));

    expect(screen.getByRole('button', { name: 'Mettre en pause l’animation' })).toBeInTheDocument();
  });

  it('hides the image on a click of its button, off the screen and back, then shows it', () => {
    const { frame, image, setOnScreen } = renderLoadedAnimation();

    fireEvent.click(screen.getByRole('button', { name: PAUSE_NAME }));

    // The screenshot under it shows, still
    expect(isHidden(image)).toBe(true);
    const playButton = screen.getByRole('button', { name: PLAY_NAME });

    setOnScreen({ element: frame, isOnScreen: false });
    showCard({ setOnScreen, frame });

    expect(frame.querySelector('img')).toBe(image);
    expect(isHidden(image)).toBe(true);

    fireEvent.click(playButton);

    expect(isShown(image)).toBe(true);
    expect(screen.getByRole('button', { name: PAUSE_NAME })).toBeInTheDocument();
  });

  it('keeps the button of a paused animation after reduced motion was turned on and off', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { frame, setOnScreen } = renderLoadedAnimation();
    fireEvent.click(screen.getByRole('button'));

    setMatches(true);
    expect(screen.queryByRole('button')).toBeNull();

    setMatches(false);
    showCard({ setOnScreen, frame });

    // The new image stays hidden, loaded or not, until the visitor plays it again
    const image = frame.querySelector('img');
    expect(isHidden(image)).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: PLAY_NAME }));
    expect(isHidden(image)).toBe(true);

    fireEvent.load(image);
    expect(isShown(image)).toBe(true);
  });

  it('keeps the screenshot, without a button, when the browser cannot show the file', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    const image = frame.querySelector('img');

    fireEvent.error(image);

    expect(isHidden(image)).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('hides the image and its button when a file of other screens fails after a load', () => {
    const { image } = renderLoadedAnimation();

    fireEvent.error(image);

    expect(isHidden(image)).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();

    // Back to the screens of a file it can show
    fireEvent.load(image);

    expect(isShown(image)).toBe(true);
  });

  it('shows no image and no button to visitors who ask to reduce motion', () => {
    const { matchMedia } = stubMatchMedia({ matches: true });
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    showCard({ setOnScreen, frame });

    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
    expect(isObserved({ element: frame })).toBe(false);
    expect(frame).toBeEmptyDOMElement();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('removes the image when the visitor asks to reduce motion while it shows', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { frame } = renderLoadedAnimation();

    setMatches(true);

    expect(frame).toBeEmptyDOMElement();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('stays hidden again once reduced motion is turned off, until the new image loads', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { frame, setOnScreen } = renderLoadedAnimation();
    setMatches(true);

    setMatches(false);
    showCard({ setOnScreen, frame });

    const image = frame.querySelector('img');
    expect(isHidden(image)).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();

    fireEvent.load(image);

    expect(isShown(image)).toBe(true);
    expect(screen.getByRole('button', { name: PAUSE_NAME })).toBeInTheDocument();
  });

  it('waits for the end of the first load of the page before it watches the screen', () => {
    setReadyState('interactive');
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    showCard({ setOnScreen, frame });
    expect(isObserved({ element: frame })).toBe(false);
    expect(frame).toBeEmptyDOMElement();

    setReadyState('complete');
    act(() => {
      window.dispatchEvent(new Event('load'));
    });
    showCard({ setOnScreen, frame });

    expect(frame.querySelector('img')).toBeInTheDocument();
  });

  it('shows no image where the browser has no IntersectionObserver', () => {
    const { frame } = renderAnimation({ files: FILES });

    expect(globalThis.IntersectionObserver).toBeUndefined();
    expect(frame).toBeEmptyDOMElement();
  });

  it('is an empty frame in the page that the build writes, which hydrates as it is', () => {
    stubIntersectionObserver();

    expect(renderToString(<ProjectAnimation files={FILES} />)).toMatch(
      /^<div aria-hidden="true" class="[^"]+"><\/div>$/,
    );

    const { container } = renderHydrated(<ProjectAnimation files={FILES} />);

    expect(container.querySelector('img')).toBeNull();
  });

  it('lies over the screenshot and lets the pointer through to the card', () => {
    stubIntersectionObserver();
    const { frame } = renderAnimation({ files: FILES });

    expect(declaredStyle({ element: frame, property: 'position' })).toBe('absolute');
    expect(declaredStyle({ element: frame, property: 'inset' })).toBe('0px');
    expect(declaredStyle({ element: frame, property: 'pointer-events' })).toBe('none');
  });
});
