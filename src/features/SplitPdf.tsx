import { useState } from 'react';
import { FileDropzone, ResultDownload, ResetWorkflow } from '../components';
import { splitPdf } from './split';
import type { OperationResult } from '../types';

export function SplitPdf() {
  const [file, setFile] = useState<File>();
  const [result, setResult] = useState<OperationResult>();
  const [error, setError] = useState<string>();
  const [processing, setProcessing] = useState(false);
  const select = (files: File[]) => { setFile(files[0]); setResult(undefined); setError(undefined); };
  const process = async () => {
    if (!file) return;
    setProcessing(true); setError(undefined);
    try {
      const output = await splitPdf(file, { pages: [0] });
      const entry = output.entries[0];
      if (!entry) throw new Error('No se pudo generar la página.');
      setResult({ kind: 'pdf', blob: entry.blob, filename: entry.filename, mimeType: entry.mimeType });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo dividir el PDF.'); }
    finally { setProcessing(false); }
  };
  const reset = () => { setFile(undefined); setResult(undefined); setError(undefined); };
  return <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
    <h1 className="text-3xl font-bold text-slate-950 dark:text-white">Dividir PDF</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-300">Extrae la primera página como un PDF independiente, completamente local.</p>
    {!file && <div className="mt-8"><FileDropzone accept="application/pdf,.pdf" onFilesSelected={select} error={error} /></div>}
    {file && <div className="mt-8 space-y-4"><p className="rounded-xl border p-4">{file.name}</p><div className="flex gap-3"><button type="button" disabled={processing} onClick={() => void process()} className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{processing ? 'Dividiendo…' : 'Dividir PDF'}</button><ResetWorkflow onReset={reset} disabled={processing} /></div>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<ResultDownload result={result} /></div>}
  </main>;
}
