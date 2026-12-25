import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import useEventListener from '../src/useEventListener';

describe('useEventListener', () => {
  it('listens on window by default', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('mousemove', handler));
    window.dispatchEvent(new Event('mousemove'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('passes the event through to the handler', () => {
    const handler = vi.fn();
    renderHook(() => useEventListener('custom', handler));
    const event = new Event('custom');
    window.dispatchEvent(event);
    expect(handler).toHaveBeenCalledWith(event);
  });

  it('listens on a supplied element instead', () => {
    const element = document.createElement('div');
    const handler = vi.fn();
    renderHook(() => useEventListener('click', handler, element));

    element.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('calls the latest handler without rebinding the listener', () => {
    const first = vi.fn();
    const second = vi.fn();
    const element = document.createElement('div');
    const addSpy = vi.spyOn(element, 'addEventListener');

    const { rerender } = renderHook(
      ({ handler }) => useEventListener('click', handler, element),
      { initialProps: { handler: first } }
    );
    rerender({ handler: second });

    element.dispatchEvent(new Event('click'));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    // The handler lives in a ref, so swapping it must not re-register.
    expect(addSpy).toHaveBeenCalledTimes(1);
  });

  it('removes the listener on unmount', () => {
    const element = document.createElement('div');
    const handler = vi.fn();
    const { unmount } = renderHook(() =>
      useEventListener('click', handler, element)
    );
    unmount();
    element.dispatchEvent(new Event('click'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('does nothing when the target cannot take listeners', () => {
    const handler = vi.fn();
    expect(() =>
      renderHook(() =>
        useEventListener('click', handler, undefined as unknown as HTMLElement)
      )
    ).not.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });
});
