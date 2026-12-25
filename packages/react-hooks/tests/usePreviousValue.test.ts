import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import usePreviousValue from '../src/usePreviousValue';

describe('usePreviousValue', () => {
  it('has no previous value on the first render', () => {
    const { result } = renderHook(() => usePreviousValue('first'));
    expect(result.current).toBeUndefined();
  });

  it('reports the value from the render before', () => {
    const { result, rerender } = renderHook(
      ({ value }) => usePreviousValue(value),
      { initialProps: { value: 1 } }
    );
    expect(result.current).toBeUndefined();

    rerender({ value: 2 });
    expect(result.current).toBe(1);

    rerender({ value: 3 });
    expect(result.current).toBe(2);
  });

  it('holds the last value when the current one repeats', () => {
    const { result, rerender } = renderHook(
      ({ value }) => usePreviousValue(value),
      { initialProps: { value: 'a' } }
    );
    rerender({ value: 'b' });
    rerender({ value: 'b' });
    expect(result.current).toBe('b');
  });

  it('carries objects by reference, not by copy', () => {
    const first = { id: 1 };
    const second = { id: 2 };
    const { result, rerender } = renderHook(
      ({ value }) => usePreviousValue(value),
      { initialProps: { value: first } }
    );
    rerender({ value: second });
    expect(result.current).toBe(first);
  });
});
