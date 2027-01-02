import React, { useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Waves } from "lucide-react";
import {
  ANOS_DISPONIVEIS, estacaoDaData, hojeEmSergipe, horaEmSergipe, luaDoDia, maresDoDia, somarDias
} from "../services/mare.js";

const formatar = (data, opcoes) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opcoes }).format(new Date(`${data}T12:00:00Z`));
const hora = h => `${h.slice(0, 2)}:${h.slice(2)}`;
const metros = a => `${a.toFixed(2).replace(".", ",")} m`;

// Vista do hemisfério sul: a lua crescente é iluminada pela esquerda
function DiscoLunar({ ciclo, tamanho = 64 }) {
  const raio = 30;
  const curva = Math.cos(ciclo * 2 * Math.PI);
  const crescendo = ciclo < 0.5;
  const limbo = `M 32 ${32 - raio} A ${raio} ${raio} 0 0 ${crescendo ? 0 : 1} 32 ${32 + raio}`;
  const sombra = `A ${Math.abs(curva) * raio} ${raio} 0 0 ${(curva > 0) === crescendo ? 1 : 0} 32 ${32 - raio}`;
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <circle cx="32" cy="32" r={raio} fill="#334155" />
      <path d={`${limbo} ${sombra} Z`} fill="#fde68a" />
    </svg>
  );
}

function Mare({ mare }) {
  const alta = mare.tipo === "preamar";
  const Seta = alta ? ArrowUp : ArrowDown;
  return (
    <li className={`rounded-xl border px-2 py-1.5 ${alta ? "bg-blue-50 border-blue-200" : "bg-amber-50 border-amber-200"}`}>
      <span className="flex items-center gap-1 text-xs font-semibold text-slate-700">
        <Seta className={`w-3.5 h-3.5 shrink-0 ${alta ? "text-blue-700" : "text-amber-700"}`} aria-hidden="true" />
        {alta ? "Cheia" : "Seca"}
      </span>
      <span className="block text-lg font-bold leading-tight tabular-nums text-slate-900">{hora(mare.hora)}</span>
      <span className="block text-xs tabular-nums text-slate-700">{metros(mare.altura)}</span>
    </li>
  );
}

// Resumo do dia para o painel
export function MareHoje({ onAbrir }) {
  const hoje = hojeEmSergipe();
  const mares = maresDoDia(hoje);
  const lua = luaDoDia(hoje);
  return (
    <section aria-label="Maré e lua de hoje" className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <DiscoLunar ciclo={lua.ciclo} tamanho={36} />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 first-letter:uppercase">
            {formatar(hoje, { weekday: "long", day: "numeric", month: "long" })}
          </h3>
          <p className="text-xs text-slate-700">{lua.nome} · {lua.regime === "sizigia" ? "marés grandes" : "marés mortas"}</p>
          {mares && <p className="text-xs text-slate-600">{estacaoDaData(hoje).nome}</p>}
        </div>
        <button type="button" onClick={onAbrir} className="min-h-11 rounded-xl bg-emerald-800 px-3 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer">
          Abrir tábua de marés
        </button>
      </div>
      {mares ? (
        <ul aria-label="Marés de hoje" className="grid grid-cols-4 gap-1.5">
          {mares.map(m => <Mare key={m.hora} mare={m} />)}
        </ul>
      ) : (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
          Sem tábua de marés para {hoje.slice(0, 4)}. O aplicativo tem apenas {ANOS_DISPONIVEIS.join(", ")}.
        </p>
      )}
    </section>
  );
}

export default function MaresView() {
  const hoje = hojeEmSergipe();
  const [data, setData] = useState(hoje);
  const [verMes, setVerMes] = useState(false);

  const mares = maresDoDia(data);
  const estacao = estacaoDaData(data);
  const lua = luaDoDia(data);
  const proximaMare = data === hoje ? mares?.find(m => m.hora >= horaEmSergipe()) : null;
  const alturas = mares?.map(m => m.altura);
  const ultimoAno = Math.max(...ANOS_DISPONIVEIS);

  const diasDoMes = [];
  for (let d = `${data.slice(0, 7)}-01`; d.slice(0, 7) === data.slice(0, 7); d = somarDias(d, 1)) diasDoMes.push(d);

  const botao = "min-h-11 min-w-11 rounded-xl border border-slate-200 bg-white px-3 flex items-center justify-center text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer";

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Waves className="w-6 h-6 text-blue-700" aria-hidden="true" />
            Tábua de Marés de Sergipe
          </h2>
          <p className="text-sm text-slate-700 mt-1">Estação: {estacao.nome}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-label="Dia anterior" className={botao} onClick={() => setData(somarDias(data, -1))}><ChevronLeft className="w-5 h-5" /></button>
          <input
            type="date"
            aria-label="Data da maré"
            value={data}
            onChange={e => e.target.value && setData(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
          />
          <button type="button" aria-label="Próximo dia" className={botao} onClick={() => setData(somarDias(data, 1))}><ChevronRight className="w-5 h-5" /></button>
          {data !== hoje && <button type="button" className={botao} onClick={() => setData(hoje)}>Hoje</button>}
        </div>

        <p className="text-base font-bold text-slate-900 first-letter:uppercase">
          {formatar(data, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
        <DiscoLunar ciclo={lua.ciclo} />
        <div className="space-y-0.5">
          <h3 className="text-lg font-bold text-slate-900">{lua.nome}</h3>
          <p className="text-sm text-slate-700">
            {lua.proxima.nome} em {formatar(lua.proxima.data, { day: "2-digit", month: "2-digit" })}
          </p>
          <p className="text-sm text-slate-700">
            {lua.regime === "sizigia"
              ? "Período de sizígia (marés grandes): mais diferença entre cheia e seca."
              : "Período de quadratura (marés mortas): menos diferença entre cheia e seca."}
          </p>
        </div>
      </div>

      {mares ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
          {proximaMare && (
            <p role="status" className="text-sm font-semibold text-slate-900">
              Próxima: {proximaMare.tipo === "preamar" ? "preamar" : "baixa-mar"} às {hora(proximaMare.hora)}
            </p>
          )}
          <ul aria-label="Marés do dia" className="grid grid-cols-4 gap-1.5">
            {mares.map(m => <Mare key={m.hora} mare={m} />)}
          </ul>
          <p className="text-sm text-slate-700">Maior variação do dia: {metros(Math.max(...alturas) - Math.min(...alturas))}</p>
        </div>
      ) : (
        <div role="alert" className="rounded-3xl border border-amber-300 bg-amber-50 p-5 space-y-3 text-sm text-amber-950">
          <p>
            <strong>Sem tábua de marés para {data.slice(0, 4)}.</strong> O aplicativo tem apenas {ANOS_DISPONIVEIS.join(", ")}.
            A fase da lua acima continua válida.
          </p>
          <button type="button" className={botao} onClick={() => setData(`${ultimoAno}${data.slice(4).replace("02-29", "02-28")}`)}>
            Consultar o mesmo dia em {ultimoAno}
          </button>
        </div>
      )}

      {mares && (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
          <button type="button" aria-expanded={verMes} className={botao} onClick={() => setVerMes(!verMes)}>
            {verMes ? "Fechar o mês" : `Ver o mês de ${formatar(data, { month: "long" })}`}
          </button>
          {verMes && (
            <ul className="divide-y divide-slate-100">
              {diasDoMes.map(d => (
                <li key={d}>
                  <button
                    type="button"
                    onClick={() => { setData(d); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    aria-current={d === data ? "date" : undefined}
                    className={`w-full text-left py-2.5 px-1 flex items-start gap-3 cursor-pointer ${d === data ? "bg-blue-50" : ""}`}
                  >
                    <span className="w-14 shrink-0 text-sm font-bold text-slate-900">
                      {d.slice(8)} <span className="font-normal text-slate-600">{formatar(d, { weekday: "short" }).slice(0, 3)}</span>
                    </span>
                    <DiscoLunar ciclo={luaDoDia(d).ciclo} tamanho={20} />
                    <span className="grid flex-1 grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1 text-xs tabular-nums text-slate-700">
                      {maresDoDia(d).map(m => (
                        <span key={m.hora} className={m.tipo === "preamar" ? "font-bold text-blue-800" : ""}>
                          {hora(m.hora)} · {metros(m.altura)}
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="text-xs text-slate-600 leading-relaxed px-1">
        {estacao.fonte}. {estacao.coordenadas}. Nível médio {metros(estacao.nivelMedio)}. Horário local (UTC-3).
        Em outros pontos do litoral e dentro dos estuários, horários e alturas podem ser diferentes. Fases da lua calculadas pelo aplicativo.
      </p>
    </div>
  );
}
