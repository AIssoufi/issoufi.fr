import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Runs the trees step of deploy-production.yml against a local bare repository standing for GitHub

const WORKFLOW = readFileSync('.github/workflows/deploy-production.yml', 'utf8');

/** The shell that GitHub Actions runs a `run` step with on Linux. */
const STEP_SHELL = ['--noprofile', '--norc', '-eo', 'pipefail', '-c'];

/**
 * The script of the step whose `id` is given, as the `run: |` block that follows it writes it,
 * without the indentation of the block.
 */
const getStepScript = id => {
  const lines = WORKFLOW.split('\n');
  const stepIndex = lines.findIndex(line => line.trim() === `- id: ${id}`);
  if (stepIndex === -1) throw new Error(`No step with the id "${id}" in deploy-production.yml`);
  const runIndex = lines.findIndex((line, index) => index > stepIndex && line.trim() === 'run: |');
  const blockLines = [];
  for (const line of lines.slice(runIndex + 1)) {
    const isInBlock = line.trim() === '' || line.search(/\S/) > lines[runIndex].search(/\S/);
    if (!isInBlock) break;
    blockLines.push(line);
  }
  const indent = Math.min(...blockLines.filter(line => line.trim()).map(line => line.search(/\S/)));
  return blockLines.map(line => line.slice(indent)).join('\n');
};

/**
 * The environment of the git commands: the variables of a git hook that runs the tests, such as
 * GIT_DIR, and the configuration of the machine (commit signing) would reach the test repositories.
 */
const GIT_ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))),
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

const git = ({ cwd, args }) =>
  execFileSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8' }).trim();

/**
 * The URL of the bare repository standing for GitHub, as the other repositories name it. Being
 * relative, git reads it from the root of the repository it runs in, so a copy of the template
 * pushes to and fetches from its own copy of the bare repository.
 */
const ORIGIN_URL = '../origin.git';

/** Commits a change in a repository and returns its SHA. */
const commit = ({ repository, message }) => {
  writeFileSync(join(repository, 'file.txt'), message);
  git({ cwd: repository, args: ['add', '--all'] });
  git({ cwd: repository, args: ['commit', '--message', message] });
  return git({ cwd: repository, args: ['rev-parse', 'HEAD'] });
};

/**
 * Creates in the directory the repositories that every test starts from: a bare repository
 * standing for GitHub, whose develop and main hold a first commit, the working repository that
 * pushed it, and the repository of the runner, which has fetched nothing yet.
 */
const createRepositories = directory => {
  const origin = join(directory, 'origin.git');
  const work = join(directory, 'work');
  const runner = join(directory, 'runner');
  writeFileSync(join(directory, 'output'), '');
  git({
    cwd: directory,
    args: ['init', '--quiet', '--bare', '--initial-branch=develop', origin],
  });
  for (const repository of [work, runner]) {
    git({ cwd: directory, args: ['init', '--quiet', '--initial-branch=develop', repository] });
    git({ cwd: repository, args: ['remote', 'add', 'origin', ORIGIN_URL] });
  }
  // Each commit, merge, fetch and push would start a maintenance, a sixth of the git processes of
  // the tests, which repositories this small never need. It is set in the repositories, since git
  // gives the side that receives a push none of the configuration of the environment
  for (const repository of [origin, work, runner]) {
    git({ cwd: repository, args: ['config', 'maintenance.auto', 'false'] });
  }
  commit({ repository: work, message: 'feat: first change' });
  git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop', 'HEAD:main'] });
};

// The repositories are created once and copied for each test: creating them in every test took
// a third of its git commands, enough to pass the timeout when the whole suite loads the machine
describe('the trees step of deploy-production.yml', () => {
  let template;
  let directory;
  let work;
  let runner;
  let outputFile;

  /**
   * Fetches the branches into the runner as actions/checkout does, then sets origin/develop to
   * the commit that started the run, as its forced fetch of github.sha does.
   */
  const checkOut = triggerSha => {
    git({
      cwd: runner,
      args: ['fetch', '--quiet', '--no-tags', 'origin', '+refs/heads/*:refs/remotes/origin/*'],
    });
    git({ cwd: runner, args: ['update-ref', 'refs/remotes/origin/develop', triggerSha] });
  };

  /** Merges develop into main as the promote job does, so that both hold the same tree. */
  const deployDevelop = () => {
    git({ cwd: work, args: ['checkout', '--quiet', '-b', 'main', 'origin/main'] });
    git({ cwd: work, args: ['merge', '--quiet', '--no-ff', '--no-edit', 'develop'] });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:main'] });
  };

  /** Runs the step in the runner and returns what it printed. */
  const runStep = () =>
    execFileSync('bash', [...STEP_SHELL, getStepScript('trees')], {
      cwd: runner,
      env: { ...GIT_ENV, GITHUB_OUTPUT: outputFile },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

  beforeAll(() => {
    template = mkdtempSync(join(tmpdir(), 'deploy-production-template-'));
    createRepositories(template);
  });

  afterAll(() => {
    rmSync(template, { recursive: true, force: true });
  });

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'deploy-production-'));
    cpSync(template, directory, { recursive: true });
    work = join(directory, 'work');
    runner = join(directory, 'runner');
    outputFile = join(directory, 'output');
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('deploys the release that the release job merged after the run started', () => {
    const triggerSha = commit({ repository: work, message: 'feat: second change' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });
    checkOut(triggerSha);
    const releaseSha = commit({ repository: work, message: 'chore: release 1.3.0' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });

    runStep();

    expect(readFileSync(outputFile, 'utf8')).toBe(`sha=${releaseSha}\n`);
  });

  it('deploys the tip of develop when no release was merged', () => {
    const triggerSha = commit({ repository: work, message: 'feat: second change' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });
    checkOut(triggerSha);

    runStep();

    expect(readFileSync(outputFile, 'utf8')).toBe(`sha=${triggerSha}\n`);
  });

  it('deploys the release merged after the run started, when main held develop until then', () => {
    const triggerSha = commit({ repository: work, message: 'feat: second change' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });
    deployDevelop();
    checkOut(triggerSha);
    git({ cwd: work, args: ['checkout', '--quiet', 'develop'] });
    const releaseSha = commit({ repository: work, message: 'chore: release 1.3.0' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });

    runStep();

    expect(readFileSync(outputFile, 'utf8')).toBe(`sha=${releaseSha}\n`);
  });

  it('deploys nothing when main already holds the content of develop', () => {
    const triggerSha = commit({ repository: work, message: 'feat: second change' });
    git({ cwd: work, args: ['push', '--quiet', 'origin', 'HEAD:develop'] });
    deployDevelop();
    checkOut(triggerSha);

    const log = runStep();

    expect(readFileSync(outputFile, 'utf8')).toBe('');
    expect(log).toContain(
      '::notice::Nothing to deploy: main already holds the content of develop.',
    );
  });
});
