import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return <footer className="border-t border-slate-200/80 dark:border-slate-800" role="contentinfo">
    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <p>© {new Date().getFullYear()} PDF Studio. Procesamiento local, por diseño.</p>
      <p className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-cyan-500" aria-hidden="true" /> Tus archivos no salen de tu dispositivo.</p>
    </div>
  </footer>;
}
