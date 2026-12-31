import { useEffect, useState } from 'react';
import { FileDropzone } from '../components/FileDropzone';
import { FileList } from '../components/FileList';
import { PdfViewer } from '../components/PdfViewer';
import { ResultDownload } from '../components/ResultDownload';
import { ResetWorkflow } from '../components/ResetWorkflow';
import { pdfJsRenderEngine } from '../engines/pdfJsRenderEngine';
import { ProcessingScope } from '../services/processingScope';
import { DEFAULT_RESOURCE_LIMITS } from '../config/limits';
import { pdfToJpg, type PdfToJpgResult } from './pdfToJpg';

export function PdfToJpg() {
  const [file, setFile] = useState<File>(); const [input, setInput] = useState<Uint8Array>(); const [count, setCount] = useState(0);
  const [selected, setSelected] = useState<number[]>([]); const [dpi, setDpi] = useState(150); const [zip, setZip] = useState(true); const [result, setResult] = useState<PdfToJpgResult>(); const [error, setError] = useState<string>(); const [busy, setBusy] = useState(false);
  useEffect(() => () => { setInput(undefined); setFile(undefined); }, []);
  const choose = async (files: File[]) => { const next = files[0]; if (!next) return; setError(undefined); setResult(undefined); setFile(next); const scope = new ProcessingScope(); try { const bytes = new Uint8Array(await next.arrayBuffer()); const doc = await pdfJsRenderEngine.load(bytes, scope); setInput(bytes); setCount(doc.pageCount); setSelected(Array.from({ length: doc.pageCount }, (_, i) => i)); } catch { setError('No se pudo cargar el PDF.'); } finally { await scope.cleanup(); } };
  const reset = () => { setFile(undefined); setInput(undefined); setCount(0); setSelected([]); setResult(undefined); setError(undefined); };
  const process = async () => { if (!file) return; setBusy(true); setError(undefined); try { setResult(await pdfToJpg(file, { pages: selected, dpi, zip }, DEFAULT_RESOURCE_LIMITS)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo exportar el PDF.'); } finally { setBusy(false); } };
  return <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6"><h1 className="text-3xl font-bold">PDF a JPG</h1><p className="mt-2 text-slate-600 dark:text-slate-300">Exporta páginas localmente como imágenes JPG.</p><div className="mt-8 space-y-5"><FileDropzone accept="application/pdf,.pdf" onFilesSelected={choose} disabled={busy} label="Selecciona un PDF" />{file && <FileList files={[file]} onRemove={reset} disabled={busy} />}{input && <><PdfViewer input={input} selectedPages={selected} onThumbnailClick={(page) => setSelected((current) => current.includes(page) ? current.filter((p) => p !== page) : [...current, page].sort((a, b) => a - b))} renderOptions={{ scale: 1.25, maxPixels: DEFAULT_RESOURCE_LIMITS.maxPixels }} /><div className="flex flex-wrap items-end gap-4 rounded-xl border p-4"><label>Resolución (DPI)<input className="ml-2 w-24 rounded border p-2" type="number" min={36} max={300} value={dpi} onChange={(e) => setDpi(Number(e.target.value))} /></label><label><input type="checkbox" checked={zip} onChange={(e) => setZip(e.target.checked)} /> Crear ZIP</label><button type="button" disabled={busy || selected.length === 0} onClick={() => void process()} className="rounded bg-cyan-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{busy ? 'Procesando…' : 'Convertir a JPG'}</button><ResetWorkflow onReset={reset} disabled={busy} /></div><p className="text-sm">Páginas seleccionadas: {selected.map((p) => p + 1).join(', ') || 'ninguna'} de {count}</p></>}{error && <p role="alert" className="text-red-700">{error}</p>}<ResultDownload entries={result?.entries} />{result?.zip && <ResultDownload result={result.zip} />}</div></section>;
}
