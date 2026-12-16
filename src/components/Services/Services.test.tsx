import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import en from '@/locales/en/translation.json';
import uk from '@/locales/uk/translation.json';

import Services from './Services';

// real translations: the modal has to follow a language change
const renderServices = (isPage = false) =>
  render(
    <MemoryRouter>
      <Services isPage={isPage} />
    </MemoryRouter>,
  );

// jsdom renders both the mobile slider and the tablet+ grid; use the grid
const gridCard = (name: string) => within(screen.getByRole('list')).getByRole('button', { name });

describe('Services', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('en'));
  });

  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  describe('page vs Home section', () => {
    it('on Home: the title is an h2 and "More services" links to the page', () => {
      renderServices();

      expect(screen.getByRole('heading', { level: 2, name: en.menu.services })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: en.services.moreServices })).toHaveAttribute(
        'href',
        '/services',
      );
    });

    it('on /services: the title is the page h1 and there is no link to itself', () => {
      renderServices(true);

      expect(screen.getByRole('heading', { level: 1, name: en.menu.services })).toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: en.services.moreServices }),
      ).not.toBeInTheDocument();
    });
  });

  it('shows the four services as buttons with decorative icons', () => {
    const { container } = renderServices();

    for (const name of ['Grooming', 'Nutrition', 'Training', 'Bathing']) {
      expect(gridCard(name)).toBeInTheDocument();
    }
    container
      .querySelectorAll('.services-card_image')
      .forEach((img) => expect(img).toHaveAttribute('alt', ''));
  });

  describe('modal', () => {
    it('is named after the chosen service and shows its description', async () => {
      const user = userEvent.setup();
      renderServices();

      await user.click(gridCard(en.serviceItems.training.title));

      const dialog = screen.getByRole('dialog', { name: en.serviceItems.training.title });
      expect(dialog).toHaveTextContent(en.serviceItems.training.description.split('\n')[0]);
    });

    it('follows a language change while it is open', async () => {
      const user = userEvent.setup();
      renderServices();
      await user.click(gridCard(en.serviceItems.grooming.title));

      await act(() => i18n.changeLanguage('uk'));

      const dialog = screen.getByRole('dialog', { name: uk.serviceItems.grooming.title });
      expect(dialog).toHaveTextContent(uk.serviceItems.grooming.description.split('\n')[0]);
    });

    it('opens from the mobile slider too', async () => {
      const user = userEvent.setup();
      const { container } = renderServices();
      const slider = container.querySelector('.service-slider') as HTMLElement;

      await user.click(within(slider).getByRole('button', { name: en.serviceItems.bathing.title }));

      expect(
        screen.getByRole('dialog', { name: en.serviceItems.bathing.title }),
      ).toBeInTheDocument();
    });

    it('closes with Escape', async () => {
      const user = userEvent.setup();
      renderServices();
      await user.click(gridCard(en.serviceItems.nutrition.title));

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
