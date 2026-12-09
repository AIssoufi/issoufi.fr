// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Folder of the constants of the build, one module per topic, relative to the project root
const CONSTANTS_DIR = 'vite/constants';
// A module of constants, which leaves out the specs of the folder
const MODULE_FILE_PATTERN = /(?<!\.spec)\.ts$/;
// Lines past which a module of constants is split by topic, as docs/conventions.md asks
const MAX_MODULE_LINES = 200;

const moduleFiles = readdirSync(CONSTANTS_DIR).filter(file => MODULE_FILE_PATTERN.test(file));

/**
 * Counts the lines of a text file, the line break that ends it not counting as one more line.
 * @param file - Name of a file of {@link CONSTANTS_DIR}.
 * @returns Its number of lines.
 */
const countLines = (file: string) =>
  readFileSync(join(CONSTANTS_DIR, file), 'utf8').trimEnd().split('\n').length;

describe('the constants modules of the build', () => {
  it('finds the modules of the folder, and none of its specs', () => {
    expect(moduleFiles).toContain('headers.ts');
    expect(moduleFiles).not.toContain('modules.spec.ts');
  });

  it.each(moduleFiles)('keeps %s short enough to hold one topic', file => {
    expect(countLines(file)).toBeLessThanOrEqual(MAX_MODULE_LINES);
  });

  it('exports each constant from one module only', async () => {
    const modules: Record<string, unknown>[] = await Promise.all(
      moduleFiles.map(file => import(pathToFileURL(resolve(CONSTANTS_DIR, file)).href)),
    );
    const names = modules.flatMap(module => Object.keys(module));
    const repeatedNames = names.filter((name, index) => names.indexOf(name) !== index);

    expect(repeatedNames).toEqual([]);
  });
});
