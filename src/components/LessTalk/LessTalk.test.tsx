import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import LessTalk from './LessTalk';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// a real router, so the "Explore more" link really changes the page
const renderSection = () => {
  const router = createMemoryRouter([
    { path: '/', element: <LessTalk /> },
    { path: '/lesstalk', element: <p>lesstalk page</p> },
  ]);
  render(<RouterProvider router={router} />);
  return router;
};

const openVideo = async () => {
  const user = userEvent.setup();
  renderSection();
  await user.click(screen.getByRole('button', { name: 'lesstalk.playVideo' }));
  return user;
};

describe('LessTalk', () => {
  it('opens the video in a dialog when the play button is clicked', async () => {
    await openVideo();

    expect(screen.getByRole('dialog', { name: 'lesstalk.playVideo' })).toBeInTheDocument();
    expect(screen.getByTitle('Dog club video')).toBeInTheDocument();
  });

  it('shows a loading message and a direct YouTube link with the video', async () => {
    await openVideo();

    expect(screen.getByRole('status')).toHaveTextContent('common.loading');
    expect(screen.getByRole('link', { name: 'lesstalk.watchOnYoutube' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=nYMRS24mATg',
    );
  });

  it('closes the video with the close button', async () => {
    const user = await openVideo();

    await user.click(screen.getByRole('button', { name: 'common.close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the video with the Escape key', async () => {
    const user = await openVideo();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('links to the lesstalk page with "Explore more"', async () => {
    const user = userEvent.setup();
    const router = renderSection();

    const link = screen.getByRole('link', { name: 'lesstalk.button' });
    expect(link).toHaveAttribute('href', '/lesstalk');

    await user.click(link);
    expect(router.state.location.pathname).toBe('/lesstalk');
    expect(screen.getByText('lesstalk page')).toBeInTheDocument();
  });
});
