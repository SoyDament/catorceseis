'use client';

import { useState, useEffect, useMemo } from 'react';
import { ShoppingCart, Plus, CheckCircle2, Search, Trash2, Download, Receipt, X, FileText, Package, Percent, Pencil, Lock, Unlock, Banknote, CreditCard, DollarSign } from 'lucide-react';
import { Venta, Producto, Insumo, VentaItem, Promocion } from '@/types';
import { subscribeToVentas, updateVenta, deleteVenta, addVenta } from '@/services/ventasService';
import { subscribeToProductos } from '@/services/productosService';
import { subscribeToInsumos, updateInsumo } from '@/services/insumosService';
import { formatCOP } from '@/lib/calculos';
import { Timestamp } from 'firebase/firestore';

interface UIItemVenta {
  isLibre: boolean;
  idProducto?: string;
  descripcionLibre?: string;
  cantidad: number;
  precioUnitario: number;
  precioTotalLinea: number; 
  promoAplicada?: string; 
}

export default function VentasPage() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state - Nueva / Editar Venta
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVentaId, setEditingVentaId] = useState<string | null>(null);
  const [nuevoCliente, setNuevoCliente] = useState('');
  const [itemsVenta, setItemsVenta] = useState<UIItemVenta[]>([]);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia' | 'mixto'>('transferencia');
  const [saving, setSaving] = useState(false);

  // Detalle Modal state
  const [detalleModalOpen, setDetalleModalOpen] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<Venta | null>(null);

  // Caja Global State
  const [cajaModalOpen, setCajaModalOpen] = useState(false);
  const [isCajaUnlocked, setIsCajaUnlocked] = useState(false);
  const [pinBuffer, setPinBuffer] = useState('');

  useEffect(() => {
    const unsubVentas = subscribeToVentas((data) => {
      setVentas(data);
      setLoading(false);
    });
    const unsubProductos = subscribeToProductos(setProductos);
    const unsubInsumos = subscribeToInsumos(setInsumos);
    
    return () => {
      unsubVentas();
      unsubProductos();
      unsubInsumos();
    };
  }, []);

  const productosMap = useMemo(() => new Map(productos.map(p => [p.id, p])), [productos]);
  const insumosMap = useMemo(() => new Map(insumos.map(i => [i.id, i])), [insumos]);

  const ventasFiltradas = ventas.filter(v => 
    v.cliente.toLowerCase().includes(search.toLowerCase()) ||
    v.id.toLowerCase().includes(search.toLowerCase())
  );

  const calcularPrecioConPromos = (cantidad: number, precioBase: number, promos: Promocion[] = []) => {
    if (!promos || promos.length === 0) {
      return { total: cantidad * precioBase, descripcion: '' };
    }
    
    const sortedPromos = [...promos].sort((a, b) => b.cantidad - a.cantidad);
    
    let remaining = cantidad;
    let total = 0;
    let promosAplicadas = 0;
    
    for (const promo of sortedPromos) {
      if (remaining >= promo.cantidad) {
        const numPromos = Math.floor(remaining / promo.cantidad);
        total += numPromos * promo.precioTotal;
        remaining %= promo.cantidad;
        promosAplicadas += numPromos;
      }
    }
    
    total += remaining * precioBase;
    
    let desc = '';
    if (promosAplicadas > 0) {
      desc = `Promo aplicada!`;
    }
    
    return { total, descripcion: desc };
  };

  const handleChangeItem = (index: number, field: keyof UIItemVenta, value: any) => {
    const newItems = [...itemsVenta];
    newItems[index] = { ...newItems[index], [field]: value };
    
    const item = newItems[index];
    
    if (!item.isLibre) {
      if (item.idProducto && (field === 'idProducto' || field === 'cantidad')) {
        const prod = productosMap.get(item.idProducto);
        if (prod && prod.precioVentaBase) {
          const calc = calcularPrecioConPromos(item.cantidad, prod.precioVentaBase, prod.promociones);
          item.precioUnitario = prod.precioVentaBase;
          item.precioTotalLinea = calc.total;
          item.promoAplicada = calc.descripcion;
        } else if (prod && !prod.precioVentaBase) {
          item.precioUnitario = 0;
          item.precioTotalLinea = 0;
          item.promoAplicada = '';
        }
      }
    } else {
      if (field === 'cantidad' || field === 'precioUnitario') {
        item.precioTotalLinea = item.cantidad * (item.precioUnitario || 0);
      } else if (field === 'precioTotalLinea') {
        item.precioUnitario = item.cantidad > 0 ? item.precioTotalLinea / item.cantidad : 0;
      }
    }

    setItemsVenta(newItems);
  };

  const handleEstadoChange = async (venta: Venta, nuevoEstado: 'completado' | 'pendiente' | 'cancelado') => {
    if (venta.estado === 'cancelado' && nuevoEstado !== 'cancelado') {
       alert('No se puede reactivar una venta cancelada automáticamente por el stock. Crea una nueva.');
       return;
    }
    
    try {
      await updateVenta(venta.id, { estado: nuevoEstado });

      if (nuevoEstado === 'cancelado' && venta.estado !== 'cancelado') {
         for (const item of venta.items) {
           if (item.idProducto) {
             const prod = productosMap.get(item.idProducto);
             if (prod && prod.receta) {
               for (const ri of prod.receta) {
                 const ins = insumosMap.get(ri.idInsumo);
                 if (ins && ins.stockActual !== undefined) {
                   const restoredStock = ins.stockActual + (ri.cantidadUsada * item.cantidad);
                   await updateInsumo(ins.id, { stockActual: restoredStock });
                 }
               }
             }
           }
         }
         alert('Venta cancelada. El stock de los insumos ha sido restaurado.');
      }
    } catch (err) {
      console.error(err);
      alert('Error al actualizar la venta');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar registro de venta? Esto no restaurará el stock de insumos (para restaurar stock, cambia el estado a Cancelado antes).')) return;
    try {
      await deleteVenta(id);
    } catch (err) {
      console.error(err);
    }
  };

  const abrirEditar = (venta: Venta) => {
    setEditingVentaId(venta.id);
    setNuevoCliente(venta.cliente);
    setMetodoPago(venta.metodoPago || 'transferencia');
    setItemsVenta(venta.items.map(it => ({
      isLibre: !it.idProducto,
      idProducto: it.idProducto,
      descripcionLibre: it.descripcionLibre,
      cantidad: it.cantidad,
      precioUnitario: it.precioVenta,
      precioTotalLinea: it.precioVenta * it.cantidad
    })));
    setModalOpen(true);
  };

  const abrirNuevaVenta = () => {
    setEditingVentaId(null);
    setNuevoCliente('');
    setMetodoPago('transferencia');
    setItemsVenta([]);
    setModalOpen(true);
  };

  const handleAddVenta = async () => {
    if (!nuevoCliente.trim()) return alert('El cliente es obligatorio');
    if (itemsVenta.length === 0) return alert('Debes agregar al menos un producto o ítem');
    
    for (const item of itemsVenta) {
      if (item.isLibre && !item.descripcionLibre) return alert('Todos los ítems libres deben tener una descripción');
      if (!item.isLibre && !item.idProducto) return alert('Debes seleccionar un producto del catálogo');
      if (item.precioTotalLinea === undefined || item.precioTotalLinea < 0) return alert('Todos los ítems deben tener un precio de venta válido');
      if (item.cantidad <= 0) return alert('La cantidad debe ser mayor a 0');
    }

    setSaving(true);
    try {
      let totalVenta = 0;
      const ventaItemsFinal: VentaItem[] = [];

      for (const item of itemsVenta) {
        let costoItem = 0;
        
        if (!item.isLibre && item.idProducto) {
          const prod = productosMap.get(item.idProducto);
          if (prod) {
            costoItem = (prod.costoTotal || 0) * item.cantidad;
            
            // Si es nueva venta, descontar inventario
            if (!editingVentaId && prod.receta) {
              for (const ri of prod.receta) {
                const ins = insumosMap.get(ri.idInsumo);
                if (ins && ins.stockActual !== undefined) {
                  const newStock = Math.max(0, ins.stockActual - (ri.cantidadUsada * item.cantidad));
                  await updateInsumo(ins.id, { stockActual: newStock });
                }
              }
            }
          }
        }
        
        totalVenta += item.precioTotalLinea;
        
        const baseItem: any = {
          cantidad: item.cantidad,
          precioVenta: item.precioTotalLinea / item.cantidad,
          costoCalculado: costoItem
        };
        
        if (item.isLibre) {
          baseItem.descripcionLibre = item.descripcionLibre;
        } else {
          baseItem.idProducto = item.idProducto;
        }
        
        ventaItemsFinal.push(baseItem as VentaItem);
      }

      const payload = {
        cliente: nuevoCliente,
        items: ventaItemsFinal,
        metodoPago: metodoPago,
        total: totalVenta
      };

      if (editingVentaId) {
        await updateVenta(editingVentaId, payload);
      } else {
        await addVenta({
          ...payload,
          fecha: Timestamp.now(),
          estado: 'completado', 
        });
      }

      setModalOpen(false);
      setEditingVentaId(null);
      setNuevoCliente('');
      setItemsVenta([]);
    } catch (err) {
      console.error(err);
      alert('Error al guardar la venta');
    } finally {
      setSaving(false);
    }
  };
  
  const exportarCSV = () => {
    const headers = ['ID Venta', 'Cliente', 'Estado', 'Fecha', 'Metodo Pago', 'Total'];
    const rows = ventasFiltradas.map(v => {
      const d = v.fecha.toDate();
      return [v.id, v.cliente, v.estado, d.toLocaleDateString(), v.metodoPago || 'N/A', v.total];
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
  
  const abrirDetalle = (venta: Venta) => {
    setVentaSeleccionada(venta);
    setDetalleModalOpen(true);
  };

  // ----- CAJA GLOBAL LOGIC -----
  const PIN_CORRECTO = '191019';

  const handlePinInput = (num: string) => {
    if (pinBuffer.length < 6) {
      const newPin = pinBuffer + num;
      setPinBuffer(newPin);
      if (newPin === PIN_CORRECTO) {
        setTimeout(() => {
          setIsCajaUnlocked(true);
          setPinBuffer('');
        }, 200);
      } else if (newPin.length === 6) {
        setTimeout(() => setPinBuffer(''), 400); // reset if wrong
      }
    }
  };

  const handleKeyboardInput = (e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      setPinBuffer(prev => prev.slice(0, -1));
    } else if (e.key === 'Enter') {
      if (pinBuffer === PIN_CORRECTO) {
        setIsCajaUnlocked(true);
        setPinBuffer('');
      } else {
        setPinBuffer('');
      }
    } else if (/^[0-9]$/.test(e.key)) {
      handlePinInput(e.key);
    }
  };

  const lockCaja = () => {
    setIsCajaUnlocked(false);
    setPinBuffer('');
    setCajaModalOpen(false);
  };

  const statsCaja = useMemo(() => {
    const completadas = ventas.filter(v => v.estado === 'completado');
    let totalBruto = 0;
    let totalEfectivo = 0;
    let totalTransf = 0;
    let costoTotal = 0;

    completadas.forEach(v => {
      totalBruto += v.total;
      costoTotal += v.items.reduce((acc, it) => acc + (it.costoCalculado || 0), 0);
      if (v.metodoPago === 'efectivo') totalEfectivo += v.total;
      else totalTransf += v.total; // mixto o transf as transf here
    });

    return { totalBruto, totalEfectivo, totalTransf, gananciaNeta: totalBruto - costoTotal };
  }, [ventas]);

  return (
    <>
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center">
            <ShoppingCart size={20} className="text-brand-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-brand-dark">Gestor de Ventas</h1>
            <p className="text-brand-primary text-sm">Registro y control de salidas e inventario</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={() => setCajaModalOpen(true)} className="flex-1 md:flex-none flex justify-center items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium transition-all shadow-md">
            <Lock size={16} />
            Ver Caja Global
          </button>
          <button onClick={exportarCSV} className="flex-1 md:flex-none flex justify-center items-center gap-2 px-4 py-2 rounded-xl bg-brand-surface hover:bg-brand-accent text-brand-primary hover:text-brand-dark text-sm font-medium transition-all border border-brand-border">
            <Download size={16} />
            Exportar Excel
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
          <input type="text" placeholder="Buscar por cliente o ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-brand-surface border border-brand-border rounded-xl pl-10 pr-4 py-2.5 text-brand-text text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-all" />
        </div>
        <button onClick={abrirNuevaVenta} className="flex justify-center items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white text-sm font-medium transition-all shadow-lg shadow-brand-primary/20 whitespace-nowrap">
          <Plus size={16} /> Nueva Venta
        </button>
      </div>

      <div className="bg-brand-surface border border-brand-border/50 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : ventasFiltradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-brand-cream flex items-center justify-center mb-4">
              <ShoppingCart size={28} className="text-brand-primary" />
            </div>
            <p className="text-brand-dark font-medium mb-1">{search ? 'Sin resultados' : 'No hay ventas todavía'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-brand-border/50 bg-brand-cream/50">
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Fecha / ID</th>
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Cliente</th>
                  <th className="text-left px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Total</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Pago</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Estado</th>
                  <th className="text-center px-6 py-4 text-brand-primary text-xs font-semibold uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/30">
                {ventasFiltradas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-brand-cream/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-brand-text text-sm font-medium">{venta.fecha.toDate().toLocaleDateString()}</p>
                      <p className="text-brand-primary/70 text-xs truncate w-24" title={venta.id}>{venta.id}</p>
                    </td>
                    <td className="px-6 py-4 text-brand-dark font-medium text-sm">{venta.cliente}</td>
                    <td className="px-6 py-4">
                      <p className="text-brand-dark font-bold">{formatCOP(venta.total || 0)}</p>
                      <p className="text-brand-primary/70 text-xs">{venta.items.length} ítem(s)</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                       <span className="text-brand-primary/80 text-xs font-medium uppercase tracking-wider">
                         {venta.metodoPago === 'efectivo' ? '💵 Efvo' : (venta.metodoPago === 'transferencia' ? '🏦 Transf' : '💳 Mixto')}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <select 
                        value={venta.estado} 
                        onChange={(e) => handleEstadoChange(venta, e.target.value as any)}
                        disabled={venta.estado === 'cancelado'}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border appearance-none text-center cursor-pointer font-medium outline-none
                          ${venta.estado === 'completado' ? 'bg-emerald-100 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400' : ''}
                          ${venta.estado === 'pendiente' ? 'bg-amber-100 border-amber-200 text-amber-800 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400' : ''}
                          ${venta.estado === 'cancelado' ? 'bg-red-100 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400 cursor-not-allowed' : ''}
                        `}
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="completado">Completado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button onClick={() => abrirDetalle(venta)} className="w-8 h-8 rounded-lg bg-brand-cream hover:bg-brand-accent inline-flex items-center justify-center text-brand-primary transition-all" title="Ver Detalle">
                          <Receipt size={14} />
                        </button>
                        <button onClick={() => abrirEditar(venta)} className="w-8 h-8 rounded-lg bg-brand-cream hover:bg-brand-accent inline-flex items-center justify-center text-brand-primary transition-all" title="Editar Venta">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(venta.id)} className="w-8 h-8 rounded-lg bg-brand-cream hover:bg-red-100 dark:hover:bg-red-900/40 inline-flex items-center justify-center text-brand-primary hover:text-red-500 transition-all" title="Eliminar">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nueva / Editar Venta */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-2xl bg-brand-surface border border-brand-border/50 rounded-2xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-brand-border/50">
              <h3 className="text-xl font-bold text-brand-dark flex items-center gap-2">
                <ShoppingCart size={20} className="text-brand-primary" />
                {editingVentaId ? 'Editar Venta' : 'Registrar Venta'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-brand-primary hover:text-brand-dark">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-5 pr-2 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-brand-text font-semibold mb-1.5 block">Cliente o Referencia</label>
                  <input type="text" placeholder="Ej. Juan Pérez - IG" value={nuevoCliente} onChange={e => setNuevoCliente(e.target.value)} className="w-full bg-brand-cream border border-brand-border rounded-xl px-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary" />
                </div>
                <div>
                  <label className="text-sm text-brand-text font-semibold mb-1.5 block">Método de Pago</label>
                  <select 
                    value={metodoPago} 
                    onChange={e => setMetodoPago(e.target.value as any)} 
                    className="w-full bg-brand-cream border border-brand-border rounded-xl px-4 py-2.5 text-brand-dark text-sm focus:outline-none focus:border-brand-primary"
                  >
                    <option value="transferencia">Transferencia</option>
                    <option value="efectivo">Efectivo</option>
                    <option value="mixto">Mixto</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm text-brand-text font-semibold block">Productos y Servicios</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setItemsVenta([...itemsVenta, { isLibre: false, idProducto: '', cantidad: 1, precioUnitario: 0, precioTotalLinea: 0 }])} className="text-brand-dark bg-brand-cream hover:bg-brand-accent px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border border-brand-border">
                      <Package size={14}/> + Producto
                    </button>
                    <button type="button" onClick={() => setItemsVenta([...itemsVenta, { isLibre: true, descripcionLibre: '', cantidad: 1, precioUnitario: 0, precioTotalLinea: 0 }])} className="text-white bg-brand-primary hover:bg-brand-dark px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1">
                      <FileText size={14}/> + Ítem Libre
                    </button>
                  </div>
                </div>
                
                {itemsVenta.length === 0 ? (
                   <div className="bg-brand-cream/50 p-6 rounded-xl border border-brand-border border-dashed text-center">
                     <p className="text-brand-primary text-sm italic">Agrega productos del catálogo o ítems personalizados.</p>
                   </div>
                ) : (
                  <div className="space-y-3">
                    {itemsVenta.map((item, index) => (
                      <div key={index} className="flex flex-col md:flex-row gap-3 bg-brand-cream/30 p-3 rounded-xl border border-brand-border/50">
                        
                        <div className="flex-1">
                          {!item.isLibre ? (
                            <>
                              <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block">Catálogo</label>
                              <select 
                                value={item.idProducto || ''}
                                onChange={e => handleChangeItem(index, 'idProducto', e.target.value)}
                                className="w-full bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-brand-text text-sm focus:outline-none focus:border-brand-primary"
                              >
                                <option value="">Selecciona un producto...</option>
                                {productos.map(p => (
                                  <option key={p.id} value={p.id}>
                                    {p.nombre} {p.precioVentaBase ? `(${formatCOP(p.precioVentaBase)})` : ''}
                                  </option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <>
                              <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block">Descripción Libre</label>
                              <input 
                                type="text" 
                                placeholder="Ej. Impresiones, Envíos..."
                                value={item.descripcionLibre || ''}
                                onChange={e => handleChangeItem(index, 'descripcionLibre', e.target.value)}
                                className="w-full bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-primary"
                              />
                            </>
                          )}
                          {item.promoAplicada && (
                             <p className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                               <Percent size={10} /> {item.promoAplicada}
                             </p>
                          )}
                        </div>

                        <div className="flex gap-2 items-start">
                          <div className="w-20">
                            <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block">Cant.</label>
                            <input 
                              type="number" min="1" 
                              value={item.cantidad}
                              onChange={e => handleChangeItem(index, 'cantidad', parseInt(e.target.value) || 1)}
                              className="w-full bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-brand-dark text-sm text-center focus:outline-none focus:border-brand-primary"
                            />
                          </div>
                          
                          <div className="w-28">
                            <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block" title="Precio Unitario">
                              Precio Un. ($)
                            </label>
                            <input 
                              type="number" min="0" 
                              value={item.precioUnitario || ''}
                              placeholder="0"
                              readOnly={!item.isLibre}
                              onChange={e => handleChangeItem(index, 'precioUnitario', parseInt(e.target.value) || 0)}
                              className={`w-full bg-brand-surface border rounded-xl px-3 py-2 text-brand-dark text-sm text-right focus:outline-none focus:border-brand-primary font-medium ${!item.isLibre ? 'bg-brand-cream opacity-70 cursor-not-allowed' : 'border-brand-border'}`}
                            />
                          </div>

                          <div className="w-32">
                            <label className="text-[10px] uppercase text-brand-primary font-bold mb-1 block" title="Este es el precio final de la línea. Se auto-calcula si el producto tiene promociones.">
                              Total Línea ($)
                            </label>
                            <input 
                              type="number" min="0" 
                              value={item.precioTotalLinea || ''}
                              placeholder="0"
                              onChange={e => handleChangeItem(index, 'precioTotalLinea', parseInt(e.target.value) || 0)}
                              className={`w-full bg-brand-surface border rounded-xl px-3 py-2 text-brand-dark text-sm text-right focus:outline-none focus:border-brand-primary font-bold ${item.promoAplicada ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'border-brand-border'}`}
                            />
                          </div>

                          <div className="pt-5">
                            <button type="button" onClick={() => setItemsVenta(itemsVenta.filter((_, i) => i !== index))} className="w-9 h-9 flex items-center justify-center rounded-xl bg-brand-surface border border-brand-border text-brand-primary hover:text-red-500 hover:border-red-500/30 transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-brand-border/50">
                   <span className="font-bold text-brand-text">Total Venta:</span>
                   <span className="text-2xl font-black text-brand-dark">
                     {formatCOP(itemsVenta.reduce((acc, it) => acc + (it.precioTotalLinea || 0), 0))}
                   </span>
                </div>
              </div>
              
              {!editingVentaId && (
                <div className="bg-brand-primary/10 border border-brand-primary/20 rounded-xl p-4 mt-4">
                  <p className="text-brand-dark text-xs flex gap-2 leading-relaxed">
                     <CheckCircle2 size={16} className="text-brand-primary shrink-0" />
                     Los "Productos del Catálogo" descontarán stock automáticamente. Los precios se rellenarán solos aplicando promociones por cantidad si las hubiera.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-6 mt-2">
              <button onClick={() => setModalOpen(false)} className="flex-1 px-4 py-3 rounded-xl bg-brand-cream hover:bg-brand-border text-brand-dark font-bold transition-all border border-brand-border">Cancelar</button>
              <button onClick={handleAddVenta} disabled={saving || itemsVenta.length === 0} className="flex-[2] px-4 py-3 rounded-xl bg-brand-primary hover:bg-brand-dark text-white font-bold transition-all flex justify-center items-center shadow-lg shadow-brand-primary/30 disabled:opacity-50 disabled:shadow-none">
                {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (editingVentaId ? 'Guardar Cambios' : 'Confirmar Venta')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Venta (Receipt simplificado) */}
      {detalleModalOpen && ventaSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDetalleModalOpen(false)} />
          <div className="relative w-full max-w-sm bg-brand-surface border border-brand-border/50 rounded-2xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-brand-border/50">
              <div>
                <h3 className="text-xl font-bold text-brand-dark flex items-center gap-2">
                  <Receipt size={20} className="text-brand-primary" />
                  Recibo
                </h3>
                <p className="text-xs text-brand-primary mt-1">{ventaSeleccionada.fecha.toDate().toLocaleString()}</p>
              </div>
              <button onClick={() => setDetalleModalOpen(false)} className="text-brand-primary hover:text-brand-dark p-2 bg-brand-cream rounded-full">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              <div className="text-center py-2">
                <p className="text-brand-dark font-black text-lg">{ventaSeleccionada.cliente}</p>
                <p className="text-brand-primary text-xs uppercase font-bold mt-1 tracking-wider">
                  Pago: {ventaSeleccionada.metodoPago || 'Transferencia'}
                </p>
              </div>

              <div>
                <h4 className="text-[10px] font-bold uppercase text-brand-primary/70 tracking-wider mb-2 border-b border-brand-border/50 pb-1">Ítems Vendidos</h4>
                <div className="space-y-2">
                  {ventaSeleccionada.items.map((it, idx) => {
                     const p = it.idProducto ? productosMap.get(it.idProducto) : null;
                     return (
                       <div key={idx} className="flex justify-between items-center text-sm border-b border-brand-border/20 pb-2">
                         <div className="flex gap-2 max-w-[70%]">
                           <span className="font-bold text-brand-primary">{it.cantidad}x</span> 
                           <span className="text-brand-dark truncate">{p ? p.nombre : (it.descripcionLibre || 'Ítem Libre')}</span>
                         </div>
                         <span className="font-bold text-brand-dark">{formatCOP(it.precioVenta * it.cantidad)}</span>
                       </div>
                     );
                  })}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="font-bold text-brand-dark uppercase tracking-wider">Total:</span>
                <span className="text-2xl font-black text-brand-primary">{formatCOP(ventaSeleccionada.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CAJA GLOBAL CON PIN */}
      {cajaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => !isCajaUnlocked && setCajaModalOpen(false)} />
          <div className="relative w-full max-w-md bg-brand-surface border border-brand-border rounded-3xl p-6 shadow-2xl overflow-hidden transition-all duration-500">
            
            {!isCajaUnlocked ? (
              <div className="flex flex-col items-center justify-center py-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="w-16 h-16 rounded-full bg-brand-cream flex items-center justify-center mb-4">
                  <Lock size={32} className="text-brand-primary" />
                </div>
                <h3 className="text-xl font-bold text-brand-dark mb-1">Caja Privada</h3>
                <p className="text-sm text-brand-primary mb-6">Ingresa el PIN para ver el resumen</p>
                
                <div className="flex gap-3 mb-8">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all ${i < pinBuffer.length ? 'bg-brand-primary border-brand-primary' : 'bg-transparent border-brand-border'}`} />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  {[1,2,3,4,5,6,7,8,9].map(num => (
                    <button key={num} onClick={() => handlePinInput(String(num))} className="w-16 h-16 rounded-full bg-brand-surface hover:bg-brand-cream border border-brand-border/50 text-2xl font-bold text-brand-dark transition-all flex items-center justify-center">
                      {num}
                    </button>
                  ))}
                  <div />
                  <button onClick={() => handlePinInput('0')} className="w-16 h-16 rounded-full bg-brand-surface hover:bg-brand-cream border border-brand-border/50 text-2xl font-bold text-brand-dark transition-all flex items-center justify-center">
                    0
                  </button>
                  <button onClick={() => setPinBuffer(prev => prev.slice(0, -1))} className="w-16 h-16 rounded-full bg-transparent text-brand-primary hover:text-brand-dark transition-all flex items-center justify-center">
                    Borrar
                  </button>
                </div>

                {/* Hidden input for keyboard support */}
                <input type="text" autoFocus className="opacity-0 absolute w-0 h-0" onKeyDown={handleKeyboardInput} />
              </div>
            ) : (
              <div className="animate-in fade-in zoom-in duration-300">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-brand-border">
                  <h3 className="text-2xl font-black text-brand-dark flex items-center gap-2">
                    <Unlock size={24} className="text-brand-primary" />
                    Caja Global
                  </h3>
                  <button onClick={lockCaja} className="text-brand-primary hover:text-red-500 font-bold text-sm bg-brand-cream px-3 py-1.5 rounded-lg flex items-center gap-1">
                    Cerrar <Lock size={14} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl p-5 text-center">
                    <p className="text-emerald-700 dark:text-emerald-400 font-bold text-sm uppercase tracking-wider mb-1">Ingreso Total Histórico</p>
                    <p className="text-emerald-900 dark:text-emerald-100 font-black text-4xl">{formatCOP(statsCaja.totalBruto)}</p>
                    <p className="text-emerald-600 dark:text-emerald-300 text-xs mt-2 font-medium">Ganancia Neta (Total - Costos): {formatCOP(statsCaja.gananciaNeta)}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-col items-center">
                      <Banknote size={24} className="text-brand-primary mb-2" />
                      <p className="text-brand-primary/70 text-xs font-bold uppercase">Efectivo</p>
                      <p className="text-brand-dark font-black text-lg">{formatCOP(statsCaja.totalEfectivo)}</p>
                    </div>
                    <div className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-col items-center">
                      <CreditCard size={24} className="text-brand-primary mb-2" />
                      <p className="text-brand-primary/70 text-xs font-bold uppercase">Transferencia</p>
                      <p className="text-brand-dark font-black text-lg">{formatCOP(statsCaja.totalTransf)}</p>
                    </div>
                  </div>

                  {/* Distribución de Caja (14,6 / Socios) */}
                  <div className="bg-brand-dark text-brand-cream rounded-2xl p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-brand-accent border-b border-brand-accent/20 pb-2">Distribución Global (100%)</h4>
                    
                    <div className="space-y-4">
                      {/* 14,6 (50%) */}
                      <div>
                        <div className="flex justify-between items-center text-sm font-bold mb-1">
                          <span className="text-lg">14,6 <span className="text-brand-accent/70 text-xs">(50%)</span></span>
                          <span className="text-white text-lg">{formatCOP(statsCaja.totalBruto * 0.50)}</span>
                        </div>
                        <div className="pl-4 border-l-2 border-brand-primary/40 space-y-1">
                          <div className="flex justify-between items-center text-xs text-brand-cream/80">
                            <span>Fondo Servicios (15%)</span>
                            <span className="font-bold">{formatCOP(statsCaja.totalBruto * 0.15)}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs text-brand-cream/80">
                            <span>Fondo Insumos (35%)</span>
                            <span className="font-bold">{formatCOP(statsCaja.totalBruto * 0.35)}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Socios (50%) */}
                      <div className="pt-3 border-t border-brand-primary/40">
                        <div className="flex justify-between items-center text-sm mb-1">
                          <span className="text-brand-cream/90 font-medium">Mariana <span className="text-brand-accent/70 text-xs">(35%)</span></span>
                          <span className="font-bold text-white text-base">{formatCOP(statsCaja.totalBruto * 0.35)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-brand-cream/90 font-medium">Socio/a <span className="text-brand-accent/70 text-xs">(15%)</span></span>
                          <span className="font-bold text-white text-base">{formatCOP(statsCaja.totalBruto * 0.15)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
