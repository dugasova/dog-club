import { act, renderHook } from '@testing-library/react';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import { usePageTitle } from './usePageTitle';

describe('usePageTitle', () => {
  beforeEach(async () => {
    document.title = '';
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('names the tab after the page and the site', () => {
    renderHook(() => usePageTitle('pageTitles.services'));

    expect(document.title).toBe(`${en.pageTitles.services} — Dog Club`);
  });

  it('uses only the site name on the home page', () => {
    renderHook(() => usePageTitle());

    expect(document.title).toBe('Dog Club');
  });

  it('translates the tab title when the language changes', async () => {
    renderHook(() => usePageTitle('pageTitles.services'));

    await act(() => i18n.changeLanguage('uk'));

    expect(document.title).toBe(`${uk.pageTitles.services} — Dog Club`);
  });

  it('changes the tab title when another page opens', () => {
    const { rerender } = renderHook(({ key }) => usePageTitle(key), {
      initialProps: { key: 'pageTitles.services' },
    });

    rerender({ key: 'pageTitles.contact' });

    expect(document.title).toBe(`${en.pageTitles.contact} — Dog Club`);
  });

  it('has a tab title for every page in both languages', () => {
    expect(Object.keys(uk.pageTitles).sort()).toEqual(Object.keys(en.pageTitles).sort());
    for (const title of [...Object.values(en.pageTitles), ...Object.values(uk.pageTitles)]) {
      // a stray character like "Log in`" would show up in every tab
      expect(title).toMatch(/^[\p{L} ]+$/u);
    }
  });
});
