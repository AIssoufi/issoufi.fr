import { expect, test } from '@playwright/test';

import { LANGUAGES } from '../src/i18n/constants.ts';
import { PAGES } from '../src/utils/pages.ts';
import { SECURITY_HEADERS } from '../vite/constants/headers.ts';
import { PAGE_SELECTOR } from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { watchPolicyViolations } from './securityPolicy.ts';
import { getCheckedRoutes, isSecurityPolicyMessage } from './utils.ts';

// Cloudflare Pages and vite preview send the same security headers (SECURITY_HEADERS): every
// page must work under its Content Security Policy, which blocks what the site does not serve
for (const language of LANGUAGES) {
  test.describe(`in ${language}`, () => {
    for (const route of getCheckedRoutes({ pages: PAGES, language })) {
      test(`${route} is served with the security headers, and breaks none of its policies`, async ({
        page,
      }) => {
        const violations = await watchPolicyViolations(page);
        const policyMessages: string[] = [];
        page.on('console', message => {
          if (isSecurityPolicyMessage(message.text())) policyMessages.push(message.text());
        });

        const response = await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        // The pages loaded lazily request their chunk, then their images, once the header shows
        await expect(page.locator(PAGE_SELECTOR)).toBeVisible();
        await page.evaluate(waitForPageContent);

        const headers = response?.headers() ?? {};
        Object.entries(SECURITY_HEADERS).forEach(([name, value]) => {
          // Playwright gives the names of the headers in lower case
          expect(headers[name.toLowerCase()], name).toBe(value);
        });
        expect(violations, 'securitypolicyviolation events').toEqual([]);
        expect(policyMessages, 'security policy messages in the console').toEqual([]);
      });
    }
  });
}
