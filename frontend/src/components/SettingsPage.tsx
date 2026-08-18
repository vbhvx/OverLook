// frontend/src/components/SettingsPage.tsx
// /settings: map defaults saved in this browser, plus links to help.
import React, { useState } from 'react';
import { ArrowRight, BookOpen, LifeBuoy, Map as MapIcon, RotateCcw, Save } from 'lucide-react';
import { CATEGORIES, CATEGORY_IDS } from '../lib/categories';
import { BUILT_IN_DEFAULTS, HOUR_OPTIONS, loadDefaults, resetDefaults, saveDefaults } from '../lib/defaults';
import type { SignalCategory } from '../types';
import { EditorialShell } from './ui/EditorialShell';

const QUICK_ACTIONS = [
  { href: '/app', icon: MapIcon, title: 'Open the live map', text: 'Starts on the defaults saved here.' },
  { href: '/docs', icon: BookOpen, title: 'Read the docs', text: 'Run, test and monitor each part.' },
  { href: '/contact', icon: LifeBuoy, title: 'Get help', text: 'Report a bug or contact the team.' }
];

const hoursLabel = (h: number) => (h < 24 ? `${h} hours` : h === 24 ? '24 hours' : `${h / 24} days`);

export const SettingsPage: React.FC = () => {
  const [hours, setHours] = useState(() => loadDefaults().hours);
  const [category, setCategory] = useState<SignalCategory | null>(() => loadDefaults().category);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveDefaults({ hours, category });
    setNotice(`Saved. The map now opens on the last ${hoursLabel(hours)}, ${category ? CATEGORIES[category].label.toLowerCase() + ' signals only' : 'all categories'}.`);
  };

  const handleReset = () => {
    resetDefaults();
    setHours(BUILT_IN_DEFAULTS.hours);
    setCategory(BUILT_IN_DEFAULTS.category);
    setNotice('Reset to the last 24 hours, all categories.');
  };

  return (
    <EditorialShell current="/settings" title="Settings">
      <div className="max-w-3xl space-y-10 animate-rise-in">
        <header className="space-y-2">
          <p className="eyebrow text-accent">Workspace</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold uppercase tracking-wide leading-none">Settings</h1>
          <p className="text-ink-2 max-w-prose">How the map opens in this browser. Nothing here leaves your device.</p>
        </header>

        <form onSubmit={handleSave} className="card shadow-panel divide-y divide-line" aria-labelledby="defaults-h">
          <div className="p-5 sm:p-6">
            <h2 id="defaults-h" className="text-[16px] font-semibold">Map defaults</h2>
            <p className="mt-1 text-sm text-ink-3">Applied each time the map opens. You can still change them on the map.</p>
          </div>

          <fieldset className="p-5 sm:p-6 grid sm:grid-cols-[180px_1fr] gap-3 sm:gap-6">
            <legend className="sr-only">Time window</legend>
            <div aria-hidden="true">
              <p className="text-sm font-medium">Time window</p>
              <p className="text-xs text-ink-3 mt-0.5">How far back the map looks.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {HOUR_OPTIONS.map((h) => (
                <label
                  key={h}
                  className={`cursor-pointer rounded-sm border px-3.5 min-h-[44px] flex items-center text-sm transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2 ${
                    hours === h ? 'border-accent bg-accent/10 text-ink' : 'border-line text-ink-2 hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <input type="radio" name="hours" className="sr-only" checked={hours === h} onChange={() => setHours(h)} />
                  Last {hoursLabel(h)}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="p-5 sm:p-6 grid sm:grid-cols-[180px_1fr] gap-3 sm:gap-6">
            <label htmlFor="default-category">
              <span className="block text-sm font-medium">Category</span>
              <span className="block text-xs text-ink-3 mt-0.5">Show one kind of signal, or all.</span>
            </label>
            <select
              id="default-category"
              value={category ?? ''}
              onChange={(e) => setCategory((e.target.value || null) as SignalCategory | null)}
              className="field w-full sm:max-w-xs min-h-[44px] px-3 cursor-pointer"
            >
              <option value="">All categories</option>
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {CATEGORIES[id].label}
                </option>
              ))}
            </select>
          </div>

          <div className="p-5 sm:p-6 flex flex-wrap items-center gap-3 bg-base/40">
            <button type="submit" className="btn-primary min-h-[44px] px-4">
              <Save className="w-4 h-4" aria-hidden="true" /> Save the defaults
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary min-h-[44px] px-4">
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Reset
            </button>
            <p role="status" className="text-sm text-ok min-h-[1.25rem] basis-full sm:basis-auto">
              {notice}
            </p>
          </div>
        </form>

        <section aria-labelledby="quick-h" className="space-y-3">
          <h2 id="quick-h" className="eyebrow">Quick actions</h2>
          <ul className="grid sm:grid-cols-3 gap-3">
            {QUICK_ACTIONS.map(({ href, icon: Icon, title, text }) => (
              <li key={href}>
                <a
                  href={href}
                  className="group card h-full flex flex-col gap-3 p-4 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-glow"
                >
                  <span className="grid place-items-center w-9 h-9 rounded-sm bg-accent/10 text-accent" aria-hidden="true">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>
                    <span className="flex items-center gap-1 text-sm font-semibold">
                      {title}
                      <ArrowRight className="w-3.5 h-3.5 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                    </span>
                    <span className="block mt-1 text-xs text-ink-3">{text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </EditorialShell>
  );
};
