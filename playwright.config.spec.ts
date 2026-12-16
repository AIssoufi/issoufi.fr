// @vitest-environment node
import type { PlaywrightTestConfig } from '@playwright/test';

/** Workers that Playwright may run at once outside the CI, on the shared server of the agents. */
const LOCAL_WORKERS = 1;

/** Configs that run the browser tests: the tests of `e2e/`, and the screenshot comparison. */
const CONFIG_FILES = ['./playwright.config.ts', './playwright.visual.config.ts'];

/** Parameters of {@link loadConfig}. */
interface LoadConfigParams {
  /** Path of the config, relative to this spec. */
  file: string;
  /** Value of `CI`, or `undefined` to unset it. */
  ci: string | undefined;
}

/** Loads a config anew, as Playwright does at each run, with `CI` set to a value, or unset. */
const loadConfig = async ({ file, ci }: LoadConfigParams): Promise<PlaywrightTestConfig> => {
  vi.stubEnv('CI', ci);
  // Both configs read CI when Node.js loads them
  vi.resetModules();
  return ((await import(file)) as { default: PlaywrightTestConfig }).default;
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each(CONFIG_FILES)('workers of %s', file => {
  it.each([undefined, ''])(
    `runs ${LOCAL_WORKERS} at a time outside the CI, where CI is %j`,
    async ci => {
      expect((await loadConfig({ file, ci })).workers).toBe(LOCAL_WORKERS);
    },
  );

  it.each(['true', '1'])('keeps the default of Playwright in the CI, where CI is %j', async ci => {
    expect((await loadConfig({ file, ci })).workers).toBeUndefined();
  });
});
