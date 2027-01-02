// Camarão (L. vannamei) gerado por código: sem arquivo externo, funciona offline.
// Cabeça voltada para +x, dorso para +y, lado do observador em +z.
import * as THREE from "three";

const SADIO = {
  corpo: "#a2947c", opacidade: 0.74, patas: "#c4b49b", cauda: "#99967c", antenas: "#a8705a",
  pontaCauda: "#7c4a42", hepato: "#55301a", hepatoEscala: 1, branquias: "#d9cbb5", intestino: true,
  escala: 1
};

const APARENCIAS = {
  sadio: SADIO,
  wssv: { corpo: "#d9816f", patas: "#d97a68", cauda: "#c4503e", antenas: "#b93a2c", pontaCauda: "#8f241c", intestino: false, manchas: true },
  imnv: { necrose: true, cauda: "#c8452f", pontaCauda: "#8f2a1c" },
  ahpnd: { corpo: "#c9c4b6", opacidade: 0.54, hepato: "#eee3c4", hepatoEscala: 0.5, intestino: false },
  nhp: { corpo: "#b3a57e", hepato: "#d9b95a", hepatoEscala: 0.62, branquias: "#37302a", pontaCauda: "#1f1712", sujeira: true, intestino: false },
  ehp: { hepato: "#80603c", opacidade: 0.64, escala: 0.62 },
  vibriose: { cauda: "#c8452f", pontaCauda: "#7c1f16", antenas: "#b93a2c", melanose: true, antenasQuebradas: true, lesao: true }
};

// Linha central do corpo, da ponta da cabeça (u=0) ao início da cauda (u=1)
const ESPINHA = new THREE.CatmullRomCurve3([
  [2.15, 0.12], [1.5, 0.2], [0.7, 0.26], [-0.1, 0.38], [-0.85, 0.34], [-1.5, 0.08], [-1.95, -0.34]
].map(([x, y]) => new THREE.Vector3(x, y, 0)));

const INICIO_ABDOMEN = 0.38;
const SEGMENTOS = [INICIO_ABDOMEN, 0.47, 0.565, 0.66, 0.75, 0.84, 1];

// Meia-altura do corpo ao longo da espinha; a largura é proporcional
function raio(u) {
  const pontos = [[0, 0.02], [0.03, 0.21], [0.08, 0.34], [0.24, 0.49], [0.38, 0.49], [0.55, 0.43], [0.72, 0.32], [0.86, 0.22], [1, 0.12]];
  let i = 1;
  while (i < pontos.length - 1 && u > pontos[i][0]) i += 1;
  const [u0, r0] = pontos[i - 1];
  const [u1, r1] = pontos[i];
  return r0 + (r1 - r0) * THREE.MathUtils.clamp((u - u0) / (u1 - u0), 0, 1);
}

// Ponto da superfície: ângulo 0 = dorso, 90° = lado do observador
function superficie(u, angulo, folga = 1, ventre = 0.88) {
  const centro = ESPINHA.getPointAt(u);
  const tangente = ESPINHA.getTangentAt(u);
  const dorso = new THREE.Vector3(tangente.y, -tangente.x, 0).normalize();
  if (dorso.y < 0) dorso.negate();
  const lado = new THREE.Vector3(0, 0, 1);
  const r = raio(u) * folga;
  const cos = Math.cos(angulo);
  const sen = Math.sin(angulo);
  const normal = dorso.clone().multiplyScalar(cos).addScaledVector(lado, sen).normalize();
  const posicao = centro
    .addScaledVector(dorso, cos * r * (cos < 0 ? ventre : 1))
    .addScaledVector(lado, sen * r * 0.66);
  return { posicao, normal };
}

// Gerador pseudoaleatório com semente fixa: o desenho é sempre igual
function sorteio(semente) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Pintinhas (cromatóforos) da casca
function texturaDaCasca() {
  const tela = document.createElement("canvas");
  tela.width = 512;
  tela.height = 512;
  const ctx = tela.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 512, 512);
  const r = sorteio(91);
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = r() > 0.3 ? `rgba(52,42,34,${0.25 + r() * 0.5})` : `rgba(140,62,38,${0.25 + r() * 0.45})`;
    ctx.beginPath();
    ctx.arc(r() * 512, r() * 512, 0.5 + r() ** 3 * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.anisotropy = 4;
  return textura;
}

function material(cor, extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.7, ...extra });
}

// Uma placa da casca: trecho do corpo entre uDe e uAte
function casca({ uDe, uAte, folgaDe, folgaAte, ventre, corDoPonto, opacidade, textura }) {
  const passos = 28;
  const voltas = 48;
  const posicoes = [];
  const cores = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= passos; i += 1) {
    const t = i / passos;
    const u = uDe + (uAte - uDe) * t;
    const folga = THREE.MathUtils.lerp(folgaDe, folgaAte, t);
    // Borda traseira mais escura marca a sobreposição das placas
    const borda = t > 0.9 ? 0.72 : 1;
    for (let j = 0; j <= voltas; j += 1) {
      const angulo = (j / voltas) * Math.PI * 2;
      const { posicao } = superficie(u, angulo, folga, ventre);
      posicoes.push(posicao.x, posicao.y, posicao.z);
      // Dorso mais escuro que o ventre
      const sombra = borda * (0.86 - 0.14 * Math.cos(angulo) + 0.14);
      const cor = corDoPonto(u);
      cores.push(cor.r * sombra, cor.g * sombra, cor.b * sombra);
      uvs.push(u * 2.4, j / voltas);
    }
  }
  for (let i = 0; i < passos; i += 1) {
    for (let j = 0; j < voltas; j += 1) {
      const a = i * (voltas + 1) + j;
      const b = a + voltas + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
  geometria.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return new THREE.Mesh(geometria, material("#ffffff", {
    vertexColors: true, map: textura, transparent: true, opacity: opacidade, depthWrite: false, roughness: 0.2, clearcoat: 1
  }));
}

// Tubo que afina da base para a ponta (patas, antenas, pedúnculos)
function tubo(pontos, base, ponta, cor, extra) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
  const passos = Math.max(8, pontos.length * 10);
  const geometria = new THREE.TubeGeometry(curva, passos, 1, 8);
  const posicao = geometria.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= passos; i += 1) {
    const centro = curva.getPointAt(i / passos);
    const espessura = THREE.MathUtils.lerp(base, ponta, i / passos);
    for (let j = 0; j <= 8; j += 1) {
      const k = i * 9 + j;
      v.fromBufferAttribute(posicao, k).sub(centro).multiplyScalar(espessura).add(centro);
      posicao.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return new THREE.Mesh(geometria, material(cor, extra));
}

function bola(posicao, escala, cor, extra) {
  const malha = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material(cor, extra));
  malha.position.copy(posicao);
  malha.scale.set(...escala);
  return malha;
}

// Disco achatado colado na casca (manchas, melanose, sujeira)
function mancha(u, angulo, tamanho, cor, folga = 1.06) {
  const { posicao, normal } = superficie(u, angulo, folga);
  const malha = bola(posicao, [tamanho, tamanho, tamanho * 0.2], cor, { roughness: 0.7, clearcoat: 0.3 });
  malha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  return malha;
}

// Lâmina com franja de cerdas (urópodes, telson, escama da antena, patas de nadar)
function folha(comprimento, largura, cor, corPonta) {
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.bezierCurveTo(-comprimento * 0.25, largura * 0.75, -comprimento * 0.8, largura * 0.7, -comprimento, largura * 0.08);
  forma.bezierCurveTo(-comprimento * 0.95, -largura * 0.5, -comprimento * 0.4, -largura * 0.55, 0, 0);
  const geometria = new THREE.ShapeGeometry(forma, 24);
  const base = new THREE.Color(cor);
  const fim = new THREE.Color(corPonta || cor);
  const cores = [];
  for (let i = 0; i < geometria.attributes.position.count; i += 1) {
    const t = THREE.MathUtils.smoothstep(-geometria.attributes.position.getX(i) / comprimento, 0.45, 0.95);
    const c = base.clone().lerp(fim, t);
    cores.push(c.r, c.g, c.b);
  }
  geometria.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
  const grupo = new THREE.Group();
  grupo.add(new THREE.Mesh(geometria, material("#ffffff", { vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.82, depthWrite: false })));

  const contorno = forma.getSpacedPoints(70);
  const cerdas = [];
  contorno.forEach(p => {
    if (p.x > -comprimento * 0.3) return;
    cerdas.push(p.x, p.y, 0, p.x - comprimento * 0.09, p.y * 1.3, 0);
  });
  const linhas = new THREE.BufferGeometry();
  linhas.setAttribute("position", new THREE.Float32BufferAttribute(cerdas, 3));
  grupo.add(new THREE.LineSegments(linhas, new THREE.LineBasicMaterial({ color: fim, transparent: true, opacity: 0.6 })));
  const nervura = [[0, 0, 0.004], [-comprimento * 0.5, largura * 0.12, 0.004], [-comprimento * 0.92, largura * 0.08, 0.004]];
  grupo.add(tubo(nervura, 0.016, 0.004, base.clone().multiplyScalar(0.7)));
  return grupo;
}

export function criarCamarao(doencaId) {
  const aparencia = { ...SADIO, ...APARENCIAS[doencaId] };
  const grupo = new THREE.Group();
  const textura = texturaDaCasca();

  const base = new THREE.Color(aparencia.corpo);
  const leitoso = new THREE.Color("#fffaf2");
  const vermelho = new THREE.Color("#c8452f");
  const corDoCorpo = (u) => {
    if (!aparencia.necrose || u < INICIO_ABDOMEN) return base;
    const branco = base.clone().lerp(leitoso, THREE.MathUtils.smoothstep(u, 0.45, 0.62));
    return branco.lerp(vermelho, THREE.MathUtils.smoothstep(u, 0.82, 0.96));
  };

  // Seis segmentos do abdômen, cada um cobrindo o começo do seguinte
  for (let i = SEGMENTOS.length - 2; i >= 0; i -= 1) {
    const ultimo = i === SEGMENTOS.length - 2;
    grupo.add(casca({
      uDe: SEGMENTOS[i], uAte: ultimo ? 1 : SEGMENTOS[i + 1] + 0.016,
      folgaDe: 0.95, folgaAte: ultimo ? 1 : 1.055, ventre: 0.86, corDoPonto: corDoCorpo,
      opacidade: aparencia.necrose && i > 0 ? 0.94 : aparencia.opacidade, textura
    }));
  }
  grupo.add(casca({
    uDe: 0, uAte: INICIO_ABDOMEN + 0.035, folgaDe: 1.08, folgaAte: 1.09, ventre: 0.98,
    corDoPonto: () => base, opacidade: aparencia.opacidade, textura
  }));

  // Rostro serrilhado, prolongamento do dorso da carapaça
  const rostro = new THREE.Shape();
  rostro.moveTo(1.2, 0.69);
  [[1.5, 0.71], [1.54, 0.66], [1.7, 0.68], [1.74, 0.63], [1.9, 0.645], [1.94, 0.6], [2.1, 0.61], [2.14, 0.565],
    [2.3, 0.575], [2.34, 0.535], [2.55, 0.545], [3.05, 0.62], [2.55, 0.48], [2.1, 0.43], [1.6, 0.58]]
    .forEach(([x, y]) => rostro.lineTo(x, y));
  const malhaRostro = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rostro, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 2 }),
    material(base.clone().multiplyScalar(0.8), { transparent: true, opacity: 0.9 })
  );
  malhaRostro.position.set(0, -0.07, -0.015);
  grupo.add(malhaRostro);

  // Órgãos internos, visíveis pela casca translúcida
  const h = aparencia.hepatoEscala;
  const hepato = ESPINHA.getPointAt(0.24).add(new THREE.Vector3(0, -0.02, 0));
  const lobo = sorteio(7);
  grupo.add(bola(hepato, [0.3 * h, 0.22 * h, 0.2 * h], aparencia.hepato, { roughness: 0.6 }));
  for (let i = 0; i < 26; i += 1) {
    const a = lobo() * Math.PI * 2;
    const b = Math.acos(lobo() * 2 - 1);
    const p = hepato.clone().add(new THREE.Vector3(
      Math.sin(b) * Math.cos(a) * 0.27 * h, Math.cos(b) * 0.19 * h, Math.sin(b) * Math.sin(a) * 0.18 * h
    ));
    grupo.add(bola(p, [0.08 * h, 0.065 * h, 0.065 * h], aparencia.hepato, { roughness: 0.6 }));
  }
  const estomago = ESPINHA.getPointAt(0.13).add(new THREE.Vector3(0, 0.08, 0));
  grupo.add(bola(estomago, [0.2, 0.11, 0.11], aparencia.intestino ? "#5d4630" : "#d8cfbc", { roughness: 0.6 }));
  const trajeto = [0.27, 0.4, 0.52, 0.64, 0.76, 0.88, 0.98].map(u => superficie(u, 0, 0.64).posicao.toArray());
  const espessura = aparencia.intestino ? 0.042 : 0.01;
  grupo.add(tubo(trajeto, espessura, espessura * 0.7, aparencia.intestino ? "#33241a" : "#b9b0a0"));

  const pele = { transparent: true, opacity: 0.82, roughness: 0.45, clearcoat: 0.4, envMapIntensity: 0.4 };
  const escuro = "#231710";

  [-1, 1].forEach(s => {
    // Brânquias em forma de pluma
    for (let i = 0; i < 9; i += 1) {
      const u = 0.16 + i * 0.024;
      const alto = superficie(u, s * 1.95, 0.86).posicao;
      const meio = superficie(u + 0.018, s * 2.25, 0.93).posicao;
      const baixo = superficie(u + 0.022, s * 2.6, 0.88).posicao;
      grupo.add(tubo([alto.toArray(), meio.toArray(), baixo.toArray()], 0.022, 0.008, aparencia.branquias, { roughness: 0.6 }));
    }

    // Olhos pedunculados
    grupo.add(tubo([[1.9, 0.2, s * 0.13], [2.08, 0.27, s * 0.22], [2.22, 0.3, s * 0.29]], 0.06, 0.085, aparencia.patas, pele));
    grupo.add(bola(new THREE.Vector3(2.28, 0.31, s * 0.33), [0.13, 0.125, 0.125], "#0b0b0c", { roughness: 0.08, clearcoat: 1, envMapIntensity: 1.4 }));

    // Antenas, antênulas e escama antenal
    const antena = aparencia.antenasQuebradas && s === 1
      ? [[2.15, 0.02, 0.18], [2.75, 0.08, 0.42], [3.05, 0.32, 0.5]]
      : [[2.15, 0.02, s * 0.18], [2.95, 0.18, s * 0.55], [2.3, 0.95, s * 0.8], [0.4, 1.12, s * 0.95], [-1.4, 0.85, s * 1.05], [-2.9, 0.45, s * 1.1]];
    grupo.add(tubo(antena, 0.026, aparencia.antenasQuebradas && s === 1 ? 0.02 : 0.004, aparencia.antenas));
    grupo.add(tubo([[2.14, 0.13, s * 0.09], [2.65, 0.38, s * 0.18], [3.2, 0.66, s * 0.22]], 0.028, 0.004, aparencia.antenas));
    grupo.add(tubo([[2.14, 0.11, s * 0.09], [2.65, 0.26, s * 0.2], [3.1, 0.36, s * 0.26]], 0.022, 0.004, aparencia.antenas));
    const escama = folha(0.72, 0.17, aparencia.cauda, aparencia.pontaCauda);
    escama.position.set(1.98, 0.05, s * 0.2);
    escama.rotation.set(0, 0, Math.PI + 0.06);
    grupo.add(escama);

    // Maxilípedes, junto à boca
    grupo.add(tubo([[1.75, -0.1, s * 0.16], [2.15, -0.3, s * 0.22], [2.55, -0.24, s * 0.18]], 0.045, 0.008, aparencia.patas, pele));

    // Pereiópodes (patas de andar), com pinças nas três primeiras
    for (let i = 0; i < 5; i += 1) {
      const u = 0.11 + i * 0.058;
      const p = superficie(u, s * 2.7, 0.94, 0.98).posicao;
      const abre = (2 - i) * 0.07;
      const joelho = [p.x + 0.04 + abre, p.y - 0.25, p.z + s * 0.17];
      const punho = [p.x + 0.3 + abre, p.y - 0.34, p.z + s * 0.19];
      const pe = [p.x + 0.38 + abre * 2, p.y - 0.68 + i * 0.015, p.z + s * 0.2];
      grupo.add(tubo([p.toArray(), joelho], 0.042, 0.027, aparencia.patas, pele));
      grupo.add(tubo([joelho, punho], 0.028, 0.02, aparencia.patas, pele));
      grupo.add(tubo([punho, pe], 0.022, 0.009, aparencia.patas, pele));
      [joelho, punho].forEach(j => grupo.add(bola(new THREE.Vector3(...j), [0.033, 0.033, 0.033], aparencia.antenas, pele)));
      if (i < 3) {
        grupo.add(tubo([pe, [pe[0] + 0.05, pe[1] - 0.09, pe[2]]], 0.011, 0.002, aparencia.antenas));
        grupo.add(tubo([pe, [pe[0] - 0.02, pe[1] - 0.1, pe[2]]], 0.011, 0.002, aparencia.antenas));
      }
      if (aparencia.melanose) {
        grupo.add(bola(new THREE.Vector3(...joelho), [0.058, 0.058, 0.058], escuro));
        grupo.add(bola(new THREE.Vector3(...pe), [0.04, 0.04, 0.04], escuro));
      }
    }

    // Pleópodes (patas de nadar): haste e duas lâminas franjadas
    for (let i = 0; i < 5; i += 1) {
      const u = 0.43 + i * 0.094;
      const p = superficie(u, s * 2.75, 0.92, 0.86).posicao;
      const no = [p.x - 0.04, p.y - 0.17, p.z + s * 0.07];
      grupo.add(tubo([p.toArray(), no], 0.06, 0.035, aparencia.patas, pele));
      [0.95, 1.3].forEach((giro, n) => {
        const pa = folha(0.36 - i * 0.015 - n * 0.06, 0.1, aparencia.patas, aparencia.melanose ? escuro : aparencia.antenas);
        pa.position.set(no[0], no[1], no[2] - n * s * 0.03);
        pa.rotation.set(0, -s * 0.2, giro);
        grupo.add(pa);
      });
      if (aparencia.melanose) grupo.add(bola(new THREE.Vector3(...no), [0.055, 0.055, 0.055], escuro));
    }

    // Urópodes: duas lâminas de cada lado formam o leque
    [[0.88, 0.25, 0.5, 0.62], [0.72, 0.2, 0.18, 0.28]].forEach(([comp, larg, angulo, abertura]) => {
      const uropode = folha(comp, larg, aparencia.cauda, aparencia.pontaCauda);
      uropode.position.set(-1.9, -0.31, s * 0.05);
      uropode.rotation.set(-s * abertura, s * abertura * 0.7, angulo);
      grupo.add(uropode);
    });
  });

  const telson = folha(0.7, 0.11, aparencia.cauda, aparencia.pontaCauda);
  telson.position.set(-1.9, -0.25, 0);
  telson.rotation.set(-Math.PI / 2.4, 0, 0.72);
  grupo.add(telson);

  // Distribuição fixa (ângulo áureo) para o desenho ser sempre igual
  const espalhar = (quantidade, uDe, uAte, desenhar) => {
    for (let i = 0; i < quantidade; i += 1) {
      const u = uDe + (uAte - uDe) * ((i * 0.618034) % 1);
      const angulo = (((i * 0.381966 * 7) % 1) * 4.2) - 2.1;
      desenhar(u, angulo, i);
    }
  };
  if (aparencia.manchas) {
    espalhar(48, 0.07, 0.37, (u, a, i) => grupo.add(mancha(u, a, 0.032 + (i % 3) * 0.013, "#fffdf6", 1.1)));
    espalhar(18, 0.42, 0.92, (u, a, i) => grupo.add(mancha(u, a, 0.026 + (i % 2) * 0.012, "#fffdf6")));
  }
  if (aparencia.sujeira) {
    espalhar(44, 0.08, 0.9, (u, a, i) => grupo.add(mancha(u, a, 0.018 + (i % 4) * 0.01, "#4d4428", 1.09)));
  }
  if (aparencia.lesao) {
    grupo.add(mancha(0.61, 1.35, 0.17, "#8a4a2c", 1.05));
    grupo.add(mancha(0.61, 1.35, 0.085, "#1d120c", 1.08));
  }

  const ponto = (u, angulo, folga = 1.1) => superficie(u, angulo, folga).posicao;
  const ancoras = {
    carapaca: ponto(0.2, 0.75),
    hepatopancreas: ponto(0.27, 1.55),
    branquias: ponto(0.3, 2.2),
    abdomen: ponto(0.62, 1.35),
    intestino: ponto(0.52, 0, 0.9),
    cauda: new THREE.Vector3(-2.4, -0.75, 0.3),
    pernas: new THREE.Vector3(1.35, -0.7, 0.55),
    antenas: aparencia.antenasQuebradas ? new THREE.Vector3(3.05, 0.32, 0.5) : new THREE.Vector3(0.4, 1.12, 0.95)
  };

  grupo.scale.setScalar(aparencia.escala);
  Object.values(ancoras).forEach(a => a.multiplyScalar(aparencia.escala));
  return { grupo, ancoras };
}

export function descartar(objeto) {
  objeto.traverse(no => {
    no.geometry?.dispose();
    no.material?.map?.dispose();
    no.material?.dispose();
  });
}
