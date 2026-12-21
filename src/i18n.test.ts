import { act } from '@testing-library/react';
import { afterAll, describe, expect, it } from 'vitest';

import i18n from './i18n';

describe('page language', () => {
  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('is set on <html> as soon as the translations start', () => {
    expect(document.documentElement.lang).toBe(i18n.resolvedLanguage);
  });

  it('follows the language of the site', async () => {
    await act(() => i18n.changeLanguage('uk'));
    expect(document.documentElement.lang).toBe('uk');

    await act(() => i18n.changeLanguage('en'));
    expect(document.documentElement.lang).toBe('en');
  });

  it('uses the language we have translations for, not the regional one the browser reports', async () => {
    await act(() => i18n.changeLanguage('uk-UA'));

    expect(document.documentElement.lang).toBe('uk');
  });
});
