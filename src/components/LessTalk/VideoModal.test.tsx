import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import VideoModal from './VideoModal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// the play button of the "Less talk" section
function Page() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>play</button>
      {isOpen && <VideoModal onClose={() => setIsOpen(false)} />}
    </>
  );
}

const openVideo = async () => {
  const user = userEvent.setup();
  render(<Page />);
  await user.click(screen.getByRole('button', { name: 'play' }));
  return user;
};

describe('VideoModal', () => {
  it('moves focus to the dialog when it opens', async () => {
    await openVideo();

    expect(screen.getByRole('dialog', { name: 'lesstalk.playVideo' })).toHaveFocus();
  });

  it('keeps Tab between the close button and the YouTube link', async () => {
    const user = await openVideo();
    const close = screen.getByRole('button', { name: 'common.close' });
    const link = screen.getByRole('link', { name: 'lesstalk.watchOnYoutube' });

    link.focus();
    await user.tab();
    expect(close).toHaveFocus();

    await user.tab({ shift: true });
    expect(link).toHaveFocus();
  });

  it('has the player between them: keys pressed inside it never reach our page', async () => {
    await openVideo();

    const order = [...screen.getByRole('dialog').querySelectorAll('button, iframe, a')];
    expect(order.map((el) => el.tagName)).toEqual(['BUTTON', 'IFRAME', 'A']);
  });

  it('returns focus to the play button after Escape', async () => {
    const user = await openVideo();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'play' })).toHaveFocus();
  });

  it('closes on a click outside the video, but not inside it', async () => {
    const user = await openVideo();

    await user.click(screen.getByRole('status'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
