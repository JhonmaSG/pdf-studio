import { registerSW } from 'virtual:pwa-register';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell, DeletePdfPages, OrganizePdf, ToolCatalog, ToolPlaceholder } from './components';
import { TOOL_CATALOG } from './types/tools';
import './styles.css';

const MergePdf = lazy(() => import('./features/merge/MergePdf').then(({ MergePdf }) => ({ default: MergePdf })));
const SplitPdf = lazy(() => import('./features/SplitPdf').then(({ SplitPdf }) => ({ default: SplitPdf })));
const RotatePdf = lazy(() => import('./features/RotatePdf').then(({ RotatePdf }) => ({ default: RotatePdf })));
const JpgToPdf = lazy(() => import('./features/JpgToPdfView').then(({ JpgToPdf }) => ({ default: JpgToPdf })));
const PdfToJpg = lazy(() => import('./features/pdfToJpgView').then(({ PdfToJpg }) => ({ default: PdfToJpg })));
const WatermarkPdf = lazy(() => import('./features/WatermarkPdf').then(({ WatermarkPdf }) => ({ default: WatermarkPdf })));
const PageNumbersPdf = lazy(() => import('./features/PageNumbersPdf').then(({ PageNumbersPdf }) => ({ default: PageNumbersPdf })));
const SignPdf = lazy(() => import('./features/SignPdf').then(({ SignPdf }) => ({ default: SignPdf })));

registerSW({ immediate: true });

function HomePage() { return <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"><section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-white sm:px-12"><div className="relative max-w-2xl"><p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">PDF Studio</p><h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Tus documentos, <span className="text-cyan-400">bajo tu control.</span></h1><p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Herramientas sencillas para trabajar con PDF de forma privada, directamente en tu navegador.</p></div></section><ToolCatalog /></div>; }
function App() { return <AppShell><Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-12">Cargando herramienta…</div>}><Routes><Route path="/" element={<HomePage />} /><Route path="/tools/merge" element={<MergePdf />} /><Route path="/tools/split" element={<SplitPdf />} /><Route path="/tools/delete-pages" element={<DeletePdfPages />} /><Route path="/tools/organize" element={<OrganizePdf />} /><Route path="/tools/rotate" element={<RotatePdf />} /><Route path="/tools/jpg-to-pdf" element={<JpgToPdf />} /><Route path="/tools/pdf-to-jpg" element={<PdfToJpg />} /><Route path="/tools/watermark" element={<WatermarkPdf />} /><Route path="/tools/page-numbers" element={<PageNumbersPdf />} /><Route path="/tools/sign" element={<SignPdf />} />{TOOL_CATALOG.filter((tool) => !['merge', 'organize', 'rotate', 'delete-pages', 'watermark', 'page-numbers'].includes(tool.id)).map((tool) => <Route key={tool.id} path={tool.route} element={<ToolPlaceholder tool={tool} />} />)}<Route path="*" element={<HomePage />} /></Routes></Suspense></AppShell>; }
createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>);
