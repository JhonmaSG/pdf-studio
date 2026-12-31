import { type ReactNode } from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { ThemeProvider } from './ThemeProvider';

export function AppShell({ children }: { children: ReactNode }) {
  return <ThemeProvider>
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  </ThemeProvider>;
}
