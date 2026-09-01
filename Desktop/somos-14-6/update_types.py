import os

filepath = r'C:\Users\Mariana\Desktop\somos-14-6\types\index.ts'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

replacement = '''export interface Insumo {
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

export interface Producto {
  id: string;
  nombre: string;
  receta: RecetaItem[];
  tiempoElaboracionMinutos: number;
  stockActual?: number;
}

export interface VentaItem {
  idProducto: string;
  cantidad: number;
  precioVenta: number;
}

export interface Venta {
  id: string;
  fecha: Timestamp;
  cliente: string;
  items: VentaItem[];
  estado: 'completado' | 'pendiente' | 'cancelado';
  total: number;
}'''

import re
# Use regex to replace the old block
pattern = r'export interface Insumo \{.*tiempoElaboracionMinutos: number;\n\}'
content = re.sub(pattern, replacement, content, flags=re.DOTALL)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
