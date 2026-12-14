import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Modal from './Modal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('Modal', () => {
  it('renders its children', () => {
    render(
      <Modal handleClick={vi.fn()}>
        <p>Modal body</p>
      </Modal>,
    );

    expect(screen.getByText('Modal body')).toBeInTheDocument();
  });
  it('calls handleClick when Escape is pressed', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal handleClick={handleClick}>
        <p>content</p>
      </Modal>,
    );

    await user.keyboard('{Escape}');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('calls handleClick when the backdrop overlay is clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Modal handleClick={handleClick}>
        <p>Modal body</p>
      </Modal>,
    );

    await user.click(container.querySelector('.modal')!);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call handleClick when clicking inside the modal content', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal handleClick={handleClick}>
        <p>Modal body</p>
      </Modal>,
    );

    await user.click(screen.getByText('Modal body'));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('calls handleClick when the close button is clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal handleClick={handleClick}>
        <p>Modal body</p>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: 'common.close' }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('appends the optional backdrop class name', () => {
    const { container } = render(
      <Modal handleClick={vi.fn()} backdropClassName="contact-modal-backdrop">
        <p>Modal body</p>
      </Modal>,
    );

    expect(container.querySelector('.modal-backdrop')).toHaveClass('contact-modal-backdrop');
  });

  it('is named by the element passed in labelledBy', () => {
    render(
      <Modal handleClick={vi.fn()} labelledBy="test-title">
        <h2 id="test-title">Contact us</h2>
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Contact us' })).toBeInTheDocument();
  });

  it('has no aria-labelledby when labelledBy is not given', () => {
    render(
      <Modal handleClick={vi.fn()}>
        <p>Modal body</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-labelledby');
  });

  it('uses type="button" for the close button', () => {
    render(
      <Modal handleClick={vi.fn()}>
        <p>Modal body</p>
      </Modal>,
    );

    expect(screen.getByRole('button', { name: 'common.close' })).toHaveAttribute('type', 'button');
  });

  describe('focus and page scroll', () => {
    // a button that opens the modal, like "Contact Us" in the header
    function Harness() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button onClick={() => setIsOpen(true)}>open</button>
          {isOpen && (
            <Modal handleClick={() => setIsOpen(false)}>
              <p>Modal body</p>
            </Modal>
          )}
        </>
      );
    }

    afterEach(() => {
      document.body.style.overflow = '';
    });

    it('moves focus to the dialog when it opens', async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(screen.getByRole('button', { name: 'open' }));

      expect(screen.getByRole('dialog')).toHaveFocus();
    });

    it('returns focus to the button that opened it after closing', async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const opener = screen.getByRole('button', { name: 'open' });

      await user.click(opener);
      await user.keyboard('{Escape}');

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(opener).toHaveFocus();
    });

    it('locks page scroll while open and restores the previous value after closing', async () => {
      document.body.style.overflow = 'scroll';
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(screen.getByRole('button', { name: 'open' }));
      expect(document.body.style.overflow).toBe('hidden');

      await user.click(screen.getByRole('button', { name: 'common.close' }));
      expect(document.body.style.overflow).toBe('scroll');
    });

    it('restores page scroll when it unmounts without being closed (e.g. on navigation)', async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Harness />);

      await user.click(screen.getByRole('button', { name: 'open' }));
      unmount();

      expect(document.body.style.overflow).toBe('');
    });
  });
});
