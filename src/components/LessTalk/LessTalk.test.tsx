import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LessTalk from './LessTalk';

const navigate = vi.fn();

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
}));

const openVideo = async () => {
  const user = userEvent.setup();
  render(<LessTalk />);
  await user.click(screen.getByRole('button', { name: 'lesstalk.playVideo' }));
  return user;
};

describe('LessTalk', () => {
  beforeEach(() => {
    navigate.mockClear();
  });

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

  it('navigates to the lesstalk page from the read more button', async () => {
    const user = userEvent.setup();
    render(<LessTalk />);

    await user.click(screen.getByRole('button', { name: 'lesstalk.button' }));

    expect(navigate).toHaveBeenCalledWith('/lesstalk');
  });
});
