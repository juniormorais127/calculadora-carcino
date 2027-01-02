import React from 'react';
import { Waves, Activity, Droplets, Calculator, ClipboardList, Store, ShieldCheck, Settings, ChevronRight, Anchor } from 'lucide-react';
import { FeedPelletsIcon } from './icons/CustomAquacultureIcons.jsx';

const tasks = [
  ['viveiros','Viveiros','Cadastro, localização e ciclos',Waves],
  ['biometria','Biometria','Peso, sobrevivência e crescimento',Activity],
  ['arracoamento','Arraçoamento','Registrar e acompanhar a ração',FeedPelletsIcon],
  ['agua','Qualidade da água','Medições e acompanhamento',Droplets],
  ['mares','Tábua de marés','Marés de Sergipe e lua do dia',Anchor],
  ['visitas','Assistência técnica','Solicitações, visitas e aprovações',ClipboardList],
  ['calculadoras','Cálculos','Água, solo, povoamento e metas',Calculator],
  ['sanidade','Sanidade e boas práticas','Checklist e guia de doenças',ShieldCheck],
  ['mercado','Onde comprar','Ração, fornecedores e produtos',Store],
  ['backup','Ajustes','Propriedade, backups e aplicativo',Settings],
];
function inclinar(e) {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 14}deg`);
  e.currentTarget.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 18}deg`);
}
function endireitar(e) {
  e.currentTarget.style.removeProperty('--rx');
  e.currentTarget.style.removeProperty('--ry');
}
export default function ProductionTasks({onNavigate}) {
  const renderTask = ([id,label,description,Icon]) => <button key={label} onClick={()=>onNavigate(id)} onPointerMove={inclinar} onPointerLeave={endireitar} className="task-link group flex min-h-14 items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left hover:border-emerald-400 hover:bg-emerald-50/40">
      <span className="task-icon flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800"><Icon className="size-5" aria-hidden="true"/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight text-slate-900">{label}</span><span className="mt-0.5 hidden text-xs text-slate-600 sm:block">{description}</span></span><ChevronRight className="task-arrow hidden size-4 shrink-0 text-slate-500 sm:block" aria-hidden="true"/>
    </button>;
  return <section aria-label="Serviços da produção" className="production-tasks space-y-2">
    <h2 className="text-base font-bold text-slate-900">O que você precisa fazer?</h2>
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">{tasks.slice(0,6).map(renderTask)}</div>
    <details className="more-services rounded-xl border border-slate-200 bg-white px-3"><summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-emerald-900">Mais serviços: cálculos, sanidade, compras e ajustes</summary><div className="mb-3 grid grid-cols-2 gap-2">{tasks.slice(6).map(renderTask)}</div></details>
  </section>;
}
