import { Upload, FilePlus2 } from 'lucide-react';
import { useId, useRef, type DragEvent, type KeyboardEvent, type ChangeEvent } from 'react';

export interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  description?: string;
  error?: string;
  className?: string;
}

export function FileDropzone({
  onFilesSelected,
  accept,
  multiple = false,
  disabled = false,
  label = 'Selecciona tus archivos',
  description = 'Arrastra archivos aquí o pulsa para examinarlos',
  error,
  className = '',
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const selectFiles = (files: FileList | null) => {
    if (files && files.length > 0) onFilesSelected(Array.from(files));
  };
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectFiles(event.target.files);
    event.target.value = '';
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) selectFiles(event.dataTransfer.files);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-controls={inputId}
        aria-disabled={disabled}
        aria-describedby={error ? `${inputId}-error` : `${inputId}-description`}
        className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-slate-900"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={onKeyDown}
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <Upload aria-hidden="true" className="mb-3 text-blue-600" size={30} />
        <span className="font-semibold text-slate-900 dark:text-slate-100">{label}</span>
        <span id={`${inputId}-description`} className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</span>
        <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400"><FilePlus2 size={16} aria-hidden="true" /> Examinar archivos</span>
      </div>
      <input ref={inputRef} id={inputId} className="sr-only" type="file" accept={accept} multiple={multiple} disabled={disabled} onChange={onChange} />
      {error && <p id={`${inputId}-error`} role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}
