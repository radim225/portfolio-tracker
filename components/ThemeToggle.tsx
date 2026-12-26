'use client';

import { useThemeToggle } from '@/components/ThemeScript';

export function ThemeToggle() {
  useThemeToggle();
  return (
    <button
      id="theme-toggle"
      type="button"
      aria-label="Přepnout tmavý/světlý režim"
      className="rounded-md border border-border bg-card px-3 py-1.5 text-sm hover:bg-border"
    >
      🌙
    </button>
  );
}
