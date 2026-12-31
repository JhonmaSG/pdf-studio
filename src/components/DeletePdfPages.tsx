import { useState } from 'react';
import { FileDropzone } from './FileDropzone';
import { PdfViewer } from './PdfViewer';
import { ResultDownload } from './ResultDownload';
import { ResetWorkflow } from './ResetWorkflow';
import { pdfLibEngine } from '../engines/pdfLibEngine';
import { validatePdf } from '../services/fileValidation';
import { ProcessingScope } from '../services/processingScope';
import { DEFAULT_RESOURCE_LIMITS } from '../config/limits';
import type { OperationResult } from '../types';

export function DeletePdfPages() {
  const [input, setInput] = useState<Uint8Array>();
  const [filename, setFilename] = useState('documento.pdf');
  const [pageCount, setPageCount] = useState(0);
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string>();
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<OperationResult>();

  const selectFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    try {
      const validated = await validatePdf(file, DEFAULT_RESOURCE_LIMITS);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const scope = new ProcessingScope();
      const pageCount = await pdfLibEngine.getPageCount(bytes, scope);
      await scope.cleanup();
      setInput(bytes);
      setFilename(file.name);
      setPageCount(pageCount);
      setRemoved(new Set());
      setResult(undefined);
      setError(undefined);
    } catch {
      setInput(undefined);
      setPageCount(0);
      setError('No se pudo abrir el PDF. Selecciona un documento válido.');
    }
  };

  const togglePage = (page: number) => {
    setRemoved((current) => {
      const next = new Set(current);
      if (next.has(page)) next.delete(page); else if (next.size < pageCount - 1) next.add(page);
      return next;
    });
    setResult(undefined);
  };

  const process = async () => {
    if (!input || removed.size >= pageCount) return;
    setProcessing(true);
    setError(undefined);
    const scope = new ProcessingScope();
    try {
      const retained = Array.from({ length: pageCount }, (_, page) => page).filter((page) => !removed.has(page));
      const bytes = await pdfLibEngine.reorder(input, retained, scope);
      const blobBytes = new Uint8Array(bytes.byteLength);
      blobBytes.set(bytes);
      setResult({ kind: 'pdf', blob: new Blob([blobBytes.buffer], { type: 'application/pdf' }), filename: `${filename.replace(/\.pdf$/i, '')}-sin-paginas.pdf`, mimeType: 'application/pdf' });
    } catch {
      setError('No se pudieron eliminar las páginas. El documento original no se modificó.');
    } finally {
      await scope.cleanup();
      setProcessing(false);
    }
  };

  const reset = () => { setInput(undefined); setPageCount(0); setRemoved(new Set()); setResult(undefined); setError(undefined); };
  return <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-bold">Eliminar páginas de PDF</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-300">Selecciona las páginas que quieres quitar. El PDF original permanece intacto.</p>
    {!input && <FileDropzone accept="application/pdf,.pdf" label="Selecciona un PDF" description="Carga un PDF para elegir sus páginas" onFilesSelected={selectFile} error={error} />}
    {input && <>
      <div className="mt-6"><PdfViewer input={input} /></div>
      <fieldset className="mt-6 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <legend className="px-2 font-semibold">Páginas a eliminar</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">{Array.from({ length: pageCount }, (_, page) => <label key={page} className="flex items-center gap-2 rounded border p-3"><input type="checkbox" checked={removed.has(page)} onChange={() => togglePage(page)} />Página {page + 1}</label>)}</div>
        {removed.size === pageCount - 1 && <p className="mt-3 text-sm text-amber-700" role="alert">Debes conservar al menos una página.</p>}
      </fieldset>
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={processing || removed.size === 0 || removed.size >= pageCount} onClick={() => void process()} className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{processing ? 'Procesando…' : 'Eliminar páginas'}</button><ResetWorkflow onReset={reset} /></div>
      <ResultDownload result={result} className="mt-6" />
    </>}
  </section>;
}
