import os

# 1. InsumoModal.tsx
filepath = r'C:\Users\Mariana\Desktop\somos-14-6\components\InsumoModal.tsx'
content = """'use client';

import { useState, useEffect } from 'react';
import { X, Package, DollarSign, Hash, Link2, Scale, AlertCircle, Tags, List } from 'lucide-react';
import { Insumo, UnidadMedida } from '@/types';
import { addInsumo, updateInsumo } from '@/services/insumosService';
import { formatCOP } from '@/lib/calculos';

interface InsumoModalProps {
  isOpen: boolean;
  onClose: () => void;
  insumoToEdit?: Insumo | null;
}

const CATEGORIAS_PREDEFINIDAS = [
  'Papeles y Cartulinas',
  'Herrajes y Anillos',
  'Tintas y Toner',
  'Laminado y Foil',
  'Empaque y Envío',
  'Pegamentos',
  'Otros'
];

const defaultForm = {
  nombre: '',
  precioTotal: '',
  cantidadPaquete: '',
  unidadMedida: 'unidades' as UnidadMedida,
  urlProveedor: '',
  stockActual: '',
  stockMinimo: '',
  categoria: 'Papeles y Cartulinas',
};

export default function InsumoModal({ isOpen, onClose, insumoToEdit }: InsumoModalProps) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!insumoToEdit;

  const costoUnitarioPreview =
    form.precioTotal && form.cantidadPaquete
      ? parseFloat(form.precioTotal) / parseFloat(form.cantidadPaquete)
      : null;

  useEffect(() => {
    if (insumoToEdit) {
      setForm({
        nombre: insumoToEdit.nombre,
        precioTotal: String(insumoToEdit.precioTotal),
        cantidadPaquete: String(insumoToEdit.cantidadPaquete),
        unidadMedida: insumoToEdit.unidadMedida,
        urlProveedor: insumoToEdit.urlProveedor ?? '',
        stockActual: insumoToEdit.stockActual !== undefined ? String(insumoToEdit.stockActual) : '',
        stockMinimo: insumoToEdit.stockMinimo !== undefined ? String(insumoToEdit.stockMinimo) : '',
        categoria: insumoToEdit.categoria ?? 'Papeles y Cartulinas',
      });
    } else {
      setForm(defaultForm);
    }
    setError('');
  }, [insumoToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.nombre.trim()) return setError('El nombre es obligatorio.');
    if (!form.precioTotal || parseFloat(form.precioTotal) <= 0) return setError('El precio total debe ser mayor a 0.');
    if (!form.cantidadPaquete || parseFloat(form.cantidadPaquete) <= 0) return setError('La cantidad debe ser mayor a 0.');

    setLoading(true);
    try {
      const data: any = {
        nombre: form.nombre.trim(),
        precioTotal: parseFloat(form.precioTotal),
        cantidadPaquete: parseFloat(form.cantidadPaquete),
        unidadMedida: form.unidadMedida,
        categoria: form.categoria,
      };

      if (form.stockActual !== '') data.stockActual = parseFloat(form.stockActual);
      if (form.stockMinimo !== '') data.stockMinimo = parseFloat(form.stockMinimo);

      const url = form.urlProveedor.trim();
      if (url) {
        data.urlProveedor = url;
      }

      if (isEditing && insumoToEdit) {
        await updateInsumo(insumoToEdit.id, data);
      } else {
        await addInsumo(data);
      }
      onClose();
    } catch (err) {
      setError('Error al guardar. Revisá la conexión a Firebase.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-700/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
              <Package size={16} className="text-violet-400" />
            </div>
            <h2 className="text-white font-semibold text-lg">
              {isEditing ? 'Editar Insumo' : 'Nuevo Insumo'}
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Nombre del insumo</label>
              <div className="relative">
                <Package size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" placeholder="Ej: Harina de trigo" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all" />
              </div>
            </div>

            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Categoría</label>
              <div className="relative">
                <Tags size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" list="categorias-list" placeholder="Selecciona o escribe..." value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all" />
                <datalist id="categorias-list">
                  {CATEGORIAS_PREDEFINIDAS.map(cat => <option key={cat} value={cat} />)}
                </datalist>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-700/50 pt-4">
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Precio total pagado</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="15000" min="0" step="any" value={form.precioTotal} onChange={(e) => setForm({ ...form, precioTotal: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all" />
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Cantidad paquete</label>
              <div className="relative">
                <Hash size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="500" min="0" step="any" value={form.cantidadPaquete} onChange={(e) => setForm({ ...form, cantidadPaquete: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all" />
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block">Unidad medida</label>
              <div className="relative">
                <Scale size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <select value={form.unidadMedida} onChange={(e) => setForm({ ...form, unidadMedida: e.target.value as UnidadMedida })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all appearance-none">
                  <option value="unidades">Unidades</option>
                  <option value="gramos">Gramos</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-700/50 pt-4">
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block text-amber-200">Stock Físico Actual</label>
              <div className="relative">
                <List size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
                <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="0" min="0" step="any" value={form.stockActual} onChange={(e) => setForm({ ...form, stockActual: e.target.value })} className="w-full bg-slate-800 border border-amber-700/50 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all" />
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block text-amber-200">Alerta de Stock Bajo (Min)</label>
              <div className="relative">
                <AlertCircle size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
                <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="5" min="0" step="any" value={form.stockMinimo} onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })} className="w-full bg-slate-800 border border-amber-700/50 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all" />
              </div>
            </div>
          </div>

          {costoUnitarioPreview !== null && !isNaN(costoUnitarioPreview) && isFinite(costoUnitarioPreview) && (
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-violet-300 text-sm font-medium">Costo por {form.unidadMedida === 'gramos' ? 'gramo' : 'unidad'}:</span>
              <span className="text-violet-200 font-bold text-base">{formatCOP(costoUnitarioPreview)}</span>
            </div>
          )}

          <div>
            <label className="text-slate-300 text-sm font-medium mb-1.5 block">Link del proveedor <span className="text-slate-500 font-normal">(opcional)</span></label>
            <div className="relative">
              <Link2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="url" placeholder="https://..." value={form.urlProveedor} onChange={(e) => setForm({ ...form, urlProveedor: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all" />
            </div>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}

          <div className="flex gap-3 pt-4 border-t border-slate-700/50 pb-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-all border border-slate-700">Cancelar</button>
            <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all shadow-lg shadow-violet-500/20">
              {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Insumo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
"""
with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)


# 2. app/insumos/page.tsx
filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\insumos\page.tsx'
content = """'use client';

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
      + [headers.join(',')].concat(rows.map(e => e.join(','))).join('\\n');
      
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
            <h1 className="text-2xl font-bold text-white">Insumos e Inventario</h1>
            <p className="text-slate-400 text-sm">Materias primas, costos y control de stock</p>
          </div>
        </div>
        
        <button
          onClick={exportarCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-all border border-slate-700"
        >
          <Download size={16} />
          Exportar Excel
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar insumo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all"
          />
        </div>
        
        <div className="relative w-full md:w-48">
          <Tags size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all appearance-none"
          >
            <option value="">Todas las Categorías</option>
            {categorias.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <button
          onClick={() => setSoloStockBajo(!soloStockBajo)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
            soloStockBajo 
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' 
              : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <AlertCircle size={16} />
          Stock Bajo
        </button>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all shadow-lg shadow-violet-500/20 whitespace-nowrap"
        >
          <Plus size={16} />
          Nuevo Insumo
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-400 text-sm">Cargando inventario...</p>
            </div>
          </div>
        ) : insumosFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
              <Package size={28} className="text-slate-600" />
            </div>
            <p className="text-slate-300 font-medium mb-1">
              {search || soloStockBajo || filtroCategoria ? 'Sin resultados' : 'No hay insumos todavía'}
            </p>
            <p className="text-slate-500 text-sm mb-6">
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
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Insumo</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Categoría</th>
                  <th className="text-right px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Stock Físico</th>
                  <th className="text-right px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Costo unitario</th>
                  <th className="text-center px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Proveedor</th>
                  <th className="text-center px-6 py-4 text-slate-400 text-xs font-semibold uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {insumosFiltrados.map((insumo) => {
                  const isLowStock = insumo.stockActual !== undefined && insumo.stockMinimo !== undefined && insumo.stockActual <= insumo.stockMinimo;
                  
                  return (
                  <tr key={insumo.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                          <Package size={14} className="text-violet-400" />
                        </div>
                        <span className="text-slate-200 text-sm font-medium">{insumo.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-800/50 text-slate-400 text-xs border border-slate-700/50">
                        {insumo.categoria || 'Sin Categoría'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {insumo.stockActual !== undefined ? (
                        <div className="flex items-center justify-end gap-2">
                          {isLowStock && <AlertCircle size={14} className="text-amber-500" title="Stock bajo" />}
                          <span className={`text-sm font-medium ${isLowStock ? 'text-amber-400' : 'text-slate-300'}`}>
                            {insumo.stockActual} {insumo.unidadMedida === 'gramos' ? 'g' : 'u'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">No registrado</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-violet-300 text-sm font-semibold">
                        {formatCOP(insumo.costoUnitario)}
                        <span className="text-slate-500 font-normal text-xs ml-1">/{insumo.unidadMedida === 'gramos' ? 'g' : 'u'}</span>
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
                        <button onClick={() => handleEdit(insumo)} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-violet-400 transition-all" title="Editar">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDelete(insumo.id)} disabled={deletingId === insumo.id} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-red-500/20 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all disabled:opacity-50" title="Eliminar">
                          {deletingId === insumo.id ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        )}

        {!loading && insumosFiltrados.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-700/30 bg-slate-900/50">
            <p className="text-slate-500 text-xs">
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
"""
with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

