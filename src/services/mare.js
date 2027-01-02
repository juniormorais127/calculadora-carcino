import sergipe2027 from "../data/mare/sergipe2027.js";

// Para um ano novo: gerar o arquivo com o extrator e acrescentar aqui
const TABUAS = { 2027: sergipe2027 };
export const ANOS_DISPONIVEIS = Object.keys(TABUAS).map(Number);

// A estação vem de cada tábua; para anos sem dados, mostra a mais recente
export const estacaoDaData = data => (TABUAS[data.slice(0, 4)] ?? TABUAS[Math.max(...ANOS_DISPONIVEIS)]).estacao;

// Datas no formato AAAA-MM-DD, sempre no fuso de Sergipe (UTC-3)
export function hojeEmSergipe(agora = new Date()) {
  return new Date(agora.getTime() - 3 * 3600000).toISOString().slice(0, 10);
}

export function horaEmSergipe(agora = new Date()) {
  return new Date(agora.getTime() - 3 * 3600000).toISOString().slice(11, 16).replace(":", "");
}

export function somarDias(data, dias) {
  return new Date(Date.parse(`${data}T12:00:00Z`) + dias * 86400000).toISOString().slice(0, 10);
}

const leiturasDoDia = data => TABUAS[data.slice(0, 4)]?.dias[data.slice(5)];

// Preamar ou baixa-mar é decidido pela comparação com as marés vizinhas
export function maresDoDia(data) {
  const leituras = leiturasDoDia(data);
  if (!leituras) return null;
  return leituras.map(([hora, altura], i) => {
    const vizinha = i > 0
      ? leituras[i - 1]
      : leiturasDoDia(somarDias(data, -1))?.at(-1) ?? leituras[i + 1];
    return { hora, altura, tipo: altura > vizinha[1] ? "preamar" : "baixamar" };
  });
}

const RAD = Math.PI / 180;

// Instante da fase principal (Meeus, Astronomical Algorithms, cap. 49).
// k inteiro = lua nova; +0,25 crescente; +0,5 cheia; +0,75 minguante.
function instanteDaFase(k) {
  const T = k / 1236.85;
  const quarto = Math.round((((k % 1) + 1) % 1) * 4) % 4;
  const E = 1 - 0.002516 * T;
  const M = (2.5534 + 29.1053567 * k) * RAD;
  const L = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * RAD;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * RAD;
  const O = (124.7746 - 1.56375588 * k) * RAD;
  let jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;

  if (quarto === 0 || quarto === 2) {
    const c = quarto === 0
      ? [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208]
      : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
    jd += c[0] * Math.sin(L) + c[1] * E * Math.sin(M) + c[2] * Math.sin(2 * L) + c[3] * Math.sin(2 * F)
      + c[4] * E * Math.sin(L - M) + c[5] * E * Math.sin(L + M) + c[6] * E * E * Math.sin(2 * M)
      - 0.00111 * Math.sin(L - 2 * F) - 0.00057 * Math.sin(L + 2 * F) - 0.00017 * Math.sin(O);
  } else {
    jd += -0.62801 * Math.sin(L) + 0.17172 * E * Math.sin(M) - 0.01183 * E * Math.sin(L + M)
      + 0.00862 * Math.sin(2 * L) + 0.00804 * Math.sin(2 * F) + 0.00454 * E * Math.sin(L - M)
      + 0.00204 * E * E * Math.sin(2 * M) - 0.0018 * Math.sin(L - 2 * F) - 0.0007 * Math.sin(L + 2 * F)
      - 0.0004 * Math.sin(3 * L) - 0.00034 * E * Math.sin(2 * L - M) - 0.00017 * Math.sin(O);
    const W = 0.00306 - 0.00038 * E * Math.cos(M) + 0.00026 * Math.cos(L);
    jd += quarto === 1 ? W : -W;
  }
  // Converte dia juliano para milissegundos (descontando ~70 s de ΔT)
  return new Date((jd - 2440587.5) * 86400000 - 70000);
}

const FASES = ["Lua nova", "Quarto crescente", "Lua cheia", "Quarto minguante"];
const MES_SINODICO = 29.530588861;

// Fases principais ao redor da data. O dia é o de UTC, como a DHN marca na tábua
// impressa: uma fase entre 21h e 0h em Sergipe aparece no dia seguinte.
function fasesProximas(data) {
  const dias = (Date.parse(`${data}T12:00:00Z`) - Date.parse("2000-01-06T18:14:00Z")) / 86400000;
  const inicio = Math.floor((dias / MES_SINODICO) * 4) - 3;
  return Array.from({ length: 8 }, (_, i) => {
    const q = inicio + i;
    return { quarto: ((q % 4) + 4) % 4, data: instanteDaFase(q / 4).toISOString().slice(0, 10) };
  });
}

const diferencaEmDias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

export function luaDoDia(data) {
  const fases = fasesProximas(data);
  const anterior = fases.filter(f => f.data <= data).at(-1);
  const proxima = fases.find(f => f.data > data);
  const noDia = anterior.data === data;
  const intermediarias = ["Lua crescente", "Crescente para cheia", "Cheia para minguante", "Lua minguante"];
  const maisPerto = fases.reduce((a, b) =>
    Math.abs(diferencaEmDias(b.data, data)) < Math.abs(diferencaEmDias(a.data, data)) ? b : a);

  // Posição no ciclo (0 = nova, 0,5 = cheia) para desenhar o disco
  const trecho = diferencaEmDias(proxima.data, anterior.data);
  const ciclo = (anterior.quarto + diferencaEmDias(data, anterior.data) / trecho) / 4;

  return {
    nome: noDia ? FASES[anterior.quarto] : intermediarias[anterior.quarto],
    faseExata: noDia,
    ciclo,
    proxima: { nome: FASES[proxima.quarto], data: proxima.data },
    regime: maisPerto.quarto % 2 === 0 ? "sizigia" : "quadratura"
  };
}
