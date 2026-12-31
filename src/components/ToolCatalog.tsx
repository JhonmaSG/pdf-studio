import { FileText, Image, LayoutList, PenLine, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { TOOL_CATALOG, type ToolCategory, type ToolDefinition } from '../types/tools';

const categories: readonly ('Todas' | ToolCategory)[] = ['Todas', 'Organizar', 'Convertir', 'Editar'];
const icons = { Organizar: LayoutList, Convertir: Image, Editar: PenLine } as const;

export function ToolCard({ tool }: { readonly tool: ToolDefinition }) {
  const Icon = icons[tool.category];
  return <Link to={tool.route} className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-cyan-700">
    <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400"><Icon size={22} aria-hidden="true" /></span>
    <h3 className="text-lg font-semibold text-slate-950 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400">{tool.title}</h3>
    <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{tool.description}</p>
    <span className="mt-5 text-sm font-semibold text-cyan-600 dark:text-cyan-400">Abrir herramienta <span aria-hidden="true">→</span></span>
  </Link>;
}

export function ToolCatalog() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('Todas');
  const visibleTools = useMemo(() => TOOL_CATALOG.filter((tool) => {
    const matchesQuery = `${tool.title} ${tool.description}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    return matchesQuery && (category === 'Todas' || tool.category === category);
  }), [category, query]);
  return <section aria-labelledby="tools-title" className="mt-16">
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-600">Catálogo</p><h2 id="tools-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Elige una herramienta</h2></div>
      <label className="relative block w-full lg:max-w-xs"><span className="sr-only">Buscar herramientas</span><Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar herramienta" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900" /></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-2" aria-label="Categorías de herramientas">{categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500 ${category === item ? 'bg-cyan-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}>{item}</button>)}</div>
    {visibleTools.length > 0 ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div> : <p className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600 dark:border-slate-700 dark:text-slate-300">No encontramos herramientas con esa búsqueda.</p>}
  </section>;
}

export function ToolPlaceholder({ tool }: { readonly tool: ToolDefinition }) {
  return <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6"><FileText className="mx-auto text-cyan-500" size={48} aria-hidden="true" /><p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-600">Herramienta</p><h1 className="mt-2 text-4xl font-bold text-slate-950 dark:text-white">{tool.title}</h1><p className="mx-auto mt-4 max-w-xl text-slate-600 dark:text-slate-300">{tool.description} Esta herramienta estará disponible en el flujo de procesamiento correspondiente.</p><Link to="/" className="mt-8 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:bg-white dark:text-slate-900">Volver al catálogo</Link></section>;
}
