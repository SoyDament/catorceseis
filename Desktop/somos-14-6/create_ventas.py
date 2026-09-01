import os

filepath = r'C:\Users\Mariana\Desktop\somos-14-6\components\Sidebar.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Add ShoppingCart import
content = content.replace("Package, ShoppingBag, ChefHat, LogOut", "Package, ShoppingBag, ChefHat, LogOut, ShoppingCart")

# Add Ventas link
ventas_link = '''  {
    href: '/ventas',
    label: 'Ventas',
    icon: ShoppingCart,
    description: 'Gestión de ventas',
  },
'''
content = content.replace("];\n\nexport default", ventas_link + "];\n\nexport default")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

# Create app/ventas/page.tsx
os.makedirs(r'C:\Users\Mariana\Desktop\somos-14-6\app\ventas', exist_ok=True)
ventas_page = ''''use client';

import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, CheckCircle2, Search, Trash2, ExternalLink, Download } from 'lucide-react';
import { Venta, Producto } from '@/types';
import { subscribeToVentas, updateVenta, deleteVenta, addVenta } from '@/services/ventasService';
import { subscribeToProductos, updateProducto } from '@/services/productosService';
import { formatCOP } from '@/lib/calculos';
import { Timestamp } from 'firebase/firestore';

export default function VentasPage() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState('');
  const [itemsVenta, setItemsVenta] = useState<Array<{idProducto: string, cantidad: number}>>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubVentas = subscribeToVentas((data) => {
      setVentas(data);
      setLoading(false);
    });
    const unsubProductos = subscribeToProductos(setProductos);
    return () => {
      unsubVentas();
      unsubProductos();
    };
  }, []);

  const productosMap = new Map(productos.map(p => [p.id, p]));

  const ventasFiltradas = ventas.filter(v => 
    v.cliente.toLowerCase().includes(search.toLowerCase()) ||
    v.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleEstadoChange = async (id: string, nuevoEstado: 'completado' | 'pendiente' | 'cancelado') => {
    try {
      await updateVenta(id, { estado: nuevoEstado });
    } catch (err) {
      console.error(err);
      alert('Error al actualizar la venta');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar venta? Esto no restaurará el stock.')) return;
    try {
      await deleteVenta(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVenta = async () => {
    if (!nuevoCliente.trim()) return alert('El cliente es obligatorio');
    if (itemsVenta.length === 0) return alert('Debes agregar al menos un producto');

    setSaving(true);
    try {
      let totalVenta = 0;
      const ventaItemsFinal = [];

      for (const item of itemsVenta) {
        const prod = productosMap.get(item.idProducto);
        if (!prod) continue;
        
        // El precio base lo dejamos como 0 por ahora, el usuario deberá fijar su precio de venta después
        // o si prefieren podemos usar el costo como base, pero mejor es permitir editar precios en otro momento.
        // Por simplidad en V1, asumiremos que el total se calculará después o es manejado fuera por ahora.
        // Opcionalmente podemos pedir el precio de venta en el modal.
        
        ventaItemsFinal.push({
          idProducto: item.idProducto,
          cantidad: item.cantidad,
          precioVenta: 0 // placeholder
        });

        // Restar stock
        if (prod.stockActual !== undefined) {
          const newStock = Math.max(0, prod.stockActual - item.cantidad);
          await updateProducto(prod.id, { stockActual: newStock });
        }
      }

      await addVenta({
        fecha: Timestamp.now(),
        cliente: nuevoCliente,
        items: ventaItemsFinal,
        estado: 'pendiente',
        total: 0
      });

      setModalOpen(false);
      setNuevoCliente('');
      setItemsVenta([]);
    } catch (err) {
      console.error(err);
      alert('Error al registrar la venta');
    } finally {
      setSaving(false);
    }
  };
  
  const exportarCSV = () => {
    const headers = ['ID Venta', 'Cliente', 'Estado', 'Fecha'];
    const rows = ventasFiltradas.map(v => {
      const d = v.fecha.toDate();
      return [v.id, v.cliente, v.estado, d.toLocaleDateString()];
    });
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(',')].concat(rows.map(e => e.join(','))).join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ventas.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div className="mb-8 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center">
            <ShoppingCart size={20} className="text-teal-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Ventas</h1>
            <p className="text-slate-400 text-sm">Registro de ventas y salidas de inventario</p>
          </div>
        </div>
        <button onClick={exportarCSV} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-all border border-slate-700">
          <Download size={16} />
          Exportar Excel
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Buscar por cliente o ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 transition-all" />
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-all shadow-lg shadow-teal-500/20 whitespace-nowrap">
          <Plus size={16} /> Registrar Venta
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : ventasFiltradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
              <ShoppingCart size={28} className="text-slate-600" />
            </div>
            <p className="text-slate-300 font-medium mb-1">{search ? 'Sin resultados' : 'No hay ventas todavía'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Fecha / ID</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Cliente</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Productos</th>
                  <th className="text-center px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Estado</th>
                  <th className="text-center px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {ventasFiltradas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-slate-200 text-sm font-medium">{venta.fecha.toDate().toLocaleDateString()}</p>
                      <p className="text-slate-500 text-xs truncate w-24" title={venta.id}>{venta.id}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-sm">{venta.cliente}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {venta.items.map((it, idx) => {
                           const p = productosMap.get(it.idProducto);
                           return (
                             <p key={idx} className="text-slate-300 text-xs">
                               <span className="text-teal-400 font-medium">{it.cantidad}x</span> {p ? p.nombre : 'Producto eliminado'}
                             </p>
                           );
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <select 
                        value={venta.estado} 
                        onChange={(e) => handleEstadoChange(venta.id, e.target.value as any)}
                        className={	ext-xs px-2.5 py-1 rounded-lg border appearance-none text-center cursor-pointer font-medium
                          
                          
                          
                        }
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="completado">Completado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleDelete(venta.id)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-red-500/20 inline-flex items-center justify-center text-slate-400 hover:text-red-400 transition-all" title="Eliminar">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nueva Venta */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/50 rounded-2xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart size={18} className="text-teal-400" />
                Registrar Venta
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              <div>
                <label className="text-sm text-slate-300 font-medium mb-1.5 block">Cliente o Referencia</label>
                <input type="text" placeholder="Ej. Juan Pérez - IG" value={nuevoCliente} onChange={e => setNuevoCliente(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50" />
              </div>

              <div>
                <label className="text-sm text-slate-300 font-medium mb-1.5 block flex justify-between">
                  <span>Productos</span>
                  <button type="button" onClick={() => setItemsVenta([...itemsVenta, { idProducto: '', cantidad: 1 }])} className="text-teal-400 hover:text-teal-300 text-xs font-bold">+ Agregar Línea</button>
                </label>
                
                {itemsVenta.length === 0 ? (
                   <p className="text-slate-500 text-xs italic bg-slate-800/50 p-3 rounded-xl border border-slate-700 border-dashed text-center">Haz clic en + Agregar Línea</p>
                ) : (
                  <div className="space-y-2">
                    {itemsVenta.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <select 
                          value={item.idProducto}
                          onChange={e => {
                            const newItems = [...itemsVenta];
                            newItems[index].idProducto = e.target.value;
                            setItemsVenta(newItems);
                          }}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                        >
                          <option value="">Selecciona producto...</option>
                          {productos.map(p => (
                            <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stockActual || 0})</option>
                          ))}
                        </select>
                        <input 
                          type="number" min="1" 
                          value={item.cantidad}
                          onChange={e => {
                            const newItems = [...itemsVenta];
                            newItems[index].cantidad = parseInt(e.target.value) || 1;
                            setItemsVenta(newItems);
                          }}
                          className="w-20 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-sm text-center focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                        />
                        <button type="button" onClick={() => setItemsVenta(itemsVenta.filter((_, i) => i !== index))} className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-500/30">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-3 mt-4">
                <p className="text-teal-300 text-xs flex items-center gap-2">
                   <CheckCircle2 size={14} />
                   Al registrar la venta, el stock de los productos seleccionados se descontará automáticamente.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-700/50 mt-4">
              <button onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-all border border-slate-700">Cancelar</button>
              <button onClick={handleAddVenta} disabled={saving} className="flex-1 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium transition-all flex justify-center items-center">
                {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirmar Venta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
'''
with open(r'C:\Users\Mariana\Desktop\somos-14-6\app\ventas\page.tsx', 'w', encoding='utf-8') as f:
    f.write(ventas_page)

