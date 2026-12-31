import type { DownloadEntry, OperationResult } from '../types';
import { localDownloadService } from '../services/download';

export interface ResultDownloadProps {
  readonly result?: OperationResult;
  readonly entries?: readonly DownloadEntry[];
  readonly onDownload?: (entry: DownloadEntry) => void;
  readonly className?: string;
}

function entryFromResult(result: OperationResult): DownloadEntry {
  return { blob: result.blob, filename: result.filename, mimeType: result.mimeType };
}

/** Offers one or many locally generated results without retaining them. */
export function ResultDownload({ result, entries, onDownload, className }: ResultDownloadProps) {
  const downloads = entries ?? (result?.entries ? result.entries : result ? [entryFromResult(result)] : []);
  if (downloads.length === 0) return null;

  const download = (entry: DownloadEntry) => {
    (onDownload ?? ((item: DownloadEntry) => localDownloadService.download(item.blob, item.filename, item.mimeType)))(entry);
  };

  return (
    <section className={className} aria-label="Descargas disponibles">
      <h2>Resultado listo</h2>
      <ul>
        {downloads.map((entry, index) => (
          <li key={`${entry.filename}-${index}`}>
            <button
              type="button"
              onClick={() => download(entry)}
              className="rounded-md bg-green-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-green-600"
            >
              Descargar {entry.filename}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
