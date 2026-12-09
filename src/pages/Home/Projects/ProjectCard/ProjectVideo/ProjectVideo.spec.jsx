import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { renderHydrated } from '../../../../../hydrationTestUtils.tsx';
import { stubIntersectionObserver } from '../../../../../intersectionObserverTestUtils.ts';
import { stubMatchMedia } from '../../../../../mediaQueryTestUtils.ts';
import { setReadyState } from '../../../../../pageLoadTestUtils.ts';
import { declaredStyle, serializeCssValue } from '../../../../../styleTestUtils.js';
import { REDUCED_MOTION_QUERY } from '../../../../../theme/constants.ts';
import { theme } from '../../../../../theme/index.ts';
import { VIDEO_LOAD_DELAY_MS } from './constants.ts';
import ProjectVideo from './ProjectVideo.tsx';

const MP4 = { url: '/fanal.mp4', type: 'video/mp4' };
const WEBM = { url: '/fanal.webm', type: 'video/webm' };
const FILES = [MP4, WEBM];

/** Makes the browser play and pause a video without playing it, which jsdom cannot do. */
const stubPlayback = ({ play = vi.fn().mockResolvedValue(undefined) } = {}) => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  return { play, pause };
};

/** Renders the video, and gives its frame, which the observer watches. */
const renderVideo = props => {
  const result = render(<ProjectVideo {...props} />);
  return { ...result, frame: result.container.firstElementChild };
};

/** Lets time pass, and the timers that it reaches run. */
const advanceTime = ms => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

/** Puts the card on the screen, and keeps it there long enough for its video to download. */
const showCard = ({ setOnScreen, frame }) => {
  setOnScreen({ element: frame, isOnScreen: true });
  advanceTime(VIDEO_LOAD_DELAY_MS);
};

describe('ProjectVideo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders nothing without props', () => {
    const { container } = render(<ProjectVideo />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['null', null],
    ['an empty list', []],
    ['an object', MP4],
    ['files of no known format', [{ url: '/fanal.ogv', type: 'video/ogg' }]],
  ])('renders nothing for %s', (_, files) => {
    const { container } = render(<ProjectVideo files={files} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders an empty frame, hidden from screen readers, until its card is on the screen', () => {
    stubIntersectionObserver();
    stubPlayback();

    const { frame } = renderVideo({ files: FILES });

    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(frame).toBeEmptyDOMElement();
  });

  it('plays a silent looping video of the files, in their order, once on the screen', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });

    showCard({ setOnScreen, frame });

    const video = frame.querySelector('video');
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('loop');
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).toHaveAttribute('tabindex', '-1');
    expect(
      [...video.querySelectorAll('source')].map(source => [
        source.getAttribute('src'),
        source.getAttribute('type'),
      ]),
    ).toEqual([
      ['/fanal.mp4', 'video/mp4'],
      ['/fanal.webm', 'video/webm'],
    ]);
    // Files for every screen name no media query
    expect(video.querySelector('source[media]')).toBeNull();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('gives each file its media query, so the browser skips it on the other screens', () => {
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const wideMp4 = { url: '/fanal-1440.mp4', type: 'video/mp4', media: '(min-width: 520px)' };
    const { frame } = renderVideo({ files: [wideMp4, MP4] });

    showCard({ setOnScreen, frame });

    expect(
      [...frame.querySelectorAll('source')].map(source => [
        source.getAttribute('src'),
        source.getAttribute('media'),
      ]),
    ).toEqual([
      ['/fanal-1440.mp4', '(min-width: 520px)'],
      ['/fanal.mp4', null],
    ]);
  });

  it('waits until its card has stayed on the screen before it downloads the video', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });

    setOnScreen({ element: frame, isOnScreen: true });
    advanceTime(VIDEO_LOAD_DELAY_MS - 1);
    expect(frame).toBeEmptyDOMElement();

    advanceTime(1);
    expect(frame.querySelector('video')).toBeInTheDocument();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('downloads nothing for a card that a scroll only passes over', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });

    setOnScreen({ element: frame, isOnScreen: true });
    advanceTime(VIDEO_LOAD_DELAY_MS - 1);
    setOnScreen({ element: frame, isOnScreen: false });
    advanceTime(VIDEO_LOAD_DELAY_MS);

    expect(frame).toBeEmptyDOMElement();
    expect(play).not.toHaveBeenCalled();
  });

  it('pauses when its card leaves the screen, keeps the video, and plays again on return', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play, pause } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });
    const video = frame.querySelector('video');

    setOnScreen({ element: frame, isOnScreen: false });

    expect(pause).toHaveBeenCalledTimes(1);
    expect(frame.querySelector('video')).toBe(video);

    showCard({ setOnScreen, frame });

    expect(play).toHaveBeenCalledTimes(2);
    expect(frame.querySelector('video')).toBe(video);
  });

  it('shows a button once the video plays, out of the frame that screen readers skip', () => {
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    expect(screen.queryByRole('button')).toBeNull();

    fireEvent.playing(frame.querySelector('video'));

    const button = screen.getByRole('button', { name: 'Mettre en pause la vidéo de Fanal' });
    expect(frame).not.toContainElement(button);
    expect(button.closest('[aria-hidden="true"]')).toBeNull();
  });

  it('names its button without a project name', () => {
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });

    fireEvent.playing(frame.querySelector('video'));

    expect(screen.getByRole('button', { name: 'Mettre en pause la vidéo' })).toBeInTheDocument();
  });

  it('pauses on a click of its button, stays paused off the screen and back, then plays again', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play, pause } = stubPlayback();
    const { frame } = renderVideo({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    const video = frame.querySelector('video');
    fireEvent.playing(video);

    fireEvent.click(screen.getByRole('button', { name: 'Mettre en pause la vidéo de Fanal' }));

    expect(pause).toHaveBeenCalledTimes(1);
    const playButton = screen.getByRole('button', { name: 'Lire la vidéo de Fanal' });

    setOnScreen({ element: frame, isOnScreen: false });
    showCard({ setOnScreen, frame });

    expect(play).toHaveBeenCalledTimes(1);
    // The paused video keeps its frame over the screenshot
    expect(declaredStyle({ element: video, property: 'opacity' })).toBe('1');

    fireEvent.click(playButton);

    expect(play).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole('button', { name: 'Mettre en pause la vidéo de Fanal' }),
    ).toBeInTheDocument();
  });

  it('pauses off the screen and plays back on the screen when the visitor did not pause it', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const { play, pause } = stubPlayback();
    const { frame } = renderVideo({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    fireEvent.playing(frame.querySelector('video'));

    setOnScreen({ element: frame, isOnScreen: false });
    showCard({ setOnScreen, frame });

    expect(pause).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole('button', { name: 'Mettre en pause la vidéo de Fanal' }),
    ).toBeInTheDocument();
  });

  it('keeps the button of a paused video after reduced motion was turned on and off', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES, name: 'Fanal' });
    showCard({ setOnScreen, frame });
    fireEvent.playing(frame.querySelector('video'));
    fireEvent.click(screen.getByRole('button'));

    setMatches(true);
    expect(screen.queryByRole('button')).toBeNull();

    setMatches(false);
    showCard({ setOnScreen, frame });

    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Lire la vidéo de Fanal' }));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('stays clear until it plays, so that the screenshot shows while it loads', () => {
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });
    const video = frame.querySelector('video');

    expect(declaredStyle({ element: video, property: 'opacity' })).toBe('0');

    fireEvent.playing(video);

    expect(declaredStyle({ element: video, property: 'opacity' })).toBe('1');
  });

  it('fades in, with a transition of the theme', () => {
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });

    expect(declaredStyle({ element: frame.querySelector('video'), property: 'transition' })).toBe(
      serializeCssValue({
        property: 'transition',
        value: `opacity ${theme.durations.base} ${theme.timingFunctions.standard}`,
      }),
    );
  });

  it('keeps the screenshot when the browser refuses to play', async () => {
    const { setOnScreen } = stubIntersectionObserver();
    const play = vi.fn().mockRejectedValue(new DOMException('Refused', 'NotAllowedError'));
    stubPlayback({ play });
    const { frame } = renderVideo({ files: FILES });

    showCard({ setOnScreen, frame });
    await act(() => Promise.resolve());

    expect(play).toHaveBeenCalledTimes(1);
    expect(declaredStyle({ element: frame.querySelector('video'), property: 'opacity' })).toBe('0');
  });

  it('shows no video and no button to visitors who ask to reduce motion', () => {
    const { matchMedia } = stubMatchMedia({ matches: true });
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });

    showCard({ setOnScreen, frame });

    expect(matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
    expect(isObserved({ element: frame })).toBe(false);
    expect(frame).toBeEmptyDOMElement();
    expect(play).not.toHaveBeenCalled();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('removes the video when the visitor asks to reduce motion while it plays', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });
    expect(frame.querySelector('video')).toBeInTheDocument();

    setMatches(true);

    expect(frame).toBeEmptyDOMElement();
  });

  it('stays clear again once reduced motion is turned off, until the new video plays', () => {
    const { setMatches } = stubMatchMedia({ matches: false });
    const { setOnScreen } = stubIntersectionObserver();
    stubPlayback();
    const { frame } = renderVideo({ files: FILES });
    showCard({ setOnScreen, frame });
    fireEvent.playing(frame.querySelector('video'));
    setMatches(true);

    setMatches(false);
    showCard({ setOnScreen, frame });

    const video = frame.querySelector('video');
    expect(declaredStyle({ element: video, property: 'opacity' })).toBe('0');

    fireEvent.playing(video);

    expect(declaredStyle({ element: video, property: 'opacity' })).toBe('1');
  });

  it('waits for the end of the first load of the page before it watches the screen', () => {
    setReadyState('interactive');
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const { play } = stubPlayback();
    const { frame } = renderVideo({ files: FILES });

    showCard({ setOnScreen, frame });
    expect(isObserved({ element: frame })).toBe(false);
    expect(frame).toBeEmptyDOMElement();

    setReadyState('complete');
    act(() => {
      window.dispatchEvent(new Event('load'));
    });
    showCard({ setOnScreen, frame });

    expect(frame.querySelector('video')).toBeInTheDocument();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('shows no video where the browser has no IntersectionObserver', () => {
    const { play } = stubPlayback();

    const { frame } = renderVideo({ files: FILES });

    expect(globalThis.IntersectionObserver).toBeUndefined();
    expect(frame).toBeEmptyDOMElement();
    expect(play).not.toHaveBeenCalled();
  });

  it('is an empty frame in the page that the build writes, which hydrates as it is', () => {
    stubIntersectionObserver();
    stubPlayback();

    expect(renderToString(<ProjectVideo files={FILES} />)).toMatch(
      /^<div aria-hidden="true" class="[^"]+"><\/div>$/,
    );

    const { container } = renderHydrated(<ProjectVideo files={FILES} />);

    expect(container.querySelector('video')).toBeNull();
  });

  it('lies over the screenshot and lets the pointer through to the card', () => {
    stubIntersectionObserver();
    const { frame } = renderVideo({ files: FILES });

    expect(declaredStyle({ element: frame, property: 'position' })).toBe('absolute');
    expect(declaredStyle({ element: frame, property: 'inset' })).toBe('0px');
    expect(declaredStyle({ element: frame, property: 'pointer-events' })).toBe('none');
  });
});
