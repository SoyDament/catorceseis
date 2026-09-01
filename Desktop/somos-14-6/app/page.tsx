'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  Calculator, 
  ShoppingCart, 
  Box,
  ArrowRight,
  Activity
} from 'lucide-react';
import { formatCOP } from '@/lib/calculos';
import { subscribeToInsumos } from '@/services/insumosService';
import { Insumo } from '@/types';
import { subscribeToVentas } from '@/services/ventasService';
import { Venta } from '@/types';

export default function HomeDashboard() {
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let insumosLoaded = false;
    let ventasLoaded = false;

    const checkLoading = () => {
      if (insumosLoaded && ventasLoaded) {
        setLoading(false);
      }
    };

    const unsubInsumos = subscribeToInsumos((data) => {
      setInsumos(data);
      insumosLoaded = true;
      checkLoading();
    });

    const unsubVentas = subscribeToVentas((data) => {
      setVentas(data);
      ventasLoaded = true;
      checkLoading();
    });

    return () => {
      unsubInsumos();
      unsubVentas();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Cálculos Rápidos
  const insumosStockBajo = insumos.filter(i => (i.stockActual || 0) <= (i.stockMinimo || 10));
  
  // Ventas de este mes
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const ventasDelMes = ventas.filter(v => {
    if (!v.fecha) return false;
    let date: Date;
    if (typeof (v.fecha as any).toDate === 'function') {
        date = (v.fecha as any).toDate();
    } else {
        date = new Date(v.fecha as unknown as string);
    }
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const totalVentasMes = ventasDelMes.reduce((acc, v) => acc + (v.total || 0), 0);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-dark flex items-center gap-3">
            <Activity className="text-brand-primary" size={28} />
            Resumen del Negocio
          </h1>
          <p className="text-brand-text/80 mt-1">Hola! Aquí tienes un pantallazo de 14,6 Impresiones.</p>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-sm shadow-brand-dark/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-100 rounded-full blur-2xl opacity-50 group-hover:opacity-80 transition-opacity"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-brand-text/70 text-sm font-semibold uppercase tracking-wider mb-1">Ventas del Mes</p>
              <h3 className="text-2xl font-bold text-brand-dark">{formatCOP(totalVentasMes)}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-green-700 text-sm font-medium relative z-10 bg-green-50 inline-block px-2 py-1 rounded-md">
            +{ventasDelMes.length} ventas realizadas
          </p>
        </div>

        <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-sm shadow-brand-dark/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-accent/30 rounded-full blur-2xl opacity-50 group-hover:opacity-80 transition-opacity"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-brand-text/70 text-sm font-semibold uppercase tracking-wider mb-1">Insumos Activos</p>
              <h3 className="text-2xl font-bold text-brand-dark">{insumos.length}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-brand-accent/40 flex items-center justify-center text-brand-dark">
              <Package size={20} />
            </div>
          </div>
          <p className="text-brand-text/80 text-sm relative z-10">Materiales registrados</p>
        </div>

        <div className={`bg-white border ${insumosStockBajo.length > 0 ? 'border-red-200' : 'border-brand-border'} rounded-2xl p-6 shadow-sm shadow-brand-dark/5 relative overflow-hidden group`}>
          <div className={`absolute -right-4 -top-4 w-24 h-24 ${insumosStockBajo.length > 0 ? 'bg-red-100' : 'bg-gray-100'} rounded-full blur-2xl opacity-50 group-hover:opacity-80 transition-opacity`}></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-brand-text/70 text-sm font-semibold uppercase tracking-wider mb-1">Alertas de Stock</p>
              <h3 className="text-2xl font-bold text-brand-dark">{insumosStockBajo.length}</h3>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${insumosStockBajo.length > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <p className={`${insumosStockBajo.length > 0 ? 'text-red-600 font-medium' : 'text-brand-text/80'} text-sm relative z-10`}>
            {insumosStockBajo.length > 0 ? 'Requieren atención inmediata' : 'Todo en orden'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        
        {/* Accesos Rápidos */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2 mb-4">
            ⚡ Acciones Rápidas
          </h2>
          
          <Link href="/impresiones" className="flex items-center justify-between p-5 bg-white border border-brand-border rounded-2xl shadow-sm hover:shadow-md hover:border-brand-primary transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-surface rounded-xl flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                <Calculator size={24} />
              </div>
              <div>
                <h3 className="font-bold text-brand-dark text-lg">Cotizador Rápido</h3>
                <p className="text-sm text-brand-text/70">Calcula impresiones y anillados</p>
              </div>
            </div>
            <ArrowRight className="text-brand-primary opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link href="/ventas" className="flex items-center justify-between p-5 bg-white border border-brand-border rounded-2xl shadow-sm hover:shadow-md hover:border-brand-primary transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform">
                <ShoppingCart size={24} />
              </div>
              <div>
                <h3 className="font-bold text-brand-dark text-lg">Registrar Venta</h3>
                <p className="text-sm text-brand-text/70">Anota un nuevo pedido o servicio</p>
              </div>
            </div>
            <ArrowRight className="text-brand-primary opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link href="/insumos" className="flex items-center justify-between p-5 bg-white border border-brand-border rounded-2xl shadow-sm hover:shadow-md hover:border-brand-primary transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-accent/30 rounded-xl flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                <Box size={24} />
              </div>
              <div>
                <h3 className="font-bold text-brand-dark text-lg">Gestionar Inventario</h3>
                <p className="text-sm text-brand-text/70">Actualiza costos y stock de insumos</p>
              </div>
            </div>
            <ArrowRight className="text-brand-primary opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* Panel de Alertas */}
        <div>
          <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2 mb-4">
            <AlertTriangle size={18} className="text-orange-500" /> Alertas de Inventario
          </h2>
          
          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-sm min-h-[300px]">
            {insumosStockBajo.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-70 py-10">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-2">
                  <Package size={32} />
                </div>
                <p className="text-brand-dark font-medium text-lg">Todo bajo control</p>
                <p className="text-brand-text text-sm">Ningún insumo está por debajo de su stock de seguridad.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {insumosStockBajo.map(insumo => (
                  <div key={insumo.id} className="flex justify-between items-center p-4 border border-red-100 bg-red-50/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                      <div>
                        <p className="font-semibold text-brand-dark">{insumo.nombre}</p>
                        <p className="text-xs text-brand-text/80">Quedan {insumo.stockActual || 0} {insumo.unidadMedida} (Mínimo: {insumo.stockMinimo || 10})</p>
                      </div>
                    </div>
                    <Link href="/insumos" className="px-3 py-1.5 bg-white border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors">
                      Reponer
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
