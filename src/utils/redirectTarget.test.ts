import { describe, expect, it } from 'vitest';

import { redirectTarget } from './redirectTarget';

describe('redirectTarget', () => {
  it('returns the page the user came from', () => {
    expect(redirectTarget({ from: '/basket' })).toBe('/basket');
  });

  it('keeps nested paths', () => {
    expect(redirectTarget({ from: '/services/grooming' })).toBe('/services/grooming');
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['an empty object', {}],
    ['a non-string from', { from: 42 }],
    ['a plain string', '/basket'],
  ])('falls back to /account for %s', (_, state) => {
    expect(redirectTarget(state)).toBe('/account');
  });

  it.each([
    ['a full URL', 'https://evil.com'],
    ['a protocol-relative URL', '//evil.com'],
    ['a relative path', 'basket'],
    ['an empty string', ''],
  ])('ignores %s', (_, from) => {
    expect(redirectTarget({ from })).toBe('/account');
  });

  it.each([['/login'], ['/signup']])('does not send the user back to %s', (from) => {
    expect(redirectTarget({ from })).toBe('/account');
  });

  it('uses a custom fallback', () => {
    expect(redirectTarget(null, '/')).toBe('/');
    expect(redirectTarget({ from: '/basket' }, '/')).toBe('/basket');
  });
});
