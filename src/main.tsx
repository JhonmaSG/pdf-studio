import { registerSW } from 'virtual:pwa-register';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell, DeletePdfPages, OrganizePdf, ToolCatalog, ToolPlaceholder } from './components';
import { MergePdf, RotatePdf, JpgToPdf, PdfToJpg, WatermarkPdf, PageNumbersPdf, SignPdf, SplitPdf } from './features';
import { TOOL_CATALOG } from './types/tools';
import './styles.css';

registerSW({ immediate: true });

function HomePage() { return <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"><section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-white sm:px-12"><div className="relative max-w-2xl"><p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">PDF Studio</p><h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Tus documentos, <span className="text-cyan-400">bajo tu control.</span></h1><p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Herramientas sencillas para trabajar con PDF de forma privada, directamente en tu navegador.</p></div></section><ToolCatalog /></div>; }
function App() { return <AppShell><Routes><Route path="/" element={<HomePage />} /><Route path="/tools/merge" element={<MergePdf />} /><Route path="/tools/split" element={<SplitPdf />} /><Route path="/tools/delete-pages" element={<DeletePdfPages />} /><Route path="/tools/organize" element={<OrganizePdf />} /><Route path="/tools/rotate" element={<RotatePdf />} /><Route path="/tools/jpg-to-pdf" element={<JpgToPdf />} /><Route path="/tools/pdf-to-jpg" element={<PdfToJpg />} /><Route path="/tools/watermark" element={<WatermarkPdf />} /><Route path="/tools/page-numbers" element={<PageNumbersPdf />} /><Route path="/tools/sign" element={<SignPdf />} />{TOOL_CATALOG.filter((tool) => !['merge', 'organize', 'rotate', 'delete-pages', 'watermark', 'page-numbers'].includes(tool.id)).map((tool) => <Route key={tool.id} path={tool.route} element={<ToolPlaceholder tool={tool} />} />)}<Route path="*" element={<HomePage />} /></Routes></AppShell>; }
createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>);
