import { useEffect, useMemo, useState } from 'react';
import { FileDropzone, PdfViewer, ResultDownload, ResetWorkflow } from '../components';
import { pdfLibEngine } from '../engines';
import { DEFAULT_RESOURCE_LIMITS } from '../config/limits';
import { validatePdf, FileValidationError } from '../services/fileValidation';
import { ProcessingScope } from '../services/processingScope';
import type { OperationResult, PageRotation, QuarterTurn } from '../types';

const rotations: readonly QuarterTurn[] = [90, 180, 270];

/** Rotate selected PDF pages structurally with pdf-lib, preserving the source file. */
export function RotatePdf() {
  const [file, setFile] = useState<File>();
  const [input, setInput] = useState<Uint8Array>();
  const [pageCount, setPageCount] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [degrees, setDegrees] = useState<QuarterTurn>(90);
  const [allPages, setAllPages] = useState(true);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<OperationResult>();

  const pages = useMemo(() => Array.from({ length: pageCount }, (_, index) => index), [pageCount]);
  useEffect(() => () => { setInput(undefined); setFile(undefined); }, []);

  const loadFile = async (candidate: File) => {
    setMessage(''); setResult(undefined); setStatus('idle');
    try {
      const valid = await validatePdf(candidate, DEFAULT_RESOURCE_LIMITS);
      const bytes = new Uint8Array(await candidate.arrayBuffer());
      const { PDFDocument } = await import('pdf-lib');
      const document = await PDFDocument.load(bytes);
      if (document.getPageCount() > DEFAULT_RESOURCE_LIMITS.maxPages) throw new Error('El PDF supera el límite de páginas.');
      setFile(candidate); setInput(bytes); setPageCount(document.getPageCount()); setSelected([]); setAllPages(true);
    } catch (error) {
      setStatus('error'); setMessage(error instanceof FileValidationError || error instanceof Error ? error.message : 'No se pudo validar el PDF.');
    }
  };

  const togglePage = (page: number) => setSelected((current) => current.includes(page) ? current.filter((item) => item !== page) : [...current, page].sort((a, b) => a - b));
  const reset = () => { setFile(undefined); setInput(undefined); setPageCount(0); setSelected([]); setResult(undefined); setMessage(''); setStatus('idle'); };
  const process = async () => {
    if (!input || !file) return;
    const targetPages = allPages ? pages : selected;
    if (targetPages.length === 0) { setStatus('error'); setMessage('Selecciona al menos una página.'); return; }
    setStatus('processing'); setMessage('');
    const scope = new ProcessingScope();
    try {
      const requests: PageRotation[] = targetPages.map((page) => ({ page, degrees }));
      const output = await pdfLibEngine.rotate(input, requests, scope);
      const outputBuffer = output.buffer.slice(output.byteOffset, output.byteOffset + output.byteLength) as ArrayBuffer;
      const blob = new Blob([outputBuffer], { type: 'application/pdf' });
      setResult({ kind: 'pdf', blob, filename: `${file.name.replace(/\.pdf$/i, '')}-rotated.pdf`, mimeType: 'application/pdf' });
      setStatus('success');
    } catch { setStatus('error'); setMessage('No se pudo rotar el PDF. Comprueba que no esté protegido.'); }
    finally { await scope.cleanup(); }
  };

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-bold text-slate-950 dark:text-white">Rotar PDF</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-300">Gira páginas sin rasterizar el contenido. El archivo original permanece intacto.</p>
    {!input && <div className="mt-8"><FileDropzone accept="application/pdf" onFilesSelected={(files) => { if (files[0]) void loadFile(files[0]); }} label="Selecciona un PDF" description="Carga un documento PDF para previsualizarlo y rotarlo" error={status === 'error' ? message : undefined} /></div>}
    {input && <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <PdfViewer input={input} />
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900" aria-label="Opciones de rotación">
        <p className="font-semibold">{file?.name}</p>
        <label className="mt-4 flex items-center gap-2"><input type="checkbox" checked={allPages} onChange={(event) => setAllPages(event.target.checked)} /> Todo el documento</label>
        {!allPages && <fieldset className="mt-4"><legend className="mb-2 text-sm font-medium">Páginas</legend><div className="grid grid-cols-5 gap-2">{pages.map((page) => <label key={page} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={selected.includes(page)} onChange={() => togglePage(page)} />{page + 1}</label>)}</div></fieldset>}
        <label className="mt-5 block text-sm font-medium">Rotación<select value={degrees} onChange={(event) => setDegrees(Number(event.target.value) as QuarterTurn)} className="mt-1 w-full rounded border p-2">{rotations.map((value) => <option key={value} value={value}>{value}°</option>)}</select></label>
        <button type="button" disabled={status === 'processing'} onClick={() => void process()} className="mt-5 w-full rounded bg-cyan-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{status === 'processing' ? 'Procesando…' : 'Rotar PDF'}</button>
        {message && status === 'error' && <p role="alert" className="mt-3 text-sm text-red-700">{message}</p>}
        <ResetWorkflow onReset={reset} />
        {status === 'success' && <ResultDownload result={result} className="mt-5" />}
      </section>
    </div>}
  </main>;
}
