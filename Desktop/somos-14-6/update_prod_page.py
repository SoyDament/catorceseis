import os

filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\productos\page.tsx'
content = ''''use client';

import { useState, useEffect } from 'react';
import { Plus, ShoppingBag, Clock, Pencil, Trash2, ChevronDown, ChevronUp, Search, AlertTriangle, Hammer, Package } from 'lucide-react';
import { Insumo, Producto } from '@/types';
import { subscribeToInsumos, updateInsumo } from '@/services/insumosService';
import { subscribeToProductos, deleteProducto, updateProducto } from '@/services/productosService';
import { calcularCostoProducto, formatCOP } from '@/lib/calculos';
import ProductoModal from '@/components/ProductoModal';

function ProductoCard({
  producto,
  insumosMap,
  onEdit,
  onDelete,
  onCraftear,
  deleting,
}: {
  producto: Producto;
  insumosMap: Map<string, Insumo>;
  onEdit: (p: Producto) => void;
  onDelete: (id: string) => void;
  onCraftear: (p: Producto) => void;
  deleting: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const costos = calcularCostoProducto(producto, insumosMap);

  return (
    <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-slate-600/50 transition-all group flex flex-col">
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center group-hover:bg-indigo-500/30 transition-all">
              <ShoppingBag size={18} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-base leading-tight">{producto.nombre}</h3>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                  <Clock size={12} /> {producto.tiempoElaboracionMinutos} min
                </div>
                {producto.stockActual !== undefined && (
                  <div className={lex items-center gap-1.5 text-xs font-medium }>
                    <Package size={12} /> Stock: {producto.stockActual}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => onEdit(producto)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-indigo-400 transition-all">
              <Pencil size={13} />
            </button>
            <button onClick={() => onDelete(producto.id)} disabled={deleting} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-red-500/20 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all disabled:opacity-50">
              {deleting ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={13} />}
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 rounded-xl p-4 mb-3">
          <div className="flex items-baseline justify-between">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Costo total</span>
            <span className="text-2xl font-bold text-indigo-300">{formatCOP(costos.costoTotalProducto)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 bg-slate-800/60 rounded-lg px-3 py-2 text-center">
            <p className="text-slate-500 text-xs mb-0.5">Insumos</p>
            <p className="text-slate-200 text-sm font-semibold">{formatCOP(costos.costoTotalInsumos)}</p>
          </div>
          <div className="flex-1 bg-slate-800/60 rounded-lg px-3 py-2 text-center">
            <p className="text-slate-500 text-xs mb-0.5">Mano de obra</p>
            <p className="text-slate-200 text-sm font-semibold">{formatCOP(costos.costoManoObra)}</p>
          </div>
        </div>

        {costos.desglose.length < producto.receta.length && (
          <div className="mt-3 flex items-center gap-2 text-amber-400 text-xs bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
            <AlertTriangle size={12} />
            Faltan insumos en el crafteo - el costo es incompleto
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-slate-700/30 flex gap-2">
        <button
          onClick={() => onCraftear(producto)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-sm font-medium transition-all border border-indigo-500/30"
        >
          <Hammer size={14} />
          Craftear
        </button>
      </div>

      <div className="border-t border-slate-700/30">
        <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between px-5 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 transition-all text-xs font-medium">
          Ver crafteo ({producto.receta.length} insumo{producto.receta.length !== 1 ? 's' : ''})
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expanded && (
          <div className="px-5 pb-4 space-y-2">
            {costos.desglose.map(({ insumo, cantidadUsada, subtotal }) => (
              <div key={insumo.id} className="flex items-center justify-between py-2 border-b border-slate-700/30 last:border-0">
                <div>
                  <p className="text-slate-300 text-sm">{insumo.nombre}</p>
                  <p className="text-slate-600 text-xs">
                    {cantidadUsada} {insumo.unidadMedida === 'gramos' ? 'g' : 'u'} × {formatCOP(insumo.costoUnitario)}
                  </p>
                </div>
                <span className="text-indigo-300 text-sm font-medium">{formatCOP(subtotal)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [crafteandoProducto, setCrafteandoProducto] = useState<Producto | null>(null);
  const [cantidadCraftear, setCantidadCraftear] = useState('1');
  const [crafteandoLoading, setCrafteandoLoading] = useState(false);

  const insumosMap = new Map(insumos.map((i) => [i.id, i]));

  useEffect(() => {
    const unsubInsumos = subscribeToInsumos(setInsumos);
    const unsubProductos = subscribeToProductos((data) => {
      setProductos(data);
      setLoading(false);
    });
    return () => {
      unsubInsumos();
      unsubProductos();
    };
  }, []);

  const productosFiltrados = productos.filter((p) => p.nombre.toLowerCase().includes(search.toLowerCase()));

  const handleEdit = (producto: Producto) => {
    setEditingProducto(producto);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminás este producto? Esta acción no se puede deshacer.')) return;
    setDeletingId(id);
    try {
      await deleteProducto(id);
    } finally {
      setDeletingId(null);
    }
  };

  const executeCrafteo = async () => {
    if (!crafteandoProducto) return;
    const qty = parseInt(cantidadCraftear);
    if (isNaN(qty) || qty <= 0) return alert('Ingresa una cantidad válida');
    
    setCrafteandoLoading(true);
    try {
      // 1. Restar insumos
      for (const item of crafteandoProducto.receta) {
        const insumo = insumosMap.get(item.idInsumo);
        if (insumo && insumo.stockActual !== undefined) {
          const cantidadNecesaria = item.cantidadUsada * qty;
          const nuevoStock = Math.max(0, insumo.stockActual - cantidadNecesaria);
          await updateInsumo(insumo.id, { stockActual: nuevoStock });
        }
      }
      
      // 2. Sumar stock de producto
      const currentStock = crafteandoProducto.stockActual || 0;
      await updateProducto(crafteandoProducto.id, { stockActual: currentStock + qty });
      
      setCrafteandoProducto(null);
      setCantidadCraftear('1');
    } catch (err) {
      console.error(err);
      alert('Hubo un error al craftear el producto.');
    } finally {
      setCrafteandoLoading(false);
    }
  };

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <ShoppingBag size={20} className="text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Productos y Crafteos</h1>
            <p className="text-slate-400 text-sm">Inventario de productos armados y sus costos</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Buscar producto..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all" />
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-all shadow-lg shadow-indigo-500/20 whitespace-nowrap">
          <Plus size={16} /> Nuevo Producto
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : productosFiltrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700/50 flex items-center justify-center mb-4">
            <ShoppingBag size={28} className="text-slate-600" />
          </div>
          <p className="text-slate-300 font-medium mb-1">{search ? 'Sin resultados' : 'No hay productos todavía'}</p>
          <p className="text-slate-500 text-sm mb-6">{search ? No encontramos "" : 'Creá tu primer producto con su crafteo'}</p>
          {!search && <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-sm font-medium transition-all border border-indigo-500/30"><Plus size={14} /> Agregar producto</button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {productosFiltrados.map((producto) => (
            <ProductoCard key={producto.id} producto={producto} insumosMap={insumosMap} onEdit={handleEdit} onDelete={handleDelete} onCraftear={setCrafteandoProducto} deleting={deletingId === producto.id} />
          ))}
        </div>
      )}

      {/* Modal de Crafteo */}
      {crafteandoProducto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCrafteandoProducto(null)} />
          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Craftear {crafteandoProducto.nombre}</h3>
            <p className="text-sm text-slate-400 mb-4">Ingresa la cantidad a fabricar. Esto sumará stock al producto y descontará los insumos automáticamente.</p>
            
            <div className="mb-6">
              <label className="text-sm text-slate-300 font-medium mb-2 block">Cantidad a craftear</label>
              <input type="number" min="1" step="1" onKeyDown={(e) => { if (e.key === "-" || e.key === "e" || e.key === ".") e.preventDefault(); }} value={cantidadCraftear} onChange={e => setCantidadCraftear(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-lg font-bold focus:outline-none focus:border-indigo-500" />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setCrafteandoProducto(null)} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-all border border-slate-700">Cancelar</button>
              <button onClick={executeCrafteo} disabled={crafteandoLoading} className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all flex justify-center items-center">
                {crafteandoLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductoModal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingProducto(null); }} productoToEdit={editingProducto} insumos={insumos} />
    </>
  );
}
'''
with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
