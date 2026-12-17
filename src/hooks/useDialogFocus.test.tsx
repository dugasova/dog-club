import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, useRef, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { useDialogFocus } from './useDialogFocus';

function Dialog({ children }: { children?: ReactNode }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef);
  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog">
      {children}
    </div>
  );
}

function DialogWithInitialFocus() {
  const dialogRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLButtonElement>(null);
  useDialogFocus(dialogRef, secondRef);
  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog">
      <button>first</button>
      <button ref={secondRef}>second</button>
    </div>
  );
}

// buttons before and after the dialog: without the hook, Tab would reach them
const renderOnPage = (dialog: ReactNode) => {
  render(
    <>
      <button>before</button>
      {dialog}
      <button>after</button>
    </>,
  );
  return userEvent.setup();
};

const button = (name: string) => screen.getByRole('button', { name });

describe('useDialogFocus', () => {
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('focuses the dialog on open', () => {
    renderOnPage(<Dialog />);

    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('focuses the given element on open instead of the dialog', () => {
    renderOnPage(<DialogWithInitialFocus />);

    expect(button('second')).toHaveFocus();
  });

  it('returns focus and page scroll when the dialog closes', async () => {
    function Page() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button onClick={() => setIsOpen(true)}>open</button>
          {isOpen && (
            <Dialog>
              <button onClick={() => setIsOpen(false)}>close</button>
            </Dialog>
          )}
        </>
      );
    }
    document.body.style.overflow = 'scroll';
    const user = userEvent.setup();
    render(<Page />);

    await user.click(button('open'));
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(button('close'));
    expect(button('open')).toHaveFocus();
    expect(document.body.style.overflow).toBe('scroll');
  });

  describe('Tab', () => {
    const content = (
      <Dialog>
        <button>first</button>
        <input aria-label="middle" />
        <button>last</button>
      </Dialog>
    );

    it('goes through the dialog in order and wraps from the last element to the first', async () => {
      const user = renderOnPage(content);

      await user.tab();
      expect(button('first')).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('textbox', { name: 'middle' })).toHaveFocus();
      await user.tab();
      expect(button('last')).toHaveFocus();
      await user.tab();
      expect(button('first')).toHaveFocus();
    });

    it('wraps back to the last element with Shift+Tab, from the dialog and from the first element', async () => {
      const user = renderOnPage(content);

      await user.tab({ shift: true });
      expect(button('last')).toHaveFocus();

      button('first').focus();
      await user.tab({ shift: true });
      expect(button('last')).toHaveFocus();
    });

    it('brings focus back when it has left the dialog', async () => {
      const user = renderOnPage(content);

      // Tab alone would go from "before" to "first" anyway, so start from "after"
      button('after').focus();
      await user.tab();
      expect(button('first')).toHaveFocus();

      button('before').focus();
      await user.tab({ shift: true });
      expect(button('last')).toHaveFocus();
    });

    it('skips disabled elements, also when they become disabled while the dialog is open', async () => {
      const user = renderOnPage(content);
      // what a submit button does while the form is being sent
      (button('last') as HTMLButtonElement).disabled = true;

      screen.getByRole('textbox', { name: 'middle' }).focus();
      await user.tab();

      expect(button('first')).toHaveFocus();
    });

    it('keeps focus on a dialog that has nothing to focus', async () => {
      const user = renderOnPage(<Dialog>text only</Dialog>);

      await user.tab();
      expect(screen.getByRole('dialog')).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole('dialog')).toHaveFocus();
    });

    it('leaves Tab alone after the dialog closes', async () => {
      const { rerender } = render(
        <>
          {content}
          <button>one</button>
          <button>two</button>
        </>,
      );
      rerender(
        <>
          {null}
          <button>one</button>
          <button>two</button>
        </>,
      );
      const user = userEvent.setup();

      button('one').focus();
      await user.tab();

      expect(button('two')).toHaveFocus();
    });
  });
});
