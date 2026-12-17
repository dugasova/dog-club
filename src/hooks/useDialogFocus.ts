import { type RefObject, useEffect } from 'react';

export function useDialogFocus(
  dialogRef: RefObject<HTMLElement | null>,
  // what to focus on open; the dialog itself by default
  initialFocusRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    // remember what opened the dialog, so focus can go back there on close
    const opener = document.activeElement as HTMLElement | null;
    (initialFocusRef?.current ?? dialogRef.current)?.focus();

    // the page behind the dialog shouldn't scroll
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [dialogRef, initialFocusRef]);
}
