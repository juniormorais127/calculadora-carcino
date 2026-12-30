import Dexie, { liveQuery } from 'dexie';
import { validateListing } from './shrimpMarketValidation.js';

const db = new Dexie('CarcinoGestaoMercadoTeste');
db.version(1).stores({ listings: 'id, ownerUid, status' });
db.version(2).stores({ listings: 'id, ownerUid, status', conversations: 'id, listingId, ownerUid, buyerUid, [listingId+buyerUid], updatedAt', messages: '++id, conversationId, createdAt' });
db.version(3).stores({ listings: 'id, ownerUid, status', conversations: 'id, listingId, ownerUid, buyerUid, [listingId+buyerUid], updatedAt', messages: '++id, conversationId, createdAt', marketQuotes: '++id, state, date' });
export async function createLocalListing(form, user) {
  if (!user?.emailVerified) throw new Error('Entre em uma conta com e-mail confirmado para publicar.');
  const data = validateListing(form);
  await db.listings.add({ ...data, id: crypto.randomUUID(), ownerUid: user.uid, status: 'open', createdAt: { seconds: Date.now() / 1000 }, closedAt: null });
}
export function subscribeLocalListings(uid, onData, onError) {
  const subscription = liveQuery(async () => (await db.listings.toArray()).filter(item => item.status === 'open' || item.ownerUid === uid).sort((a, b) => b.createdAt.seconds - a.createdAt.seconds)).subscribe({ next: onData, error: onError });
  return () => subscription.unsubscribe();
}
export async function closeLocalListing(id, status, uid) {
  if (!['completed', 'cancelled'].includes(status)) throw new Error('Situacao invalida.');
  await db.transaction('rw', db.listings, async () => {
    const item = await db.listings.get(id);
    if (!uid || item?.ownerUid !== uid || item.status !== 'open') throw new Error('Anuncio indisponivel.');
    await db.listings.update(id, { status, closedAt: Date.now() });
  });
}
export async function deleteLocalListing(id, uid) {
  await db.transaction('rw', db.listings, async () => {
    const item = await db.listings.get(id);
    if (!uid || item?.ownerUid !== uid) throw new Error('Anuncio indisponivel.');
    await db.listings.delete(id);
  });
}

export async function openLocalConversation(listingId, user) {
  if (!user?.emailVerified) throw new Error('Entre em uma conta confirmada para conversar.');
  return db.transaction('rw', db.listings, db.conversations, async () => {
    const listing = await db.listings.get(listingId);
    if (!listing || listing.status !== 'open' || listing.ownerUid === user.uid) throw new Error('Este anuncio nao esta disponivel para conversa.');
    const existing = await db.conversations.where('[listingId+buyerUid]').equals([listingId, user.uid]).first();
    if (existing) return existing.id;
    const id = crypto.randomUUID();
    await db.conversations.add({ id, listingId, ownerUid: listing.ownerUid, buyerUid: user.uid, listingName: listing.name, listingKind: listing.kind, quantityKg: listing.quantityKg, weightG: listing.weightG, updatedAt: Date.now(), lastMessage: '' });
    return id;
  });
}
export function subscribeLocalConversations(uid, onData, onError) {
  const sub = liveQuery(async () => (await db.conversations.toArray()).filter(c => uid && (c.ownerUid === uid || c.buyerUid === uid)).sort((a,b) => b.updatedAt - a.updatedAt)).subscribe({ next: onData, error: onError });
  return () => sub.unsubscribe();
}
export function subscribeLocalMessages(conversationId, uid, onData, onError) {
  const sub = liveQuery(async () => {
    const conversation = await db.conversations.get(conversationId);
    if (!uid || !conversation || (conversation.ownerUid !== uid && conversation.buyerUid !== uid)) throw new Error('Conversa indisponivel.');
    return (await db.messages.where('conversationId').equals(conversationId).toArray()).sort((a,b) => a.id - b.id);
  }).subscribe({ next: onData, error: onError });
  return () => sub.unsubscribe();
}
export async function sendLocalMessage(conversationId, user, value) {
  const text = value.trim();
  if (!user?.emailVerified || !text || text.length > 2000) throw new Error('Escreva uma mensagem de ate 2000 caracteres.');
  return db.transaction('rw', db.conversations, db.messages, async () => {
    const conversation = await db.conversations.get(conversationId);
    if (!conversation || (conversation.ownerUid !== user.uid && conversation.buyerUid !== user.uid)) throw new Error('Conversa indisponivel.');
    const createdAt = Date.now();
    await db.messages.add({ conversationId, senderUid: user.uid, text, createdAt });
    await db.conversations.update(conversationId, { lastMessage: text, updatedAt: createdAt });
  });
}

export function subscribeLocalQuotes(onData, onError) {
  const sub = liveQuery(() => db.marketQuotes.orderBy('date').reverse().toArray()).subscribe({ next: onData, error: onError });
  return () => sub.unsubscribe();
}
export async function saveLocalQuote(value) {
  const amount = Number(value.priceKg), weight = Number(value.weightG);
  if (!'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').includes(value.state) || !Number.isFinite(amount) || amount <= 0 || amount > 10000 || !Number.isFinite(weight) || weight <= 0 || weight > 1000 || !/^\d{4}-\d{2}-\d{2}$/.test(value.date) || !value.source.trim() || value.source.trim().length > 100) throw new Error('Confira os dados da cotacao.');
  if (value.url && !/^https?:\/\//i.test(value.url)) throw new Error('Informe um link iniciado por https:// ou http://.');
  await db.marketQuotes.add({ state: value.state, priceKg: amount, weightG: weight, date: value.date, source: value.source.trim(), url: value.url.trim() });
}
