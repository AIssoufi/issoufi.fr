import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import {
  DEVELOP_RUN_LOOKUP_ATTEMPTS,
  DEVELOP_RUN_LOOKUP_DELAY_MS,
  RUN_WAIT_DELAY_MS,
} from './constants/workflow-runs.mjs';

import { REPOSITORY, SHA, apiRun } from './utils/testUtils.js';

// Runs check-develop-ci.mjs against a local server standing for the REST API of GitHub, with its
// pauses skipped (utils/skipPauses.js)

/** The run of the CI of develop that the server lists and reads, the shared run of the specs. */
const { id: RUN_ID, html_url: RUN_URL } = apiRun();
const LIST_PATH = `/repos/${REPOSITORY}/actions/workflows/ci.yml/runs`;
const RUN_PATH = `/repos/${REPOSITORY}/actions/runs/${RUN_ID}`;
const SKIP_PAUSES_PATH = resolve('scripts/ci/utils/skipPauses.js');

/** Line that skipPauses.js writes for each pause between two lookups of the run. */
const LOOKUP_PAUSE = `pause ${DEVELOP_RUN_LOOKUP_DELAY_MS}`;

/** Line that skipPauses.js writes for each pause between two reads of a run still going. */
const RUN_WAIT_PAUSE = `pause ${RUN_WAIT_DELAY_MS}`;

/** Runs that the list gives when GitHub lists none for the commit. */
const NO_RUN = [];

const runFile = promisify(execFile);

describe('check-develop-ci.mjs', () => {
  let directory;
  let outputFile;
  let server;
  let apiUrl;
  /**
   * Answers of the server, each given in turn, then the last one again: the runs that the lists
   * give, `null` for an error, and the reads of the run.
   */
  let runLists;
  let runReads;
  let requestedPaths;

  /** Runs the script as the ci step of deploy-production.yml does, and returns what it did. */
  const runScript = async ({ sha = SHA } = {}) => {
    const env = {
      PATH: process.env.PATH,
      DEPLOY_SHA: sha,
      GITHUB_API_URL: apiUrl,
      GITHUB_REPOSITORY: REPOSITORY,
      GITHUB_TOKEN: 'token',
      GITHUB_OUTPUT: outputFile,
    };
    const args = ['--import', SKIP_PAUSES_PATH, 'scripts/ci/check-develop-ci.mjs'];
    /** The pauses that skipPauses.js skipped, one line each. */
    const readPauses = stderr => stderr.split('\n').filter(line => line.startsWith('pause '));
    try {
      const { stdout, stderr } = await runFile(process.execPath, args, { env, encoding: 'utf8' });
      const output = readFileSync(outputFile, 'utf8');
      return { exitCode: 0, log: stdout, output, pauses: readPauses(stderr) };
    } catch (error) {
      const output = readFileSync(outputFile, 'utf8');
      return { exitCode: error.code, log: error.stdout, output, pauses: readPauses(error.stderr) };
    }
  };

  /** Takes the next answer of a route, or its last one again. */
  const nextAnswer = answers => (answers.length > 1 ? answers.shift() : answers[0]);

  beforeEach(async () => {
    directory = mkdtempSync(join(tmpdir(), 'check-develop-ci-'));
    outputFile = join(directory, 'output');
    writeFileSync(outputFile, '');
    runLists = [NO_RUN];
    runReads = [];
    requestedPaths = [];

    server = createServer((request, response) => {
      const { pathname } = new URL(request.url, 'http://localhost');
      requestedPaths.push(pathname);
      let body;
      if (pathname === LIST_PATH) {
        const runs = nextAnswer(runLists);
        body = runs === null ? undefined : { workflow_runs: runs };
      }
      if (pathname === RUN_PATH) body = nextAnswer(runReads);
      response.writeHead(body ? 200 : 500, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(body ?? { message: 'Server Error' }));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    apiUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterEach(async () => {
    await new Promise(resolve => server.close(resolve));
    rmSync(directory, { recursive: true, force: true });
  });

  it('deploys a commit whose CI passed', async () => {
    runLists = [[apiRun()]];

    const { exitCode, log, output, pauses } = await runScript();

    expect(exitCode).toBe(0);
    expect(log).toContain(`The CI of develop passed on 58ff9ea: ${RUN_URL}`);
    expect(output).toBe(`sha=${SHA}\n`);
    expect(requestedPaths).toEqual([LIST_PATH]);
    expect(pauses).toEqual([]);
  });

  it('looks for the run again while GitHub lists none, then deploys the commit', async () => {
    runLists = [NO_RUN, NO_RUN, [apiRun()]];

    const { exitCode, log, output, pauses } = await runScript();

    expect(exitCode).toBe(0);
    expect(log).toContain(
      'No run of ci.yml on develop for 58ff9ea yet (lookup 1 of 10): looking again in 30 seconds',
    );
    expect(log).toContain(`The CI of develop passed on 58ff9ea: ${RUN_URL}`);
    expect(output).toBe(`sha=${SHA}\n`);
    expect(requestedPaths).toEqual([LIST_PATH, LIST_PATH, LIST_PATH]);
    expect(pauses).toEqual([LOOKUP_PAUSE, LOOKUP_PAUSE]);
  });

  it('waits for a run found at a later lookup while it is still going', async () => {
    runLists = [NO_RUN, [apiRun({ status: 'queued', conclusion: null })]];
    runReads = [apiRun({ status: 'in_progress', conclusion: null }), apiRun()];

    const { exitCode, output, pauses } = await runScript();

    expect(exitCode).toBe(0);
    expect(output).toBe(`sha=${SHA}\n`);
    expect(requestedPaths).toEqual([LIST_PATH, LIST_PATH, RUN_PATH, RUN_PATH]);
    expect(pauses).toEqual([LOOKUP_PAUSE, RUN_WAIT_PAUSE]);
  });

  it('waits for a CI still running, then deploys the commit once it passed', async () => {
    runLists = [[apiRun({ status: 'in_progress', conclusion: null })]];
    runReads = [apiRun()];

    const { exitCode, log, output } = await runScript();

    expect(exitCode).toBe(0);
    expect(log).toContain(`Waiting for the run still going on 58ff9ea (in_progress): ${RUN_URL}`);
    expect(output).toBe(`sha=${SHA}\n`);
    expect(requestedPaths).toEqual([LIST_PATH, RUN_PATH]);
  });

  it('fails with a warning when the CI that it waited for failed', async () => {
    runLists = [[apiRun({ status: 'queued', conclusion: null })]];
    runReads = [apiRun({ conclusion: 'failure' })];

    const { exitCode, log, output } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain(
      `::warning::Nothing deployed: a later scheduled run tries again, since the CI of develop did not pass on 58ff9ea (failure): ${RUN_URL}`,
    );
    expect(output).toBe('');
  });

  it('fails with a warning, without waiting, when the CI failed', async () => {
    runLists = [[apiRun({ conclusion: 'failure' })]];

    const { exitCode, log, output } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain('::warning::Nothing deployed: a later scheduled run tries again');
    expect(output).toBe('');
    expect(requestedPaths).toEqual([LIST_PATH]);
  });

  it('fails with a warning, without waiting, when the CI waits for approval', async () => {
    runLists = [[apiRun({ conclusion: 'action_required' })]];

    const { exitCode, log, output } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain(
      `::warning::Nothing deployed: a later scheduled run tries again, since the CI of develop is waiting for someone to approve it on 58ff9ea: ${RUN_URL}`,
    );
    expect(output).toBe('');
    expect(requestedPaths).toEqual([LIST_PATH]);
  });

  it('fails with a notice when GitHub lists no run for the commit after every lookup', async () => {
    const { exitCode, log, output, pauses } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain(
      '::notice::Nothing deployed: a later scheduled run tries again, since GitHub lists no run of the CI on develop for 58ff9ea.',
    );
    expect(log).toContain(
      'No run of ci.yml on develop for 58ff9ea yet (lookup 9 of 10): looking again in 30 seconds',
    );
    expect(output).toBe('');
    expect(requestedPaths).toEqual(Array(DEVELOP_RUN_LOOKUP_ATTEMPTS).fill(LIST_PATH));
    expect(pauses).toEqual(Array(DEVELOP_RUN_LOOKUP_ATTEMPTS - 1).fill(LOOKUP_PAUSE));
  });

  it('fails with an error when the API answers with an error', async () => {
    apiUrl = `${apiUrl}/missing`;

    const { exitCode, log, output } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain('::error::The GitHub API answered 500');
    expect(output).toBe('');
  });

  it('fails with an error, without looking again, when a later lookup fails', async () => {
    runLists = [NO_RUN, null, [apiRun()]];

    const { exitCode, log, output, pauses } = await runScript();

    expect(exitCode).toBe(1);
    expect(log).toContain('::error::The GitHub API answered 500');
    expect(output).toBe('');
    expect(requestedPaths).toEqual([LIST_PATH, LIST_PATH]);
    expect(pauses).toEqual([LOOKUP_PAUSE]);
  });

  it.each(['', '58ff9ea'])('fails without asking the API for the commit %o', async sha => {
    const { exitCode, log, output } = await runScript({ sha });

    expect(exitCode).toBe(1);
    expect(log).toContain(`::error::Invalid commit "${sha}"`);
    expect(output).toBe('');
    expect(requestedPaths).toEqual([]);
  });
});
