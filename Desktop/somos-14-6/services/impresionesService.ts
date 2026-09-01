import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface ImpresionesConfig {
  costoPackTinta: number;
  costoResma: number;
  hojasPorResma: number;
  rendimientoTintaBN: number;
  rendimientoTintaColor: number;
  
  // Costos de Encuadernación
  costoCajaAnillos7mm: number;
  cantidadAnillos7mm: number;
  costoCajaAnillos9mm: number;
  cantidadAnillos9mm: number;
  costoCajaAnillos12mm: number;
  cantidadAnillos12mm: number;
  costoCajaAnillos14mm: number;
  cantidadAnillos14mm: number;
  costoPaqueteTapas: number;
  cantidadTapasPaquete: number;
  
  // Precios de Venta de Servicios de Anillado
  precioAnillado7mm: number;
  precioAnillado9mm: number;
  precioAnillado12mm: number;
  precioAnillado14mm: number;
  
  fechaActualizacion?: any;
}

const CONFIG_DOC_ID = 'impresiones_config';
const COLLECTION_NAME = 'configuracion';

export const getImpresionesConfig = async (): Promise<ImpresionesConfig | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, CONFIG_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as ImpresionesConfig;
    }
    return null;
  } catch (error) {
    console.error("Error al obtener configuración de impresiones:", error);
    return null;
  }
};

export const saveImpresionesConfig = async (config: Omit<ImpresionesConfig, 'fechaActualizacion'>): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, CONFIG_DOC_ID);
    await setDoc(docRef, {
      ...config,
      fechaActualizacion: Timestamp.now()
    }, { merge: true });
  } catch (error) {
    console.error("Error al guardar configuración de impresiones:", error);
    throw error;
  }
};
