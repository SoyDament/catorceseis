'use client';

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
    if (form.stockActual !== '' && parseFloat(form.stockActual) < 0) return setError('El stock no puede ser negativo.');
    if (form.stockMinimo !== '' && parseFloat(form.stockMinimo) < 0) return setError('El stock mínimo no puede ser negativo.');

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
