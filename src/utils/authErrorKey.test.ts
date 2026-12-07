import { describe, expect, it } from 'vitest';

import { authErrorKey } from './authErrorKey';

describe('authErrorKey', () => {
  it.each([
    ['auth/email-already-in-use', 'auth.errors.emailInUse'],
    ['auth/weak-password', 'auth.errors.weakPassword'],
    ['auth/invalid-email', 'auth.errors.invalidEmail'],
    ['auth/invalid-credential', 'auth.errors.invalidCredential'],
    ['auth/too-many-requests', 'auth.errors.tooManyRequests'],
    ['auth/network-request-failed', 'auth.errors.network'],
  ])('maps %s to %s', (code, key) => {
    expect(authErrorKey({ code })).toBe(key);
  });

  it('falls back to the default key for an unknown code', () => {
    expect(authErrorKey({ code: 'auth/something-new' })).toBe('auth.errors.default');
  });

  it('ignores codes that only exist on the object prototype', () => {
    expect(authErrorKey({ code: 'toString' })).toBe('auth.errors.default');
  });

  it('falls back to the default key when there is no string code', () => {
    expect(authErrorKey(new Error('boom'))).toBe('auth.errors.default');
    expect(authErrorKey({ code: 400 })).toBe('auth.errors.default');
  });

  it.each([['just a string'], [null], [undefined]])(
    'falls back to the default key for %s',
    (value) => {
      expect(authErrorKey(value)).toBe('auth.errors.default');
    },
  );
});
