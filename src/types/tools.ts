import type { ToolId } from './domain';

export type ToolCategory = 'Organizar' | 'Convertir' | 'Editar';

export interface ToolDefinition {
  readonly id: ToolId;
  readonly title: string;
  readonly description: string;
  readonly category: ToolCategory;
  readonly route: string;
  readonly popular?: boolean;
}

export const TOOL_CATALOG: readonly ToolDefinition[] = [
  { id: 'merge', title: 'Unir PDF', description: 'Combina varios PDF en un solo documento.', category: 'Organizar', route: '/tools/merge', popular: true },
  { id: 'split', title: 'Dividir PDF', description: 'Separa un PDF por páginas o rangos.', category: 'Organizar', route: '/tools/split', popular: true },
  { id: 'organize', title: 'Organizar PDF', description: 'Reordena las páginas de tu documento.', category: 'Organizar', route: '/tools/organize' },
  { id: 'rotate', title: 'Rotar PDF', description: 'Gira páginas en la orientación que necesitas.', category: 'Organizar', route: '/tools/rotate' },
  { id: 'delete-pages', title: 'Eliminar páginas', description: 'Quita las páginas que no necesitas.', category: 'Organizar', route: '/tools/delete-pages' },
  { id: 'jpg-to-pdf', title: 'JPG a PDF', description: 'Convierte imágenes JPG en un PDF.', category: 'Convertir', route: '/tools/jpg-to-pdf', popular: true },
  { id: 'pdf-to-jpg', title: 'PDF a JPG', description: 'Exporta páginas de un PDF como imágenes.', category: 'Convertir', route: '/tools/pdf-to-jpg' },
  { id: 'watermark', title: 'Marca de agua', description: 'Añade texto visible a páginas seleccionadas.', category: 'Editar', route: '/tools/watermark' },
  { id: 'page-numbers', title: 'Numerar páginas', description: 'Agrega números a las páginas de tu PDF.', category: 'Editar', route: '/tools/page-numbers' },
  { id: 'sign', title: 'Firmar PDF', description: 'Coloca una representación gráfica de tu firma.', category: 'Editar', route: '/tools/sign' },
];
