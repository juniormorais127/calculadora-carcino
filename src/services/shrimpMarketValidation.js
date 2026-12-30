import { normalizePhone } from './accountPhone.js';

export function validateListing(form) {
  const quantityKg = Number(String(form.quantityKg).replace(',', '.'));
  const weightG = Number(String(form.weightG).replace(',', '.'));
  if (!['sell', 'buy'].includes(form.kind)) throw new Error('Escolha compra ou venda.');
  if (!form.name.trim() || form.name.trim().length > 100 || !form.city.trim() || form.city.trim().length > 100) throw new Error('Informe nome e cidade com até 100 caracteres.');
  if (!'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').includes(form.state)) throw new Error('Selecione um estado.');
  if (!Number.isFinite(quantityKg) || quantityKg <= 0 || quantityKg > 10000000 || !Number.isFinite(weightG) || weightG <= 0 || weightG > 1000) throw new Error('Informe quantidade e peso válidos.');
  if (form.details.trim().length > 500) throw new Error('A descrição deve ter até 500 caracteres.');
  if (!form.consent) throw new Error('Confirme que seus dados de contato serão divulgados.');
  const priceKg = form.priceKg === '' || form.priceKg == null ? null : Number(String(form.priceKg).replace(',', '.'));
  if (priceKg !== null && (!Number.isFinite(priceKg) || priceKg <= 0 || priceKg > 10000)) throw new Error('Informe um pre\u00e7o por quilo v\u00e1lido.');
  return { priceKg, kind: form.kind, name: form.name.trim(), city: form.city.trim(), state: form.state, quantityKg, weightG, details: form.details.trim(), phone: normalizePhone(form.phone) };
}
