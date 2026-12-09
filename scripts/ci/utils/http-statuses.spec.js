import { REDIRECT_STATUSES } from '../constants/http.mjs';
import { isRedirectStatus } from './http-statuses.mjs';

describe('isRedirectStatus', () => {
  it.each(REDIRECT_STATUSES)('accepts the redirect status %o', status => {
    expect(isRedirectStatus(status)).toBe(true);
  });

  it.each([200, 204, 300, 304, 305, 306, 309, 400, 404, 500, 0, -301, 301.5])(
    'rejects the status %o, which is no redirect',
    status => {
      expect(isRedirectStatus(status)).toBe(false);
    },
  );

  it.each([undefined, null, NaN, Infinity, '301', '', true, [301], { status: 301 }])(
    'rejects %o, which is no status',
    value => {
      expect(isRedirectStatus(value)).toBe(false);
    },
  );
});
