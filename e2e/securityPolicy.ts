import type { Page } from '@playwright/test';

import { REPORT_POLICY_VIOLATION_FUNCTION } from './constants.ts';

/** What a page reports of a resource or inline code that its Content Security Policy blocked. */
export interface PolicyViolation {
  /** Directive that blocked it, e.g. `img-src`. */
  directive: string;
  /** URL of the resource, or `inline` or `eval` for code written in the page. */
  blockedUri: string;
  /** File of the code that tried to load or run it, or `''` when the browser does not know it. */
  sourceFile: string;
  /** Line of that code in its file, or `0` when the browser does not know it. */
  lineNumber: number;
}

/** Part of a Playwright page that {@link watchPolicyViolations} uses. */
type WatchedPage = Pick<Page, 'exposeFunction' | 'addInitScript'>;

/**
 * Runs in the page, before its own scripts: reports each `securitypolicyviolation` event of the
 * document to the function that the test exposed under this name.
 *
 * @param functionName - Name of the function on `window`, {@link REPORT_POLICY_VIOLATION_FUNCTION}.
 *
 * @example
 * await page.addInitScript(reportPolicyViolations, REPORT_POLICY_VIOLATION_FUNCTION);
 */
export const reportPolicyViolations = (functionName: string) => {
  document.addEventListener('securitypolicyviolation', event => {
    const report = Reflect.get(window, functionName);
    report({
      directive: event.effectiveDirective,
      blockedUri: event.blockedURI,
      sourceFile: event.sourceFile,
      lineNumber: event.lineNumber,
    });
  });
};

/**
 * Collects what the Content Security Policy of a page blocks, from its `securitypolicyviolation`
 * events. Call it before the page opens.
 *
 * @param page - Page of the test.
 * @returns The list of the violations, which grows as the page reports them: empty while the page
 * breaks none of its policies.
 *
 * @example
 * const violations = await watchPolicyViolations(page);
 * await page.goto('/');
 * expect(violations).toEqual([]);
 */
export const watchPolicyViolations = async (page: WatchedPage): Promise<PolicyViolation[]> => {
  const violations: PolicyViolation[] = [];
  await page.exposeFunction(REPORT_POLICY_VIOLATION_FUNCTION, (violation: PolicyViolation) =>
    violations.push(violation),
  );
  // An init script comes through the DevTools protocol, which the policy does not block, and runs
  // before the scripts of the page
  await page.addInitScript(reportPolicyViolations, REPORT_POLICY_VIOLATION_FUNCTION);
  return violations;
};
