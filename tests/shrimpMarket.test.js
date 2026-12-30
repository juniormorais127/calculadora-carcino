import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateListing } from '../src/services/shrimpMarketValidation.js';
const valid = { kind: 'buy', name: 'Restaurante', city: 'Aracaju', state: 'SE', phone: '(79) 99999-9999', quantityKg: '30', weightG: '30', details: '', consent: true };
test('anúncio de compra normaliza quantidade, peso e contato', () => {
  const result = validateListing(valid);
  assert.equal(result.quantityKg, 30); assert.equal(result.weightG, 30); assert.equal(result.phone, '+5579999999999');
});
test('anúncio exige consentimento, contato e quantidades válidas', () => {
  for (const change of [{ consent: false }, { phone: '123' }, { quantityKg: '0' }, { weightG: '-1' }, { kind: 'other' }]) assert.throws(() => validateListing({ ...valid, ...change }));
});
