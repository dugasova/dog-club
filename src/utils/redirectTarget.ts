const AUTH_PAGES = ['/login', '/signup'];

export function redirectTarget(state: unknown, fallback = '/account'): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string' &&
    state.from.startsWith('/') &&
    !state.from.startsWith('//') &&
    !AUTH_PAGES.includes(state.from)
  ) {
    return state.from;
  }

  return fallback;
}
