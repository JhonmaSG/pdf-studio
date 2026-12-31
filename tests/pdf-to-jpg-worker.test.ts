import { describe, expect, it, vi } from 'vitest';
import { ProcessingScope } from '../src/services/processingScope';
import { planPdfToJpgPages } from '../src/workers/pdfToJpgClient';

class FakeWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  terminated = false;
  postMessage(message: { type: string }) {
    if (message.type === 'pdf-to-jpg-plan') {
      queueMicrotask(() => this.onmessage?.({ data: { type: 'progress', completed: 0, total: 2 } } as MessageEvent));
      queueMicrotask(() => this.onmessage?.({ data: { type: 'result', pages: [1, 0] } } as MessageEvent));
    }
  }
  terminate() { this.terminated = true; }
}

describe('PDF to JPG worker adapter', () => {
  it('falls back without referencing an unavailable Worker global', async () => {
    const progress = vi.fn();
    const pages = await planPdfToJpgPages(
      { pages: [0], pageCount: 1, maxPages: 10 },
      new ProcessingScope(),
      { onProgress: progress },
    );
    expect(pages).toEqual([0]);
    expect(progress).toHaveBeenCalledWith({ completed: 0, total: 1 });
  });

  it('reports progress and returns a bounded page plan, then scope cleans the worker', async () => {
    const worker = new FakeWorker();
    const scope = new ProcessingScope();
    const progress = vi.fn();
    const pages = await planPdfToJpgPages({ pages: [1, 0], pageCount: 2, maxPages: 10 }, scope, { workerFactory: () => worker as unknown as Worker, onProgress: progress });
    expect(pages).toEqual([1, 0]);
    expect(progress).toHaveBeenCalledWith({ completed: 0, total: 2 });
    await scope.cleanup();
    expect(worker.terminated).toBe(true);
  });

  it('cancels and rejects before a result is accepted', async () => {
    const worker = new FakeWorker();
    const controller = new AbortController();
    const promise = planPdfToJpgPages({ pages: [0], pageCount: 1, maxPages: 10 }, new ProcessingScope(), { workerFactory: () => worker as unknown as Worker, signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminated).toBe(true);
  });
});
