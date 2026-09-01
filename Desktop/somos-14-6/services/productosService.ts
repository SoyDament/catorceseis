import {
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
import { Producto } from '@/types';

const COLLECTION = 'productos';

/** Suscripción en tiempo real a todos los productos */
export function subscribeToProductos(
  callback: (productos: Producto[]) => void
): () => void {
  const q = query(collection(db, COLLECTION), orderBy('nombre'));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const productos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Producto[];
    callback(productos);
  });
}

/** Crear un nuevo producto */
export async function addProducto(
  data: Omit<Producto, 'id'>
): Promise<void> {
  await addDoc(collection(db, COLLECTION), data);
}

/** Actualizar un producto */
export async function updateProducto(
  id: string,
  data: Partial<Omit<Producto, 'id'>>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await updateDoc(ref, data as DocumentData);
}

/** Eliminar un producto */
export async function deleteProducto(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
