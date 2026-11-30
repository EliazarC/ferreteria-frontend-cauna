export const UNIDADES = ['BOLSA', 'KILO', 'UNIDAD', 'GALON'] as const;
export type Unidad = (typeof UNIDADES)[number];

export interface Categoria {
  id: number;
  nombre: string;
}

export interface ProductoRequest {
  codigo: string;
  nombre: string;
  unidad: Unidad;
  precio: number;
  stock: number;
  categoriaId: number;
  descripcion: string;
}

export interface Producto extends ProductoRequest {
  id: number;
  categoriaNombre: string;
  activo: boolean;
}

export interface ErrorApi {
  timestamp: string;
  status: number;
  mensaje: string;
  ruta: string;
  campos: Partial<Record<keyof ProductoRequest, string>> | null;
}
