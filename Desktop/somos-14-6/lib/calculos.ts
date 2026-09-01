import { Insumo, Producto, CostoProducto, VALOR_MINUTO_TRABAJO } from '@/types';

/**
 * Calcula dinámicamente el costo total de un producto usando los precios
 * actuales de los insumos. Si un insumo cambió de precio en Firestore,
 * este cálculo lo refleja automáticamente sin editar el producto.
 */
export function calcularCostoProducto(
  producto: Producto,
  insumosMap: Map<string, Insumo>
): CostoProducto {
  const desglose = producto.receta
    .map(({ idInsumo, cantidadUsada }) => {
      const insumo = insumosMap.get(idInsumo);
      if (!insumo) return null;
      const subtotal = insumo.costoUnitario * cantidadUsada;
      return { insumo, cantidadUsada, subtotal };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const costoTotalInsumos = desglose.reduce((acc, { subtotal }) => acc + subtotal, 0);
  const costoManoObra = producto.tiempoElaboracionMinutos * VALOR_MINUTO_TRABAJO;
  const costoTotalProducto = costoTotalInsumos + costoManoObra;

  return { costoTotalInsumos, costoManoObra, costoTotalProducto, desglose };
}

/** Formatea un número como moneda colombiana (COP) */
export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
