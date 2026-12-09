// frontend/src/lib/defaults.ts
// Map defaults saved in this browser and edited on /settings.
import { CATEGORY_IDS } from './categories';
import type { SignalCategory } from '../types';

export const HOUR_OPTIONS = [6, 24, 72, 168] as const;

export interface MapDefaults {
  hours: number;
  category: SignalCategory | null;
}

const STORAGE_KEY = 'overlook.defaults';
export const BUILT_IN_DEFAULTS: MapDefaults = { hours: 24, category: null };

export function loadDefaults(): MapDefaults {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved && (HOUR_OPTIONS as readonly number[]).includes(saved.hours)) {
      const category = CATEGORY_IDS.includes(saved.category) ? (saved.category as SignalCategory) : null;
      return { hours: saved.hours, category };
    }
  } catch {
    // unreadable storage: fall back to the built-in defaults
  }
  return BUILT_IN_DEFAULTS;
}

export function saveDefaults(defaults: MapDefaults): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
}

export function resetDefaults(): void {
  localStorage.removeItem(STORAGE_KEY);
}
