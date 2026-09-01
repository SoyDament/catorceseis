import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  QuerySnapshot,
  DocumentData,
  FieldValue,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Insumo } from '@/types';

const COLLECTION = 'insumos';

/** Suscripción en tiempo real a todos los insumos */
export function subscribeToInsumos(
  callback: (insumos: Insumo[]) => void
): () => void {
  const q = query(collection(db, COLLECTION), orderBy('nombre'));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const insumos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Insumo[];
    callback(insumos);
  });
}

// Tipo de payload para escritura en Firestore (fechaActualizacion como FieldValue)
type InsumoWritePayload = Omit<Insumo, 'id' | 'fechaActualizacion'> & {
  fechaActualizacion: FieldValue;
};

/** Crear un nuevo insumo — calcula costoUnitario automáticamente */
export async function addInsumo(
  data: Omit<Insumo, 'id' | 'costoUnitario' | 'fechaActualizacion'>
): Promise<void> {
  const costoUnitario = data.precioTotal / data.cantidadPaquete;
  const payload: InsumoWritePayload = {
    ...data,
    costoUnitario,
    fechaActualizacion: serverTimestamp(),
  };
  await addDoc(collection(db, COLLECTION), payload as DocumentData);
}

/** Actualizar un insumo — recalcula costoUnitario automáticamente */
export async function updateInsumo(
  id: string,
  data: Partial<Omit<Insumo, 'id' | 'costoUnitario' | 'fechaActualizacion'>>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);

  const updates: Record<string, unknown> = {
    ...data,
    fechaActualizacion: serverTimestamp(),
  };

  // Recalcular costoUnitario si se pasan ambos valores
  if (data.precioTotal !== undefined && data.cantidadPaquete !== undefined) {
    updates.costoUnitario = data.precioTotal / data.cantidadPaquete;
  }

  await updateDoc(ref, updates as DocumentData);
}

/** Eliminar un insumo */
export async function deleteInsumo(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
