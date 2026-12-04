import { loadAllImages } from './screenshots.ts';

describe('loadAllImages', () => {
  // jsdom loads no image, and its images have no decode()
  const decode = vi.fn<() => Promise<void>>();

  beforeEach(() => {
    decode.mockResolvedValue(undefined);
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      value: decode,
      configurable: true,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
    decode.mockReset();
    document.body.replaceChildren();
  });

  /** Adds an image to the page, lazy unless told otherwise. */
  const addImage = (loading = 'lazy') => {
    const image = document.createElement('img');
    image.setAttribute('loading', loading);
    document.body.append(image);
    return image;
  };

  it('makes every image eager, so that the lazy ones download at once', async () => {
    const lazyImage = addImage();
    const eagerImage = addImage('eager');

    await loadAllImages();

    expect(lazyImage.getAttribute('loading')).toBe('eager');
    expect(eagerImage.getAttribute('loading')).toBe('eager');
  });

  it('waits until every image is decoded', async () => {
    addImage();
    addImage();
    let resolveDecode: () => void = () => {};
    decode.mockReturnValueOnce(Promise.resolve()).mockReturnValueOnce(
      new Promise<void>(resolve => {
        resolveDecode = resolve;
      }),
    );
    let isLoaded = false;

    const loading = loadAllImages().then(() => {
      isLoaded = true;
    });
    await Promise.resolve();
    expect(decode).toHaveBeenCalledTimes(2);
    expect(isLoaded).toBe(false);

    resolveDecode();
    await loading;
    expect(isLoaded).toBe(true);
  });

  it('still resolves when an image fails to load', async () => {
    addImage();
    decode.mockRejectedValue(new Error('broken image'));

    await expect(loadAllImages()).resolves.toBeUndefined();
  });

  it('resolves at once on a page without any image', async () => {
    await expect(loadAllImages()).resolves.toBeUndefined();
    expect(decode).not.toHaveBeenCalled();
  });
});
