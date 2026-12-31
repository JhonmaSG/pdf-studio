# Implementation Plan

## Overview

Plan de implementación del MVP PDF Studio en seis sprints. Las tareas son de implementación, integración, pruebas y documentación. No se incluyen tareas de diseño de producto fuera de los requisitos aprobados.

## Tasks

### 1. Fundamentos y arquitectura

- [x] 1.1 Inicializar Vite, React, TypeScript estricto, Tailwind CSS, HashRouter, Vitest, React Testing Library, Playwright y vite-plugin-pwa con versiones revisadas y documentar licencias iniciales. _Requirements: 9.1, 10.1, 11.1, 11.2, 11.3_
- [x] 1.2 Crear la estructura modular de `src`, tipos compartidos, límites de recursos, contratos de servicios, configuración de entorno/base URL y utilidades de errores. _Requirements: 9.1, 9.4, 10.4_
- [x] 1.3 Implementar `ProcessingScope`, validación centralizada de archivos y limpieza verificable de referencias, Blob URLs, canvases y workers. _Requirements: 1.2, 1.3, 3.2, 8.3, 9.3_
- [x] 1.4 Crear fixtures PDF/JPG pequeños, corruptos, protegidos según disponibilidad y multipágina, y configurar helpers para reabrir resultados. _Requirements: 3.2, 11.4_
- [x] 1.5 Punto de control: ejecutar typecheck, lint, pruebas iniciales y revisión de dependencias antes de iniciar la interfaz.

### 2. Interfaz compartida

- [x] 2.1 Implementar AppShell, Navbar, Footer, tema claro/oscuro, diseño responsive, identidad visual original y accesibilidad base. _Requirements: 2.1, 2.2_
- [x] 2.2 Implementar catálogo, tarjetas, búsqueda, categorías, rutas HashRouter y página principal sin botones que simulen procesamiento. _Requirements: 2.2, 2.3, 3.3_
- [x] 2.3 Implementar FileDropzone, FileList, estados de carga/error/éxito, notificaciones y controles de teclado. _Requirements: 2.1, 3.1, 3.3_
- [x] 2.4 Implementar ResultDownload, ResetWorkflow y contratos de descarga local para uno o varios resultados. _Requirements: 8.1, 8.2, 8.3_
- [x] 2.5 Punto de control: ejecutar pruebas de componentes y validar responsive, navegación y accesibilidad en Chrome, Edge y Firefox.

### 3. Motor PDF y herramientas estructurales

- [x] 3.1 Integrar pdf-lib y PDF.js con imports locales, configuración de workers, carga diferida y adaptadores tipados. _Requirements: 4.1, 5.1, 9.2, 10.3_
- [x] 3.2 Implementar PdfViewer reutilizable con páginas, miniaturas, navegación, zoom, errores y renderizado progresivo. _Requirements: 5.1, 5.2, 5.3_
- [x] 3.3 Implementar Merge PDF con ordenación, eliminación de entradas, validación, procesamiento y descarga. _Requirements: 4.1, 3.1, 8.1_
- [x] 3.4 Implementar Split PDF con páginas individuales, rangos, resultados múltiples y ZIP local. _Requirements: 4.2, 8.2_
- [x] 3.5 Implementar la selección/reordenación compartida y Organize PDF. _Requirements: 4.3, 5.3_
- [x] 3.6 Implementar Rotate PDF con rotación por página, selección múltiple y documento completo sin rasterización. _Requirements: 4.4, 5.3_
- [x] 3.7 Implementar Delete PDF Pages reutilizando selección de páginas y preservando el original. _Requirements: 4.3, 5.3_
- [x] 3.8 Añadir pruebas unitarias, de componentes e integración con PDFs reales para las cinco herramientas estructurales y verificar reapertura de resultados. _Requirements: 4.1, 4.2, 4.3, 4.4, 5.2, 11.4_
- [x] 3.9 Punto de control: ejecutar suite completa del motor, revisar memoria y confirmar que no se realizan solicitudes de procesamiento externas.

### 4. Conversión de imágenes

- [x] 4.1 Implementar adaptadores Canvas y JPG to PDF con orden, orientación, márgenes, ajuste de página y calidad. _Requirements: 6.1_
- [x] 4.2 Implementar PDF to JPG con selección de páginas, resolución configurable, renderizado acotado y ZIP local. _Requirements: 6.2, 6.3, 8.2_
- [x] 4.3 Añadir pruebas de imágenes orientadas, páginas en blanco, multipágina, resultados JPG/PDF reabribles y liberación de canvases/URLs. _Requirements: 6.1, 6.2, 6.3, 11.4_
- [x] 4.4 Punto de control: probar documentos grandes dentro de límites y confirmar comportamiento seguro al superar memoria o píxeles permitidos.

### 5. Herramientas de edición visual

- [ ] 5.1 Implementar Watermark con texto, tamaño, color, transparencia, rotación, posición y selección de páginas. _Requirements: 7.1_
- [ ] 5.2 Implementar Page Numbers con posición, tamaño, color, fuente disponible, página inicial, número inicial y selección. _Requirements: 7.2_
- [ ] 5.3 Implementar canvas de firma con dibujo, limpieza, vista previa, escala, posición, selección múltiple y aplicación gráfica. _Requirements: 7.3, 7.4_
- [ ] 5.4 Añadir pruebas de edición, reapertura de PDF, selección de páginas, validación de opciones y texto explícito de firma no certificada. _Requirements: 7.1, 7.2, 7.3, 7.4, 11.4_
- [ ] 5.5 Punto de control: ejecutar pruebas de las diez rutas y verificar que todos los botones tienen comportamiento real.

### 6. Calidad, PWA y publicación

- [ ] 6.1 Añadir Web Workers para operaciones compatibles, cancelación, progreso, límites y manejo de fallos sin bloquear la interfaz. _Requirements: 3.3, 9.2, 9.3_
- [ ] 6.2 Configurar manifest, iconos propios, precache explícito de recursos estáticos y exclusión comprobable de archivos de usuario del Service Worker. _Requirements: 1.4, 10.2, 10.3_
- [ ] 6.3 Crear GitHub Actions para typecheck, pruebas, build, inventario/licencias y publicación de `dist` en GitHub Pages. _Requirements: 10.1, 10.4, 11.2, 11.3_
- [ ] 6.4 Crear pruebas Playwright para las diez herramientas, descargas, errores, reset, instalación/offline y builds en subruta y dominio raíz. _Requirements: 2.4, 5.1, 8.1, 10.3, 10.4, 11.4_
- [ ] 6.5 Ejecutar pruebas finales en Chrome, Edge y Firefox, corregir errores de TypeScript y documentar límites, privacidad, instalación, desarrollo y despliegue en README.md. _Requirements: 2.4, 9.1, 9.3, 11.3, 11.4_
- [ ] 6.6 Actualizar LICENSES.md con versiones exactas, repositorios, licencias directas y transitorias revisadas, y registrar decisiones y riesgos finales. _Requirements: 11.2, 11.3_
- [ ] 6.7 Punto de control final: confirmar build limpio, suite principal aprobada, PWA offline, publicación de Pages y ausencia de llamadas externas de procesamiento.

## Notes

- Las tareas deben ejecutarse en orden de sprint. Cada punto de control requiere revisión antes de avanzar.
- Las tareas opcionales no se incluyen en el MVP inicial; cualquier ampliación requiere autorización explícita.
- `fast-check` queda condicionado a la revisión de dependencia indicada en diseño. Si no se aprueba, las invariantes se prueban con generadores internos y Vitest sin añadir una librería redundante.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["1.5", "2.1", "2.2", "2.3", "2.4"] },
    { "id": 2, "tasks": ["2.5", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7"] },
    { "id": 3, "tasks": ["3.8", "3.9", "4.1", "4.2", "4.3"] },
    { "id": 4, "tasks": ["4.4", "5.1", "5.2", "5.3", "5.4"] },
    { "id": 5, "tasks": ["5.5", "6.1", "6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 6, "tasks": ["6.7"] }
  ]
}
```
