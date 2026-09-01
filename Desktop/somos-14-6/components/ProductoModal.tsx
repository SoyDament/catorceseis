'use client';

import { useState, useEffect, useMemo } from 'react';
import { X, ShoppingBag, DollarSign, Plus, Trash2, Hash, AlertTriangle, List, Tag, Percent } from 'lucide-react';
import { Producto, Insumo, Promocion } from '@/types';
import { addProducto, updateProducto } from '@/services/productosService';
import { formatCOP } from '@/lib/calculos';

interface ProductoModalProps {
  isOpen: boolean;
  onClose: () => void;
  productoToEdit?: Producto | null;
  insumosList: Insumo[];
  categoriasExistentes: string[];
}

const defaultForm = {
  nombre: '',
  categoria: '',
  precioVentaBase: '',
  stockActual: '',
  items: [] as { idInsumo: string; cantidad: string }[],
  costoOperativoExtra: '',
  promociones: [] as { cantidad: string, precioTotal: string }[],
};

export default function ProductoModal({ isOpen, onClose, productoToEdit, insumosList, categoriasExistentes }: ProductoModalProps) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!productoToEdit;
  const insumosMap = useMemo(() => new Map(insumosList.map(i => [i.id, i])), [insumosList]);

  useEffect(() => {
    if (productoToEdit) {
      setForm({
        nombre: productoToEdit.nombre,
        categoria: productoToEdit.categoria || '',
        precioVentaBase: productoToEdit.precioVentaBase !== undefined ? String(productoToEdit.precioVentaBase) : '',
        stockActual: productoToEdit.stockActual !== undefined ? String(productoToEdit.stockActual) : '',
        items: (productoToEdit.items || []).map(i => ({
          idInsumo: i.idInsumo,
          cantidad: String(i.cantidad)
        })),
        costoOperativoExtra: String(productoToEdit.costoOperativoExtra || 0),
        promociones: (productoToEdit.promociones || []).map(p => ({
          cantidad: String(p.cantidad),
          precioTotal: String(p.precioTotal)
        }))
      });
    } else {
      setForm(defaultForm);
    }
    setError('');
  }, [productoToEdit, isOpen]);

  // Cálculo en vivo
  const costoTotalPreview = useMemo(() => {
    let total = 0;
    for (const item of form.items) {
      const insumo = insumosMap.get(item.idInsumo);
      if (insumo && item.cantidad && parseFloat(item.cantidad) > 0) {
        total += insumo.costoUnitario * parseFloat(item.cantidad);
      }
    }
    if (form.costoOperativoExtra && parseFloat(form.costoOperativoExtra) > 0) {
      total += parseFloat(form.costoOperativoExtra);
    }
    return total;
  }, [form.items, form.costoOperativoExtra, insumosMap]);

  const handleAddItem = () => {
    setForm(prev => ({ ...prev, items: [...prev.items, { idInsumo: '', cantidad: '' }] }));
  };

  const handleRemoveItem = (index: number) => {
    setForm(prev => {
      const newItems = [...prev.items];
      newItems.splice(index, 1);
      return { ...prev, items: newItems };
    });
  };

  const handleAddPromo = () => {
    setForm(prev => ({ ...prev, promociones: [...prev.promociones, { cantidad: '', precioTotal: '' }] }));
  };

  const handleRemovePromo = (index: number) => {
    setForm(prev => {
      const newPromos = [...prev.promociones];
      newPromos.splice(index, 1);
      return { ...prev, promociones: newPromos };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.nombre.trim()) return setError('El nombre es obligatorio.');
    
    const hasEmptyItems = form.items.some(i => !i.idInsumo || !i.cantidad || parseFloat(i.cantidad) <= 0);
    const hasEmptyPromos = form.promociones.some(p => !p.cantidad || !p.precioTotal || parseInt(p.cantidad) <= 1 || parseFloat(p.precioTotal) <= 0);
    
    if (form.stockActual !== '' && parseFloat(form.stockActual) < 0) return setError('El stock no puede ser negativo.');
    if (form.costoOperativoExtra !== '' && parseFloat(form.costoOperativoExtra) < 0) return setError('El costo operativo extra no puede ser negativo.');
    if (hasEmptyItems) return setError('Todos los insumos seleccionados deben tener una cantidad mayor a 0.');
    if (hasEmptyPromos) return setError('Las promos deben tener una cantidad mayor a 1 y un precio total válido.');

    setLoading(true);
    try {
      const data: any = {
        nombre: form.nombre.trim(),
        items: form.items.map(i => ({
          idInsumo: i.idInsumo,
          cantidad: parseFloat(i.cantidad)
        })),
        costoTotal: costoTotalPreview,
        costoOperativoExtra: form.costoOperativoExtra ? parseFloat(form.costoOperativoExtra) : 0,
        promociones: form.promociones.map(p => ({
          cantidad: parseInt(p.cantidad),
          precioTotal: parseFloat(p.precioTotal)
        }))
      };

      if (form.categoria.trim()) {
        data.categoria = form.categoria.trim();
      } else {
        // En lugar de enviar undefined, si se borró la categoría y estamos editando, mandamos un string vacío
        // O lo eliminamos del objeto y dejamos que Firebase lo maneje (en update).
        data.categoria = '';
      }

      if (form.precioVentaBase) {
        data.precioVentaBase = parseFloat(form.precioVentaBase);
      } else {
        data.precioVentaBase = 0;
      }

      if (form.stockActual !== '') {
         data.stockActual = parseFloat(form.stockActual);
      } else {
         data.stockActual = 0;
      }

      if (isEditing && productoToEdit) {
        await updateProducto(productoToEdit.id, data);
      } else {
        await addProducto(data);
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
      <div className="relative w-full max-w-2xl bg-brand-surface border border-brand-border/50 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border/50 flex-shrink-0 bg-brand-cream/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-primary/20 flex items-center justify-center">
              <ShoppingBag size={16} className="text-brand-primary" />
            </div>
            <h2 className="text-brand-dark font-bold text-lg">
              {isEditing ? 'Editar Producto / Catálogo' : 'Nuevo Producto / Catálogo'}
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white hover:bg-brand-accent flex items-center justify-center text-brand-primary hover:text-brand-dark transition-all border border-brand-border">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar">
          
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase text-brand-primary tracking-wider">Información General</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-brand-text text-sm font-semibold mb-1.5 block">Nombre del Producto / Servicio</label>
                <div className="relative">
                  <ShoppingBag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                  <input type="text" placeholder="Ej: Polaroid, Libreta A5 Punteada" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full bg-white border border-brand-border rounded-xl pl-9 pr-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-all" />
                </div>
              </div>
              
              <div>
                <label className="text-brand-text text-sm font-semibold mb-1.5 block">Categoría (Opcional)</label>
                <div className="relative">
                  <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                  <input 
                    type="text" 
                    list="categorias-list"
                    placeholder="Ej: Fotografía, Encuadernación" 
                    value={form.categoria} 
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })} 
                    className="w-full bg-white border border-brand-border rounded-xl pl-9 pr-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-all" 
                  />
                  <datalist id="categorias-list">
                    {categoriasExistentes.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="text-brand-text text-sm font-semibold mb-1.5 block">Stock Actual (Armado)</label>
                <div className="relative">
                  <List size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                  <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="Opcional. Ej: 0" min="0" step="any" value={form.stockActual} onChange={(e) => setForm({ ...form, stockActual: e.target.value })} className="w-full bg-white border border-brand-border rounded-xl pl-9 pr-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary transition-all" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-brand-border/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase text-brand-primary tracking-wider flex items-center gap-2">
                <DollarSign size={14} /> Precios y Promociones
              </h3>
            </div>

            <div className="bg-brand-cream/30 border border-brand-border/50 rounded-xl p-4 space-y-4">
              <div>
                <label className="text-brand-text text-sm font-semibold mb-1.5 block">Precio de Venta (Base)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                  <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="Precio normal por 1 unidad. Ej: 700" min="0" step="any" value={form.precioVentaBase} onChange={(e) => setForm({ ...form, precioVentaBase: e.target.value })} className="w-full md:w-1/2 bg-white border border-brand-border rounded-xl pl-9 pr-4 py-2.5 text-brand-dark text-sm font-bold focus:outline-none focus:border-brand-primary transition-all" />
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-brand-text text-sm font-semibold block">Promociones por Cantidad</label>
                  <button type="button" onClick={handleAddPromo} className="flex items-center gap-1 text-xs font-bold text-white bg-brand-primary hover:bg-brand-dark px-3 py-1.5 rounded-lg transition-colors">
                    <Percent size={12} /> Insertar Promo
                  </button>
                </div>
                
                {form.promociones.length === 0 ? (
                  <p className="text-brand-text/70 text-xs italic">Si este producto tiene descuentos al llevar varias unidades, agrega una promo.</p>
                ) : (
                  <div className="space-y-2">
                    {form.promociones.map((promo, index) => (
                      <div key={index} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-brand-primary/30">
                        <div className="flex-1">
                          <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block">Llevando (Cantidad)</label>
                          <input type="number" placeholder="Ej: 4" min="2" value={promo.cantidad} onChange={(e) => {
                            const newPromos = [...form.promociones];
                            newPromos[index].cantidad = e.target.value;
                            setForm({ ...form, promociones: newPromos });
                          }} className="w-full bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-primary" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block">Precio Total ($)</label>
                          <input type="number" placeholder="Ej: 2500" min="1" value={promo.precioTotal} onChange={(e) => {
                            const newPromos = [...form.promociones];
                            newPromos[index].precioTotal = e.target.value;
                            setForm({ ...form, promociones: newPromos });
                          }} className="w-full bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-brand-dark text-sm font-bold focus:outline-none focus:border-brand-primary" />
                        </div>
                        <div className="pt-5">
                          <button type="button" onClick={() => handleRemovePromo(index)} className="w-8 h-8 rounded-lg bg-brand-cream hover:bg-red-100 flex items-center justify-center text-brand-primary hover:text-red-500 transition-all border border-brand-border" title="Quitar Promo">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-brand-border/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase text-brand-primary tracking-wider">Crafteo (Costos)</h3>
              <button type="button" onClick={handleAddItem} className="flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-dark transition-colors bg-brand-primary/10 px-3 py-1.5 rounded-lg border border-brand-primary/20">
                <Plus size={14} /> Agregar Insumo
              </button>
            </div>
            
            {form.items.length === 0 ? (
              <div className="bg-brand-cream/50 border border-brand-border border-dashed rounded-xl p-6 text-center">
                <p className="text-brand-primary/70 text-sm">Este producto no consume insumos (Ej. si es solo un servicio puro).<br/>Para deducir inventario, agrega insumos.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {form.items.map((item, index) => {
                  const selectedInsumo = insumosMap.get(item.idInsumo);
                  const isDeleted = item.idInsumo && !selectedInsumo;
                  const itemCost = (selectedInsumo && item.cantidad) ? selectedInsumo.costoUnitario * parseFloat(item.cantidad) : 0;
                  
                  return (
                    <div key={index} className={`flex flex-col md:flex-row gap-3 p-3 rounded-xl border ${isDeleted ? 'bg-red-50 border-red-200' : 'bg-white border-brand-border'}`}>
                      <div className="flex-1">
                        <select 
                          value={item.idInsumo} 
                          onChange={(e) => {
                            const newItems = [...form.items];
                            newItems[index].idInsumo = e.target.value;
                            setForm({ ...form, items: newItems });
                          }}
                          className={`w-full bg-brand-surface border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-brand-primary transition-all ${isDeleted ? 'border-red-300 text-red-700' : 'border-brand-border text-brand-dark'}`}
                        >
                          <option value="">Selecciona un insumo...</option>
                          {insumosList.map(ins => (
                            <option key={ins.id} value={ins.id}>{ins.nombre} ({formatCOP(ins.costoUnitario)}/{ins.unidadMedida === 'gramos' ? 'g' : 'u'})</option>
                          ))}
                          {isDeleted && <option value={item.idInsumo} disabled>Insumo eliminado del sistema</option>}
                        </select>
                        {isDeleted && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={12}/> Este insumo fue eliminado del inventario.</p>}
                      </div>
                      <div className="w-full md:w-32">
                        <div className="relative">
                          <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                          <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="Cant..." min="0" step="any" value={item.cantidad} onChange={(e) => {
                            const newItems = [...form.items];
                            newItems[index].cantidad = e.target.value;
                            setForm({ ...form, items: newItems });
                          }} className="w-full bg-brand-surface border border-brand-border rounded-xl pl-8 pr-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-primary transition-all" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-20 text-right text-brand-primary font-bold text-sm">
                          {formatCOP(itemCost)}
                        </span>
                        <button type="button" onClick={() => handleRemoveItem(index)} className="w-8 h-8 rounded-lg bg-brand-cream hover:bg-red-100 flex items-center justify-center text-brand-primary hover:text-red-500 transition-all border border-brand-border" title="Quitar insumo">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <div className="mt-4">
              <label className="text-brand-text text-sm font-semibold mb-1.5 block">Costo Operativo Extra (Fijo)</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/50" />
                <input type="number" onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }} placeholder="Opcional. Ej: 500 (empaque extra, mano de obra rápida...)" min="0" step="any" value={form.costoOperativoExtra} onChange={(e) => setForm({ ...form, costoOperativoExtra: e.target.value })} className="w-full md:w-1/2 bg-white border border-brand-border rounded-xl pl-9 pr-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary transition-all" />
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/50 rounded-xl px-5 py-4 flex flex-col md:flex-row items-center justify-between gap-2 mt-4">
            <span className="text-emerald-700 dark:text-emerald-400 text-sm font-bold">Costo Total de Fabricación (Tu Inversión):</span>
            <span className="text-emerald-800 dark:text-emerald-300 font-black text-2xl">{formatCOP(costoTotalPreview)}</span>
          </div>

          {error && <div className="bg-red-100 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm font-medium">{error}</div>}

          <div className="flex gap-3 pt-4 border-t border-brand-border/50 pb-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-xl bg-brand-cream hover:bg-brand-accent text-brand-dark font-bold transition-all border border-brand-border">Cancelar</button>
            <button type="submit" disabled={loading} className="flex-[2] px-4 py-3 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-50 disabled:shadow-none text-white font-bold transition-all shadow-lg shadow-brand-primary/30 flex justify-center items-center">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : isEditing ? 'Actualizar Catálogo' : 'Añadir al Catálogo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
