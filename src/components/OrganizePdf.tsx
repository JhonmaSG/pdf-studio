import { useState } from 'react';
import { PdfViewer } from './PdfViewer';
import { ErrorNotice, ProcessingStatus, SuccessNotice } from './Feedback';
import { ResultDownload } from './ResultDownload';
import { pdfLibEngine, pdfJsRenderEngine } from '../engines';
import { ProcessingScope } from '../services/processingScope';

export interface OrganizePdfProps {
  readonly engine?: typeof pdfJsRenderEngine;
  readonly pdfEngine?: typeof pdfLibEngine;
}

/** Organizes selected PDF pages in memory and preserves the source file. */
export function OrganizePdf({ engine = pdfJsRenderEngine, pdfEngine = pdfLibEngine }: OrganizePdfProps) {
  const [input, setInput] = useState<Uint8Array>();
  const [name, setName] = useState('document.pdf');
  const [pageCount, setPageCount] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<Blob>();
  const [error, setError] = useState<string>();
  const [processing, setProcessing] = useState(false);

  const loadFile = async (file?: File) => {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const scope = new ProcessingScope();
      const handle = await engine.load(bytes, scope);
      await scope.cleanup();
      setInput(bytes); setName(file.name); setPageCount(handle.pageCount); setSelected(Array.from({ length: handle.pageCount }, (_, i) => i)); setResult(undefined); setError(undefined);
    } catch { setError('No se pudo abrir el PDF. Selecciona un documento válido.'); }
  };
  const toggle = (page: number) => setSelected((pages) => pages.includes(page) ? pages.filter((item) => item !== page) : [...pages, page]);
  const move = (index: number, direction: -1 | 1) => setSelected((pages) => { const next = index + direction; if (next < 0 || next >= pages.length) return pages; const copy = [...pages]; const first = copy[index] as number; const second = copy[next] as number; copy[index] = second; copy[next] = first; return copy; });
  const organize = async () => {
    if (!input || selected.length === 0) return;
    setProcessing(true); setError(undefined);
    const scope = new ProcessingScope();
    try { const bytes = await pdfEngine.reorder(input, selected, scope); setResult(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })); }
    catch { setError('No se pudo generar el PDF organizado.'); }
    finally { await scope.cleanup(); setProcessing(false); }
  };
  return <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6" aria-labelledby="organize-title">
    <h1 id="organize-title" className="text-3xl font-bold">Organizar PDF</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-300">Selecciona páginas y cambia su orden. El original permanece intacto.</p>
    <label className="mt-6 inline-flex cursor-pointer rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white"><span>Seleccionar PDF</span><input aria-label="Seleccionar PDF" className="sr-only" type="file" accept="application/pdf" onChange={(event) => void loadFile(event.target.files?.[0])} /></label>
    {error && <ErrorNotice>{error}</ErrorNotice>}
    {processing && <ProcessingStatus label="Generando PDF…" />}
    {input && !processing && <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_16rem]">
      <PdfViewer input={input} engine={engine} selectedPages={selected} onThumbnailClick={toggle} />
      <aside aria-label="Orden de páginas" className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h2 className="font-semibold">Orden ({selected.length})</h2><ol className="mt-3 space-y-2">{selected.map((page, index) => <li key={page} className="flex items-center justify-between rounded border p-2"><span>Página {page + 1}</span><span className="flex gap-1"><button type="button" aria-label={`Mover página ${page + 1} arriba`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button><button type="button" aria-label={`Mover página ${page + 1} abajo`} disabled={index === selected.length - 1} onClick={() => move(index, 1)}>↓</button></span></li>)}</ol><button type="button" disabled={selected.length === 0} onClick={() => void organize()} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-slate-900">Generar PDF</button></aside>
    </div>}
    {result && <div className="mt-6"><SuccessNotice>PDF organizado correctamente.</SuccessNotice><ResultDownload result={{ kind: 'pdf', blob: result, filename: `${name.replace(/\.pdf$/i, '')}-organizado.pdf`, mimeType: 'application/pdf' }} /></div>}
  </section>;
}
