// frontend/src/components/ui/EditorialShell.tsx
// Page frame for reading and configuring (not the map): sticky top bar, a grouped sidebar
// that becomes a drawer below 1024px, and one content column.
import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Github, Info, Mail, Map as MapIcon, Menu, Settings, Tag, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  external?: boolean;
}

const ICON = 'w-4 h-4';
export const SITE_NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Explore',
    items: [
      { label: 'Live map', href: '/app', icon: <MapIcon className={ICON} /> },
      { label: 'Explore', href: '/explore', icon: <Compass className={ICON} /> },
      { label: 'Pricing', href: '/pricing', icon: <Tag className={ICON} /> }
    ]
  },
  {
    group: 'Learn',
    items: [
      { label: 'Docs', href: '/docs', icon: <BookOpen className={ICON} /> },
      { label: 'About', href: '/about', icon: <Info className={ICON} /> }
    ]
  },
  {
    group: 'Participate',
    items: [
      { label: 'Contact', href: '/contact', icon: <Mail className={ICON} /> },
      { label: 'Source code', href: 'https://github.com/vbhvx/OverLook', icon: <Github className={ICON} />, external: true }
    ]
  },
  { group: 'Workspace', items: [{ label: 'Settings', href: '/settings', icon: <Settings className={ICON} /> }] }
];

interface EditorialShellProps {
  /** Path of the current page; its sidebar item is marked active. */
  current: string;
  title: string;
  children: React.ReactNode;
}

const Sidebar: React.FC<{ current: string }> = ({ current }) => (
  <nav aria-label="Site" className="flex flex-col gap-6 p-4">
    {SITE_NAV.map(({ group, items }) => (
      <div key={group}>
        <p className="eyebrow px-3 mb-1.5">{group}</p>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const active = item.href === current;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  {...(item.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                  className={`group relative flex items-center gap-2.5 h-9 px-3 rounded-sm text-[13px] font-medium transition-colors duration-150 ${
                    active ? 'bg-accent/10 text-ink' : 'text-ink-2 hover:text-ink hover:bg-raised'
                  }`}
                >
                  {active && <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" aria-hidden="true" />}
                  <span className={active ? 'text-accent' : 'text-ink-3 group-hover:text-ink-2'} aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </nav>
);

export const EditorialShell: React.FC<EditorialShellProps> = ({ current, title, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-[100dvh] bg-base text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] btn-primary">
        Skip to content
      </a>

      {/* Sticky top bar */}
      <header className="sticky top-0 z-40 h-14 flex items-center gap-3 px-3 sm:px-5 bg-base/90 backdrop-blur-md border-b border-line">
        <button
          ref={toggleRef}
          type="button"
          className="btn-icon lg:hidden"
          aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={drawerOpen}
          aria-controls="site-drawer"
          onClick={() => setDrawerOpen((o) => !o)}
        >
          {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
        <a href="/" className="flex items-center gap-2.5 rounded-sm" aria-label="OverLook home">
          <img src="/favicon.svg?v=6" alt="" width={26} height={26} />
          <span className="font-display text-[19px] font-semibold uppercase tracking-[0.12em]">OverLook</span>
        </a>
        <span className="hidden sm:block h-5 w-px bg-line" aria-hidden="true" />
        <span className="hidden sm:block text-sm text-ink-2">{title}</span>
        <div className="flex-1" />
        <a href="/docs" className="btn-ghost hidden sm:inline-flex">
          Docs
        </a>
        <a href="/app" className="btn-primary">
          Open the map
        </a>
      </header>

      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block sticky top-14 h-[calc(100dvh-3.5rem)] overflow-y-auto scroll-thin border-r border-line">
          <Sidebar current={current} />
        </aside>

        {/* Drawer below lg */}
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 top-14 z-30">
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-void/70 backdrop-blur-sm animate-fade-in" onClick={() => setDrawerOpen(false)} />
            <aside id="site-drawer" className="relative h-full w-[min(280px,85vw)] bg-surface border-r border-line overflow-y-auto animate-rise-in">
              <Sidebar current={current} />
            </aside>
          </div>
        )}

        <main id="content" className="min-w-0 px-4 sm:px-8 lg:px-12 py-8 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
};
