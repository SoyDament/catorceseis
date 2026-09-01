'use client';

import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, ShoppingBag, Search, AlertTriangle, Package, Hammer } from 'lucide-react';
import { Producto, Insumo } from '@/types';
import { subscribeToProductos, deleteProducto, updateProducto } from '@/services/productosService';
import { subscribeToInsumos, updateInsumo } from '@/services/insumosService';
import { formatCOP } from '@/lib/calculos';
import ProductoModal from '@/components/ProductoModal';

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Craftear estado
  const [craftearData, setCraftearData] = useState<{ idProducto: string, cantidad: number } | null>(null);
  const [crafteando, setCrafteando] = useState(false);

  useEffect(() => {
    const unsubProductos = subscribeToProductos((data) => {
      setProductos(data);
      setLoading(false);
    });
    const unsubInsumos = subscribeToInsumos(setInsumos);
    
    return () => {
      unsubProductos();
      unsubInsumos();
    };
  }, []);

  const insumosMap = useMemo(() => new Map(insumos.map(i => [i.id, i])), [insumos]);
  
  const categoriasExistentes = useMemo(() => {
    const cats = new Set<string>();
    productos.forEach(p => {
      if (p.categoria && p.categoria.trim()) cats.add(p.categoria.trim());
    });
    return Array.from(cats).sort();
  }, [productos]);

  const productosFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const handleEdit = (prod: Producto) => {
    setEditingProducto(prod);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminás este producto? No afecta tus insumos, pero perderás el crafteo.')) return;
    setDeletingId(id);
    try {
      await deleteProducto(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingProducto(null);
  };

  const confirmarCrafteo = async () => {
    if (!craftearData || craftearData.cantidad <= 0) return;
    setCrafteando(true);
    
    try {
      const prod = productos.find(p => p.id === craftearData.idProducto);
      if (!prod) throw new Error("Producto no encontrado");

      // 1. Restar stock de insumos
      for (const item of (prod.items || [])) {
        const insumo = insumosMap.get(item.idInsumo);
        if (insumo && insumo.stockActual !== undefined) {
          const newStock = Math.max(0, insumo.stockActual - (item.cantidad * craftearData.cantidad));
          await updateInsumo(insumo.id, { stockActual: newStock });
        }
      }

      // 2. Sumar stock del producto
      const currentProdStock = prod.stockActual || 0;
      await updateProducto(prod.id, { stockActual: currentProdStock + craftearData.cantidad });
      
      setCraftearData(null);
    } catch (err) {
      console.error(err);
      alert('Error al craftear. Revisá la consola.');
    } finally {
      setCrafteando(false);
    }
  };

  return (
    <>
      <div className="mb-8 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center">
            <ShoppingBag size={20} className="text-brand-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-brand-text">Catálogo de Productos</h1>
            <p className="text-brand-primary text-sm">Crafteos, costos de fabricación y stock armado</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-brand-dark text-sm placeholder:text-slate-600 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-teal-500/50 transition-all"
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-brand-text text-sm font-medium transition-all shadow-lg shadow-brand-primary/20 whitespace-nowrap text-white"
        >
          <Plus size={16} />
          Nuevo Producto
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : productosFiltrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-brand-border/50 rounded-2xl bg-brand-surface">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mb-4">
            <ShoppingBag size={28} className="text-slate-600" />
          </div>
          <p className="text-brand-primary font-medium mb-1">{search ? 'Sin resultados' : 'No hay productos todavía'}</p>
          <p className="text-brand-primary/70 text-sm mb-6">{search ? 'No encontramos "' + search + '"' : 'Creá tu primer producto con su crafteo para ver los costos'}</p>
          {!search && (
            <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-primary/20 hover:bg-brand-primary/30 text-teal-300 text-sm font-medium transition-all border border-brand-primary/30">
              <Plus size={14} /> Crear producto
            </button>
          )}
        </div>
      ) : (
        <div className="bg-brand-surface border border-brand-border/50 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-brand-border/50 bg-brand-cream/50">
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Producto / Catálogo</th>
                  <th className="text-right px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Precio Base</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Promos</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Stock Armado</th>
                  <th className="text-right px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Costo Fab.</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {productosFiltrados.map(producto => {
                  let costoCalculado = producto.costoOperativoExtra || 0;
                  let missingInsumos = false;
                  
                  (producto.items || []).forEach(item => {
                    const insumo = insumosMap.get(item.idInsumo);
                    if (insumo) {
                      costoCalculado += insumo.costoUnitario * item.cantidad;
                    } else {
                      missingInsumos = true;
                    }
                  });

                  return (
                    <tr key={producto.id} className="hover:bg-white/40 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-cream flex items-center justify-center group-hover:bg-brand-accent transition-colors">
                            <ShoppingBag size={14} className="text-brand-primary" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-brand-dark text-sm font-bold">{producto.nombre}</span>
                            <span className="text-brand-primary/70 text-[11px]">{producto.categoria || 'Sin categoría'}</span>
                            {missingInsumos && (
                              <span className="text-red-500 text-[10px] flex items-center gap-1 mt-0.5 font-medium">
                                <AlertTriangle size={10} /> Faltan insumos
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-brand-dark font-black text-sm">
                          {producto.precioVentaBase ? formatCOP(producto.precioVentaBase) : <span className="text-brand-primary/50 text-xs font-normal">No def.</span>}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {producto.promociones && producto.promociones.length > 0 ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-brand-primary/10 text-brand-primary text-[10px] font-bold border border-brand-primary/30">
                            {producto.promociones.length} Promos
                          </span>
                        ) : (
                          <span className="text-brand-primary/50 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          {producto.stockActual !== undefined ? (
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border ${
                              producto.stockActual > 0 
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                                : 'bg-brand-cream text-brand-primary/50 border-brand-border/50'
                            }`}>
                              {producto.stockActual} u.
                            </span>
                          ) : (
                            <span className="text-brand-primary/50 text-xs">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-brand-primary font-bold text-sm">
                          {formatCOP(costoCalculado)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => setCraftearData({ idProducto: producto.id, cantidad: 1 })}
                            className="w-8 h-8 rounded-lg bg-amber-500/10 hover:bg-yellow-100 flex items-center justify-center text-amber-500 hover:text-yellow-700 transition-all border border-amber-500/20" 
                            title="Craftear"
                          >
                            <Hammer size={14} />
                          </button>
                          <button onClick={() => handleEdit(producto)} className="w-8 h-8 rounded-lg bg-white hover:bg-brand-accent flex items-center justify-center text-brand-primary hover:text-brand-primary transition-all border border-brand-border" title="Editar">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => handleDelete(producto.id)} disabled={deletingId === producto.id} className="w-8 h-8 rounded-lg bg-white hover:bg-red-500/20 flex items-center justify-center text-brand-primary hover:text-red-400 transition-all border border-brand-border disabled:opacity-50" title="Eliminar">
                            {deletingId === producto.id ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
        </div>
          </div>
          <div className="px-6 py-3 border-t border-brand-border/30 bg-brand-surface/50">
            <p className="text-brand-primary/70 text-xs">
              {productosFiltrados.length} producto{productosFiltrados.length !== 1 ? 's' : ''}
              {search ? ` (filtrados)` : ' en total'}
            </p>
          </div>
        </div>
      )}

      {/* Modal de Crafteo */}
      {craftearData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !crafteando && setCraftearData(null)} />
          <div className="relative w-full max-w-sm bg-brand-surface border border-brand-border/50 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-brand-text mb-2 flex items-center gap-2">
              <Hammer size={18} className="text-yellow-700" /> Craftear Producto
            </h3>
            <p className="text-brand-primary text-sm mb-4">¿Cuántas unidades vas a fabricar? Se descontarán los insumos automáticamente de tu inventario.</p>
            
            <input 
              type="number" min="1" 
              value={craftearData.cantidad}
              onChange={(e) => setCraftearData({ ...craftearData, cantidad: parseInt(e.target.value) || 0 })}
              className="w-full bg-white border border-brand-border rounded-xl px-4 py-3 text-brand-text text-center font-bold text-lg mb-6 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
            />
            
            <div className="flex gap-3">
              <button onClick={() => setCraftearData(null)} disabled={crafteando} className="flex-1 px-4 py-2.5 rounded-xl bg-white hover:bg-brand-accent text-brand-primary font-medium transition-all border border-brand-border">Cancelar</button>
              <button onClick={confirmarCrafteo} disabled={crafteando || craftearData.cantidad <= 0} className="flex-1 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all flex justify-center items-center shadow-lg shadow-amber-500/30">
                {crafteando ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductoModal 
        isOpen={modalOpen} 
        onClose={handleCloseModal} 
        productoToEdit={editingProducto} 
        insumosList={insumos}
        categoriasExistentes={categoriasExistentes}
      />
    </>
  );
}
