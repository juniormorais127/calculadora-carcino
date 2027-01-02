import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import { criarPalco } from "./palco.js";
import { criarCamarao, descartar } from "./shrimpModel.js";

const VISTA_INICIAL = { giro: -0.25, inclinacao: 0.12, zoom: 1 };
const LARGURA_ENQUADRADA = 6.4;

// Desenha só quando algo muda: sem animação contínua, poupando bateria no campo
export default function Shrimp3D({ doencaId, nome, sinais }) {
  const areaRef = useRef(null);
  const canvasRef = useRef(null);
  const marcadoresRef = useRef([]);
  const cenaRef = useRef(null);
  const vistaRef = useRef({ ...VISTA_INICIAL });
  const arrasteRef = useRef(null);
  const [sadio, setSadio] = useState(false);
  const [selecionado, setSelecionado] = useState(0);
  const [semWebgl, setSemWebgl] = useState(false);

  const desenhar = () => {
    const cena = cenaRef.current;
    const area = areaRef.current;
    if (!cena?.modelo || !area) return;
    const { renderer, scene, camera, pivo, modelo } = cena;
    const { clientWidth: largura, clientHeight: altura } = area;
    if (!largura || !altura) return;
    const vista = vistaRef.current;
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    const metade = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = Math.max(LARGURA_ENQUADRADA / (2 * metade * camera.aspect), 3.6 / (2 * metade)) / vista.zoom;
    camera.updateProjectionMatrix();
    pivo.rotation.set(vista.inclinacao, vista.giro, 0);
    renderer.render(scene, camera);

    marcadoresRef.current.forEach((marcador, i) => {
      const ancora = modelo.ancoras[sinais[i]?.parte];
      if (!marcador || !ancora) return;
      const p = modelo.grupo.localToWorld(ancora.clone()).project(camera);
      marcador.style.left = `${((p.x + 1) / 2) * largura}px`;
      marcador.style.top = `${((1 - p.y) / 2) * altura}px`;
    });
  };

  useEffect(() => {
    let palco;
    try {
      palco = criarPalco(canvasRef.current);
    } catch {
      setSemWebgl(true);
      return undefined;
    }
    cenaRef.current = { ...palco, modelo: null };
    const observador = new ResizeObserver(() => desenhar());
    observador.observe(areaRef.current);
    return () => {
      observador.disconnect();
      if (cenaRef.current.modelo) descartar(cenaRef.current.modelo.grupo);
      palco.desmontar();
      cenaRef.current = null;
    };
  }, []);

  useEffect(() => {
    const cena = cenaRef.current;
    if (!cena) return;
    if (cena.modelo) {
      cena.pivo.remove(cena.modelo.grupo);
      descartar(cena.modelo.grupo);
    }
    cena.modelo = criarCamarao(sadio ? "sadio" : doencaId);
    // Centraliza o corpo para girar em torno do meio
    cena.modelo.grupo.position.set(-0.15, -0.05, 0);
    cena.pivo.add(cena.modelo.grupo);
    desenhar();
  }, [doencaId, sadio]);

  useEffect(() => { desenhar(); });

  const mover = (mudanca) => {
    const vista = vistaRef.current;
    vista.giro += mudanca.giro || 0;
    vista.inclinacao = THREE.MathUtils.clamp(vista.inclinacao + (mudanca.inclinacao || 0), -1.2, 1.2);
    vista.zoom = THREE.MathUtils.clamp(vista.zoom * (mudanca.zoom || 1), 0.7, 2.2);
    desenhar();
  };

  const aoArrastar = (e) => {
    const anterior = arrasteRef.current;
    if (!anterior) return;
    mover({ giro: (e.clientX - anterior.x) * 0.01, inclinacao: (e.clientY - anterior.y) * 0.008 });
    arrasteRef.current = { x: e.clientX, y: e.clientY };
  };

  const soltar = () => { arrasteRef.current = null; };
  const sinal = sinais[selecionado] || sinais[0];
  const botaoControle = "w-11 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 cursor-pointer";

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">Camarão em 3D: onde olhar</h4>
        <div role="group" aria-label="Comparar camarão" className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {[[false, "Doente"], [true, "Sadio"]].map(([valor, rotulo]) => (
            <button
              key={rotulo}
              type="button"
              aria-pressed={sadio === valor}
              onClick={() => setSadio(valor)}
              className={`min-h-11 px-4 rounded-lg text-xs font-bold cursor-pointer ${sadio === valor ? (valor ? "bg-teal-700 text-white" : "bg-rose-600 text-white") : "text-slate-700"}`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      {semWebgl ? (
        <p className="text-xs text-slate-700 p-3 bg-white rounded-xl border border-slate-200">
          Este aparelho não conseguiu abrir o modelo 3D. Os sinais continuam descritos abaixo.
        </p>
      ) : (
        <>
          <div ref={areaRef} className="relative h-64 sm:h-96 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-600 to-slate-900">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Modelo 3D de camarão ${sadio ? "sadio" : `com ${nome}`}. Arraste para girar.`}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
              style={{ touchAction: "pan-y" }}
              onPointerDown={(e) => {
                arrasteRef.current = { x: e.clientX, y: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={aoArrastar}
              onPointerUp={soltar}
              onPointerCancel={soltar}
            />
            {sinais.map((item, i) => (
              <button
                key={item.titulo}
                ref={el => { marcadoresRef.current[i] = el; }}
                type="button"
                aria-label={`Sinal ${i + 1} no modelo: ${item.titulo}`}
                onClick={() => setSelecionado(i)}
                className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer"
              >
                <span className={`w-7 h-7 rounded-full border-2 border-white shadow-md flex items-center justify-center text-xs font-bold text-white ${sadio ? "bg-emerald-700" : i === selecionado ? "bg-rose-600 ring-2 ring-rose-600" : "bg-slate-800/85"}`}>
                  {i + 1}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600">Arraste para girar. Desenho ilustrativo.</p>
            <div className="flex gap-1.5">
              <button type="button" aria-label="Girar para a esquerda" className={botaoControle} onClick={() => mover({ giro: -0.5 })}><RotateCcw className="w-4 h-4" /></button>
              <button type="button" aria-label="Girar para a direita" className={botaoControle} onClick={() => mover({ giro: 0.5 })}><RotateCw className="w-4 h-4" /></button>
              <button type="button" aria-label="Afastar" className={botaoControle} onClick={() => mover({ zoom: 1 / 1.25 })}><Minus className="w-4 h-4" /></button>
              <button type="button" aria-label="Aproximar" className={botaoControle} onClick={() => mover({ zoom: 1.25 })}><Plus className="w-4 h-4" /></button>
            </div>
          </div>
        </>
      )}

      <ol className="space-y-2">
        {sinais.map((item, i) => (
          <li key={item.titulo}>
            <button
              type="button"
              aria-pressed={item === sinal}
              onClick={() => setSelecionado(i)}
              className={`w-full min-h-11 text-left flex items-start gap-2.5 p-2.5 rounded-xl border bg-white cursor-pointer ${item === sinal ? "border-rose-500" : "border-slate-200"}`}
            >
              <span className="w-6 h-6 shrink-0 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
              <span className="text-xs">
                <span className="block font-bold text-slate-900">{item.titulo}</span>
                {item === sinal && <span className="block mt-1 text-slate-700 leading-relaxed">{item.como}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
