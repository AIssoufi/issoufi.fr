import { REPORT_POLICY_VIOLATION_FUNCTION } from './constants.ts';
import { reportPolicyViolations, watchPolicyViolations } from './securityPolicy.ts';

/** A violation, as a page reports a stylesheet of another origin that its policy blocked. */
const VIOLATION = {
  directive: 'style-src-elem',
  blockedUri: 'https://fonts.googleapis.com/css2',
  sourceFile: 'http://localhost/',
  lineNumber: 12,
};

describe('reportPolicyViolations', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports each violation of the document to the function of the test', () => {
    const report = vi.fn();
    vi.stubGlobal('reportForSpec', report);
    reportPolicyViolations('reportForSpec');
    const event = Object.assign(new Event('securitypolicyviolation'), {
      effectiveDirective: VIOLATION.directive,
      blockedURI: VIOLATION.blockedUri,
      sourceFile: VIOLATION.sourceFile,
      lineNumber: VIOLATION.lineNumber,
    });

    document.dispatchEvent(event);

    expect(report).toHaveBeenCalledExactlyOnceWith(VIOLATION);
  });
});

describe('watchPolicyViolations', () => {
  it('collects the violations that the page reports, from before it opens', async () => {
    const exposeFunction = vi.fn();
    const addInitScript = vi.fn();

    const violations = await watchPolicyViolations({ exposeFunction, addInitScript } as never);

    expect(violations).toEqual([]);
    expect(addInitScript).toHaveBeenCalledExactlyOnceWith(
      reportPolicyViolations,
      REPORT_POLICY_VIOLATION_FUNCTION,
    );
    const [name, report] = exposeFunction.mock.calls[0];
    expect(name).toBe(REPORT_POLICY_VIOLATION_FUNCTION);
    report(VIOLATION);
    expect(violations).toEqual([VIOLATION]);
  });

  it('rejects with the error of the page, as when the function is exposed twice', async () => {
    const error = new Error('Function "reportSecurityPolicyViolation" has been already registered');
    const exposeFunction = vi.fn().mockRejectedValue(error);

    await expect(
      watchPolicyViolations({ exposeFunction, addInitScript: vi.fn() } as never),
    ).rejects.toBe(error);
  });
});
