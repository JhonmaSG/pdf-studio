# Design Document

## Overview

PDF Studio será una PWA frontend que ejecuta todas las operaciones en el navegador. React presenta workflows compartidos; servicios tipados coordinan selección, validación, procesamiento y descargas; pdf-lib modifica PDFs; PDF.js renderiza páginas; Canvas convierte imágenes y captura firmas; Web Workers aíslan operaciones pesadas cuando la librería y el entorno lo permiten.

Decisiones principales:

- Usar `HashRouter` por defecto para evitar configuración de fallback en GitHub Pages.
- Mantener documentos únicamente en memoria. El Service Worker tendrá una estrategia de precache limitada a recursos de la aplicación.
- Mantener `File`, `ArrayBuffer`, `Blob` y URLs de objeto dentro de un alcance de operación y liberar referencias mediante un coordinador de ciclo de vida.
- Separar cada herramienta en feature modules con un contrato común de carga, validación, configuración, procesamiento y resultado.
- Usar PDF.js para lectura/renderizado y pdf-lib para composición estructural. Rotaciones y anotaciones operarán sobre páginas PDF, sin rasterizar salvo las conversiones que lo requieren.
- Priorizar estabilidad con límites configurables de tamaño, páginas, resolución y concurrencia.

## Architecture

```mermaid
flowchart TD
  UI[React routes and shared UI] --> Feature[Feature workflow]
  Feature --> Services[File validation, lifecycle, download]
  Feature --> Engines[PDF and image engines]
  Engines --> PDFLib[pdf-lib]
  Engines --> PDFJS[PDF.js]
  Engines --> Canvas[Canvas API]
  Feature -. heavy work .-> Worker[Web Worker adapters]
  Services --> Memory[In-memory operation scope]
  PWA[Vite PWA Service Worker] --> Static[Static app resources only]
  CI[GitHub Actions] --> Dist[dist static output]
```

### Repository structure

```text
src/
├── app/                 # App shell, providers, routes
├── components/          # layout, navigation, upload, viewer, progress, common
├── features/            # one independently testable module per tool
├── engines/             # pdf-lib, PDF.js, image and canvas adapters
├── workers/             # worker entrypoints and typed message contracts
├── services/            # file, download, processing, lifecycle services
├── hooks/               # UI and operation hooks
├── types/               # shared domain and worker types
├── utils/               # pure helpers and limits
├── styles/              # Tailwind entry and theme tokens
└── main.tsx
public/                  # manifest, icons, static metadata
 tests/
├── unit/
├── components/
├── integration/
└── e2e/
.github/workflows/deploy.yml
LICENSES.md
README.md
```

### Routing and deployment

`HashRouter` provides stable navigation under project subpaths. Vite `base` is configurable through the deployment environment, and all worker/PDF.js URLs are derived from the resolved asset base rather than hard-coded root paths. GitHub Actions builds `dist` and deploys it to Pages. A custom domain can use `/` while a project site uses its repository subpath.

### Processing boundaries

Feature components never call pdf-lib or PDF.js directly. They invoke typed engine/service functions. A `ProcessingScope` owns temporary buffers, object URLs, canvases, worker handles, and cleanup callbacks. Cleanup runs in success, error, cancellation, reset, and unmount paths. No persistence adapter is included in the architecture.

## Components and Interfaces

### Shared UI

- `AppShell`, `Navbar`, `Footer`, `ThemeProvider`.
- `ToolCatalog` and `ToolCard` for searchable categories and popular tools.
- `FileDropzone` and `FileList` for accessible selection, drag/drop, ordering, and removal.
- `PdfViewer` with page model, thumbnail rail, zoom, navigation, progressive page rendering, and render-error state.
- `ProcessingStatus`, `ErrorNotice`, `ResultDownload`, and `ResetWorkflow`.

### Services and engines

```ts
interface FileValidationService {
  validatePdf(file: File, limits: ResourceLimits): Promise<ValidatedPdfFile>;
  validateImage(file: File, limits: ResourceLimits): Promise<ValidatedImageFile>;
}

interface PdfEngine {
  merge(inputs: Uint8Array[], scope: ProcessingScope): Promise<Uint8Array>;
  extract(input: Uint8Array, ranges: PageRange[], scope: ProcessingScope): Promise<Uint8Array[]>;
  reorder(input: Uint8Array, pages: PageIndex[], scope: ProcessingScope): Promise<Uint8Array>;
  rotate(input: Uint8Array, rotations: PageRotation[], scope: ProcessingScope): Promise<Uint8Array>;
  annotate(input: Uint8Array, annotations: PdfAnnotation[], scope: ProcessingScope): Promise<Uint8Array>;
}

interface PdfRenderEngine {
  load(input: Uint8Array, scope: ProcessingScope): Promise<PdfDocumentHandle>;
  renderPage(document: PdfDocumentHandle, page: number, options: RenderOptions, scope: ProcessingScope): Promise<ImageBitmap | HTMLCanvasElement>;
}

interface DownloadService {
  download(blob: Blob, filename: string): void;
  zip(files: DownloadEntry[], filename: string, scope: ProcessingScope): Promise<Blob>;
}
```

### Feature contracts

Each feature owns typed configuration and maps it to a service call. Merge, split, organize, rotate, delete-pages, JPG-to-PDF, PDF-to-JPG, watermark, page-numbers, and sign each expose validation, processing, result, reset, and error states. Delete-pages reuses organize's page-selection engine but remains a separate route and user entry point.

## Data Models

- `ToolDefinition`: id, title, description, category, icon, route, capability flags.
- `ValidatedPdfFile`: original `File`, byte length, page count, and parsed metadata held only for the active operation.
- `PageSelection`: ordered zero-based page indexes.
- `PageRange`: inclusive start/end indexes with validation against page count.
- `PageRotation`: page index and quarter-turn value restricted to 90, 180, 270.
- `ImageExportOptions`: orientation, margins, fit mode, quality, resolution.
- `WatermarkOptions`, `PageNumberOptions`, `SignaturePlacement`: serializable in-memory settings only.
- `ResourceLimits`: maximum bytes, pages, pixels, render scale, concurrent renders, and operation timeout.
- `OperationResult`: result kind, Blob, filename, MIME type, optional multiple entries, and cleanup status.

## Error Handling

Errors are classified as unsupported input, invalid/corrupt/protected PDF, resource limit, render failure, cancellation, worker failure, and unexpected internal failure. The user sees a localized actionable message without raw stack traces or document contents. The original file is never mutated. Worker failures fall back only when the operation remains safe and within limits; otherwise the operation stops. All paths call scope cleanup in `finally`.

PDF.js worker configuration is bundled locally. A missing worker or base-path error is reported as a setup/render error and covered by deployment tests. ZIP creation and downloads remain local and do not upload data.

## Testing Strategy

- Vitest unit tests for validators, ranges, rotations, cleanup, naming, limits, and pure option mapping.
- React Testing Library tests for dropzone, ordering, page selection, viewer controls, loading/error/result states, theme, and keyboard access.
- Integration tests with small real PDFs and JPG fixtures verify every engine operation and reopen generated PDFs.
- Playwright tests exercise each tool, downloads, invalid input, reset, project-subpath deployment, and offline reload after service-worker installation.
- Memory-sensitive tests verify bounded PDF-to-JPG rendering and cleanup of object URLs, canvases, and operation references.
- License and bundle checks run in CI and fail when the dependency inventory is stale or a forbidden network processing call is introduced.

## Correctness Properties

### Property 1: Local processing and cleanup

For every accepted input and every terminal operation outcome, processing uses only in-memory document data and releases all operation-owned temporary resources after success, failure, cancellation, reset, or unmount.

**Validates: Requirements 1.1, 1.2, 1.3, 8.3, 9.3**

### Property 2: Page-selection preservation

For every valid PDF and every valid ordered retained-page selection, the generated PDF contains exactly those pages in that order, while the original input bytes remain unchanged.

**Validates: Requirements 4.3, 8.3**

### Property 3: Rotation domain and structural output

For every valid PDF and every page rotation request containing only 90, 180, or 270 degree values, the output reopens as a valid PDF, preserves page content objects, and applies the requested page rotations without rasterization.

**Validates: Requirements 4.4**

### Property 4: Download result validity

For every successful tool operation, each advertised PDF result reopens through the PDF engine, each image result decodes as the advertised MIME type, and each ZIP result contains exactly its advertised entries.

**Validates: Requirements 4.1, 4.2, 6.1, 6.2, 7.1, 7.2, 7.3, 8.1, 8.2**

### Property 5: Selection and range validation

For every invalid file signature, unsupported type, malformed range, duplicate-invalid selection, or out-of-limit input, validation rejects before engine mutation and returns an actionable typed error.

**Validates: Requirements 3.1, 3.2, 9.3**

### Property 6: Offline resource boundary

For every Service Worker cache entry, the entry is an application resource and never contains user document bytes; after precache completion, the application shell and bundled processing resources resolve without a network request.

**Validates: Requirements 1.4, 10.2, 10.3**

Generated invariant tests are suitable for pure page-selection, range, rotation, validation, and cleanup invariants. Use `fast-check` only as a development/test dependency if approved after license and bundle review, with at least 100 iterations per property. UI rendering, downloads, PWA installation, and browser compatibility use example, integration, and end-to-end tests instead of generated invariant tests.

## Dependency and License Decisions

The initial direct dependency set is restricted to the approved stack. The project will record exact versions after package initialization, license URLs, repositories, bundle impact, and relevant transitive licenses in `LICENSES.md`. Canvas, Web Workers, browser APIs, and the File API require no package. No CDN is permitted for React, PDF.js, pdf-lib, workers, or runtime assets.

## Risks and Mitigations

- **Large PDFs exceed browser memory:** enforce limits, progressive rendering, bounded concurrency, worker isolation, and clear failure messages.
- **PDF features unsupported by pdf-lib:** detect unsupported/protected structures and reject safely; do not claim universal PDF compatibility.
- **PDF.js worker path breaks under Pages subpath:** derive URLs from Vite base and test both project and user-domain builds.
- **Offline cache accidentally captures user data:** precache explicit static assets and test cache contents; never use broad runtime caching for Blob/File requests.
- **Signature expectations exceed graphical scope:** label output clearly as a graphical representation, not a certified digital signature.
- **Licenses or package size change:** pin versions, review before updates, and keep an inventory gate in CI.

## Acceptance Matrix

| Area | Requirements | Primary verification |
|---|---|---|
| Privacy/lifecycle | 1, 8 | Unit, integration, cache inspection |
| Shared UX | 2, 3, 5 | Component and E2E |
| PDF tools | 4, 7 | Real fixture integration tests |
| Image tools | 6 | Canvas/PDF integration tests |
| Architecture/performance | 9 | Typecheck, bundle, worker and memory tests |
| PWA/Pages | 10 | Production build, Playwright offline, deployment smoke |
| Dependencies/quality | 11 | Inventory, license and CI checks |
