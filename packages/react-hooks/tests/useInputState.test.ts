import type { ChangeEvent } from 'react';
import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useInputState from '../src/useInputState';

const change = (value: string) =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe('useInputState', () => {
  it('starts at the initial value', () => {
    const { result } = renderHook(() => useInputState('hello'));
    expect(result.current[0]).toBe('hello');
  });

  it('accepts a lazy initial value', () => {
    const { result } = renderHook(() => useInputState(() => 'lazy'));
    expect(result.current[0]).toBe('lazy');
  });

  it('trims by default', () => {
    const { result } = renderHook(() => useInputState(''));
    act(() => {
      result.current[1](change('  padded  '));
    });
    expect(result.current[0]).toBe('padded');
  });

  it('keeps whitespace when trimming is off', () => {
    const { result } = renderHook(() => useInputState('', false));
    act(() => {
      result.current[1](change('  padded  '));
    });
    expect(result.current[0]).toBe('  padded  ');
  });

  it('exposes the raw setter as the third value', () => {
    const { result } = renderHook(() => useInputState('start'));
    act(() => {
      result.current[2]('set directly');
    });
    expect(result.current[0]).toBe('set directly');
  });
});
