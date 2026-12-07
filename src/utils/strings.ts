/**
 * Tells whether a value is a string with something else than white space in it, such as a URL
 * worth writing in a page.
 *
 * @param value - Any value.
 * @returns `false` for an empty or blank string and for a value that is not a string.
 *
 * @example
 * isNonBlankString('/home.webp'); // true
 * isNonBlankString(' \n'); // false
 */
export const isNonBlankString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

/**
 * Keeps the strings with more than white space of a list of the data, in order and each once, such
 * as the technologies of a job of the Experiences page or the tools of a project card, so that a
 * mistake of the data never breaks the page: a value that is not an array, as a name written
 * without its brackets, counts as no list, and an entry that is not such a string is skipped.
 * Here rather than next to its users, since a module that only the lazy pages import becomes a
 * chunk of its own, which the HTML file of a page does not preload.
 *
 * @param values - The list, as the data gives it.
 * @returns The strings to show, each once, as the React keys of their items must be; empty when
 * there is none.
 *
 * @example
 * listUniqueNonBlankStrings(['React.js', 42, '', 'React.js', 'Vite']); // ['React.js', 'Vite']
 * listUniqueNonBlankStrings('React.js'); // []
 */
export const listUniqueNonBlankStrings = (values: unknown): string[] => {
  if (!Array.isArray(values)) return [];

  return [...new Set(values.filter(isNonBlankString))];
};

/** Opening or closing tag of a translation, such as `<accent>` or `</accent>`. */
const TRANSLATION_TAG_PATTERN = /<\/?[a-z][a-z0-9-]*>/gi;

/**
 * Reads a translation that marks some of its words with tags for `RichText`, such as the accent of
 * the job title, as plain text: what screen readers read of it, which a page title, the structured
 * data or an image writes.
 *
 * @param text - Translation to read.
 * @returns The text without its tags, or an empty string when it is not a string.
 *
 * @example
 * removeTranslationTags('Développeur fullstack <accent>senior</accent>');
 * // 'Développeur fullstack senior'
 */
export const removeTranslationTags = (text: unknown): string => {
  if (typeof text !== 'string') return '';

  // Removes the tags again until none is left: a tag cut by another one, as in `<scr<b>ipt>`,
  // forms a new tag once the inner one goes
  let plainText = text;
  let previousText;
  do {
    previousText = plainText;
    plainText = plainText.replace(TRANSLATION_TAG_PATTERN, '');
  } while (plainText !== previousText);
  return plainText;
};
