import React, { useEffect, useMemo, useState } from 'react';
import { liveQuery } from 'dexie';
import { CalendarDays, ClipboardList, Pencil, Trash2 } from 'lucide-react';
import { useDatabase } from './AccountProvider.jsx';
import { deleteFeeding, saveFeeding, todayInFortaleza } from '../services/feedingRecords.js';

const field = 'mt-1.5 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';
const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-50';
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50';
const number = value => Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const dateLabel = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? value.split('-').reverse().join('/') : 'Data não informada';

export default function FeedingView({ viveiros = [], onNavigate }) {
  const database = useDatabase();
  const activePonds = useMemo(() => viveiros.filter(pond => pond.status === 'ativo'), [viveiros]);
  const [records, setRecords] = useState(null), [loadError, setLoadError] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayInFortaleza), [pondFilter, setPondFilter] = useState('all');
  const [form, setForm] = useState(() => ({ viveiroId: '', data: todayInFortaleza(), quantidadeKg: '', horario: '', notas: '' }));
  const [editingId, setEditingId] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  useEffect(() => {
    setRecords(null); setLoadError('');
    const subscription = liveQuery(() => database.registrosAlimentacao.toArray()).subscribe({ next: setRecords, error: () => setLoadError('Não foi possível carregar os registros. Tente novamente ao reabrir esta tela.') });
    return () => subscription.unsubscribe();
  }, [database]);
  useEffect(() => { if (!form.viveiroId && activePonds.length) setForm(current => ({ ...current, viveiroId: String(activePonds[0].id) })); }, [activePonds, form.viveiroId]);
  const filtered = useMemo(() => (records || []).filter(row => row.data === selectedDate && (pondFilter === 'all' || String(row.viveiroId) === pondFilter)).sort((a, b) => String(b.horario || '').localeCompare(String(a.horario || '')) || Number(b.id) - Number(a.id)), [records, selectedDate, pondFilter]);
  const known = filtered.filter(row => row.quantidadeKg != null && Number.isFinite(Number(row.quantidadeKg)));
  const total = known.reduce((sum, row) => sum + Number(row.quantidadeKg), 0);
  function change(event) { setForm(current => ({ ...current, [event.target.name]: event.target.value })); }
  function resetForm(date = todayInFortaleza()) { setEditingId(null); setForm({ viveiroId: activePonds.length ? String(activePonds[0].id) : '', data: date, quantidadeKg: '', horario: '', notas: '' }); setError(''); }
  async function submit(event) {
    event.preventDefault(); if (busy) return; setBusy(true); setError(''); setMessage('');
    try { await saveFeeding(database, form, editingId); setSelectedDate(form.data); setPondFilter(String(form.viveiroId)); setMessage(editingId == null ? 'Trato registrado neste aparelho.' : 'Trato atualizado neste aparelho.'); resetForm(form.data); }
    catch (err) { setError(err.message || 'Não foi possível salvar o trato. Tente novamente.'); }
    finally { setBusy(false); }
  }
  function edit(row) {
    setEditingId(row.id); setForm({ viveiroId: String(row.viveiroId), data: row.data || '', quantidadeKg: row.quantidadeKg == null ? '' : String(row.quantidadeKg), horario: row.horario || '', notas: row.notas || '' }); setError(''); setMessage('');
    document.getElementById('lancar-trato')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function remove(row) {
    if (busy || !window.confirm('Excluir este trato do histórico?')) return;
    setBusy(true); setError(''); setMessage('');
    try { await deleteFeeding(database, row.id); if (editingId === row.id) resetForm(); setMessage('Trato excluído neste aparelho.'); }
    catch (err) { setError(err.message || 'Não foi possível excluir o trato.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 pt-4"><div><h2 className="text-2xl font-bold tracking-tight text-slate-900">Arraçoamento diário</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">Registre a ração fornecida em cada trato e acompanhe o total por viveiro e por dia.</p></div><button onClick={() => onNavigate('calculadoras')} className={secondary}>Calcular previsão de ração</button></header>
    {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">{message} Confira o status da sincronização acima.</p>}
    {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">{loadError}</p>}
    <section id="lancar-trato" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-800"><ClipboardList size={22}/></span><div><h3 className="text-lg font-bold text-slate-900">{editingId == null ? 'Lançar trato' : 'Editar trato'}</h3><p className="mt-1 text-sm text-slate-600">Informe a quantidade de ração que foi fornecida.</p></div></div>
      {activePonds.length === 0 && editingId == null ? <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700"><p>Cadastre um viveiro ativo para começar a registrar os tratos.</p><button className={`${secondary} mt-3`} onClick={() => onNavigate('viveiros')}>Ir para viveiros</button></div> : <form onSubmit={submit} className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><label className="text-sm font-semibold text-slate-800">Viveiro do trato<select className={field} name="viveiroId" required value={form.viveiroId} onChange={change}><option value="">Selecione</option>{viveiros.filter(pond => pond.status === 'ativo' || String(pond.id) === form.viveiroId).map(pond => <option key={pond.id} value={pond.id}>{pond.nome}{pond.status !== 'ativo' ? ' (inativo)' : ''}</option>)}</select></label><label className="text-sm font-semibold text-slate-800">Data do trato<input className={field} name="data" type="date" required value={form.data} onChange={change}/></label><label className="text-sm font-semibold text-slate-800">Ração fornecida (kg)<input className={field} name="quantidadeKg" type="number" inputMode="decimal" min="0.01" max="100000" step="any" required placeholder="Ex.: 25" value={form.quantidadeKg} onChange={change}/></label><label className="text-sm font-semibold text-slate-800">Horário <span className="font-normal text-slate-600">(opcional)</span><input className={field} name="horario" type="time" value={form.horario} onChange={change}/></label></div><label className="block text-sm font-semibold text-slate-800">Observação <span className="font-normal text-slate-600">(opcional)</span><input className={field} name="notas" maxLength={500} value={form.notas} onChange={change} placeholder="Ex.: sobra na bandeja"/></label>{error && <p role="alert" className="text-sm text-red-800">{error}</p>}<div className="flex flex-wrap gap-2"><button disabled={busy} className={primary}>{busy ? 'Salvando…' : editingId == null ? 'Salvar trato' : 'Salvar alterações'}</button>{editingId != null && <button type="button" disabled={busy} className={secondary} onClick={() => resetForm()}>Cancelar edição</button>}</div></form>}
    </section>
    <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-900">Histórico de tratos</h3><p className="mt-1 text-sm text-slate-600">Escolha o dia e o viveiro para conferir os lançamentos.</p></div><div className="flex flex-wrap items-end gap-3"><label className="text-sm font-semibold text-slate-800">Dia consultado<input className={field} aria-label="Dia consultado" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}/></label><label className="text-sm font-semibold text-slate-800">Filtrar viveiro<select className={field} value={pondFilter} onChange={e => setPondFilter(e.target.value)}><option value="all">Todos os viveiros</option>{viveiros.map(pond => <option key={pond.id} value={pond.id}>{pond.nome}</option>)}</select></label></div></div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4"><div><p className="text-sm font-semibold text-emerald-950">Total registrado em {dateLabel(selectedDate)}</p><p className="mt-1 text-sm text-emerald-900">{filtered.length} {filtered.length === 1 ? 'trato' : 'tratos'}{known.length !== filtered.length ? ' · há registros sem quantidade informada' : ''}</p></div><p className="text-2xl font-bold tabular-nums text-emerald-950">{number(total)} <span className="text-sm">kg</span></p></div>
      {loadError ? null : records === null ? <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Carregando histórico…</p> : filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><CalendarDays className="mx-auto text-emerald-700" size={28}/><p className="mt-3 font-semibold text-slate-900">Nenhum trato neste dia</p><p className="mt-1 text-sm text-slate-600">Registre um trato acima ou escolha outra data.</p></div> : <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">{filtered.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5"><div className="min-w-0"><p className="font-bold text-slate-900">{viveiros.find(pond => pond.id === row.viveiroId)?.nome || 'Viveiro indisponível'}</p><p className="mt-1 text-sm text-slate-600">{row.horario ? `${row.horario} · ` : ''}{dateLabel(row.data)}{row.notas ? ` · ${row.notas}` : ''}</p></div><div className="flex flex-wrap items-center gap-2"><strong className="mr-2 text-lg tabular-nums text-emerald-900">{row.quantidadeKg != null && Number.isFinite(Number(row.quantidadeKg)) ? `${number(row.quantidadeKg)} kg` : 'Quantidade não informada'}</strong><button type="button" disabled={busy} className={secondary} aria-label={`Editar trato ${row.id}`} onClick={() => edit(row)}><Pencil size={16}/> Editar</button><button type="button" disabled={busy} className={secondary} aria-label={`Excluir trato ${row.id}`} onClick={() => remove(row)}><Trash2 size={16}/> Excluir</button></div></li>)}</ul>}
    </section>
  </div>;
}
