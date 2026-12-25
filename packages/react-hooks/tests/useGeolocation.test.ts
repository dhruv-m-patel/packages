import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useGeolocation from '../src/useGeolocation';

const coords = { latitude: 51.5, longitude: -0.12 } as GeolocationCoordinates;

let getCurrentPosition: ReturnType<typeof vi.fn>;
let watchPosition: ReturnType<typeof vi.fn>;
let clearWatch: ReturnType<typeof vi.fn>;

beforeEach(() => {
  getCurrentPosition = vi.fn();
  watchPosition = vi.fn().mockReturnValue(7);
  clearWatch = vi.fn();
  // jsdom implements no geolocation at all.
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: { getCurrentPosition, watchPosition, clearWatch },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useGeolocation', () => {
  it('has no reading before the browser answers', () => {
    const { result } = renderHook(() => useGeolocation());
    expect(result.current).toBeUndefined();
  });

  it('asks for the position once and starts watching', () => {
    renderHook(() => useGeolocation());
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(watchPosition).toHaveBeenCalledTimes(1);
  });

  it('exposes the coordinates once a position arrives', () => {
    const { result } = renderHook(() => useGeolocation());
    act(() => {
      getCurrentPosition.mock.calls[0][0]({ coords } as GeolocationPosition);
    });
    expect(result.current).toBe(coords);
  });

  it('exposes the error when the browser refuses', () => {
    const error = { code: 1, message: 'denied' } as GeolocationPositionError;
    const { result } = renderHook(() => useGeolocation());
    act(() => {
      getCurrentPosition.mock.calls[0][1](error);
    });
    expect(result.current).toBe(error);
  });

  it('clears the watch on unmount', () => {
    const { unmount } = renderHook(() => useGeolocation());
    unmount();
    expect(clearWatch).toHaveBeenCalledWith(7);
  });

  it('ignores a position that arrives after unmount', () => {
    const { result, unmount } = renderHook(() => useGeolocation());
    const onPosition = getCurrentPosition.mock.calls[0][0];
    unmount();
    act(() => {
      onPosition({ coords } as GeolocationPosition);
    });
    expect(result.current).toBeUndefined();
  });
});
