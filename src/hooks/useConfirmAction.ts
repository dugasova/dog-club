import { useEffect, useRef, useState } from 'react';

/**
 * Two-step async action: start() asks for confirmation, confirm() runs the action.
 * On success the confirmation closes; on failure it stays open with hasError so the user can retry.
 */
export function useConfirmAction(action: () => Promise<void>) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // the button that opened the confirmation disappears, so move focus to the safe choice
  useEffect(() => {
    if (isConfirming) cancelButtonRef.current?.focus();
  }, [isConfirming]);

  const start = () => {
    setIsConfirming(true);
    setHasError(false);
  };

  const cancel = () => {
    setIsConfirming(false);
    setHasError(false);
  };

  const confirm = async () => {
    setIsPending(true);
    setHasError(false);
    try {
      await action();
      setIsConfirming(false);
    } catch (e) {
      console.error(e);
      setHasError(true);
    } finally {
      setIsPending(false);
    }
  };

  return { isConfirming, isPending, hasError, cancelButtonRef, start, cancel, confirm };
}
