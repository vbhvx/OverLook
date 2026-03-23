import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILT_IN_DEFAULTS, loadDefaults, resetDefaults, saveDefaults } from './defaults';

// An in-memory Storage, so the test does not depend on the runtime's localStorage.
function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => { data.delete(k); },
    setItem: (k, v) => { data.set(k, String(v)); }
  };
}

describe('map defaults', () => {
  beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to 24 hours and every category', () => {
    expect(loadDefaults()).toEqual(BUILT_IN_DEFAULTS);
  });

  it('round-trips a saved choice', () => {
    saveDefaults({ hours: 72, category: 'earthquake' });
    expect(loadDefaults()).toEqual({ hours: 72, category: 'earthquake' });
  });

  it('ignores values the map does not offer', () => {
    localStorage.setItem('overlook.defaults', JSON.stringify({ hours: 5, category: 'earthquake' }));
    expect(loadDefaults()).toEqual(BUILT_IN_DEFAULTS);
    localStorage.setItem('overlook.defaults', JSON.stringify({ hours: 6, category: 'ufo' }));
    expect(loadDefaults()).toEqual({ hours: 6, category: null });
  });

  it('resets to the built-in defaults', () => {
    saveDefaults({ hours: 168, category: 'vessel' });
    resetDefaults();
    expect(loadDefaults()).toEqual(BUILT_IN_DEFAULTS);
  });
});
