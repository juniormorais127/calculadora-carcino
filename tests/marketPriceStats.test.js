import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advertisedPrices } from '../src/services/marketPriceStats.js';
const now = Date.UTC(2026, 11, 30);
const listing = { status: 'open', kind: 'sell', state: 'SE', weightG: 10, priceKg: 25, createdAt: { seconds: now / 1000 } };
test('referencia considera apenas vendas abertas recentes do estado e peso selecionados', () => {
  const entries = [listing, { ...listing, kind: 'buy' }, { ...listing, state: 'BA' }, { ...listing, weightG: 13 }, { ...listing, priceKg: null }, { ...listing, status: 'completed' }, { ...listing, createdAt: { seconds: (now - 91 * 86400000) / 1000 } }];
  assert.deepEqual(advertisedPrices(entries, 'SE', 10, now), [listing]);
  assert.deepEqual(advertisedPrices(entries, 'SE', '', now), []);
});
