import type { Metadata } from 'next';
import './globals.css';
import { TabNav } from '@/components/TabNav';
import { ThemeScript } from '@/components/ThemeScript';
import { ThemeToggle } from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'Portfolio Tracker',
  description: 'Automatic Trading 212 portfolio dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-bg text-fg">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <header className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Portfolio Tracker</h1>
            <div className="flex items-center gap-3">
              <ThemeToggle />
            </div>
          </header>
          <TabNav />
          <main className="mt-4">{children}</main>
        </div>
      </body>
    </html>
  );
}
