import { act, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useConfirmAction } from './useConfirmAction';

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('useConfirmAction', () => {
  it('starts closed, idle and without an error', () => {
    const { result } = renderHook(() => useConfirmAction(vi.fn()));

    expect(result.current.isConfirming).toBe(false);
    expect(result.current.isPending).toBe(false);
    expect(result.current.hasError).toBe(false);
  });

  it('opens the confirmation on start without running the action', () => {
    const action = vi.fn();
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.start());

    expect(result.current.isConfirming).toBe(true);
    expect(action).not.toHaveBeenCalled();
  });

  it('closes the confirmation on cancel without running the action', () => {
    const action = vi.fn();
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.start());
    act(() => result.current.cancel());

    expect(result.current.isConfirming).toBe(false);
    expect(action).not.toHaveBeenCalled();
  });

  it('is pending while the action runs and closes after it succeeds', async () => {
    let finish!: () => void;
    const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.start());
    let confirming!: Promise<void>;
    act(() => {
      confirming = result.current.confirm();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.isPending).toBe(true);

    await act(async () => {
      finish();
      await confirming;
    });

    expect(result.current.isPending).toBe(false);
    expect(result.current.isConfirming).toBe(false);
    expect(result.current.hasError).toBe(false);
  });

  it('keeps the confirmation open with an error when the action fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() =>
      useConfirmAction(vi.fn().mockRejectedValue(new Error('network'))),
    );

    act(() => result.current.start());
    await act(() => result.current.confirm());

    expect(result.current.isConfirming).toBe(true);
    expect(result.current.isPending).toBe(false);
    expect(result.current.hasError).toBe(true);
    expect(console.error).toHaveBeenCalled();
  });

  it('clears the error when the confirmation is cancelled or started again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() =>
      useConfirmAction(vi.fn().mockRejectedValue(new Error('network'))),
    );

    act(() => result.current.start());
    await act(() => result.current.confirm());
    act(() => result.current.cancel());
    expect(result.current.hasError).toBe(false);

    await act(() => result.current.confirm());
    act(() => result.current.start());
    expect(result.current.hasError).toBe(false);
  });

  it('moves focus to the element behind cancelButtonRef when the confirmation opens', () => {
    function Harness() {
      const { isConfirming, cancelButtonRef, start } = useConfirmAction(vi.fn());
      return isConfirming ? (
        <button ref={cancelButtonRef}>cancel</button>
      ) : (
        <button onClick={start}>open</button>
      );
    }
    render(<Harness />);

    act(() => screen.getByRole('button', { name: 'open' }).click());

    expect(screen.getByRole('button', { name: 'cancel' })).toHaveFocus();
  });
});
