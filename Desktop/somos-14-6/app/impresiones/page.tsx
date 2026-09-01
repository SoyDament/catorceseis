'use client';

import { useState, useEffect } from 'react';
import { Printer, Save, FileText, Droplets, DollarSign, Calculator, Circle, BookOpen, Layers } from 'lucide-react';
import { getImpresionesConfig, saveImpresionesConfig, ImpresionesConfig } from '@/services/impresionesService';
import { formatCOP } from '@/lib/calculos';

export default function ImpresionesPage() {
  const [activeTab, setActiveTab] = useState<'config' | 'cotizador'>('cotizador');
  const [config, setConfig] = useState<ImpresionesConfig>({
    costoPackTinta: 0,
    costoResma: 0,
    hojasPorResma: 500,
    rendimientoTintaBN: 7500,
    rendimientoTintaColor: 5000,
    costoCajaAnillos7mm: 0,
    cantidadAnillos7mm: 50,
    costoCajaAnillos9mm: 0,
    cantidadAnillos9mm: 50,
    costoCajaAnillos12mm: 0,
    cantidadAnillos12mm: 50,
    costoCajaAnillos14mm: 0,
    cantidadAnillos14mm: 50,
    costoPaqueteTapas: 0,
    cantidadTapasPaquete: 50,
    precioAnillado7mm: 1200,
    precioAnillado9mm: 1500,
    precioAnillado12mm: 1800,
    precioAnillado14mm: 2000,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Estados del Cotizador
  const [cotizador, setCotizador] = useState({
    hojasPdf: 1,
    formato: 'A4' as 'A4' | 'A5',
    color: 'BN' as 'BN' | 'Color',
    faz: 'Simple' as 'Simple' | 'Doble',
    llevaAnillado: false,
    tamanoAnillo: '7mm' as '7mm' | '9mm' | '12mm' | '14mm',
    llevaTapas: false,
  });

  useEffect(() => {
    const fetchConfig = async () => {
      const data = await getImpresionesConfig();
      if (data) {
        setConfig(prev => ({ ...prev, ...data }));
      }
      setLoading(false);
    };
    fetchConfig();
  }, []);

  // Auto-seleccionar anillo
  useEffect(() => {
    if (!cotizador.llevaAnillado) return;
    
    let hojas = cotizador.hojasPdf;
    if (cotizador.faz === 'Doble') hojas = Math.ceil(hojas / 2);

    let nuevoAnillo = cotizador.tamanoAnillo;
    if (hojas <= 24) nuevoAnillo = '7mm';
    else if (hojas <= 50) nuevoAnillo = '9mm';
    else if (hojas <= 84) nuevoAnillo = '12mm';
    else nuevoAnillo = '14mm';

    if (nuevoAnillo !== cotizador.tamanoAnillo) {
      setCotizador(prev => ({ ...prev, tamanoAnillo: nuevoAnillo as any }));
    }
  }, [cotizador.hojasPdf, cotizador.faz, cotizador.llevaAnillado]);

  const handleChangeConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveImpresionesConfig(config);
      alert('Configuración guardada correctamente.');
    } catch (error) {
      alert('Error al guardar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // --- CALCULOS BASE ---
  const divisorFormato = cotizador.formato === 'A5' ? 2 : 1;
  const costoHojaA4 = config.hojasPorResma > 0 ? config.costoResma / config.hojasPorResma : 0;
  
  const costoPorCopiaBN = config.rendimientoTintaBN > 0 ? (config.costoPackTinta * 0.25) / config.rendimientoTintaBN : 0;
  const costoPorCopiaColor = config.rendimientoTintaColor > 0 ? (config.costoPackTinta * 0.75) / config.rendimientoTintaColor : 0;

  let costoAnilloElegido = 0;
  let precioVentaAnilladoBase = 0;

  if (cotizador.tamanoAnillo === '7mm') {
    costoAnilloElegido = config.cantidadAnillos7mm > 0 ? config.costoCajaAnillos7mm / config.cantidadAnillos7mm : 0;
    precioVentaAnilladoBase = config.precioAnillado7mm;
  } else if (cotizador.tamanoAnillo === '9mm') {
    costoAnilloElegido = config.cantidadAnillos9mm > 0 ? config.costoCajaAnillos9mm / config.cantidadAnillos9mm : 0;
    precioVentaAnilladoBase = config.precioAnillado9mm;
  } else if (cotizador.tamanoAnillo === '12mm') {
    costoAnilloElegido = config.cantidadAnillos12mm > 0 ? config.costoCajaAnillos12mm / config.cantidadAnillos12mm : 0;
    precioVentaAnilladoBase = config.precioAnillado12mm;
  } else {
    costoAnilloElegido = config.cantidadAnillos14mm > 0 ? config.costoCajaAnillos14mm / config.cantidadAnillos14mm : 0;
    precioVentaAnilladoBase = config.precioAnillado14mm;
  }

  // Las tapas suelen usarse de a 2 (frente y dorso)
  const costoTapaIndividual = config.cantidadTapasPaquete > 0 ? config.costoPaqueteTapas / config.cantidadTapasPaquete : 0;

  // --- LOGICA DEL COTIZADOR ---
  let carillasImpresas = cotizador.hojasPdf;
  let hojasFisicasDelFormato = cotizador.faz === 'Simple' ? carillasImpresas : Math.ceil(carillasImpresas / 2);
  
  // Si es A5, consume hojas A4 redondeando hacia arriba
  const hojasConsumidasA4 = Math.ceil(hojasFisicasDelFormato / divisorFormato);
  const costoTotalHojasFisicas = hojasConsumidasA4 * costoHojaA4;
  
  const costoTotalTinta = carillasImpresas * (cotizador.color === 'BN' ? costoPorCopiaBN : costoPorCopiaColor);

  // Anillos y tapas a mitad de precio si es A5
  const costoTotalAnillo = cotizador.llevaAnillado ? (costoAnilloElegido / divisorFormato) : 0;
  const costoTotalTapasFísicas = cotizador.llevaTapas ? ((costoTapaIndividual * 2) / divisorFormato) : 0;

  const costoRealTrabajo = costoTotalHojasFisicas + costoTotalTinta + costoTotalAnillo + costoTotalTapasFísicas;

  // Precio Sugerido basado en HOJAS FISICAS
  let precioPorHoja = 0;
  if (cotizador.color === 'BN') {
    precioPorHoja = cotizador.faz === 'Simple' ? 200 : 350;
  } else {
    precioPorHoja = cotizador.faz === 'Simple' ? 350 : 500;
  }
  
  let precioVentaImpresion = hojasFisicasDelFormato * precioPorHoja;

  // Si es A5, el precio de venta de impresión de la hoja A4 entera se divide entre 2
  if (cotizador.formato === 'A5') {
    precioVentaImpresion = precioVentaImpresion / 2;
  }

  // Precio final anillado tmb se divide por 2 si es A5
  const precioVentaAnillado = cotizador.llevaAnillado ? (precioVentaAnilladoBase / divisorFormato) : 0;
  
  const precioVentaTotal = Math.ceil(precioVentaImpresion + precioVentaAnillado);
  const gananciaNeta = precioVentaTotal - costoRealTrabajo;
  const porcentajeGanancia = precioVentaTotal > 0 ? (gananciaNeta / precioVentaTotal) * 100 : 0;

  return (
    <>
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-dark/10 border border-brand-dark/30 flex items-center justify-center">
            <Calculator size={20} className="text-brand-dark" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-brand-text">Calculadoras y Costos</h1>
            <p className="text-brand-primary text-sm">Cotizador rápido y configuración base de impresiones</p>
          </div>
        </div>
        
        <div className="flex bg-brand-surface p-1 rounded-xl border border-brand-border/50">
          <button 
            onClick={() => setActiveTab('cotizador')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'cotizador' ? 'bg-brand-dark text-brand-text shadow-lg shadow-brand-dark/20' : 'text-brand-primary hover:text-brand-text hover:bg-brand-accent'}`}
          >
            <Calculator size={14} /> Cotizador Rápido
          </button>
          <button 
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'config' ? 'bg-brand-dark text-brand-text shadow-lg shadow-brand-dark/20' : 'text-brand-primary hover:text-brand-text hover:bg-brand-accent'}`}
          >
            <Printer size={14} /> Costos Base
          </button>
        </div>
      </div>

      {activeTab === 'cotizador' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-brand-surface border border-brand-border/50 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-brand-text mb-6 flex items-center gap-2">
                <FileText size={18} className="text-brand-dark" /> Detalles del Trabajo
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-brand-primary text-sm font-medium mb-1.5 block">Cantidad de páginas del PDF (Carillas)</label>
                  <input type="number" min="1" value={cotizador.hojasPdf} onChange={(e) => setCotizador({...cotizador, hojasPdf: parseInt(e.target.value) || 1})} className="w-full bg-brand-surface border border-brand-border rounded-xl px-4 py-3 text-brand-dark text-base font-bold focus:outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark/50" />
                </div>
                
                <div>
                  <label className="text-brand-primary text-sm font-medium mb-1.5 block">Formato</label>
                  <div className="flex bg-brand-surface rounded-xl p-1 border border-brand-border">
                    <button onClick={() => setCotizador({...cotizador, formato: 'A4'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.formato === 'A4' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>A4</button>
                    <button onClick={() => setCotizador({...cotizador, formato: 'A5'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.formato === 'A5' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>A5 (Divide costos x2)</button>
                  </div>
                </div>

                <div>
                  <label className="text-brand-primary text-sm font-medium mb-1.5 block">Color</label>
                  <div className="flex bg-brand-surface rounded-xl p-1 border border-brand-border">
                    <button onClick={() => setCotizador({...cotizador, color: 'BN'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.color === 'BN' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>Blanco y Negro</button>
                    <button onClick={() => setCotizador({...cotizador, color: 'Color'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.color === 'Color' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>Color</button>
                  </div>
                </div>

                <div>
                  <label className="text-brand-primary text-sm font-medium mb-1.5 block">Fases</label>
                  <div className="flex bg-brand-surface rounded-xl p-1 border border-brand-border">
                    <button onClick={() => setCotizador({...cotizador, faz: 'Simple'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.faz === 'Simple' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>Simple Faz</button>
                    <button onClick={() => setCotizador({...cotizador, faz: 'Doble'})} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${cotizador.faz === 'Doble' ? 'bg-brand-accent text-brand-text shadow' : 'text-brand-primary hover:text-brand-text'}`}>Doble Faz</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-brand-surface border border-brand-border/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-brand-text flex items-center gap-2">
                  <BookOpen size={18} className="text-yellow-700" /> Encuadernación
                </h2>
                <label className="flex items-center gap-3 cursor-pointer">
                  <span className="text-brand-primary text-sm font-medium">Lleva Anillado</span>
                  <input type="checkbox" checked={cotizador.llevaAnillado} onChange={(e) => setCotizador({...cotizador, llevaAnillado: e.target.checked})} className="w-5 h-5 rounded border-brand-border bg-brand-surface text-amber-500 focus:ring-amber-500/50 accent-amber-500" />
                </label>
              </div>

              {cotizador.llevaAnillado && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
                  <div>
                    <label className="text-brand-primary text-sm font-medium mb-1.5 block">Tamaño del Anillo (Sugerido auto)</label>
                    <select value={cotizador.tamanoAnillo} onChange={(e) => setCotizador({...cotizador, tamanoAnillo: e.target.value as any})} className="w-full bg-brand-surface border border-brand-border rounded-xl px-4 py-3 text-brand-dark text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 appearance-none">
                      <option value="7mm">7mm (1 a 24 hojas)</option>
                      <option value="9mm">9mm (25 a 50 hojas)</option>
                      <option value="12mm">12mm (51 a 84 hojas)</option>
                      <option value="14mm">14mm (85 a 100+ hojas)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-brand-primary text-sm font-medium mb-1.5 block">Tapas (Frente y Dorso)</label>
                    <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-brand-border bg-brand-surface hover:bg-brand-accent/50 transition-colors">
                      <input type="checkbox" checked={cotizador.llevaTapas} onChange={(e) => setCotizador({...cotizador, llevaTapas: e.target.checked})} className="w-5 h-5 rounded border-brand-border bg-brand-surface text-amber-500 focus:ring-amber-500/50 accent-amber-500" />
                      <span className="text-brand-text text-sm">Incluir 2 Tapas Plásticas</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-brand-surface border border-brand-dark/30 rounded-2xl p-6 shadow-2xl shadow-indigo-500/10">
              <h2 className="text-xl font-bold text-brand-text mb-6 border-b border-brand-border pb-4">Cotización Final</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-primary">Hojas Físicas A4 Consumidas:</span>
                  <span className="text-brand-text font-medium">{hojasConsumidasA4} u. ({formatCOP(costoTotalHojasFisicas)})</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-primary">Carillas Impresas ({cotizador.color}):</span>
                  <span className="text-brand-text font-medium">{carillasImpresas} ({formatCOP(costoTotalTinta)})</span>
                </div>
                {cotizador.llevaAnillado && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-brand-primary">Insumos Anillado:</span>
                    <span className="text-brand-text font-medium">{formatCOP(costoTotalAnillo + costoTotalTapasFísicas)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm pt-3 border-t border-brand-border">
                  <span className="text-red-300 font-medium">Costo Total Real:</span>
                  <span className="text-red-400 font-bold">{formatCOP(costoRealTrabajo)}</span>
                </div>
              </div>

              <div className="bg-indigo-500/10 border border-brand-dark/20 rounded-xl p-4 mb-6">
                <p className="text-indigo-300 text-xs uppercase font-bold tracking-wider mb-1">Precio a Cobrar</p>
                <p className="text-indigo-200 text-3xl font-bold">{formatCOP(precioVentaTotal)}</p>
                {cotizador.llevaAnillado && (
                  <p className="text-brand-dark/80 text-xs mt-2">Incluye {formatCOP(precioVentaAnillado)} por serv. de anillado {cotizador.formato === 'A5' && '(50% por A5)'}</p>
                )}
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <p className="text-green-700 text-sm font-bold">Ganancia Neta</p>
                  <p className="text-emerald-500/70 text-xs font-medium">{porcentajeGanancia.toFixed(1)}% margen</p>
                </div>
                <p className="text-green-700 text-xl font-bold">+{formatCOP(gananciaNeta)}</p>
              </div>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'config' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          
          <div className="flex justify-end">
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-dark hover:bg-brand-dark/90 text-brand-text font-medium transition-all shadow-lg shadow-brand-dark/20 disabled:opacity-50">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              {saving ? 'Guardando...' : 'Guardar Costos Base'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-brand-surface border border-brand-border/50 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6 text-brand-dark border-b border-brand-border pb-3">
                <Droplets size={20} />
                <h2 className="text-lg font-bold text-brand-text">Costos de Tinta y Papel</h2>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Pack Tintas Originales</label>
                    <div className="relative">
                      <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
                      <input type="number" name="costoPackTinta" value={config.costoPackTinta} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg pl-8 pr-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-dark" />
                    </div>
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Costo Resma A4</label>
                    <div className="relative">
                      <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-primary/70" />
                      <input type="number" name="costoResma" value={config.costoResma} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg pl-8 pr-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-dark" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Hojas x Resma</label>
                    <input type="number" name="hojasPorResma" value={config.hojasPorResma} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-dark" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Rinde Tinta B&N</label>
                    <input type="number" name="rendimientoTintaBN" value={config.rendimientoTintaBN} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-dark" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Rinde Tinta Color</label>
                    <input type="number" name="rendimientoTintaColor" value={config.rendimientoTintaColor} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-brand-dark" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-brand-surface border border-brand-border/50 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6 text-yellow-700 border-b border-brand-border pb-3">
                <Layers size={20} />
                <h2 className="text-lg font-bold text-brand-text">Costos de Anillado</h2>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Caja Anillos 7mm ($)</label>
                    <input type="number" name="costoCajaAnillos7mm" value={config.costoCajaAnillos7mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Cantidad x Caja</label>
                    <input type="number" name="cantidadAnillos7mm" value={config.cantidadAnillos7mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Caja Anillos 9mm ($)</label>
                    <input type="number" name="costoCajaAnillos9mm" value={config.costoCajaAnillos9mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Cantidad x Caja</label>
                    <input type="number" name="cantidadAnillos9mm" value={config.cantidadAnillos9mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Caja Anillos 12mm ($)</label>
                    <input type="number" name="costoCajaAnillos12mm" value={config.costoCajaAnillos12mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Cantidad x Caja</label>
                    <input type="number" name="cantidadAnillos12mm" value={config.cantidadAnillos12mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Caja Anillos 14mm ($)</label>
                    <input type="number" name="costoCajaAnillos14mm" value={config.costoCajaAnillos14mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Cantidad x Caja</label>
                    <input type="number" name="cantidadAnillos14mm" value={config.cantidadAnillos14mm} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 items-end border-t border-brand-border pt-3">
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Paquete Tapas ($)</label>
                    <input type="number" name="costoPaqueteTapas" value={config.costoPaqueteTapas} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="text-brand-primary text-xs font-medium mb-1.5 block">Cantidad x Paquete</label>
                    <input type="number" name="cantidadTapasPaquete" value={config.cantidadTapasPaquete} onChange={handleChangeConfig} className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-brand-surface border border-brand-border/50 rounded-2xl p-6 lg:col-span-2">
              <div className="flex items-center gap-2 mb-6 text-green-700 border-b border-brand-border pb-3">
                <DollarSign size={20} />
                <h2 className="text-lg font-bold text-brand-text">Precios Fijos de Venta (Mano de obra y servicios)</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-brand-primary text-sm font-medium mb-3 block">Precios de Servicio Anillado (Entero A4)</label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="w-20 text-brand-primary text-sm">7mm:</span>
                      <input type="number" name="precioAnillado7mm" value={config.precioAnillado7mm} onChange={handleChangeConfig} className="flex-1 bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-emerald-500" />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-20 text-brand-primary text-sm">9mm:</span>
                      <input type="number" name="precioAnillado9mm" value={config.precioAnillado9mm} onChange={handleChangeConfig} className="flex-1 bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-emerald-500" />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-20 text-brand-primary text-sm">12mm:</span>
                      <input type="number" name="precioAnillado12mm" value={config.precioAnillado12mm} onChange={handleChangeConfig} className="flex-1 bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-emerald-500" />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-20 text-brand-primary text-sm">14mm:</span>
                      <input type="number" name="precioAnillado14mm" value={config.precioAnillado14mm} onChange={handleChangeConfig} className="flex-1 bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-brand-dark text-sm focus:outline-none focus:border-emerald-500" />
                    </div>
                  </div>
                  <p className="text-brand-primary/70 text-[10px] mt-2 italic">*Si el trabajo es en A5, este precio se dividirá a la mitad automáticamente en la calculadora.</p>
                </div>

                <div className="bg-white/50 border border-brand-border rounded-xl p-4 flex flex-col justify-center">
                  <p className="text-brand-primary text-sm mb-2 font-medium">Precios Fijos de Impresión:</p>
                  <ul className="text-brand-primary text-xs space-y-1">
                    <li>• B&N Simple Faz: $200 / Doble Faz: $350 ($175 por carilla)</li>
                    <li>• Color Simple Faz: $350 / Doble Faz: $500 ($250 por carilla)</li>
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
