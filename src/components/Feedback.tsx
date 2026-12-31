import { AlertCircle, CheckCircle2, Info, LoaderCircle, X } from 'lucide-react';
import type { ReactNode } from 'react';

export function ProcessingStatus({ label = 'Procesando…', progress }: { label?: string; progress?: number }) {
  return <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-lg bg-blue-50 p-4 text-blue-900 dark:bg-blue-950 dark:text-blue-100"><LoaderCircle className="animate-spin" size={20} aria-hidden="true" /><span className="flex-1">{label}</span>{progress !== undefined && <span>{Math.round(progress)}%</span>}</div>;
}

export function ErrorNotice({ children, title = 'No se pudo completar la operación' }: { children: ReactNode; title?: string }) {
  return <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"><div className="flex gap-3"><AlertCircle className="shrink-0" aria-hidden="true" /><div><strong className="block">{title}</strong><span>{children}</span></div></div></div>;
}

export function SuccessNotice({ children, title = 'Operación completada' }: { children: ReactNode; title?: string }) {
  return <div role="status" aria-live="polite" className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"><div className="flex gap-3"><CheckCircle2 className="shrink-0" aria-hidden="true" /><div><strong className="block">{title}</strong><span>{children}</span></div></div></div>;
}

type NotificationTone = 'info' | 'success' | 'error';
export function Notification({ message, tone = 'info', onDismiss }: { message: string; tone?: NotificationTone; onDismiss?: () => void }) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;
  return <div role={tone === 'error' ? 'alert' : 'status'} aria-live="polite" className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"><Icon size={19} aria-hidden="true" /><span className="flex-1">{message}</span>{onDismiss && <button type="button" aria-label="Cerrar notificación" onClick={onDismiss} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={18} aria-hidden="true" /></button>}</div>;
}
