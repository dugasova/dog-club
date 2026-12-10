import {
  arrayUnion,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '../firestore';
import type { CartItem } from '../types';

export interface OrderItem {
  desc: string;
  quantity: number;
  price: number;
  id?: number;
  imgSrc?: string;
  code?: string;
  rating?: number;
}

export interface Order {
  orderId: string;
  createdAt: { seconds: number; nanoseconds: number };
  email: string;
  items: OrderItem[];
  totalPrice: number;
  totalItems: number;
  userId: string;
}

export interface NewOrder {
  email: string;
  userId: string;
  orderId: string;
  items: CartItem[];
  totalPrice: number;
  totalItems: number;
  createdAt: Date;
}

export const placeOrder = (order: NewOrder) =>
  setDoc(doc(db, 'users', order.email), { savedFood: arrayUnion(order) }, { merge: true });

export const subscribeToOrders = (
  email: string,
  onChange: (orders: Order[]) => void,
  onError: (error: Error) => void,
): Unsubscribe =>
  onSnapshot(
    doc(db, 'users', email),
    (snapshot) => {
      onChange(snapshot.data()?.savedFood || []);
    },
    onError,
  );

export const deleteOrder = (email: string, orderId: string) =>
  runTransaction(db, async (tx) => {
    const ref = doc(db, 'users', email);
    const snapshot = await tx.get(ref);
    const orders: Order[] = snapshot.data()?.savedFood ?? [];
    tx.update(ref, { savedFood: orders.filter((order) => order.orderId !== orderId) });
  });

export const createUserDocument = (email: string) =>
  setDoc(doc(db, 'users', email), { savedFood: [] });
