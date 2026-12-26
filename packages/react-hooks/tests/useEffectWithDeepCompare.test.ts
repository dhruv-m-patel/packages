import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import useEffectWithDeepCompare from '../src/useEffectWithDeepCompare';

describe('useEffectWithDeepCompare', () => {
  it('runs the effect on mount', () => {
    const effect = vi.fn();
    renderHook(() => useEffectWithDeepCompare(effect, [{ a: 1 }]));
    expect(effect).toHaveBeenCalledTimes(1);
  });

  it('does not re-run for an equal object identity change', () => {
    const effect = vi.fn();
    const { rerender } = renderHook(
      ({ deps }) => useEffectWithDeepCompare(effect, deps),
      { initialProps: { deps: [{ a: 1 }] } }
    );
    // A fresh object with the same shape — Object.is would re-run here.
    rerender({ deps: [{ a: 1 }] });
    expect(effect).toHaveBeenCalledTimes(1);
  });

  it('re-runs when a nested value actually changes', () => {
    const effect = vi.fn();
    const { rerender } = renderHook(
      ({ deps }) => useEffectWithDeepCompare(effect, deps),
      { initialProps: { deps: [{ a: { b: 1 } }] } }
    );
    rerender({ deps: [{ a: { b: 2 } }] });
    expect(effect).toHaveBeenCalledTimes(2);
  });

  it('runs the cleanup before the next effect', () => {
    const cleanup = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ deps }) => useEffectWithDeepCompare(() => cleanup, deps),
      { initialProps: { deps: [1] } }
    );
    rerender({ deps: [2] });
    expect(cleanup).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(2);
  });
});
