/**
 * Tagged part of a translation, such as `<accent>senior</accent>`: group 1 is the name of the tag,
 * a letter then letters or digits, and group 2 its content, which holds no other tag. Its `g` flag
 * finds every part, through `matchAll`, which never changes this pattern.
 */
export const RICH_TEXT_TAG_PATTERN = /<([a-zA-Z][a-zA-Z0-9]*)>([^<]*)<\/\1>/g;
