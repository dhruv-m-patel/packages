import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useKeyPress from '../src/useKeyPress';

const press = (key: string) =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  });

const release = (key: string) =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keyup', { key }));
  });

describe('useKeyPress', () => {
  it('starts false', () => {
    const { result } = renderHook(() => useKeyPress('Enter'));
    expect(result.current).toBe(false);
  });

  it('turns true while the target key is down and false on release', () => {
    const { result } = renderHook(() => useKeyPress('Enter'));
    press('Enter');
    expect(result.current).toBe(true);
    release('Enter');
    expect(result.current).toBe(false);
  });

  it('ignores other keys', () => {
    const { result } = renderHook(() => useKeyPress('Enter'));
    press('Escape');
    expect(result.current).toBe(false);
  });

  it('does not release on a different key going up', () => {
    const { result } = renderHook(() => useKeyPress('Enter'));
    press('Enter');
    release('Escape');
    expect(result.current).toBe(true);
  });

  it('follows the target key when it changes', () => {
    const { result, rerender } = renderHook(({ key }) => useKeyPress(key), {
      initialProps: { key: 'a' },
    });
    press('b');
    expect(result.current).toBe(false);

    rerender({ key: 'b' });
    press('b');
    expect(result.current).toBe(true);
  });

  it('stops listening after unmount', () => {
    const { result, unmount } = renderHook(() => useKeyPress('Enter'));
    unmount();
    expect(() => press('Enter')).not.toThrow();
    expect(result.current).toBe(false);
  });
});
