export function todayInFortaleza(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function validateFeeding(input) {
  const pondId = Number(input.viveiroId);
  const rawQuantity = String(input.quantidadeKg ?? '').trim().replace(',', '.');
  const quantity = rawQuantity === '' ? NaN : Number(rawQuantity);
  const notes = String(input.notas || '').trim();
  const time = String(input.horario || '').trim();
  if (!Number.isSafeInteger(pondId) || pondId <= 0) throw new Error('Selecione um viveiro.');
  if (!validDate(input.data || '')) throw new Error('Informe uma data válida.');
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000) throw new Error('Informe uma quantidade de ração maior que zero e até 100.000 kg.');
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Informe um horário válido.');
  if (notes.length > 500) throw new Error('A observação deve ter até 500 caracteres.');
  return { viveiroId: pondId, data: input.data, quantidadeKg: quantity, horario: time, notas: notes };
}

export async function saveFeeding(database, input, id = null) {
  const record = validateFeeding(input);
  return database.transaction('rw', database.viveiros, database.registrosAlimentacao, async () => {
    const pond = await database.viveiros.get(record.viveiroId);
    if (!pond) throw new Error('O viveiro selecionado não existe mais.');
    if (id == null) {
      if (pond.status !== 'ativo') throw new Error('Escolha um viveiro ativo para lançar um trato.');
      return database.registrosAlimentacao.add({ ...record, origem: 'site', createdAt: new Date().toISOString() });
    }
    const existing = await database.registrosAlimentacao.get(id);
    if (!existing) throw new Error('Este registro não foi encontrado. Atualize a tela.');
    if (pond.status !== 'ativo' && existing.viveiroId !== pond.id) throw new Error('Escolha um viveiro ativo.');
    await database.registrosAlimentacao.update(id, { ...record, updatedAt: new Date().toISOString() });
    return id;
  });
}

export async function deleteFeeding(database, id) {
  return database.transaction('rw', database.registrosAlimentacao, async () => {
    if (!await database.registrosAlimentacao.get(id)) throw new Error('Este registro já foi excluído.');
    await database.registrosAlimentacao.delete(id);
  });
}
