import os

ventas_service = '''import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Venta } from '@/types';

const COLLECTION = 'ventas';

export function subscribeToVentas(
  callback: (ventas: Venta[]) => void
): () => void {
  const q = query(collection(db, COLLECTION), orderBy('fecha', 'desc'));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const ventas = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Venta[];
    callback(ventas);
  });
}

export async function addVenta(
  data: Omit<Venta, 'id'>
): Promise<void> {
  await addDoc(collection(db, COLLECTION), data);
}

export async function updateVenta(
  id: string,
  data: Partial<Omit<Venta, 'id'>>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await updateDoc(ref, data as DocumentData);
}

export async function deleteVenta(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
'''
with open(r'C:\Users\Mariana\Desktop\somos-14-6\services\ventasService.ts', 'w', encoding='utf-8') as f:
    f.write(ventas_service)

