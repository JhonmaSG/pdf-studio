import { useState } from 'react';
import { FileDropzone } from '../components/FileDropzone';
import { FileList } from '../components/FileList';
import { ResultDownload } from '../components/ResultDownload';
import { jpgToPdf, type ImageFit, type ImageOrientation } from './jpgToPdf';
import type { OperationResult } from '../types';

export function JpgToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [orientation, setOrientation] = useState<ImageOrientation>('auto');
  const [fit, setFit] = useState<ImageFit>('contain');
  const [margin, setMargin] = useState(24);
  const [quality, setQuality] = useState(92);
  const [result, setResult] = useState<OperationResult>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const process = async () => { setBusy(true); setError(undefined); setResult(undefined); try { setResult(await jpgToPdf(files, { orientation, fit, margin, quality: quality / 100 })); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo crear el PDF.'); } finally { setBusy(false); } };
  return <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6"><h1 className="text-3xl font-bold text-slate-950 dark:text-white">JPG a PDF</h1><p className="mt-2 text-slate-600 dark:text-slate-300">Convierte imágenes localmente, manteniendo el orden seleccionado.</p><div className="mt-8"><FileDropzone accept="image/jpeg,.jpg,.jpeg" multiple disabled={busy} onFilesSelected={(selected) => { setFiles((current) => [...current, ...selected]); setResult(undefined); }} error={error} label="Selecciona imágenes JPG" description="Puedes seleccionar varias y se conservará su orden" /></div>{files.length > 0 && <><FileList files={files} onRemove={(index) => setFiles((current) => current.filter((_, item) => item !== index))} onMove={(from, to) => setFiles((current) => { const next = [...current]; const [item] = next.splice(from, 1); if (item === undefined) return current; next.splice(to, 0, item); return next; })} /><div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2"><label>Orientación<select value={orientation} onChange={(event) => setOrientation(event.target.value as ImageOrientation)} className="mt-1 block w-full rounded-lg border p-2"><option value="auto">Automática</option><option value="portrait">Vertical</option><option value="landscape">Horizontal</option></select></label><label>Ajuste<select value={fit} onChange={(event) => setFit(event.target.value as ImageFit)} className="mt-1 block w-full rounded-lg border p-2"><option value="contain">Contener</option><option value="cover">Cubrir</option><option value="stretch">Estirar</option></select></label><label>Margen (puntos)<input type="number" min="0" max="200" value={margin} onChange={(event) => setMargin(Number(event.target.value))} className="mt-1 block w-full rounded-lg border p-2" /></label><label>Calidad ({quality}%)<input type="range" min="10" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} className="mt-3 block w-full" /></label></div><button type="button" disabled={busy} onClick={process} className="mt-6 rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Procesando…' : 'Crear PDF'}</button></>}{result && <div className="mt-6"><ResultDownload result={result} /></div>}</section>;
}
