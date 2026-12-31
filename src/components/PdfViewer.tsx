import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { pdfJsRenderEngine } from '../engines';
import { ProcessingScope } from '../services/processingScope';
import type { PdfDocumentHandle, PdfRenderEngine, RenderOptions } from '../types/engines';

export interface PdfViewerProps {
  readonly input: Uint8Array;
  readonly engine?: PdfRenderEngine;
  readonly renderOptions?: RenderOptions;
  readonly className?: string;
  readonly selectedPages?: readonly number[];
  readonly onThumbnailClick?: (page: number) => void;
}

/** Reusable PDF preview. Rendering is progressive and all canvases belong to one scope. */
export function PdfViewer({ input, engine = pdfJsRenderEngine, renderOptions = { scale: 1.25, maxPixels: 16_000_000 }, className = '', selectedPages = [], onThumbnailClick }: PdfViewerProps) {
  const titleId = useId();
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(renderOptions.scale);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string>();
  const mainRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const scope = new ProcessingScope();
    let documentHandle: PdfDocumentHandle | undefined;
    setStatus('loading');
    setError(undefined);
    setPage(1);
    setPageCount(0);

    const render = async () => {
      try {
        documentHandle = await engine.load(input, scope);
        if (cancelled) return;
        setPageCount(documentHandle.pageCount);
        setStatus('ready');
        await new Promise((resolve) => setTimeout(resolve, 0));
        await renderPage(engine, documentHandle, 1, zoom, renderOptions.maxPixels, mainRef.current, scope, cancelled);
        for (let index = 1; index <= documentHandle.pageCount && !cancelled; index += 1) {
          await renderPage(engine, documentHandle, index, Math.min(zoom, 0.35), renderOptions.maxPixels, thumbsRef.current, scope, cancelled, true, selectedPages.includes(index - 1), onThumbnailClick);
        }
      } catch {
        if (!cancelled) {
          setStatus('error');
          setError('No se pudo cargar o renderizar el documento PDF. Inténtalo de nuevo.');
        }
      }
    };
    void render();
    return () => {
      cancelled = true;
      void scope.cleanup();
    };
  }, [engine, input]);

  const changePage = (next: number) => setPage(Math.max(1, Math.min(pageCount, next)));
  const changeZoom = (delta: number) => setZoom((current) => Math.max(0.5, Math.min(3, Number((current + delta).toFixed(2)))));

  return (
    <section aria-labelledby={titleId} className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}>
      <h2 id={titleId} className="sr-only">Visor de PDF</h2>
      {status === 'loading' && <p role="status" className="p-8 text-center text-slate-600 dark:text-slate-300">Cargando documento…</p>}
      {status === 'error' && <div role="alert" className="p-8 text-center text-red-700 dark:text-red-400">{error}</div>}
      {status === 'ready' && (
        <>
          <div className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
            <button type="button" aria-label="Página anterior" onClick={() => changePage(page - 1)} disabled={page === 1} className="rounded p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"><ChevronLeft size={18} /></button>
            <label className="text-sm" htmlFor={`${titleId}-page`}>Página</label>
            <input id={`${titleId}-page`} aria-label="Número de página" className="w-14 rounded border border-slate-300 bg-transparent px-2 py-1 text-center" type="number" min={1} max={pageCount} value={page} onChange={(event) => changePage(Number(event.target.value) || 1)} />
            <span aria-label={`de ${pageCount}`}>de {pageCount}</span>
            <button type="button" aria-label="Página siguiente" onClick={() => changePage(page + 1)} disabled={page === pageCount} className="rounded p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"><ChevronRight size={18} /></button>
            <button type="button" aria-label="Reducir zoom" onClick={() => changeZoom(-0.25)} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><Minus size={18} /></button>
            <span className="min-w-14 text-center text-sm">{Math.round((zoom / renderOptions.scale) * 100)}%</span>
            <button type="button" aria-label="Aumentar zoom" onClick={() => changeZoom(0.25)} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><Plus size={18} /></button>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-[7rem_1fr]">
            <nav ref={thumbsRef} aria-label="Miniaturas de páginas" className="flex max-h-[32rem] gap-2 overflow-auto md:flex-col" />
            <div ref={mainRef} aria-label={`Página ${page} de ${pageCount}`} className="flex min-h-96 items-start justify-center overflow-auto rounded bg-slate-100 p-3 dark:bg-slate-950" />
          </div>
        </>
      )}
    </section>
  );
}

function documentCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas'); canvas.width = Math.ceil(width); canvas.height = Math.ceil(height); return canvas;
}
async function renderPage(engine: PdfRenderEngine, document: PdfDocumentHandle, page: number, scale: number, maxPixels: number, container: HTMLElement | null, scope: ProcessingScope, cancelled: boolean, thumbnail = false, selected = false, onThumbnailClick?: (page: number) => void) {
  if (cancelled || !container) return;
  const rendered = await engine.renderPage(document, page, { scale, maxPixels }, scope);
  const canvas = rendered instanceof HTMLCanvasElement ? rendered : scope.trackCanvas(Object.assign(documentCanvas(rendered.width, rendered.height), { })) as HTMLCanvasElement;
  if (!(rendered instanceof HTMLCanvasElement)) canvas.getContext('2d')?.drawImage(rendered, 0, 0);
  if (cancelled) return;
  canvas.className = thumbnail ? `h-auto w-20 shrink-0 cursor-pointer rounded border ${selected ? 'border-cyan-500 ring-2 ring-cyan-300' : 'border-slate-200'}` : 'h-auto max-w-full';
  if (thumbnail) { canvas.setAttribute('aria-label', `Miniatura de la página ${page}`); canvas.setAttribute('role', 'button'); canvas.tabIndex = 0; canvas.onclick = () => onThumbnailClick?.(page - 1); canvas.onkeydown = (event) => { if (event.key === 'Enter' || event.key === ' ') onThumbnailClick?.(page - 1); }; }
  if (thumbnail) container.appendChild(canvas);
  else container.replaceChildren(canvas);
}
