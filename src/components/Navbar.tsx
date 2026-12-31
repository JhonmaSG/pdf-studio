import { FileText, Github, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from './ThemeProvider';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const ThemeIcon = theme === 'light' ? Moon : Sun;

  return (
    <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8" aria-label="Navegación principal">
        <Link to="/" className="flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500" aria-label="PDF Studio, inicio">
          <span className="flex size-10 items-center justify-center rounded-xl bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" aria-hidden="true"><FileText size={22} strokeWidth={2.5} /></span>
          <span className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">PDF <span className="text-cyan-500">Studio</span></span>
        </Link>
        <div className="flex items-center gap-2">
          <a className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500 dark:text-slate-300 dark:hover:bg-slate-800 sm:inline-flex" href="https://github.com" target="_blank" rel="noreferrer"><Github size={17} aria-hidden="true" /> <span className="ml-2">Código</span></a>
          <button type="button" onClick={toggleTheme} className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500 dark:text-slate-300 dark:hover:bg-slate-800" aria-label={`Cambiar a tema ${theme === 'light' ? 'oscuro' : 'claro'}`}>
            <ThemeIcon size={19} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
