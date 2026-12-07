const AUTH_ERROR_KEYS: Record<string, string> = {
  'auth/email-already-in-use': 'auth.errors.emailInUse',
  'auth/weak-password': 'auth.errors.weakPassword',
  'auth/invalid-email': 'auth.errors.invalidEmail',
  'auth/invalid-credential': 'auth.errors.invalidCredential',
  'auth/too-many-requests': 'auth.errors.tooManyRequests',
  'auth/network-request-failed': 'auth.errors.network',
};

export function authErrorKey(err: unknown): string {
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof err.code === 'string' &&
    Object.hasOwn(AUTH_ERROR_KEYS, err.code)
  ) {
    return AUTH_ERROR_KEYS[err.code];
  }

  return 'auth.errors.default';
}
