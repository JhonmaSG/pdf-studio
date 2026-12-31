# PDF Studio

Aplicación web privada para procesar documentos PDF e imágenes localmente en el navegador. Es un frontend estático para GitHub Pages: no requiere backend, cuentas, base de datos ni servicios de procesamiento externos.

## Instalación

Requisitos:

- Node.js 22.14.0 o compatible con el proyecto.
- npm.
- Un navegador moderno: Chrome/Chromium, Edge o Firefox.

```bash
npm ci
```

## Desarrollo y validación

Iniciar el servidor local:

```bash
npm run dev
```

Comandos de calidad:

```bash
npm run typecheck       # comprobación estricta de TypeScript
npm test                # suite Vitest
npm run build           # typecheck y build de producción
npm run validate:inventory
npm run test:e2e        # Playwright en navegadores instalados
```

El servidor de producción local se puede iniciar con `npm run preview`. Los tests E2E usan `http://127.0.0.1:4173` y detectan Chromium, Edge y Firefox según los ejecutables disponibles en la máquina.

## Privacidad y procesamiento local

Los archivos se leen y procesan dentro de la memoria del navegador. PDF Studio no envía bytes de documentos a servidores, APIs externas, analítica ni almacenamiento remoto. La aplicación no guarda documentos en `localStorage`, IndexedDB ni bases de datos. Los resultados se descargan mediante APIs locales del navegador.

Al terminar, fallar, cancelar, restablecer o abandonar un flujo, la aplicación libera referencias temporales, URLs de objetos, canvases y workers cuando ya no son necesarios. El Service Worker solo precachea recursos estáticos de la aplicación y no usa una caché amplia para `File`, `Blob` o documentos de usuario.

## Límites conocidos

Los límites predeterminados protegen la memoria del navegador:

- Archivo máximo: 50 MiB.
- Máximo de páginas: 500 por documento.
- Máximo de píxeles para renderizado: 25.000.000.
- Escala máxima de renderizado: 3.
- Renderizados simultáneos: 2.
- Tiempo máximo de operación: 120 segundos.

Los PDFs protegidos, corruptos o con estructuras no compatibles pueden rechazarse sin modificar el original. Las conversiones PDF a JPG consumen más memoria que las operaciones estructurales. La firma es una representación gráfica y no una firma digital certificada o criptográfica. Los chunks de PDF.js y pdf-lib son grandes y Vite puede mostrar advertencias de tamaño durante el build.

## PWA y uso offline

El build genera `manifest.webmanifest`, el Service Worker y los recursos estáticos necesarios para la instalación. Después de que el navegador complete la instalación y el precache, la interfaz y los recursos de procesamiento incluidos pueden cargarse sin red. El procesamiento sigue ocurriendo localmente. La primera instalación requiere red para descargar los recursos de la aplicación.

## GitHub Pages

El workflow de GitHub Actions ejecuta `npm ci`, typecheck, Vitest, validación del inventario y build, y publica `dist` en GitHub Pages. HashRouter permite trabajar bajo subrutas. El build soporta la raíz de un dominio personalizado y una subruta de proyecto:

```bash
BASE_PATH=/ npm run build -- --outDir dist-root
BASE_PATH=/pdf-studio/ npm run build -- --outDir dist-subpath
```

En GitHub Pages se debe seleccionar **GitHub Actions** como origen de publicación. El workflow de despliegue no se ejecuta desde este entorno local.

## Ramas y contribución

Cada sprint se desarrolla en una rama independiente con el formato `feature/sprint-N`. La rama del siguiente sprint parte de la rama integrada y aprobada del sprint anterior. No se versionan `node_modules`, builds, resultados de pruebas ni archivos `.env` locales. Las dependencias se fijan en `package-lock.json` y su inventario se mantiene en `LICENSES.md`.

## Riesgos conocidos

- PDFs grandes pueden superar la memoria disponible incluso dentro de límites si el navegador tiene poca memoria.
- Algunas características PDF avanzadas no son compatibles con pdf-lib y deben rechazarse de forma segura.
- Un cambio incorrecto en la base de Vite puede romper workers o recursos bajo una subruta de Pages.
- La disponibilidad de offline depende de que el Service Worker haya terminado de instalarse y de las políticas del navegador.
- La compatibilidad E2E depende de que Playwright y los navegadores estén instalados en la máquina que ejecuta la suite.
