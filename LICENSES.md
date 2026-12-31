# Inventario de licencias

Inventario revisado para la tarea 6.6 a partir de `package.json` y de los metadatos de licencia, versión y repositorio disponibles en `package-lock.json`. Las versiones listadas son las versiones efectivamente instaladas en el lockfile, no rangos semver.

## Dependencias directas de runtime

| Paquete | Versión exacta | Licencia | Repositorio | Uso |
|---|---:|---|---|---|
| React | 19.3.1 | MIT | https://github.com/facebook/react | UI |
| React DOM | 19.3.1 | MIT | https://github.com/facebook/react | Renderizado de UI |
| React Router DOM | 7.18.8 | MIT | https://github.com/remix-run/react-router | HashRouter y navegación |
| lucide-react | 0.468.0 | ISC | https://github.com/lucide-icons/lucide | Iconos |
| pdf-lib | 1.17.1 | MIT | https://github.com/Hopding/pdf-lib | Edición y composición PDF en memoria |
| pdfjs-dist | 4.10.38 | Apache-2.0 | https://github.com/mozilla/pdf.js | Lectura y renderizado PDF local |
| JSZip | 3.10.1 | MIT OR GPL-3.0-or-later | https://github.com/Stuk/jszip | ZIP local de resultados múltiples |

## Dependencias directas de build, pruebas y publicación

| Paquete | Versión exacta | Licencia | Repositorio | Uso |
|---|---:|---|---|---|
| Vite | 8.4.6 | MIT | https://github.com/vitejs/vite | Build y servidor de desarrollo |
| TypeScript | 7.1.2 | Apache-2.0 | https://github.com/microsoft/TypeScript | Tipado estricto |
| Tailwind CSS | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss | Estilos |
| @tailwindcss/vite | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss | Integración Tailwind/Vite |
| vite-plugin-pwa | 2.0.0 | MIT | https://github.com/vite-pwa/vite-plugin-pwa | Manifest, precache y Service Worker |
| Vitest | 5.1.2 | MIT | https://github.com/vitest-dev/vitest | Pruebas unitarias e integración |
| Testing Library React | 16.3.3 | MIT | https://github.com/testing-library/react-testing-library | Pruebas de componentes |
| @testing-library/jest-dom | 6.9.1 | MIT | https://github.com/testing-library/jest-dom | Matchers de DOM |
| @testing-library/user-event | 14.6.1 | MIT | https://github.com/testing-library/user-event | Interacciones de pruebas |
| Playwright | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright | Pruebas E2E |
| @playwright/test | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright | Runner E2E |
| jsdom | 27.2.0 | MIT | https://github.com/jsdom/jsdom | DOM para pruebas |
| @vitejs/plugin-react | 6.0.1 | MIT | https://github.com/vitejs/vite-plugin-react | Transformación React en Vite |
| @types/node | 24.10.1 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | Tipos Node |
| @types/react | 19.2.13 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | Tipos React |
| @types/react-dom | 19.2.3 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | Tipos React DOM |

## Dependencias transitivas relevantes

Estas dependencias son importantes por formar parte del runtime PDF/ZIP o del pipeline de build/PWA. El listado no sustituye la revisión completa del árbol transitivo del lockfile.

| Paquete | Versión exacta | Licencia | Repositorio | Motivo de inclusión |
|---|---:|---|---|---|
| @pdf-lib/standard-fonts | 1.0.0 | MIT | https://github.com/Hopding/pdf-lib | Fuentes estándar usadas por pdf-lib |
| @pdf-lib/upng | 1.0.1 | MIT | https://github.com/Hopding/pdf-lib | Codificación PNG de pdf-lib |
| pako | 1.0.11 | MIT AND Zlib | https://github.com/nodeca/pako | Compresión usada por PDF y JSZip |
| tslib | 1.14.1 | 0BSD | https://github.com/microsoft/tslib | Helpers de TypeScript usados por librerías |
| readable-stream | 2.3.8 | MIT | https://github.com/nodejs/readable-stream | Dependencia de JSZip |
| lie | 3.3.0 | MIT | https://github.com/ForbesLindesay/lie | Promesas usadas por JSZip |
| immediate | 3.0.6 | MIT | https://github.com/YuzuJS/setImmediate | Dependencia de JSZip |
| react-router | 7.18.8 | MIT | https://github.com/remix-run/react-router | Implementación base de React Router DOM |
| set-cookie-parser | 2.7.3 | MIT | https://github.com/nfriedly/set-cookie-parser | Dependencia de React Router |
| scheduler | 0.28.0 | MIT | https://github.com/facebook/react | Coordinación de tareas de React DOM |
| workbox-build | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Generación del Service Worker |
| workbox-window | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Integración del Service Worker en navegador |
| workbox-core | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Núcleo de Workbox |
| workbox-precaching | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Precache de recursos estáticos |
| workbox-routing | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Ruteo del Service Worker |
| workbox-strategies | 7.4.1 | MIT | https://github.com/googlechrome/workbox | Estrategias de cache |
| idb | 7.1.1 | ISC | https://github.com/jakearchibald/idb | Soporte interno de Workbox |
| @babel/core | 7.29.21 | MIT | https://github.com/babel/babel | Pipeline transitivo de Workbox |
| rollup | 4.71.1 | MIT | https://github.com/rollup/rollup | Bundling transitivo de build |
| rolldown | 1.6.0 | MIT | https://github.com/rolldown/rolldown | Bundling usado por Vite |
| lightningcss | 1.33.0 | MPL-2.0 | https://github.com/parcel-bundler/lightningcss | Procesamiento CSS de Tailwind/Vite |
| postcss | 8.5.35 | MIT | https://github.com/postcss/postcss | Transformación CSS |
| glob | 11.1.0 | BlueOak-1.0.0 | https://github.com/isaacs/node-glob | Descubrimiento de recursos en Workbox |

## Decisiones y riesgos de licenciamiento

- Se conservaron las dependencias aprobadas por el diseño. No se añadió `fast-check`: el diseño lo deja condicionado a una revisión posterior y no es necesario para este inventario.
- Las licencias se copiaron como expresiones SPDX publicadas en el lockfile. En particular, `jszip` permite MIT o GPL-3.0-or-later, `pako` combina MIT y Zlib, `lightningcss` usa MPL-2.0 y `glob` usa BlueOak-1.0.0. Estas obligaciones deben conservarse en cualquier distribución de los artefactos correspondientes.
- Las dependencias de runtime se empaquetan localmente. No se usan CDN ni servicios de procesamiento, por lo que el inventario cubre también los paquetes que llegan al navegador mediante el bundle.
- Las dependencias de build no forman parte necesariamente del bundle publicado, pero se documentan porque participan en la generación de `dist`, PWA y pruebas reproducibles.
- El lockfile contiene el árbol transitivo completo y sus metadatos. Este documento resume las dependencias transitivas relevantes para el producto; antes de publicar una actualización se debe revisar de nuevo todo el árbol, incluidos cambios de licencia y paquetes opcionales por plataforma.
- Riesgos restantes: los paquetes transitivos pueden cambiar al actualizar rangos, los paquetes opcionales nativos pueden variar por sistema operativo y la compatibilidad de licencias de una distribución final debe validarse con asesoría legal cuando el producto se redistribuya comercialmente.

## Verificación

El inventario se valida con:

```text
npm run validate:inventory
```

El script comprueba que cada dependencia directa de `package.json` esté en `package-lock.json` y aparezca en este inventario. La revisión de licencias transitivas se apoya en los campos `license` del lockfile y no pretende sustituir avisos legales completos de cada proyecto upstream.
