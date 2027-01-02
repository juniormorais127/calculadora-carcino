import React, { useEffect, useRef } from "react";
import { criarPalco } from "./palco.js";
import { criarCamarao, descartar } from "./shrimpModel.js";

const REPOUSO = { giro: -0.35, inclinacao: 0.12 };

// Camarão decorativo da saudação: gira uma vez ao entrar e depois só acompanha o
// ponteiro. Não fica em animação contínua, para poupar bateria.
export default function CamaraoVitrine() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let palco;
    try {
      palco = criarPalco(canvas);
    } catch {
      canvas.hidden = true;
      return undefined;
    }
    const { renderer, scene, camera, pivo } = palco;
    const { grupo } = criarCamarao("sadio");
    grupo.position.set(-0.15, -0.05, 0);
    pivo.add(grupo);

    const desenhar = (giro, inclinacao) => {
      const { clientWidth: largura, clientHeight: altura } = canvas;
      if (!largura || !altura) return;
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.position.z = Math.max(6.2 / camera.aspect, 3.2) / 0.536;
      camera.updateProjectionMatrix();
      pivo.rotation.set(inclinacao, giro, 0);
      renderer.render(scene, camera);
    };

    let quadro = 0;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inicio = performance.now();
    const entrar = (agora) => {
      const t = parado ? 1 : Math.min((agora - inicio) / 1600, 1);
      const falta = (1 - t) ** 3;
      desenhar(REPOUSO.giro - falta * Math.PI * 2, REPOUSO.inclinacao);
      if (t < 1) quadro = requestAnimationFrame(entrar);
    };
    quadro = requestAnimationFrame(entrar);

    const area = canvas.parentElement;
    const seguir = (e) => {
      if (parado) return;
      cancelAnimationFrame(quadro);
      const r = area.getBoundingClientRect();
      desenhar(
        REPOUSO.giro + ((e.clientX - r.left) / r.width - 0.5) * 1.4,
        REPOUSO.inclinacao + ((e.clientY - r.top) / r.height - 0.5) * 0.7
      );
    };
    const repousar = () => desenhar(REPOUSO.giro, REPOUSO.inclinacao);
    area.addEventListener("pointermove", seguir);
    area.addEventListener("pointerleave", repousar);
    const observador = new ResizeObserver(repousar);
    observador.observe(canvas);

    return () => {
      cancelAnimationFrame(quadro);
      observador.disconnect();
      area.removeEventListener("pointermove", seguir);
      area.removeEventListener("pointerleave", repousar);
      descartar(grupo);
      palco.desmontar();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="camarao-vitrine pointer-events-none" />;
}
