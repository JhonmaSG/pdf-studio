# Licencias iniciales

Inventario generado para la tarea 1.1. Las versiones están fijadas en `package.json` y el detalle completo de dependencias transitivas queda respaldado por `package-lock.json`.

## Dependencias directas

| Paquete | Versión | Licencia | Repositorio | Uso |
|---|---:|---|---|---|
| React / React DOM | 19.3.1 | MIT | https://github.com/facebook/react | UI |
| React Router DOM | 7.18.8 | MIT | https://github.com/remix-run/react-router | HashRouter y navegación |
| lucide-react | 0.468.0 | ISC | https://github.com/lucide-icons/lucide | Iconos |
| Vite | 8.4.6 | MIT | https://github.com/vitejs/vite | Build y servidor de desarrollo |
| TypeScript | 7.1.2 | Apache-2.0 | https://github.com/microsoft/TypeScript | Tipado estricto |
| Tailwind CSS | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss | Estilos |
| @tailwindcss/vite | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss | Integración Vite |
| vite-plugin-pwa | 2.0.0 | MIT | https://github.com/vite-pwa/vite-plugin-pwa | PWA y precache |
| Vitest | 5.1.2 | MIT | https://github.com/vitest-dev/vitest | Pruebas unitarias |
| Testing Library React | 16.3.3 | MIT | https://github.com/testing-library/react-testing-library | Pruebas de componentes |
| Playwright | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright | Pruebas E2E |
| pdf-lib | 1.17.1 | MIT | https://github.com/Hopding/pdf-lib | Edición y composición estructural de PDF en memoria |
| JSZip | 3.10.1 | MIT | https://github.com/Stuk/jszip | Generación local de ZIP para resultados múltiples |

## Criterio de revisión

Las licencias y repositorios se revisaron al inicializar el proyecto mediante los metadatos publicados por npm. Antes de producción se debe regenerar este inventario, revisar licencias transitivas (`npm ls --all`) y registrar cualquier cambio en la tarea 6.6. No se añadió una dependencia de property-based testing porque queda condicionada por el diseño.
