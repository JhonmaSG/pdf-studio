# Requirements Document

## Introduction

PDF Studio será una aplicación web frontend, privada y estática para procesar documentos PDF e imágenes localmente en navegadores modernos. El MVP se publicará como archivos estáticos en GitHub Pages, utilizará React y TypeScript, y ofrecerá diez herramientas funcionales sin backend, almacenamiento remoto, APIs externas ni servicios de pago.

## Glossary

- **Aplicación**: PDF Studio y sus recursos ejecutados en el navegador.
- **Documento de usuario**: Archivo PDF o imagen seleccionado por la persona usuaria.
- **Procesamiento local**: Operación ejecutada dentro del navegador sin enviar el documento fuera de la aplicación.
- **Motor PDF**: Código basado en pdf-lib para modificar o generar PDF y PDF.js para leer y renderizar páginas.
- **Visualizador**: Componente reutilizable que renderiza páginas PDF, miniaturas, navegación y zoom.
- **Resultado**: Archivo PDF, imagen o archivo ZIP generado por una operación.
- **Herramienta**: Una de las diez capacidades del MVP: unir, dividir, organizar, rotar, eliminar páginas, JPG a PDF, PDF a JPG, marca de agua, numeración o firma gráfica.
- **Recursos temporales**: Referencias en memoria, objetos Blob, URLs de objetos, canvases, workers y buffers usados durante una operación.
- **GitHub Pages**: Servicio de publicación de archivos estáticos usado para alojar la aplicación.
- **PWA**: Aplicación web instalable con recursos estáticos almacenados por un Service Worker.

## Requirements

### Requirement 1: Privacidad y procesamiento local

**User Story:** Como persona usuaria, quiero que mis documentos permanezcan en mi dispositivo para procesarlos de forma privada.

#### Acceptance Criteria

1. THE Aplicación SHALL process each Documento de usuario entirely in browser memory without sending document bytes to a server, external API, analytics service, or cloud processor.
2. THE Aplicación SHALL not persist Documento de usuario data in localStorage, IndexedDB, a database, or remote storage.
3. WHEN processing finishes, fails, or is cancelled, THE Aplicación SHALL release temporary references, revoke no-longer-needed object URLs, and clear operation resources.
4. THE Service Worker SHALL cache only application resources and SHALL NOT cache Documento de usuario data.

### Requirement 2: Plataforma, navegación y experiencia

**User Story:** Como persona usuaria, quiero navegar por una aplicación clara y responsive desde un navegador moderno.

#### Acceptance Criteria

1. THE Aplicación SHALL provide a responsive light and dark interface with original PDF Studio branding, shared components, Lucide icons, keyboard-accessible controls, loading states, errors, success notifications, and no copied iLovePDF branding or protected assets.
2. THE Aplicación SHALL provide a home page with navbar, original logo, tool search, popular tools, categories, upload entry point, privacy information, and footer.
3. THE Aplicación SHALL provide navigation to each Herramienta through React Router using a GitHub Pages-compatible routing strategy.
4. THE Aplicación SHALL support current Chrome, Edge, and Firefox releases using browser APIs available in modern versions.

### Requirement 3: Selección y validación de archivos

**User Story:** Como persona usuaria, quiero seleccionar archivos válidos y recibir errores claros antes del procesamiento.

#### Acceptance Criteria

1. THE Aplicación SHALL provide reusable file selection and drag-and-drop controls that expose file name, type, size, ordering, removal, and reset actions as applicable.
2. WHEN a selected file has an unsupported type, invalid signature, corrupt structure, protected content that cannot be processed, or exceeds configured resource limits, THE Aplicación SHALL reject it before processing and SHALL show an actionable error without modifying the original.
3. THE Aplicación SHALL show operation progress, prevent conflicting submissions during processing, and expose a clear result or error state.

### Requirement 4: Operaciones PDF estructurales

**User Story:** Como persona usuaria, quiero combinar y reorganizar PDFs sin rasterizar su contenido innecesariamente.

#### Acceptance Criteria

1. WHEN valid PDFs are selected for Merge PDF, THE Aplicación SHALL merge them in the displayed order and SHALL provide a downloadable Resultado that can be reopened as a valid PDF.
2. WHEN a valid PDF and split instructions are supplied, THE Aplicación SHALL extract individual pages or requested ranges and SHALL provide each Resultado for download, including a ZIP when multiple results are requested.
3. WHEN pages are reordered or selected for deletion in Organize PDF or Delete PDF Pages, THE Aplicación SHALL generate a new PDF with exactly the retained pages in the requested order and SHALL preserve the original file.
4. WHEN rotation is requested for selected pages or the complete document, THE Aplicación SHALL apply 90, 180, or 270 degree page rotations without rasterizing page content and SHALL provide a valid downloadable Resultado.

### Requirement 5: Visualización PDF reutilizable

**User Story:** Como persona usuaria, quiero inspeccionar páginas antes de aplicar cambios.

#### Acceptance Criteria

1. THE Visualizador SHALL render PDF pages with PDF.js and SHALL provide page navigation, current page information, thumbnails, zoom controls, and progressive rendering where supported.
2. WHEN PDF.js cannot load or render a document or page, THE Visualizador SHALL show a recoverable error state and SHALL not leave unreleased temporary resources.
3. THE Aplicación SHALL reuse the same Visualizador implementation in Organize PDF, Rotate PDF, Delete PDF Pages, Watermark, Page Numbers, and Sign PDF.

### Requirement 6: Conversión de imágenes

**User Story:** Como persona usuaria, quiero convertir entre JPG/JPEG y PDF manteniendo control sobre el resultado.

#### Acceptance Criteria

1. WHEN valid JPG or JPEG images are supplied, JPG to PDF SHALL preserve their displayed order and SHALL generate a valid PDF using configured orientation, margins, page fitting, and image quality settings.
2. WHEN valid PDF pages are selected for PDF to JPG, THE Aplicación SHALL render the selected pages with the configured resolution and SHALL provide individual JPG downloads or a ZIP for multiple results.
3. WHEN image conversion risks exceeding browser resources, THE Aplicación SHALL limit or stage rendering, report the limitation, and release canvases and object URLs after completion or failure.

### Requirement 7: Edición visual de PDF

**User Story:** Como persona usuaria, quiero añadir información visual a páginas seleccionadas sin afirmar que constituye una firma digital certificada.

#### Acceptance Criteria

1. WHEN watermark settings are supplied, Watermark SHALL add configurable text, size, color, opacity, rotation, position, and page selection to a new valid PDF.
2. WHEN page-number settings are supplied, Page Numbers SHALL add numbers with configurable position, size, color, available font, starting page, starting number, and page selection to a new valid PDF.
3. WHEN a drawn signature is supplied, Sign PDF SHALL allow clearing, previewing, sizing, positioning, selecting one or more pages, and embedding the graphical signature into a new valid PDF.
4. THE Aplicación SHALL label the Sign PDF output as a graphical representation and SHALL NOT claim that it is a certified or cryptographic digital signature.

### Requirement 8: Descargas y ciclo de vida

**User Story:** Como persona usuaria, quiero descargar resultados sin que la aplicación conserve mis documentos.

#### Acceptance Criteria

1. WHEN an operation succeeds, THE Aplicación SHALL offer a download for the Resultado with an appropriate filename and MIME type.
2. WHEN multiple results exist, THE Aplicación SHALL offer individual downloads and a ZIP generated locally with JSZip where the tool supports ZIP output.
3. WHEN the user resets a tool or leaves its workflow, THE Aplicación SHALL clear in-memory document references and temporary resources that are no longer required.

### Requirement 9: Rendimiento y arquitectura

**User Story:** Como responsable técnico, quiero que la aplicación sea mantenible y estable con documentos razonables.

#### Acceptance Criteria

1. THE Aplicación SHALL use strict TypeScript, typed shared interfaces, centralized validation and error handling, separated UI and processing layers, and no avoidable any types.
2. THE Aplicación SHALL lazy-load heavy PDF engines, split tool code where practical, and use Web Workers for compatible heavy operations without blocking the main user interface.
3. WHEN resource limits or browser constraints prevent reliable processing, THE Aplicación SHALL stop safely, explain the limitation, and preserve the original Documento de usuario.
4. THE Aplicación SHALL provide independent unit and integration seams for every Herramienta and SHALL avoid duplicate PDF rendering implementations.

### Requirement 10: PWA, offline y despliegue

**User Story:** Como persona usuaria y mantenedora, quiero instalar y publicar PDF Studio como una aplicación estática.

#### Acceptance Criteria

1. THE Aplicación SHALL build into static files with Vite and SHALL run without a backend, Node.js production server, database, authentication, external processing API, or paid service.
2. THE Aplicación SHALL provide a PWA manifest, own icons, and a Service Worker that caches required application HTML, CSS, JavaScript, workers, icons, and other static resources after installation.
3. WHEN the initial installation and resource caching have completed, THE Aplicación SHALL load and provide supported local processing offline without CDN access.
4. THE GitHub Pages deployment SHALL publish the dist directory through GitHub Actions and SHALL support both project-subpath and user-domain base URLs, including correct worker, asset, router, and PWA paths.

### Requirement 11: Dependencias, licencias y calidad

**User Story:** Como responsable del proyecto, quiero que las dependencias y la calidad sean verificables.

#### Acceptance Criteria

1. THE Aplicación SHALL use the approved stack of React, TypeScript, Vite, Tailwind CSS, React Router, pdf-lib, PDF.js, Canvas API, JSZip, Vitest, React Testing Library, Playwright, Web Workers, vite-plugin-pwa, and Lucide React unless an approved technical exception is documented.
2. BEFORE adding a dependency, THE project SHALL record its maintenance status, license, version, repository, compatibility, approximate size impact, and transitive-license considerations.
3. THE project SHALL include LICENSES.md with direct and relevant transitive dependency license information and SHALL include setup, testing, privacy, offline, and GitHub Pages deployment documentation.
4. THE test suite SHALL cover valid, invalid, corrupt, protected, blank, multi-page, differently oriented, and resource-heavy documents, result re-opening, downloads, processing errors, and resource cleanup across unit, component, integration, and end-to-end tests.
