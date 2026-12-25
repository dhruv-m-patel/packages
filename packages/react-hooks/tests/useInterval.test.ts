import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import useInterval from '../src/useInterval';

describe('useInterval', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the function once per interval', () => {
    const fn = vi.fn();
    renderHook(() => useInterval(fn, 100));
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(350);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('stops once unmounted', () => {
    const fn = vi.fn();
    const { unmount } = renderHook(() => useInterval(fn, 100));
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);

    unmount();
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('reschedules on every render, because the effect declares no dependencies', () => {
    const fn = vi.fn();
    const { rerender } = renderHook(() => useInterval(fn, 100));
    // Re-rendering clears the pending interval and starts a fresh one, so a
    // render that lands before the interval elapses postpones the callback.
    vi.advanceTimersByTime(90);
    rerender();
    vi.advanceTimersByTime(90);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(10);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
