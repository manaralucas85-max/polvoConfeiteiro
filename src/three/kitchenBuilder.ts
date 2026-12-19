import * as THREE from 'three';
import { FeltMaterialLibrary } from './feltMaterials';
import { INGREDIENTES_INFO } from '../data/episodes';
import type { Episodio, ItemId, LuzDia, ReceitaTipo } from '../types/studio';

export interface CupcakeGuest {
  group: THREE.Group;
  cherry: THREE.Mesh;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  hop: number;
  phase: number;
}

export interface KitchenRefs {
  group: THREE.Group;
  ovenDoorPivot: THREE.Group;
  ovenLight: THREE.PointLight;
  ovenGlowMat: THREE.MeshBasicMaterial;
  ovenRack: THREE.Group;
  timerPointer: THREE.Group;
  stoveFlames: THREE.Mesh[];
  potLid: THREE.Mesh;
  kettleGroup: THREE.Group;
  panGroup: THREE.Group;
  fridgeDoorPivot: THREE.Group;
  fridgeLight: THREE.PointLight;
  clockMinuteHand: THREE.Group;
  clockHourHand: THREE.Group;
  skyMat: THREE.MeshBasicMaterial;
  sunDisc: THREE.Mesh;
  birdGroup: THREE.Group;
  chalkTexture: THREE.CanvasTexture;
  chalkCanvas: HTMLCanvasElement;
  plaqueGroup: THREE.Group;
  plaqueTexture: THREE.CanvasTexture;
  plaqueCanvas: HTMLCanvasElement;
  bookGroup: THREE.Group;
  bookPageFlip: THREE.Group;
  ingredientShelfMeshes: Map<ItemId, THREE.Group>;
  cupcakes: CupcakeGuest[];
  scaleNeedle: THREE.Group;
  updateEpisodeProps: (ep: Episodio) => void;
  updateSky: (luz: LuzDia) => void;
}

function makeIngredientProp(lib: FeltMaterialLibrary, item: ItemId): THREE.Group {
  const g = new THREE.Group();
  const info = INGREDIENTES_INFO[item];
  switch (item) {
    case 'farinha':
    case 'acucar':
    case 'acucar-confeiteiro':
      lib.box(g, info.cor, [0, 0.42, 0], [0.58, 0.84, 0.36], [2, 2]);
      lib.box(g, item === 'farinha' ? '#4a8fe8' : item === 'acucar' ? '#ff5e8a' : '#9a5bff', [0, 0.46, 0.19], [0.46, 0.34, 0.03], [1, 1]);
      lib.box(g, info.cor, [0, 0.9, 0], [0.52, 0.14, 0.28], [1, 1]);
      break;
    case 'leite':
      lib.box(g, '#e8f4ff', [0, 0.48, 0], [0.5, 0.96, 0.42], [2, 2]);
      lib.box(g, '#4aa8ff', [0, 0.34, 0.22], [0.42, 0.36, 0.03], [1, 1]);
      lib.cyl(g, '#4aa8ff', [0, 1.04, 0], 0.1, 0.1, 0.14, 16);
      break;
    case 'ovos':
      lib.box(g, '#d8c3a5', [0, 0.16, 0], [0.76, 0.32, 0.5], [2, 2]);
      for (const sx of [-0.22, 0, 0.22]) {
        lib.ell(g, '#fff6e6', [sx, 0.36, 0], [0.11, 0.15, 0.11], [0, 0, 0], [1, 1]);
      }
      break;
    case 'manteiga':
      lib.box(g, '#ffd94a', [0, 0.18, 0], [0.64, 0.32, 0.36], [2, 2]);
      lib.box(g, '#fff3c4', [0, 0.2, 0.19], [0.48, 0.16, 0.02], [1, 1]);
      break;
    case 'chocolate':
      lib.box(g, '#5a3122', [0, 0.36, 0], [0.52, 0.68, 0.18], [2, 2]);
      lib.box(g, '#ff5e8a', [0, 0.18, 0.1], [0.48, 0.28, 0.03], [1, 1]);
      break;
    case 'cenoura':
      {
        const c = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.85, 16),
          lib.felt('#ff7b24', 2, 2),
        );
        c.rotation.x = Math.PI;
        c.position.y = 0.44;
        c.castShadow = true;
        g.add(c);
        lib.ell(g, '#2fc27a', [0, 0.88, 0], [0.16, 0.12, 0.16], [0, 0, 0], [1, 1]);
      }
      break;
    case 'cereja':
      lib.ell(g, '#d9162e', [-0.14, 0.2, 0], 0.17, [0, 0, 0], [1, 1]);
      lib.ell(g, '#d9162e', [0.14, 0.2, 0.08], 0.17, [0, 0, 0], [1, 1]);
      lib.cyl(g, '#2fc27a', [0, 0.44, 0.03], 0.025, 0.025, 0.36, 8);
      break;
    case 'morango':
      lib.ell(g, '#e62e4d', [0, 0.24, 0], [0.22, 0.28, 0.22], [0, 0, 0], [1, 1]);
      lib.ell(g, '#2fc27a', [0, 0.48, 0], [0.18, 0.08, 0.18], [0, 0, 0], [1, 1]);
      break;
    case 'mel':
      lib.cyl(g, '#f5a623', [0, 0.34, 0], 0.24, 0.28, 0.68, 20);
      lib.cyl(g, '#ffdf6b', [0, 0.72, 0], 0.2, 0.2, 0.12, 16);
      break;
    case 'queijo':
      {
        const s = new THREE.Shape();
        s.moveTo(-0.32, 0);
        s.lineTo(0.32, 0);
        s.lineTo(0.18, 0.42);
        s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
        geo.translate(0, 0, -0.16);
        const m = new THREE.Mesh(geo, lib.felt('#ffd94a', 2, 2));
        m.castShadow = true;
        g.add(m);
      }
      break;
    default:
      lib.cyl(g, info.cor, [0, 0.32, 0], 0.25, 0.25, 0.62, 20);
      lib.cyl(g, '#ff5e8a', [0, 0.66, 0], 0.27, 0.27, 0.12, 20);
      break;
  }
  return g;
}

function drawChalkboard(canvas: HTMLCanvasElement, tex: THREE.CanvasTexture, ep: Episodio): void {
  const g = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  g.fillStyle = '#263a37';
  g.fillRect(0, 0, w, h);

  // Subtle chalk dust frame
  g.strokeStyle = 'rgba(255, 248, 232, 0.55)';
  g.lineWidth = 6;
  g.strokeRect(18, 18, w - 36, h - 36);

  g.fillStyle = '#fff5df';
  g.textAlign = 'center';
  g.font = 'bold 28px Nunito, sans-serif';
  g.fillText('Receita de Hoje', w / 2, 68);

  // Draw cute felt-style recipe icon
  const drawIcon = (tipo: ReceitaTipo) => {
    const cx = w / 2;
    const cy = 152;
    if (tipo === 'bolo-aniversario' || tipo === 'bolo-cenoura') {
      g.fillStyle = tipo === 'bolo-cenoura' ? '#ff9642' : '#f0357a';
      g.fillRect(cx - 58, cy, 116, 48);
      g.fillStyle = tipo === 'bolo-cenoura' ? '#5a3122' : '#fff0d6';
      g.fillRect(cx - 46, cy - 30, 92, 34);
      g.fillStyle = '#e01b2e';
      g.beginPath();
      g.arc(cx, cy - 42, 12, 0, Math.PI * 2);
      g.fill();
    } else if (tipo === 'cupcakes') {
      g.fillStyle = '#4aa8ff';
      g.beginPath();
      g.moveTo(cx - 38, cy + 4);
      g.lineTo(cx + 38, cy + 4);
      g.lineTo(cx + 28, cy + 48);
      g.lineTo(cx - 28, cy + 48);
      g.closePath();
      g.fill();
      g.fillStyle = '#ff7eb0';
      g.beginPath();
      g.arc(cx, cy - 8, 36, Math.PI, 0);
      g.fill();
      g.fillStyle = '#e01b2e';
      g.beginPath();
      g.arc(cx, cy - 46, 10, 0, Math.PI * 2);
      g.fill();
    } else if (tipo === 'biscoitos') {
      g.fillStyle = '#ffd23f';
      g.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 48 : 22;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    } else if (tipo === 'panquecas') {
      for (let i = 0; i < 3; i += 1) {
        g.fillStyle = i % 2 === 0 ? '#f7d894' : '#e8bd6a';
        g.beginPath();
        g.ellipse(cx, cy + 26 - i * 18, 56, 16, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#f5a623';
      g.beginPath();
      g.ellipse(cx, cy - 18, 30, 8, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = '#f3d4a0';
      g.beginPath();
      g.arc(cx, cy, 48, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#d93829';
      g.beginPath();
      g.arc(cx, cy, 38, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffd94a';
      g.beginPath();
      g.arc(cx, cy, 30, 0, Math.PI * 2);
      g.fill();
    }
  };
  drawIcon(ep.receitaTipo);

  g.fillStyle = '#ffd23f';
  g.font = 'bold 30px Fraunces, serif';
  g.fillText(ep.tituloCurto, w / 2, 248);

  g.fillStyle = 'rgba(255, 245, 223, 0.8)';
  g.font = '600 20px Nunito, sans-serif';
  g.fillText(`${ep.ingredientes.length} ingredientes · ${ep.cenas.length} cenas`, w / 2, 286);

  tex.needsUpdate = true;
}

function drawPlaque(canvas: HTMLCanvasElement, tex: THREE.CanvasTexture, ep: Episodio): void {
  const g = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  g.fillStyle = '#fff3de';
  g.fillRect(0, 0, w, h);

  g.strokeStyle = ep.avental;
  g.lineWidth = 18;
  g.strokeRect(14, 14, w - 28, h - 28);

  g.fillStyle = '#5a2458';
  g.textAlign = 'center';
  g.font = 'bold 30px Nunito, sans-serif';
  g.fillText('COZINHA DO POLVO CONFEITEIRO', w / 2, 74);

  g.fillStyle = '#2d1c2e';
  g.font = 'bold 62px Fraunces, serif';
  g.fillText(ep.tituloCurto, w / 2, 162);

  g.fillStyle = '#755373';
  g.font = '700 28px Nunito, sans-serif';
  g.fillText('Receita de feltro passo a passo', w / 2, 218);

  tex.needsUpdate = true;
}

export function buildKitchen(lib: FeltMaterialLibrary): KitchenRefs {
  const group = new THREE.Group();

  // Parede verde-água & balcão creme + frente rosa
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 18),
    lib.felt('#1fa59d', 14, 6),
  );
  wall.position.set(0, 6.5, -4.2);
  wall.receiveShadow = true;
  group.add(wall);

  // Rodapé claro de madeira/feltro
  lib.box(group, '#ffe7c2', [0, 0.25, -4.08], [26, 0.5, 0.2], [8, 1]);

  // Balcão principal (mais largo e fundo para o polvo ficar atrás dos ingredientes)
  lib.box(group, '#fff0d8', [0, -0.15, 1.55], [28, 0.3, 11.5], [12, 4]);
  // Frente rosa com moldurinhas
  lib.box(group, '#f0357a', [0, -1.65, 6.95], [28, 2.7, 0.4], [12, 2]);
  for (let i = -3; i <= 3; i += 1) {
    lib.box(group, '#d92869', [i * 3.6, -1.65, 7.18], [2.7, 1.9, 0.08], [2, 2]);
    lib.ell(group, '#ffd23f', [i * 3.6 + 0.95, -1.55, 7.25], 0.1, [0, 0, 0], [1, 1]);
  }

  // Bandeirinhas coloridas
  const flags = ['#ffd23f', '#ff5e8a', '#4aa8ff', '#ff8a2b', '#9a5bff'];
  for (let i = 0; i < 15; i += 1) {
    const x = -10.5 + i * 1.5;
    const s = new THREE.Shape();
    s.moveTo(-0.55, 0.5);
    s.lineTo(0.55, 0.5);
    s.lineTo(0, -0.55);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
    const m = new THREE.Mesh(g, lib.felt(flags[i % 5], 1.6, 1.6));
    const sag = Math.sin((i / 14) * Math.PI) * 0.45;
    m.position.set(x, 7.6 - sag, -3.88);
    m.rotation.z = Math.sin(i * 1.1) * 0.07;
    m.castShadow = true;
    group.add(m);
  }
  // Fio das bandeirinhas
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-11.4, 8.1, -3.88),
    new THREE.Vector3(0, 7.55, -3.88),
    new THREE.Vector3(11.4, 8.1, -3.88),
  ]);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 24, 0.035, 6, false), lib.felt('#fff6e6', 1, 1));
  group.add(wire);

  // Prateleira central de ingredientes do episódio
  lib.box(group, '#c9925a', [0.2, 4.45, -3.25], [9.6, 0.22, 1.25], [4, 1]);
  lib.box(group, '#a87442', [-3.6, 4.1, -3.55], [0.24, 0.65, 0.65], [1, 1]);
  lib.box(group, '#a87442', [4.0, 4.1, -3.55], [0.24, 0.65, 0.65], [1, 1]);

  // Potes coloridos decorativos na prateleira superior
  lib.box(group, '#c9925a', [0.2, 6.15, -3.5], [6.2, 0.2, 0.9], [3, 1]);
  const jarColors = ['#ff5e8a', '#ffd23f', '#4aa8ff', '#9a5bff', '#2fc27a'];
  jarColors.forEach((col, i) => {
    const jx = -2.0 + i * 1.1;
    lib.cyl(group, col, [jx, 6.56, -3.48], 0.26, 0.26, 0.62, 18);
    lib.cyl(group, '#fff5df', [jx, 6.92, -3.48], 0.28, 0.28, 0.14, 18);
  });

  // Pool de ingredientes na prateleira (exibe apenas os do episódio!)
  const ingredientShelfMeshes = new Map<ItemId, THREE.Group>();
  (Object.keys(INGREDIENTES_INFO) as ItemId[]).forEach((itemId) => {
    const prop = makeIngredientProp(lib, itemId);
    prop.visible = false;
    group.add(prop);
    ingredientShelfMeshes.set(itemId, prop);
  });

  // Janela com cortinas + céu dinâmico + passarinho
  const windowG = new THREE.Group();
  windowG.position.set(-7.6, 4.9, -4.05);
  group.add(windowG);
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x8ad8ff });
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.7), skyMat);
  windowG.add(skyPlane);
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe46b }),
  );
  sunDisc.position.set(0.8, 0.65, 0.02);
  windowG.add(sunDisc);
  // Moldura da janela
  lib.box(windowG, '#fff5e4', [0, 1.45, 0.08], [3.6, 0.26, 0.24], [2, 1]);
  lib.box(windowG, '#fff5e4', [0, -1.45, 0.08], [3.7, 0.26, 0.3], [2, 1]);
  lib.box(windowG, '#fff5e4', [-1.72, 0, 0.08], [0.24, 3.0, 0.24], [1, 2]);
  lib.box(windowG, '#fff5e4', [1.72, 0, 0.08], [0.24, 3.0, 0.24], [1, 2]);
  lib.box(windowG, '#fff5e4', [0, 0, 0.06], [0.14, 2.8, 0.14], [1, 2]);
  lib.box(windowG, '#fff5e4', [0, 0, 0.06], [3.3, 0.14, 0.14], [2, 1]);
  // Cortinas rosa
  lib.box(windowG, '#ff7eb0', [-1.52, 0.1, 0.2], [0.85, 3.0, 0.16], [2, 3]);
  lib.box(windowG, '#ff7eb0', [1.52, 0.1, 0.2], [0.85, 3.0, 0.16], [2, 3]);
  // Passarinho de feltro
  const birdGroup = new THREE.Group();
  birdGroup.position.set(-0.6, 0.25, 0.04);
  lib.ell(birdGroup, '#ffd23f', [0, 0, 0], [0.22, 0.16, 0.12], [0, 0, 0], [1, 1]);
  lib.ell(birdGroup, '#ff8a2b', [0.23, 0.02, 0], [0.09, 0.05, 0.05], [0, 0, 0], [1, 1]);
  lib.ell(birdGroup, '#2b2430', [0.12, 0.07, 0.1], 0.03, [0, 0, 0], [1, 1]);
  windowG.add(birdGroup);

  // Quadro / Lousa de receita na parede direita
  const boardFrame = new THREE.Group();
  boardFrame.position.set(7.4, 4.95, -4.02);
  group.add(boardFrame);
  lib.box(boardFrame, '#b07b48', [0, 0, -0.05], [3.85, 2.65, 0.16], [3, 2]);
  const chalkCanvas = document.createElement('canvas');
  chalkCanvas.width = 512;
  chalkCanvas.height = 320;
  const chalkTexture = new THREE.CanvasTexture(chalkCanvas);
  chalkTexture.colorSpace = THREE.SRGBColorSpace;
  const chalkMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 2.25),
    new THREE.MeshBasicMaterial({ map: chalkTexture }),
  );
  chalkMesh.position.z = 0.04;
  boardFrame.add(chalkMesh);

  // Relógio de parede (entre prateleira e janela)
  const clockG = new THREE.Group();
  clockG.position.set(-4.3, 6.2, -4.0);
  group.add(clockG);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.16, 28), lib.felt('#ff5e8a', 2, 1));
  rim.rotation.x = Math.PI / 2;
  clockG.add(rim);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 28), lib.felt('#fff8ee', 1, 1));
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.01;
  clockG.add(face);
  const clockHourHand = new THREE.Group();
  clockHourHand.position.z = 0.12;
  const hBar = lib.box(clockHourHand, '#3a2d3a', [0, 0.16, 0], [0.06, 0.34, 0.03], [1, 1]);
  hBar.castShadow = false;
  clockG.add(clockHourHand);
  const clockMinuteHand = new THREE.Group();
  clockMinuteHand.position.z = 0.14;
  const mBar = lib.box(clockMinuteHand, '#e03274', [0, 0.22, 0], [0.045, 0.46, 0.03], [1, 1]);
  mBar.castShadow = false;
  clockG.add(clockMinuteHand);

  // Forno de feltro (esquerda)
  const oven = new THREE.Group();
  oven.position.set(-7.2, 0, -1.55);
  group.add(oven);
  lib.box(oven, '#ff7d9d', [0, 1.45, 0], [3.2, 2.9, 2.2], [4, 4]);
  // Cavidade interna escura e luz quente
  const ovenCavity = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.75, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x3b2626, roughness: 0.9 }),
  );
  ovenCavity.position.set(0, 1.2, 0.26);
  oven.add(ovenCavity);
  const ovenGlowMat = lib.ovenGlow;
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.6), ovenGlowMat);
  glowPlane.position.set(0, 1.2, -0.52);
  oven.add(glowPlane);
  const ovenLight = new THREE.PointLight(0xffb347, 0, 7, 2);
  ovenLight.position.set(0, 1.35, 0.35);
  oven.add(ovenLight);

  // Grade deslizante do forno
  const ovenRack = new THREE.Group();
  ovenRack.position.set(0, 0.85, 0.1);
  for (let i = -3; i <= 3; i += 1) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.5), lib.metal);
    bar.position.x = i * 0.32;
    ovenRack.add(bar);
  }
  oven.add(ovenRack);

  // Porta do forno articulada na base
  const ovenDoorPivot = new THREE.Group();
  ovenDoorPivot.position.set(0, 0.35, 1.12);
  oven.add(ovenDoorPivot);
  lib.box(ovenDoorPivot, '#ffd23f', [0, 0.88, 0.06], [2.75, 1.76, 0.14], [3, 2]);
  const ovenWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.05), lib.glass);
  ovenWindow.position.set(0, 0.92, 0.14);
  ovenDoorPivot.add(ovenWindow);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 16), lib.metal);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.56, 0.25);
  ovenDoorPivot.add(handle);

  // Botões do forno + timer galinha/ovo no topo
  for (let i = 0; i < 4; i += 1) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 16), lib.felt('#454754', 1, 1));
    knob.rotation.x = Math.PI / 2;
    knob.position.set(-0.95 + i * 0.64, 2.58, 1.16);
    oven.add(knob);
  }
  const timerG = new THREE.Group();
  timerG.position.set(0.95, 3.22, 0.2);
  lib.ell(timerG, '#fff5e4', [0, 0, 0], [0.3, 0.36, 0.28], [0, 0, 0], [1, 1]);
  lib.ell(timerG, '#ff4f8b', [0, 0.36, 0], [0.1, 0.09, 0.06], [0, 0, 0], [1, 1]);
  const timerPointer = new THREE.Group();
  timerPointer.position.set(0, 0.02, 0.28);
  const tp = lib.box(timerPointer, '#e01b2e', [0, 0.11, 0], [0.05, 0.22, 0.03], [1, 1]);
  tp.castShadow = false;
  timerG.add(timerPointer);
  oven.add(timerG);

  // Fogão 2 bocas (direita traseira)
  const stove = new THREE.Group();
  stove.position.set(6.5, 0, -1.75);
  group.add(stove);
  lib.box(stove, '#fff4e3', [0, 0.42, 0], [4.2, 0.84, 2.2], [4, 2]);
  const stoveFlames: THREE.Mesh[] = [];
  [-1.05, 1.05].forEach((bx) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.08, 24), lib.darkMetal);
    burner.position.set(bx, 0.86, 0);
    stove.add(burner);
    const flameRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 24), lib.flame);
    flameRing.rotation.x = Math.PI / 2;
    flameRing.position.set(bx, 0.92, 0);
    flameRing.visible = false;
    stove.add(flameRing);
    stoveFlames.push(flameRing);
  });

  // Panela com tampa (boca esquerda)
  const potG = new THREE.Group();
  potG.position.set(-1.05, 0.9, 0);
  stove.add(potG);
  lib.cyl(potG, '#4aa8ff', [0, 0.48, 0], 0.62, 0.56, 0.92, 24);
  const potLid = lib.cyl(potG, '#2f6fc0', [0, 0.98, 0], 0.65, 0.65, 0.1, 24);
  lib.ell(potLid, '#ffd23f', [0, 0.12, 0], 0.12, [0, 0, 0], [1, 1]);

  // Chaleira (boca direita traseira)
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(1.1, 0.9, -0.35);
  stove.add(kettleGroup);
  lib.ell(kettleGroup, '#ff5e8a', [0, 0.42, 0], [0.5, 0.42, 0.5], [0, 0, 0], [2, 2]);
  lib.cyl(kettleGroup, '#ffd23f', [0, 0.82, 0], 0.22, 0.24, 0.12, 16);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.45, 12), lib.metal);
  spout.position.set(0.45, 0.55, 0);
  spout.rotation.z = -0.9;
  kettleGroup.add(spout);

  // Frigideira (boca direita frontal)
  const panGroup = new THREE.Group();
  panGroup.position.set(0.35, 0.95, 0.35);
  stove.add(panGroup);
  const panBody = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.58, 0.16, 24), lib.darkMetal);
  panBody.castShadow = true;
  panGroup.add(panBody);
  const panHandle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.14), lib.felt('#ff8a2b', 1, 1));
  panHandle.position.set(-0.95, 0.04, 0);
  panGroup.add(panHandle);

  // Geladeira de feltro (extrema direita)
  const fridge = new THREE.Group();
  fridge.position.set(9.8, 0, -1.7);
  group.add(fridge);
  lib.box(fridge, '#a6e4ff', [0, 2.35, 0], [2.4, 4.7, 2.1], [4, 5]);
  const fridgeInside = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 3.8, 1.5),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc }),
  );
  fridgeInside.position.set(0, 2.35, 0.22);
  fridge.add(fridgeInside);
  const fridgeLight = new THREE.PointLight(0xfff4d0, 0, 5, 2);
  fridgeLight.position.set(0, 3.2, 0.6);
  fridge.add(fridgeLight);

  const fridgeDoorPivot = new THREE.Group();
  fridgeDoorPivot.position.set(1.16, 2.35, 1.05);
  fridge.add(fridgeDoorPivot);
  lib.box(fridgeDoorPivot, '#7cd1fa', [-1.16, 0, 0.08], [2.36, 4.55, 0.18], [3, 5]);
  const fHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), lib.felt('#ffffff', 1, 1));
  fHandle.position.set(-2.0, 0.25, 0.28);
  fridgeDoorPivot.add(fHandle);

  // Pia pequena de feltro (extrema esquerda frente)
  const sink = new THREE.Group();
  sink.position.set(-9.2, 0.04, 2.8);
  group.add(sink);
  lib.box(sink, '#e3eef7', [0, 0.14, 0], [2.2, 0.28, 1.6], [2, 2]);
  lib.box(sink, '#94bed9', [0, 0.26, 0], [1.7, 0.1, 1.1], [2, 2]);
  const faucetPipe = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 10, 20, Math.PI), lib.metal);
  faucetPipe.position.set(0, 0.65, -0.45);
  faucetPipe.rotation.y = Math.PI / 2;
  sink.add(faucetPipe);
  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.55, 12), lib.metal);
  faucetStem.position.set(0, 0.42, -0.75);
  sink.add(faucetStem);

  // Lixinho para cascas de ovo
  const trash = new THREE.Group();
  trash.position.set(-5.6, 0, 3.1);
  group.add(trash);
  lib.cyl(trash, '#2fc27a', [0, 0.44, 0], 0.46, 0.36, 0.88, 20);
  lib.cyl(trash, '#229e61', [0, 0.9, 0], 0.5, 0.5, 0.09, 20);

  // Tábua de corte de madeira (direita-frente do polvo)
  const board = new THREE.Group();
  board.position.set(2.6, 0.06, 3.2);
  group.add(board);
  const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.25), lib.wood);
  boardMesh.castShadow = true;
  boardMesh.receiveShadow = true;
  board.add(boardMesh);

  // Balança de cozinha com ponteiro
  const scaleG = new THREE.Group();
  scaleG.position.set(-5.2, 0.02, 0.3);
  group.add(scaleG);
  lib.box(scaleG, '#ffd23f', [0, 0.28, 0], [1.1, 0.56, 0.9], [2, 2]);
  lib.cyl(scaleG, '#fff8ee', [0, 0.6, 0], 0.48, 0.48, 0.06, 20);
  const scaleDial = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: 0xfff8ee }));
  scaleDial.position.set(0, 0.28, 0.46);
  scaleG.add(scaleDial);
  const scaleNeedle = new THREE.Group();
  scaleNeedle.position.set(0, 0.28, 0.48);
  const sn = lib.box(scaleNeedle, '#e01b2e', [0, 0.08, 0], [0.03, 0.18, 0.02], [1, 1]);
  sn.castShadow = false;
  scaleG.add(scaleNeedle);

  // Livro de receitas com página que vira
  const bookGroup = new THREE.Group();
  bookGroup.position.set(-1.6, 0.08, 3.65);
  bookGroup.rotation.y = 0.22;
  group.add(bookGroup);
  lib.box(bookGroup, '#ff4f8b', [0, 0.06, 0], [1.65, 0.1, 1.15], [2, 2]);
  lib.box(bookGroup, '#fff8ee', [-0.39, 0.14, 0], [0.72, 0.06, 1.02], [1, 1]);
  lib.box(bookGroup, '#fff8ee', [0.39, 0.14, 0], [0.72, 0.06, 1.02], [1, 1]);
  const bookPageFlip = new THREE.Group();
  bookPageFlip.position.set(0, 0.17, 0);
  const page = lib.box(bookPageFlip, '#fffaf0', [0.35, 0.02, 0], [0.68, 0.03, 0.98], [1, 1]);
  page.castShadow = false;
  bookGroup.add(bookPageFlip);

  // Convidados Cupcakes com olhinhos que pulam!
  const cupcakes: CupcakeGuest[] = [];
  const cupCoords: [number, number, string, string][] = [
    [-7.1, 1.9, '#ffd23f', '#ff7eb0'],
    [-7.1, 3.4, '#4aa8ff', '#fff0d6'],
    [7.8, 3.85, '#ff8a2b', '#ff7eb0'],
    [6.4, 4.25, '#9a5bff', '#7ad0c4'],
    [8.9, 3.1, '#2fc27a', '#fff0d6'],
  ];
  cupCoords.forEach(([x, z, wrapper, icing], i) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0, z);
    group.add(cg);
    lib.cyl(cg, wrapper, [0, 0.28, 0], 0.48, 0.35, 0.56, 20);
    lib.ell(cg, icing, [0, 0.72, 0], [0.5, 0.26, 0.5], [0, 0, 0], [2, 2]);
    lib.ell(cg, icing, [0, 1.0, 0], [0.36, 0.22, 0.36], [0, 0, 0], [2, 2]);
    lib.ell(cg, '#ff7eb0', [0, 1.22, 0], [0.2, 0.18, 0.2], [0, 0, 0], [1, 1]);
    const cherry = lib.ell(cg, '#e01b2e', [0, 1.48, 0], 0.16, [0, 0, 0], [1, 1]);
    // Olhinhos fofos
    const leftEye = new THREE.Mesh(lib.unitSphere, lib.bead);
    leftEye.scale.set(0.055, 0.065, 0.04);
    leftEye.position.set(-0.14, 0.32, 0.42);
    cg.add(leftEye);
    const rightEye = new THREE.Mesh(lib.unitSphere, lib.bead);
    rightEye.scale.set(0.055, 0.065, 0.04);
    rightEye.position.set(0.14, 0.32, 0.42);
    cg.add(rightEye);

    const guest: CupcakeGuest = { group: cg, cherry, leftEye, rightEye, hop: 0, phase: i * 1.1 };
    cg.userData.cupcakeGuest = guest;
    cupcakes.push(guest);
  });

  // Base amarela da bandeja de cupcakes esquerda
  lib.box(group, '#ffd23f', [-7.1, 0.02, 2.65], [2.1, 0.08, 3.0], [3, 3]);

  // Placa de Intro que desce no começo do episódio
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(0, 9.5, 1.2);
  group.add(plaqueGroup);
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = 1024;
  plaqueCanvas.height = 260;
  const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTexture.colorSpace = THREE.SRGBColorSpace;
  lib.box(plaqueGroup, '#8d5d38', [0, 0, -0.09], [6.4, 1.75, 0.14], [3, 1]);
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.1, 1.52),
    new THREE.MeshBasicMaterial({ map: plaqueTexture }),
  );
  plaqueFace.position.z = 0.01;
  plaqueGroup.add(plaqueFace);
  // Cordinhas da placa
  const ropeL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.0, 8), lib.felt('#fff5df', 1, 1));
  ropeL.position.set(-2.3, 2.8, -0.05);
  plaqueGroup.add(ropeL);
  const ropeR = ropeL.clone();
  ropeR.position.x = 2.3;
  plaqueGroup.add(ropeR);

  const updateEpisodeProps = (ep: Episodio) => {
    drawChalkboard(chalkCanvas, chalkTexture, ep);
    drawPlaque(plaqueCanvas, plaqueTexture, ep);
    ingredientShelfMeshes.forEach((m) => {
      m.visible = false;
    });
    const maxItems = Math.min(ep.ingredientes.length, 6);
    for (let i = 0; i < maxItems; i += 1) {
      const id = ep.ingredientes[i];
      const mesh = ingredientShelfMeshes.get(id);
      if (mesh) {
        mesh.visible = true;
        const slotX = -3.4 + i * 1.45;
        mesh.position.set(slotX, 4.56, -3.12);
      }
    }
  };

  const updateSky = (luz: LuzDia) => {
    if (luz === 'manha') {
      skyMat.color.set(0x8be0ff);
      sunDisc.position.set(0.8, 0.65, 0.02);
      (sunDisc.material as THREE.MeshBasicMaterial).color.set(0xffe46b);
    } else if (luz === 'tarde') {
      skyMat.color.set(0xffb878);
      sunDisc.position.set(-0.75, 0.1, 0.02);
      (sunDisc.material as THREE.MeshBasicMaterial).color.set(0xff8c42);
    } else {
      skyMat.color.set(0x1f2854);
      sunDisc.position.set(-0.65, 0.62, 0.02);
      (sunDisc.material as THREE.MeshBasicMaterial).color.set(0xf5f0cf);
    }
  };

  return {
    group,
    ovenDoorPivot,
    ovenLight,
    ovenGlowMat,
    ovenRack,
    timerPointer,
    stoveFlames,
    potLid,
    kettleGroup,
    panGroup,
    fridgeDoorPivot,
    fridgeLight,
    clockMinuteHand,
    clockHourHand,
    skyMat,
    sunDisc,
    birdGroup,
    chalkTexture,
    chalkCanvas,
    plaqueGroup,
    plaqueTexture,
    plaqueCanvas,
    bookGroup,
    bookPageFlip,
    ingredientShelfMeshes,
    cupcakes,
    scaleNeedle,
    updateEpisodeProps,
    updateSky,
  };
}
