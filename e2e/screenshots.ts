/**
 * Loads every image of the page, the lazy ones out of the screen included, and waits until each
 * one is decoded, so that a full-page screenshot shows them all, without scrolling the page. An
 * image whose file fails to load is left as the browser shows it. Runs in the browser, passed to
 * `page.evaluate`, so it uses nothing from outside its own body.
 *
 * @example
 * await page.evaluate(loadAllImages);
 */
export const loadAllImages = async (): Promise<void> => {
  const images = [...document.images];
  // An eager image starts to download at once, wherever it stands
  for (const image of images) image.setAttribute('loading', 'eager');
  await Promise.all(images.map(image => image.decode().catch(() => undefined)));
};
