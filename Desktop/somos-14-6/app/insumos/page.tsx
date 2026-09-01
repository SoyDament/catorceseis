'use client';

import { useState, useEffect } from 'react';
import { Plus, ExternalLink, Pencil, Trash2, Package, Search, AlertCircle, Download, Tags } from 'lucide-react';
import { Insumo } from '@/types';
import { subscribeToInsumos, deleteInsumo } from '@/services/insumosService';
import { formatCOP } from '@/lib/calculos';
import InsumoModal from '@/components/InsumoModal';

export default function InsumosPage() {
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInsumo, setEditingInsumo] = useState<Insumo | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState('');

  useEffect(() => {
    const unsub = subscribeToInsumos((data) => {
      setInsumos(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const categorias = Array.from(new Set(insumos.map(i => i.categoria || 'Sin Categoría'))).sort();

  const insumosFiltrados = insumos.filter((i) => {
    const matchSearch = i.nombre.toLowerCase().includes(search.toLowerCase());
    const matchLowStock = soloStockBajo ? (i.stockActual !== undefined && i.stockMinimo !== undefined && i.stockActual <= i.stockMinimo) : true;
    const matchCategoria = filtroCategoria ? (i.categoria === filtroCategoria || (!i.categoria && filtroCategoria === 'Sin Categoría')) : true;
    return matchSearch && matchLowStock && matchCategoria;
  });

  const handleEdit = (insumo: Insumo) => {
    setEditingInsumo(insumo);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminás este insumo? Esta acción no se puede deshacer.')) return;
    setDeletingId(id);
    try {
      await deleteInsumo(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingInsumo(null);
  };

  const exportarCSV = () => {
    const headers = ['Insumo', 'Categoría', 'Stock Actual', 'Stock Mínimo', 'Unidad', 'Costo Unitario', 'Precio Paquete'];
    const rows = insumosFiltrados.map(i => [
      i.nombre,
      i.categoria || 'Sin Categoría',
      i.stockActual ?? 0,
      i.stockMinimo ?? 0,
      i.unidadMedida,
      i.costoUnitario,
      i.precioTotal
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(',')].concat(rows.map(e => e.join(','))).join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventario_insumos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
            <Package size={20} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-brand-text">Insumos e Inventario</h1>
            <p className="text-brand-primary text-sm">Materias primas, costos y control de stock</p>
          </div>
        </div>
        
        <button
          onClick={exportarCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-brand-accent text-brand-primary hover:text-brand-text text-sm font-medium transition-all border border-brand-border"
        >
          <Download size={16} />
          Exportar Excel
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
          <input
            type="text"
            placeholder="Buscar insumo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-brand-dark text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all"
          />
        </div>
        
        <div className="relative w-full md:w-48">
          <Tags size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all appearance-none"
          >
            <option value="">Todas las Categorías</option>
            {categorias.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <button
          onClick={() => setSoloStockBajo(!soloStockBajo)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
            soloStockBajo 
              ? 'bg-yellow-100 text-amber-300 border-amber-500/30' 
              : 'bg-brand-surface border-brand-border text-brand-primary hover:bg-white'
          }`}
        >
          <AlertCircle size={16} />
          Stock Bajo
        </button>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-brand-text text-sm font-medium transition-all shadow-lg shadow-violet-500/20 whitespace-nowrap"
        >
          <Plus size={16} />
          Nuevo Insumo
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-brand-surface border border-brand-border/50 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-brand-primary text-sm">Cargando inventario...</p>
            </div>
          </div>
        ) : insumosFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mb-4">
              <Package size={28} className="text-slate-600" />
            </div>
            <p className="text-brand-primary font-medium mb-1">
              {search || soloStockBajo || filtroCategoria ? 'Sin resultados' : 'No hay insumos todavía'}
            </p>
            <p className="text-brand-primary/70 text-sm mb-6">
              Creá tu primer insumo para empezar a gestionar el inventario
            </p>
            {!search && !soloStockBajo && !filtroCategoria && (
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 text-sm font-medium transition-all border border-violet-500/30"
              >
                <Plus size={14} />
                Agregar insumo
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="overflow-x-auto w-full">
          <table className="w-full">
              <thead>
                <tr className="border-b border-brand-border/50">
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Insumo</th>
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Categoría</th>
                  <th className="text-right px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Stock Físico</th>
                  <th className="text-right px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Costo unitario</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Proveedor</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {insumosFiltrados.map((insumo) => {
                  const isLowStock = insumo.stockActual !== undefined && insumo.stockMinimo !== undefined && insumo.stockActual <= insumo.stockMinimo;
                  
                  return (
                  <tr key={insumo.id} className="hover:bg-white/40 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center group-hover:bg-brand-accent transition-colors">
                          <Package size={14} className="text-violet-400" />
                        </div>
                        <span className="text-brand-text text-sm font-medium">{insumo.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/50 text-brand-primary text-xs border border-brand-border/50">
                        {insumo.categoria || 'Sin Categoría'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {insumo.stockActual !== undefined ? (
                        <div className="flex items-center justify-end gap-2">
                          {isLowStock && <span title="Stock bajo"><AlertCircle size={14} className="text-amber-500" /></span>}
                          <span className={`text-sm font-medium ${isLowStock ? 'text-yellow-700' : 'text-brand-primary'}`}>
                            {insumo.stockActual} {insumo.unidadMedida === 'gramos' ? 'g' : 'u'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-brand-primary/70 text-xs">No registrado</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-violet-300 text-sm font-semibold">
                        {formatCOP(insumo.costoUnitario)}
                        <span className="text-brand-primary/70 font-normal text-xs ml-1">/{insumo.unidadMedida === 'gramos' ? 'g' : 'u'}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {insumo.urlProveedor ? (
                        <a href={insumo.urlProveedor} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 text-xs font-medium transition-all border border-blue-500/20">
                          <ExternalLink size={12} /> Ver
                        </a>
                      ) : <span className="text-slate-600 text-xs">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleEdit(insumo)} className="w-8 h-8 rounded-lg bg-white hover:bg-brand-accent flex items-center justify-center text-brand-primary hover:text-violet-400 transition-all" title="Editar">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDelete(insumo.id)} disabled={deletingId === insumo.id} className="w-8 h-8 rounded-lg bg-white hover:bg-red-500/20 flex items-center justify-center text-brand-primary hover:text-red-400 transition-all disabled:opacity-50" title="Eliminar">
                          {deletingId === insumo.id ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
        </div>
          </div>
        )}

        {!loading && insumosFiltrados.length > 0 && (
          <div className="px-6 py-3 border-t border-brand-border/30 bg-brand-surface/50">
            <p className="text-brand-primary/70 text-xs">
              {insumosFiltrados.length} insumo{insumosFiltrados.length !== 1 ? 's' : ''}
              {search || soloStockBajo || filtroCategoria ? ` (filtrados)` : ' en total'}
            </p>
          </div>
        )}
      </div>

      <InsumoModal isOpen={modalOpen} onClose={handleCloseModal} insumoToEdit={editingInsumo} />
    </>
  );
}
