import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { auth, firestore } from './firebase.js';
import { createLocalListing, subscribeLocalListings, closeLocalListing, deleteLocalListing } from './shrimpMarketLocal.js';

export const localMarket = import.meta.env.DEV;
import { validateListing } from './shrimpMarketValidation.js';

const listings = collection(firestore, 'shrimpListings');
export async function createListing(form, user) {
  if (localMarket) return createLocalListing(form, user);
  if (!user?.emailVerified) throw new Error('Entre em uma conta com e-mail confirmado para publicar.');
  if (!navigator.onLine) throw new Error('Conecte-se à internet para publicar o anúncio.');
  const data = validateListing(form);
  await addDoc(listings, { ...data, ownerUid: user.uid, status: 'open', createdAt: serverTimestamp(), closedAt: null });
}
export function subscribeListings(uid, onData, onError) {
  if (localMarket) return subscribeLocalListings(uid, onData, onError);
  let open = [], mine = [];
  const emit = () => onData([...new Map([...open, ...mine].map(item => [item.id, item])).values()].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
  const unsubOpen = onSnapshot(query(listings, where('status', '==', 'open')), snap => { open = snap.docs.map(d => ({ id: d.id, ...d.data() })); emit(); }, onError);
  const unsubMine = uid ? onSnapshot(query(listings, where('ownerUid', '==', uid)), snap => { mine = snap.docs.map(d => ({ id: d.id, ...d.data() })); emit(); }, onError) : () => {};
  return () => { unsubOpen(); unsubMine(); };
}
export async function closeListing(id, status) {
  if (localMarket) return closeLocalListing(id, status, auth.currentUser?.uid);
  if (!navigator.onLine) throw new Error('Conecte-se à internet para atualizar o anúncio.');
  if (!['completed', 'cancelled'].includes(status)) throw new Error('Situação inválida.');
  await updateDoc(doc(listings, id), { status, closedAt: serverTimestamp() });
}

export async function deleteListing(id) {
  if (localMarket) return deleteLocalListing(id, auth.currentUser?.uid);
  if (!navigator.onLine) throw new Error('Conecte-se à internet para excluir o anúncio.');
  await deleteDoc(doc(listings, id));
}
