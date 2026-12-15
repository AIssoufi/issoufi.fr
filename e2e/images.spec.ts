import { getDifferingPixelShare, getImageEnlargement } from './images.ts';

describe('getImageEnlargement', () => {
  it('scales a file wider than its box by its height, which it must cover', () => {
    expect(
      getImageEnlargement({
        box: { width: 325, height: 220 },
        file: { width: 720, height: 450 },
        deviceScaleFactor: 2,
      }),
    ).toBeCloseTo(0.978, 3);
  });

  it('scales a file taller than its box by its width, which it must cover', () => {
    expect(
      getImageEnlargement({
        box: { width: 452, height: 220 },
        file: { width: 960, height: 924 },
        deviceScaleFactor: 2,
      }),
    ).toBeCloseTo(0.942, 3);
  });

  it('gives exactly 1 for a file of twice the size of its box on a 2x screen', () => {
    expect(
      getImageEnlargement({
        box: { width: 54, height: 54 },
        file: { width: 108, height: 108 },
        deviceScaleFactor: 2,
      }),
    ).toBe(1);
  });

  it('enlarges a file narrower than its box times the density of the screen', () => {
    expect(
      getImageEnlargement({
        box: { width: 452, height: 220 },
        file: { width: 800, height: 688 },
        deviceScaleFactor: 2,
      }),
    ).toBeCloseTo(1.13, 3);
  });

  it('takes a screen of one device pixel per CSS pixel by default', () => {
    expect(
      getImageEnlargement({ box: { width: 54, height: 54 }, file: { width: 108, height: 108 } }),
    ).toBe(0.5);
  });

  it.each([
    ['no box', { file: { width: 108, height: 108 } }],
    ['a null box', { box: null, file: { width: 108, height: 108 } }],
    ['no file', { box: { width: 54, height: 54 } }],
    ['a file of no width', { box: { width: 54, height: 54 }, file: { width: 0, height: 108 } }],
    ['a box of no height', { box: { width: 54, height: 0 }, file: { width: 108, height: 108 } }],
    ['a negative size', { box: { width: -54, height: 54 }, file: { width: 108, height: 108 } }],
    ['a size of NaN', { box: { width: 54, height: 54 }, file: { width: NaN, height: 108 } }],
    [
      'an infinite size',
      { box: { width: 54, height: 54 }, file: { width: Infinity, height: 108 } },
    ],
    ['a size in text', { box: { width: '54', height: 54 }, file: { width: 108, height: 108 } }],
    ['a size that is a number', { box: 54, file: { width: 108, height: 108 } }],
    [
      'a scale of zero',
      { box: { width: 54, height: 54 }, file: { width: 108, height: 108 }, deviceScaleFactor: 0 },
    ],
    [
      'a scale of NaN',
      { box: { width: 54, height: 54 }, file: { width: 108, height: 108 }, deviceScaleFactor: NaN },
    ],
  ])('measures nothing with %s', (_case, params) => {
    expect(getImageEnlargement(params as Parameters<typeof getImageEnlargement>[0])).toBeNaN();
  });

  it('measures nothing without parameters', () => {
    expect(getImageEnlargement()).toBeNaN();
  });
});

/** An opaque pixel of a color, as 4 bytes of the data of an image. */
const pixel = (red: number, green: number, blue: number) => [red, green, blue, 255];

describe('getDifferingPixelShare', () => {
  it('finds no difference between an image and itself', () => {
    const image = [...pixel(12, 200, 99), ...pixel(0, 0, 0)];

    expect(getDifferingPixelShare({ expected: image, actual: [...image], tolerance: 0 })).toBe(0);
  });

  it('counts the share of the pixels that differ', () => {
    expect(
      getDifferingPixelShare({
        expected: [...pixel(255, 0, 0), ...pixel(0, 0, 0), ...pixel(0, 0, 0), ...pixel(0, 0, 0)],
        actual: [...pixel(0, 0, 0), ...pixel(0, 0, 0), ...pixel(0, 0, 0), ...pixel(0, 0, 0)],
        tolerance: 24,
      }),
    ).toBe(0.25);
  });

  it.each([
    ['red', pixel(125, 100, 100)],
    ['green', pixel(100, 125, 100)],
    ['blue', pixel(100, 100, 125)],
  ])('counts a pixel whose %s alone differs by more than the tolerance', (_channel, actual) => {
    expect(getDifferingPixelShare({ expected: pixel(100, 100, 100), actual, tolerance: 24 })).toBe(
      1,
    );
  });

  it('counts a pixel whose three colors differ once', () => {
    expect(getDifferingPixelShare({ expected: pixel(0, 0, 0), actual: pixel(255, 255, 255) })).toBe(
      1,
    );
  });

  it('keeps a pixel that differs by the tolerance exactly, or less', () => {
    expect(
      getDifferingPixelShare({
        expected: [...pixel(100, 100, 100), ...pixel(100, 100, 100)],
        actual: [...pixel(124, 76, 100), ...pixel(110, 90, 100)],
        tolerance: 24,
      }),
    ).toBe(0);
  });

  it('leaves alpha out', () => {
    expect(getDifferingPixelShare({ expected: [10, 20, 30, 255], actual: [10, 20, 30, 0] })).toBe(
      0,
    );
  });

  it('counts any difference without a tolerance', () => {
    expect(getDifferingPixelShare({ expected: pixel(0, 0, 0), actual: pixel(0, 0, 1) })).toBe(1);
  });

  it('reads a missing byte of either image as 0', () => {
    const withHoles = new Array<number>(8);
    withHoles[3] = 255;
    withHoles[7] = 255;

    expect(
      getDifferingPixelShare({
        expected: withHoles,
        actual: [...pixel(0, 0, 0), ...pixel(0, 0, 200)],
        tolerance: 24,
      }),
    ).toBe(0.5);
    expect(
      getDifferingPixelShare({
        expected: [...pixel(200, 0, 0), ...pixel(0, 0, 0)],
        actual: withHoles,
        tolerance: 24,
      }),
    ).toBe(0.5);
  });

  it('reads the data of a canvas, as the browser test passes it', () => {
    const expected = new Uint8ClampedArray([...pixel(0, 0, 0), ...pixel(0, 0, 0)]);
    const actual = new Uint8ClampedArray([...pixel(0, 0, 0), ...pixel(200, 0, 0)]);

    expect(getDifferingPixelShare({ expected, actual, tolerance: 24 })).toBe(0.5);
  });

  it.each([
    [
      'images of different sizes',
      { expected: pixel(0, 0, 0), actual: [...pixel(0, 0, 0), ...pixel(0, 0, 0)] },
    ],
    ['empty images', { expected: [], actual: [] }],
    ['a part of a pixel', { expected: [0, 0, 0], actual: [0, 0, 0] }],
    ['no expected image', { expected: null, actual: pixel(0, 0, 0) }],
    ['no actual image', { expected: pixel(0, 0, 0), actual: undefined }],
    ['a tolerance of NaN', { expected: pixel(0, 0, 0), actual: pixel(0, 0, 0), tolerance: NaN }],
    ['a tolerance in text', { expected: pixel(0, 0, 0), actual: pixel(0, 0, 0), tolerance: '24' }],
    ['an image in text', { expected: 'abcd', actual: 'abcd' }],
  ])('compares nothing with %s', (_case, params) => {
    expect(
      getDifferingPixelShare(params as Parameters<typeof getDifferingPixelShare>[0]),
    ).toBeNaN();
  });

  it('compares nothing without parameters', () => {
    expect(getDifferingPixelShare()).toBeNaN();
  });
});
