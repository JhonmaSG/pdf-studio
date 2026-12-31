# PDF Studio

PDF Studio es una aplicación web privada para trabajar con documentos PDF e imágenes directamente en el navegador. Ofrece diez herramientas funcionales, no necesita cuentas ni backend y está publicada como una aplicación estática.

**Acceso:** [https://jhonmasg.github.io/pdf-studio/](https://jhonmasg.github.io/pdf-studio/)

## Herramientas

- **Unir PDF:** combina varios PDF en el orden elegido.
- **Dividir PDF:** extrae páginas individuales o rangos y permite descargar los resultados por separado o en un ZIP.
- **Organizar PDF:** reordena páginas para crear una nueva versión del documento.
- **Rotar PDF:** gira páginas seleccionadas o todo el documento 90, 180 o 270 grados.
- **Eliminar páginas:** quita las páginas seleccionadas y conserva el resto.
- **JPG a PDF:** convierte imágenes JPG o JPEG a PDF con opciones de orientación, márgenes, ajuste y calidad.
- **PDF a JPG:** convierte páginas seleccionadas a imágenes JPG, individualmente o en un ZIP.
- **Marca de agua:** añade texto configurable a las páginas seleccionadas.
- **Numeración de páginas:** incorpora números con opciones de posición, tamaño, color, fuente y numeración inicial.
- **Firmar PDF:** dibuja y coloca una firma gráfica en una o varias páginas. No crea una firma digital certificada ni criptográfica.

## Privacidad y procesamiento local

Los archivos se leen y procesan dentro de la memoria del navegador. PDF Studio no envía bytes de documentos a servidores, APIs externas, servicios de analítica ni procesadores en la nube. Tampoco guarda documentos en `localStorage`, IndexedDB, bases de datos o almacenamiento remoto.

Los resultados se generan y descargan mediante APIs locales del navegador. Al terminar, fallar, cancelar, restablecer o abandonar un flujo, la aplicación libera las referencias temporales, las URLs de objetos, los canvases y los workers que ya no son necesarios. El Service Worker solo precachea recursos estáticos de la aplicación; no almacena archivos de usuario, `File` ni `Blob`.

## Uso para una persona usuaria

1. Abre [PDF Studio](https://jhonmasg.github.io/pdf-studio/) en Chrome, Edge o Firefox.
2. Selecciona una herramienta desde el catálogo o usa la búsqueda.
3. Arrastra los archivos al área de carga o selecciónalos desde el dispositivo.
4. Revisa el orden, las páginas y las opciones disponibles para esa herramienta.
5. Inicia el procesamiento y espera el resultado. La aplicación muestra el progreso y los errores de forma clara.
6. Descarga el PDF, las imágenes o el ZIP generado. Usa **Restablecer** o cambia de herramienta cuando quieras limpiar el flujo.

Los documentos no salen del dispositivo durante el procesamiento. La aplicación rechaza archivos incompatibles, corruptos, protegidos o demasiado grandes antes de modificarlos.

## Instalación y desarrollo local

Requisitos:

- Node.js 22.14.0 o una versión compatible con el proyecto.
- npm.
- Un navegador moderno: Chrome/Chromium, Edge o Firefox.

Instala las dependencias y arranca el servidor de desarrollo:

```bash
npm ci
npm run dev
```

El servidor local mostrará la dirección en la terminal. Para revisar el build de producción localmente:

```bash
npm run build
npm run preview
```

Comandos de calidad y pruebas:

```bash
npm run typecheck       # comprobación estricta de TypeScript
npm test                # suite Vitest
npm run build           # typecheck y build de producción
npm run validate:inventory
npm run test:e2e        # Playwright en navegadores instalados
```

Los tests E2E usan `http://127.0.0.1:4173` y detectan Chromium, Edge y Firefox según los ejecutables disponibles en la máquina.

## Límites conocidos

Los límites predeterminados protegen la memoria del navegador:

- Archivo máximo: 50 MiB.
- Máximo de páginas: 500 por documento.
- Máximo de píxeles para renderizado: 25.000.000.
- Escala máxima de renderizado: 3.
- Renderizados simultáneos: 2.
- Tiempo máximo de operación: 120 segundos.

Los PDF protegidos, corruptos o con estructuras no compatibles pueden rechazarse sin modificar el original. Las conversiones de PDF a JPG consumen más memoria que las operaciones estructurales. Los chunks de PDF.js y pdf-lib son grandes y Vite puede mostrar advertencias de tamaño durante el build.

## PWA y uso offline

El build genera `manifest.webmanifest`, el Service Worker, los iconos y los recursos estáticos necesarios para instalar PDF Studio como PWA. Después de que el navegador complete la instalación y el precache, la interfaz y los recursos de procesamiento incluidos pueden cargarse sin red. El procesamiento continúa ejecutándose localmente.

La primera instalación necesita conexión para descargar los recursos de la aplicación. La disponibilidad offline depende de que el Service Worker haya terminado de instalarse y de las políticas del navegador.

## GitHub Pages

El workflow de GitHub Actions ejecuta `npm ci`, typecheck, Vitest, la validación del inventario y el build, y publica `dist` en GitHub Pages. `HashRouter` permite navegar bajo subrutas. El build admite tanto la raíz de un dominio personalizado como una subruta de proyecto:

```bash
BASE_PATH=/ npm run build -- --outDir dist-root
BASE_PATH=/pdf-studio/ npm run build -- --outDir dist-subpath
```

En GitHub Pages se debe seleccionar **GitHub Actions** como origen de publicación. El workflow de despliegue no se ejecuta desde este entorno local.

## Ramas y contribución

Cada sprint se desarrolla en una rama independiente con el formato `feature/sprint-N`. La rama del siguiente sprint parte de la rama integrada y aprobada del sprint anterior. No se versionan `node_modules`, builds, resultados de pruebas ni archivos `.env` locales. Las dependencias se fijan en `package-lock.json` y su inventario se mantiene en `LICENSES.md`.

## Riesgos conocidos

- Los PDF grandes pueden superar la memoria disponible incluso dentro de los límites si el navegador tiene poca memoria.
- Algunas características avanzadas de PDF no son compatibles con pdf-lib y deben rechazarse de forma segura.
- Un cambio incorrecto en la base de Vite puede romper workers o recursos bajo una subruta de Pages.
- La compatibilidad E2E depende de que Playwright y los navegadores estén instalados en la máquina que ejecuta la suite.
- La firma disponible es una representación gráfica, no una firma digital certificada.
