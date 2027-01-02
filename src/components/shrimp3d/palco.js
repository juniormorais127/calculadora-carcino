// Cena com luz de estúdio usada pelos camarões 3D
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function criarPalco(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  // Ambiente gerado na hora: dá o brilho úmido da casca
  const gerador = new THREE.PMREMGenerator(renderer);
  const sala = new RoomEnvironment();
  const ambiente = gerador.fromScene(sala, 0.04);
  scene.environment = ambiente.texture;
  sala.dispose();
  gerador.dispose();
  scene.add(new THREE.HemisphereLight("#ffffff", "#53736a", 0.9));
  const sol = new THREE.DirectionalLight("#ffffff", 1.6);
  sol.position.set(2, 4, 5);
  scene.add(sol);
  const pivo = new THREE.Group();
  scene.add(pivo);
  return { renderer, scene, camera, pivo, desmontar: () => { ambiente.dispose(); renderer.dispose(); } };
}
