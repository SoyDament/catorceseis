import { Timestamp } from 'firebase/firestore';

export type UnidadMedida = 'unidades' | 'gramos';

export interface Insumo {
  id: string;
  nombre: string;
  precioTotal: number;
  cantidadPaquete: number;
  unidadMedida: UnidadMedida;
  costoUnitario: number; // precioTotal / cantidadPaquete - calculado automáticamente
  urlProveedor?: string;
  fechaActualizacion: Timestamp;
  stockActual?: number;
  stockMinimo?: number;
  categoria?: string;
}

export interface RecetaItem {
  idInsumo: string;
  cantidadUsada: number;
}

export interface Promocion {
  cantidad: number;
  precioTotal: number;
}

export interface Producto {
  id: string;
  nombre: string;
  categoria?: string;
  receta: RecetaItem[];
  tiempoElaboracionMinutos: number;
  stockActual?: number;
  items?: { idInsumo: string; cantidad: number }[];
  costoOperativoExtra?: number;
  costoTotal?: number;
  precioVentaBase?: number;
  promociones?: Promocion[];
}

export interface VentaItem {
  idProducto?: string; // Opcional para items libres
  descripcionLibre?: string; // Para fotocopias, stickers, etc.
  cantidad: number;
  precioVenta: number;
  costoCalculado?: number; // Costo en el momento de la venta para calcular margen
}

export interface Venta {
  id: string;
  fecha: Timestamp;
  cliente: string;
  items: VentaItem[];
  estado: 'completado' | 'pendiente' | 'cancelado';
  total: number;
  metodoPago?: 'efectivo' | 'transferencia' | 'mixto';
}

// Constante de mano de obra
export const VALOR_HORA_TRABAJO = 8000; // $8,000 por hora
export const VALOR_MINUTO_TRABAJO = VALOR_HORA_TRABAJO / 60; // ~$133.33 por minuto

// Resultado del cálculo de costo de un producto (calculado dinámicamente en el frontend)
export interface CostoProducto {
  costoTotalInsumos: number;
  costoManoObra: number;
  costoTotalProducto: number;
  desglose: Array<{
    insumo: Insumo;
    cantidadUsada: number;
    subtotal: number;
  }>;
}
