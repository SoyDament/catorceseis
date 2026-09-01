import os

filepath = r'C:\Users\Mariana\.gemini\antigravity-ide\brain\6333c713-73c3-4a7e-a811-15a4e33de2cb\task.md'
with open(filepath, 'w', encoding='utf-8') as f:
    f.write('''# Sistema de Almacenaje Integral - Tareas

- [x] 1. Actualizar Modelos de Datos (	ypes/index.ts)
- [x] 2. Actualizar Servicios de Firestore
  - [x] Insumos (Stock, Categorías)
  - [x] Productos (Stock)
  - [x] Ventas (Nuevo servicio)
- [x] 3. Mejorar Módulo de Insumos
  - [x] Agregar campos (Stock Actual, Stock Mínimo, Categoría) al Modal
  - [x] Añadir indicador visual de "Stock Bajo" y Filtro
  - [x] Exportar Insumos a Excel (CSV)
- [x] 4. Mejorar Módulo de Productos
  - [x] Mostrar Stock Actual
  - [x] Lógica de "Craftear" (Restar insumos, sumar stock de producto)
- [x] 5. Nuevo Módulo de Ventas
  - [x] Pantalla principal y listado
  - [x] Modal de Nueva Venta (Lógica de deducir stock mixto)
  - [x] Exportar Ventas a Excel (CSV)
- [x] 6. Agregar "Ventas" al menú de navegación (Sidebar/Layout)
- [x] 7. Pruebas, Build y Deploy Final''')

