import type { CleanupCallback } from '../types/resources';

export interface CleanupSummary {
  readonly references: number;
  readonly objectUrls: number;
  readonly canvases: number;
  readonly workers: number;
  readonly callbacks: number;
}

/** Owns all temporary resources for one processing operation. */
export class ProcessingScope {
  private readonly references = new Set<object>();
  private readonly objectUrls = new Set<string>();
  private readonly canvases = new Set<HTMLCanvasElement>();
  private readonly workers = new Set<Worker>();
  private readonly callbacks = new Set<CleanupCallback>();
  private disposed = false;
  private summary: CleanupSummary | undefined;

  get isDisposed(): boolean { return this.disposed; }
  get cleanupSummary(): CleanupSummary | undefined { return this.summary; }

  trackReference<T extends object>(reference: T): T {
    this.assertActive();
    this.references.add(reference);
    return reference;
  }

  trackObjectUrl(url: string): string {
    this.assertActive();
    this.objectUrls.add(url);
    return url;
  }

  trackCanvas<T extends HTMLCanvasElement>(canvas: T): T {
    this.assertActive();
    this.canvases.add(canvas);
    return canvas;
  }

  trackWorker<T extends Worker>(worker: T): T {
    this.assertActive();
    this.workers.add(worker);
    return worker;
  }

  onCleanup(callback: CleanupCallback): void {
    this.assertActive();
    this.callbacks.add(callback);
  }

  async cleanup(): Promise<CleanupSummary> {
    if (this.summary) return this.summary;
    this.disposed = true;
    const summary: CleanupSummary = {
      references: this.references.size,
      objectUrls: this.objectUrls.size,
      canvases: this.canvases.size,
      workers: this.workers.size,
      callbacks: this.callbacks.size,
    };

    for (const worker of this.workers) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
    }
    for (const url of this.objectUrls) URL.revokeObjectURL(url);
    for (const canvas of this.canvases) {
      canvas.width = 0;
      canvas.height = 0;
    }
    for (const callback of this.callbacks) await callback();

    this.references.clear();
    this.objectUrls.clear();
    this.canvases.clear();
    this.workers.clear();
    this.callbacks.clear();
    this.summary = summary;
    return summary;
  }

  private assertActive(): void {
    if (this.disposed) throw new Error('ProcessingScope has already been cleaned up');
  }
}
