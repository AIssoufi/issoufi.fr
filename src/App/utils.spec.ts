import { PAGE_TOP_HELD_FRAME_COUNT, STALE_CHUNK_RELOAD_COOLDOWN_MS } from './constants.ts';
import {
  focusFragmentTarget,
  focusPageHeading,
  getFragmentId,
  isStaleChunkReloadAllowed,
  keepPendingWhileReloading,
  showPageTop,
} from './utils.ts';

const NOW = 1_800_000_000_000;

describe('isStaleChunkReloadAllowed', () => {
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['an empty string', ''],
    ['blank text', '   '],
    ['text that is not a number', 'yesterday'],
    ['an infinite number', 'Infinity'],
  ])('allows a reload when the stored time is %s', (_, lastReloadAt) => {
    expect(isStaleChunkReloadAllowed({ lastReloadAt, now: NOW })).toBe(true);
  });

  it('allows a reload when the stored time is missing', () => {
    expect(isStaleChunkReloadAllowed({ now: NOW })).toBe(true);
  });

  it.each([
    ['just now', 0, false],
    ['a moment ago', 1, false],
    ['one millisecond within the cooldown', STALE_CHUNK_RELOAD_COOLDOWN_MS - 1, false],
    ['exactly one cooldown ago', STALE_CHUNK_RELOAD_COOLDOWN_MS, true],
    ['long ago', STALE_CHUNK_RELOAD_COOLDOWN_MS * 60, true],
  ])('reloads after a reload %s: %s', (_, elapsedMs, expected) => {
    const lastReloadAt = String(NOW - elapsedMs);

    expect(isStaleChunkReloadAllowed({ lastReloadAt, now: NOW })).toBe(expected);
  });

  it('allows a reload when the last one is in the future, after the clock was set back', () => {
    expect(isStaleChunkReloadAllowed({ lastReloadAt: String(NOW + 1), now: NOW })).toBe(true);
  });

  it('reads a stored time with spaces around it', () => {
    expect(isStaleChunkReloadAllowed({ lastReloadAt: ` ${NOW} `, now: NOW })).toBe(false);
  });

  it('uses the given cooldown', () => {
    const lastReloadAt = String(NOW - 1000);

    expect(isStaleChunkReloadAllowed({ lastReloadAt, now: NOW, cooldownMs: 1000 })).toBe(true);
    expect(isStaleChunkReloadAllowed({ lastReloadAt, now: NOW, cooldownMs: 1001 })).toBe(false);
  });

  it.each([NaN, Infinity, -Infinity])('refuses a reload when the current time is %s', now => {
    expect(isStaleChunkReloadAllowed({ lastReloadAt: null, now })).toBe(false);
  });
});

describe('keepPendingWhileReloading', () => {
  /** Value that wins the race against a promise that has not settled yet. */
  const PENDING = Symbol('pending');

  /** Settles with `PENDING` when `value` is still pending once the current tasks are done. */
  const settleOrPending = (value: unknown) =>
    Promise.race([value, new Promise(resolve => setTimeout(() => resolve(PENDING)))]);

  it('passes on a loaded module as it is', () => {
    const module = { default: () => null };

    expect(keepPendingWhileReloading(module)).toBe(module);
  });

  it('passes on a module without a default export', () => {
    const module = {};

    expect(keepPendingWhileReloading(module)).toBe(module);
  });

  it.each([
    ['undefined, as Vite resolves it during a reload', undefined],
    ['null', null],
  ])('keeps loading when the module is %s', async (_, module) => {
    const result = keepPendingWhileReloading(module);

    expect(result).toBeInstanceOf(Promise);
    await expect(settleOrPending(result)).resolves.toBe(PENDING);
  });

  it('keeps a dynamic import pending once chained to it', async () => {
    const load = Promise.resolve(undefined).then(keepPendingWhileReloading);

    await expect(settleOrPending(load)).resolves.toBe(PENDING);
  });

  it('lets a failed import reject', async () => {
    const error = new TypeError('Failed to fetch dynamically imported module');
    const load = Promise.reject(error).then(keepPendingWhileReloading);

    await expect(load).rejects.toBe(error);
  });
});

/** Fills the document with some HTML and returns its body. */
const renderHtml = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};

describe('focusPageHeading', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('focuses the first h1 of the document, out of the Tab order', () => {
    renderHtml('<a href="/">Link</a><h1>Projects</h1><h1>Freelance</h1>');

    focusPageHeading();

    const [heading] = document.querySelectorAll('h1');
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  it('keeps the tabindex a heading already has', () => {
    renderHtml('<h1 tabindex="0">Projects</h1>');

    focusPageHeading();

    expect(document.querySelector('h1')).toHaveFocus();
    expect(document.querySelector('h1')).toHaveAttribute('tabindex', '0');
  });

  it('looks for the heading inside the given root only', () => {
    renderHtml('<h1>Outside</h1><section><h1>Inside</h1></section>');

    focusPageHeading({ root: document.querySelector('section') });

    expect(document.querySelector('section h1')).toHaveFocus();
  });

  it.each([
    ['scrolls to the heading by default', {}, false],
    ['leaves the page where it is when asked', { preventScroll: true }, true],
  ])('%s', (_case, params, preventScroll) => {
    renderHtml('<h1>Projects</h1>');
    const focus = vi.spyOn(document.querySelector('h1') as HTMLElement, 'focus');

    focusPageHeading(params);

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll });
  });

  it('ignores the headings of a lower level', () => {
    renderHtml('<button>Button</button><h2>Section</h2>');
    document.querySelector('button')?.focus();

    focusPageHeading();

    expect(document.querySelector('button')).toHaveFocus();
    expect(document.querySelector('h2')).not.toHaveAttribute('tabindex');
  });

  it.each([
    ['a root without heading', () => renderHtml('<p>Text</p>')],
    ['an empty root', () => renderHtml('')],
    ['a missing root', () => null],
  ])('leaves the focus where it is for %s', (_case, getRoot) => {
    const root = getRoot();
    const button = document.createElement('button');
    document.body.append(button);
    button.focus();

    expect(() => focusPageHeading({ root })).not.toThrow();

    expect(button).toHaveFocus();
  });

  it('leaves the focus where it is without any parameter on a page without heading', () => {
    renderHtml('<button>Button</button>');
    document.querySelector('button')?.focus();

    focusPageHeading();

    expect(document.querySelector('button')).toHaveFocus();
  });
});

describe('showPageTop', () => {
  const TO_THE_TOP = { top: 0, behavior: 'instant' };

  /** Moves the page to a scroll position, as the end of a smooth scroll does. */
  const movePageTo = (scrollY: number) => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(scrollY);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    movePageTo(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('scrolls to the top at once, and once only while nothing moves the page', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');

    showPageTop();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(TO_THE_TOP);

    vi.runAllTimers();
    expect(scrollTo).toHaveBeenCalledOnce();
  });

  it('scrolls to the top again when the end of a smooth scroll moves the page', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');

    showPageTop();
    movePageTo(96);
    vi.advanceTimersToNextFrame();

    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TO_THE_TOP);
  });

  it('lets go of the page after the last held frame, so that the visitor can scroll', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');

    showPageTop();
    for (let frame = 0; frame < PAGE_TOP_HELD_FRAME_COUNT; frame += 1) {
      vi.advanceTimersToNextFrame();
    }
    movePageTo(300);
    vi.runAllTimers();

    expect(scrollTo).toHaveBeenCalledOnce();
  });

  it('lets go of the page when another navigation starts', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');

    const letGo = showPageTop();
    vi.advanceTimersToNextFrame();
    letGo();
    movePageTo(300);
    vi.runAllTimers();

    expect(scrollTo).toHaveBeenCalledOnce();
    expect(letGo).not.toThrow();
  });

  it.each([0, -1, Number.NaN])('holds the page for no frame when asked for %d', heldFrameCount => {
    const scrollTo = vi.spyOn(window, 'scrollTo');

    showPageTop({ heldFrameCount });
    movePageTo(300);
    vi.runAllTimers();

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(TO_THE_TOP);
  });
});

describe('getFragmentId', () => {
  it.each([
    ['#projects', 'projects'],
    ['projects', 'projects'],
    ['#%C3%A0-propos', 'à-propos'],
    ['#100%', '100%'],
    ['#', ''],
    ['', ''],
    [undefined, ''],
    [null, ''],
    [42, ''],
  ])('reads the id of %j as %j', (hash, id) => {
    expect(getFragmentId(hash)).toBe(id);
  });
});

describe('focusFragmentTarget', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('scrolls the section that the fragment names to the top, then focuses it out of the Tab order', () => {
    renderHtml('<section id="about"></section><section id="projects"></section>');
    const section = document.getElementById('projects') as HTMLElement;
    const scrollIntoView = vi.spyOn(section, 'scrollIntoView');
    const focus = vi.spyOn(section, 'focus');

    expect(focusFragmentTarget({ hash: '#projects' })).toBe(true);

    expect(section).toHaveFocus();
    expect(section).toHaveAttribute('tabindex', '-1');
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('keeps the tabindex the target already has', () => {
    renderHtml('<div id="contact" tabindex="0"></div>');

    focusFragmentTarget({ hash: '#contact' });

    expect(document.getElementById('contact')).toHaveFocus();
    expect(document.getElementById('contact')).toHaveAttribute('tabindex', '0');
  });

  it('decodes the fragment as the URL writes it', () => {
    renderHtml('<section id="à-propos"></section>');

    expect(focusFragmentTarget({ hash: '#%C3%A0-propos' })).toBe(true);
    expect(document.getElementById('à-propos')).toHaveFocus();
  });

  it.each(['#missing', '#', '', undefined])(
    'focuses nothing and says so when the fragment is %j',
    hash => {
      renderHtml('<a href="/">Link</a><section id="about"></section>');
      document.querySelector('a')?.focus();

      expect(focusFragmentTarget({ hash })).toBe(false);
      expect(document.querySelector('a')).toHaveFocus();
    },
  );

  it('focuses nothing without a document', () => {
    expect(focusFragmentTarget({ hash: '#about', root: null })).toBe(false);
  });

  it('focuses nothing without any parameters', () => {
    expect(focusFragmentTarget()).toBe(false);
  });
});
