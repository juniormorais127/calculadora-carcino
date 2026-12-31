import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase, exportLocalDatabase, importLocalDatabase } from '../src/services/db.js';
import { deleteFeeding, saveFeeding, todayInFortaleza, validateFeeding } from '../src/services/feedingRecords.js';

const input = { viveiroId: '1', data: '2026-12-29', quantidadeKg: '12,5', horario: '14:30', notas: '  bandeja limpa  ' };
test('valida trato e considera o dia em Fortaleza', () => {
  assert.equal(todayInFortaleza(new Date('2026-12-30T01:00:00Z')), '2026-12-29');
  assert.deepEqual(validateFeeding(input), { viveiroId: 1, data: '2026-12-29', quantidadeKg: 12.5, horario: '14:30', notas: 'bandeja limpa' });
  for (const change of [{ quantidadeKg: '' }, { quantidadeKg: '0' }, { quantidadeKg: '-1' }, { data: '2026-02-30' }, { horario: '25:00' }, { viveiroId: '' }]) assert.throws(() => validateFeeding({ ...input, ...change }));
});
test('salva, edita, inclui no backup e exclui sem alterar outros dados', async () => {
  const db = createDatabase(`feeding-test-${Date.now()}`), copy = createDatabase(`feeding-copy-${Date.now()}`);
  try {
    await db.viveiros.add({ id: 1, nome: 'A', status: 'ativo' });
    await db.viveiros.add({ id: 2, nome: 'B', status: 'despescado' });
    await assert.rejects(saveFeeding(db, { ...input, viveiroId: '2' }));
    await assert.rejects(saveFeeding(db, { ...input, viveiroId: '99' }));
    const id = await saveFeeding(db, input);
    assert.equal((await db.registrosAlimentacao.get(id)).quantidadeKg, 12.5);
    await saveFeeding(db, { ...input, quantidadeKg: '15' }, id);
    assert.equal((await db.registrosAlimentacao.get(id)).quantidadeKg, 15);
    await importLocalDatabase(await exportLocalDatabase(db), copy);
    assert.equal((await copy.registrosAlimentacao.get(id)).quantidadeKg, 15);
    await deleteFeeding(db, id);
    assert.equal(await db.registrosAlimentacao.count(), 0);
    assert.equal(await db.viveiros.count(), 2);
    await assert.rejects(deleteFeeding(db, id));
  } finally { await db.delete(); await copy.delete(); }
});
