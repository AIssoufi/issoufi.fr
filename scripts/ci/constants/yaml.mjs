// @ts-check
// Lines of the YAML files that the scripts read: the workflows, the actions and the lockfile of
// pnpm.

/** File of YAML, as the workflows and the `action.yml` of an action are. */
export const YAML_FILE_PATTERN = /\.ya?ml$/;

/**
 * Line that starts a YAML document, alone or before a comment or a value. pnpm 12 writes its
 * lockfile as two documents, each after such a line: the version of pnpm itself first, then the
 * dependencies of the projects.
 */
export const YAML_DOCUMENT_START_PATTERN = /^---(?:\s|$)/;

/** First character of a line that is not a space, whose index is the indentation of the line. */
export const NON_BLANK_CHARACTER_PATTERN = /\S/;

/**
 * Line of a key of a YAML block mapping: its `prefix` (the indentation and the `- ` of a sequence
 * item), its `key`, and its `value` on the same line, if any. A key in quotes or in a flow mapping
 * (`{ uses: … }`) does not match.
 */
export const YAML_KEY_LINE_PATTERN =
  /^(?<prefix>\s*(?:-\s+)*)(?<key>[\w-]+)\s*:(?:\s+(?<value>.*))?$/;

/** Comment at the end of a YAML value, from a `#` that starts the value or follows a space. */
export const YAML_COMMENT_PATTERN = /(?:^|\s)#.*$/;

/** `#` that starts a YAML comment, with the spaces around it, at the start of a text. */
export const YAML_COMMENT_MARK_PATTERN = /^\s*#\s*/;

/**
 * Indicator of a YAML block scalar, `|` or `>`, with its optional chomping and indentation
 * indicators: the value goes on in the lines indented further than its key.
 */
export const YAML_BLOCK_SCALAR_PATTERN = /^[|>][-+1-9]{0,2}$/;

/** YAML scalar in single or double quotes, the text between them in its second group. */
export const YAML_QUOTED_SCALAR_PATTERN = /^(['"])(.*)\1$/;

/**
 * Line that holds only the indicators of a YAML sequence item, and maybe a comment: the mapping
 * of the item starts with the next key, on a line of its own (`-`, then `uses: …` below it).
 */
export const YAML_EMPTY_ITEM_LINE_PATTERN = /^\s*(?:-(?:\s+|$))+(?:#.*)?$/;

/** Indicator of an item of a YAML block sequence, such as a step of a job (`- uses: …`). */
export const YAML_SEQUENCE_ITEM_INDICATOR = '-';
