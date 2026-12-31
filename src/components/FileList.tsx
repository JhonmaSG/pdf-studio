import { ArrowDown, ArrowUp, FileText, Trash2 } from 'lucide-react';

export interface FileListProps {
  files: readonly File[];
  onRemove?: (index: number) => void;
  onMove?: (from: number, to: number) => void;
  emptyMessage?: string;
  disabled?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileList({ files, onRemove, onMove, emptyMessage = 'No hay archivos seleccionados', disabled = false }: FileListProps) {
  if (files.length === 0) return <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">{emptyMessage}</p>;
  return (
    <ul aria-label="Archivos seleccionados" className="space-y-2">
      {files.map((file, index) => (
        <li key={`${file.name}-${file.size}-${file.lastModified}-${index}`} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <FileText aria-hidden="true" className="shrink-0 text-blue-600" size={20} />
          <span className="min-w-0 flex-1"><span className="block truncate font-medium text-slate-900 dark:text-slate-100">{file.name}</span><span className="text-xs text-slate-500">{formatSize(file.size)} · {file.type || 'tipo desconocido'}</span></span>
          {onMove && <span className="flex gap-1"><button type="button" aria-label={`Mover ${file.name} arriba`} disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} className="rounded p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"><ArrowUp size={16} aria-hidden="true" /></button><button type="button" aria-label={`Mover ${file.name} abajo`} disabled={disabled || index === files.length - 1} onClick={() => onMove(index, index + 1)} className="rounded p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"><ArrowDown size={16} aria-hidden="true" /></button></span>}
          {onRemove && <button type="button" aria-label={`Eliminar ${file.name}`} disabled={disabled} onClick={() => onRemove(index)} className="rounded p-2 text-red-700 hover:bg-red-50 disabled:opacity-40 dark:hover:bg-red-950"><Trash2 size={17} aria-hidden="true" /></button>}
        </li>
      ))}
    </ul>
  );
}
