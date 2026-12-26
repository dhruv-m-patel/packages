import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import useTimeout from '../src/useTimeout';

describe('useTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the function once the timeout elapses', () => {
    const fn = vi.fn();
    renderHook(() => useTimeout(fn, 200));
    vi.advanceTimersByTime(199);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('does not run again after firing', () => {
    const fn = vi.fn();
    renderHook(() => useTimeout(fn, 50));
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('cancels on unmount', () => {
    const fn = vi.fn();
    const { unmount } = renderHook(() => useTimeout(fn, 100));
    unmount();
    vi.advanceTimersByTime(500);
    expect(fn).not.toHaveBeenCalled();
  });
});
