import { act, renderHook } from '@testing-library/react';

import { ACTIVE_SECTION_ROOT_MARGIN, LAST_SECTION_VISIBLE_RATIO } from './constants.ts';
import { useActiveSection } from './useActiveSection.ts';

const IDS = ['about', 'experiences', 'projects', 'contact'];

/** Fake `IntersectionObserver`, whose test tells which elements intersect. */
class FakeObserver {
  static instances: FakeObserver[] = [];

  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit;
  targets = new Set<Element>();
  isDisconnected = false;

  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
    this.callback = callback;
    this.options = options;
    FakeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.targets.add(target);
  }

  disconnect() {
    this.isDisconnected = true;
    this.targets.clear();
  }

  /** Reports each id as intersecting or not, as the browser would after a scroll. */
  report(states: Record<string, boolean>) {
    const entries = Object.entries(states).map(([id, isIntersecting]) => ({
      target: document.getElementById(id),
      isIntersecting,
    }));
    act(() => this.callback(entries as unknown as IntersectionObserverEntry[], this as never));
  }
}

/** Observer of the band at the top of the screen. */
const getBandObserver = () =>
  FakeObserver.instances.find(({ options }) => options.rootMargin === ACTIVE_SECTION_ROOT_MARGIN);

/** Observer of the whole last section. */
const getLastSectionObserver = () =>
  FakeObserver.instances.find(({ options }) => options.threshold === LAST_SECTION_VISIBLE_RATIO);

/** Adds a section of each id to the page. */
const addSections = (ids: readonly string[]) =>
  ids.forEach(id => {
    const section = document.createElement('section');
    section.id = id;
    document.body.append(section);
  });

describe('useActiveSection', () => {
  beforeEach(() => {
    FakeObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it('starts on the first section, as the page the build renders', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    expect(result.current).toBe('about');
  });

  it('watches every section in the band, and the last one whole', () => {
    addSections(IDS);
    renderHook(() => useActiveSection({ ids: IDS }));

    expect([...(getBandObserver()?.targets ?? [])].map(({ id }) => id)).toEqual(IDS);
    expect([...(getLastSectionObserver()?.targets ?? [])].map(({ id }) => id)).toEqual(['contact']);
  });

  it('follows the first section in the band while the page scrolls', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    getBandObserver()?.report({ about: false, experiences: true, projects: true });
    expect(result.current).toBe('experiences');

    getBandObserver()?.report({ experiences: false });
    expect(result.current).toBe('projects');
  });

  it('keeps the current section while no section is in the band', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    getBandObserver()?.report({ projects: true });
    getBandObserver()?.report({ projects: false });

    expect(result.current).toBe('projects');
  });

  it('picks the last section once it shows whole, and leaves it when it no longer does', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    getBandObserver()?.report({ projects: true });
    getLastSectionObserver()?.report({ contact: true });
    expect(result.current).toBe('contact');

    getLastSectionObserver()?.report({ contact: false });
    expect(result.current).toBe('projects');
  });

  it('watches the sections present only, in their order', () => {
    addSections(['about', 'projects']);
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    expect([...(getBandObserver()?.targets ?? [])].map(({ id }) => id)).toEqual([
      'about',
      'projects',
    ]);
    getLastSectionObserver()?.report({ projects: true });
    expect(result.current).toBe('contact');
  });

  it('watches nothing on a page without the sections', () => {
    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    expect(FakeObserver.instances).toHaveLength(0);
    expect(result.current).toBe('about');
  });

  it('marks no section and watches nothing while disabled', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: IDS, isEnabled: false }));

    expect(FakeObserver.instances).toHaveLength(0);
    expect(result.current).toBeUndefined();
  });

  it('marks no section without ids', () => {
    addSections(IDS);
    const { result } = renderHook(() => useActiveSection({ ids: [] }));

    expect(FakeObserver.instances).toHaveLength(0);
    expect(result.current).toBeUndefined();
  });

  it('stops watching on unmount', () => {
    addSections(IDS);
    const { unmount } = renderHook(() => useActiveSection({ ids: IDS }));

    unmount();

    expect(FakeObserver.instances.every(({ isDisconnected }) => isDisconnected)).toBe(true);
  });

  it('keeps the first section in a browser without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    addSections(IDS);

    const { result } = renderHook(() => useActiveSection({ ids: IDS }));

    expect(result.current).toBe('about');
  });
});
