import { describe, test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, query, where, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

describe('anúncios de camarão: acesso e integridade', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, () => {
  let env;
  const db = (uid, verified = true) => env.authenticatedContext(uid, { email_verified: verified }).firestore();
  const data = () => ({ ownerUid: 'seller', kind: 'sell', name: 'Produtor', city: 'Aracaju', state: 'SE', phone: '+5579999999999', quantityKg: 30, weightG: 30, details: '', status: 'open', createdAt: serverTimestamp(), closedAt: null });
  before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-carcino', firestore: { rules: readFileSync('firestore.rules', 'utf8') } }); });
  after(async () => { await env?.cleanup(); });
  test('somente conta verificada cria e o proprietário controla o encerramento', async () => {
    const seller = db('seller'), other = db('other');
    await assertFails(setDoc(doc(db('seller', false), 'shrimpListings', 'unverified'), data()));
    await assertFails(setDoc(doc(other, 'shrimpListings', 'spoof'), data()));
    await assertFails(setDoc(doc(seller, 'shrimpListings', 'invalid'), { ...data(), quantityKg: -1 }));
    await assertSucceeds(setDoc(doc(seller, 'shrimpListings', 'one'), data()));
    await assertSucceeds(getDocs(query(collection(other, 'shrimpListings'), where('status', '==', 'open'))));
    await assertFails(updateDoc(doc(other, 'shrimpListings', 'one'), { status: 'completed', closedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(seller, 'shrimpListings', 'one'), { phone: '+5511999999999', status: 'completed', closedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(seller, 'shrimpListings', 'one'), { status: 'completed', closedAt: serverTimestamp() }));
    await assertFails(getDoc(doc(other, 'shrimpListings', 'one')));
    await assertSucceeds(getDoc(doc(seller, 'shrimpListings', 'one')));
    await assertSucceeds(deleteDoc(doc(seller, 'shrimpListings', 'one')));
  });
});
