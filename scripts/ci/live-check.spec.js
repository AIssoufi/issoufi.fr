import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

import { getYearsOfExperience } from '../../src/utils/career.ts';
import { getFileChecks, getPageChecks } from './utils/page-checks.mjs';
import { findKeyLines } from './utils/yaml.mjs';

// Runs at a given time the step of live-check.yml that leaves out the web manifests, then lists
// what the smoke test compares with production

const STEP_NAME = 'Leave out the web manifests on 1 January';

/** The shell that GitHub Actions runs a `run` step with on Linux. */
const STEP_SHELL = ['--noprofile', '--norc', '-eo', 'pipefail', '-c'];

/**
 * A `date` that runs the one of the machine at `$NOW_SECONDS` instead of now: with `-d @…`, the
 * option of GNU, or `-r …`, the one of macOS.
 */
const FAKE_DATE = `#!/bin/sh
/bin/date -d "@$NOW_SECONDS" "$@" 2>/dev/null || /bin/date -r "$NOW_SECONDS" "$@"
`;

/** Routes of {@link BUILD_FILES}, sorted. */
const ALL_ROUTES = [
  '/',
  '/en/',
  '/en/manifest.webmanifest',
  '/manifest.webmanifest',
  '/robots.txt',
];
const ROUTES_WITHOUT_MANIFESTS = ['/', '/en/', '/robots.txt'];

/** Files of the build of the tests, relative to its folder. */
const BUILD_FILES = [
  'index.html',
  'en/index.html',
  'robots.txt',
  'manifest.webmanifest',
  'en/manifest.webmanifest',
];

/** The command of the step of live-check.yml whose name is given. */
const getStepCommand = name => {
  const keyLines = findKeyLines(readFileSync('.github/workflows/live-check.yml', 'utf8'));
  const nameIndex = keyLines.findIndex(({ key, value }) => key === 'name' && value === name);
  if (nameIndex === -1) throw new Error(`No step named "${name}" in live-check.yml`);
  return keyLines.slice(nameIndex).find(({ key }) => key === 'run').value;
};

describe('the step of live-check.yml that leaves out the web manifests', () => {
  let directory;
  let dist;

  /** Runs the step at a time, on a machine of the given time zone. */
  const runStep = ({ now, timeZone = 'UTC' }) =>
    execFileSync('bash', [...STEP_SHELL, getStepCommand(STEP_NAME)], {
      cwd: directory,
      env: {
        PATH: [join(directory, 'bin'), process.env.PATH].join(delimiter),
        NOW_SECONDS: String(new Date(now).getTime() / 1000),
        TZ: timeZone,
      },
    });

  /** Lists, sorted, the routes that the smoke test compares with the files left in the build. */
  const listComparedRoutes = () => {
    const fileNames = readdirSync(dist, { recursive: true });
    return [...getPageChecks(fileNames), ...getFileChecks(fileNames)]
      .map(({ route }) => route)
      .sort();
  };

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'live-check-'));
    dist = join(directory, 'dist');
    mkdirSync(join(directory, 'bin'));
    writeFileSync(join(directory, 'bin', 'date'), FAKE_DATE, { mode: 0o755 });
    BUILD_FILES.forEach(file => {
      mkdirSync(dirname(join(dist, file)), { recursive: true });
      writeFileSync(join(dist, file), file);
    });
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it.each([
    { now: '2027-01-01T00:00:00Z', timeZone: 'UTC' },
    { now: '2027-01-01T23:59:59Z', timeZone: 'UTC' },
    { now: '2028-01-01T12:00:00Z', timeZone: 'UTC' },
    // Still 31 December there
    { now: '2027-01-01T00:00:00Z', timeZone: 'America/New_York' },
    // Already 2 January there
    { now: '2027-01-01T23:59:59Z', timeZone: 'Asia/Tokyo' },
  ])('leaves out the manifests alone at $now ($timeZone)', ({ now, timeZone }) => {
    runStep({ now, timeZone });

    expect(listComparedRoutes()).toEqual(ROUTES_WITHOUT_MANIFESTS);
  });

  it.each([
    { now: '2026-12-31T23:59:59Z', timeZone: 'UTC' },
    { now: '2027-01-02T00:00:00Z', timeZone: 'UTC' },
    { now: '2027-06-01T12:00:00Z', timeZone: 'UTC' },
    // Already 1 January there
    { now: '2026-12-31T23:59:59Z', timeZone: 'Asia/Tokyo' },
  ])('keeps the manifests at $now ($timeZone)', ({ now, timeZone }) => {
    runStep({ now, timeZone });

    expect(listComparedRoutes()).toEqual(ALL_ROUTES);
  });

  it('leaves them out on the day that the years of experience change', () => {
    const days = Array.from({ length: 365 }, (_, index) => index + 1);
    const changeDays = days.filter(day => {
      const yearsTheDayBefore = getYearsOfExperience(new Date(2027, 0, day - 1));
      return getYearsOfExperience(new Date(2027, 0, day)) !== yearsTheDayBefore;
    });
    expect(changeDays).toHaveLength(1);

    runStep({ now: Date.UTC(2027, 0, changeDays[0]) });

    expect(listComparedRoutes()).toEqual(ROUTES_WITHOUT_MANIFESTS);
  });
});
