import type { DownloadEntry, DownloadService, OperationResult, ProcessingScope } from '../types';

/** Keeps filenames safe and predictable for browser downloads. */
export function normalizeDownloadFilename(filename: string, fallback = 'pdf-studio-result'): string {
  const cleaned = filename.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').replace(/\s+/g, ' ');
  return cleaned || fallback;
}

function triggerDownload(blob: Blob, filename: string, mimeType?: string): void {
  const objectUrl = URL.createObjectURL(mimeType ? new Blob([blob], { type: mimeType }) : blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = normalizeDownloadFilename(filename);
  anchor.rel = 'noopener';
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

/** Browser-only local download adapter. It never stores or uploads document bytes. */
export class LocalDownloadService implements DownloadService {
  download(blob: Blob, filename: string, mimeType?: string): void {
    triggerDownload(blob, filename, mimeType);
  }

  async zip(_files: readonly DownloadEntry[], _filename: string, _scope: ProcessingScope): Promise<OperationResult> {
    throw new Error('ZIP generation is not available until the local ZIP engine is integrated.');
  }
}

export const localDownloadService: DownloadService = new LocalDownloadService();
