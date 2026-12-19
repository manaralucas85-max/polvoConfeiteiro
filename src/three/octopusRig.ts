import * as THREE from 'three';
import { FeltMaterialLibrary } from './feltMaterials';
import { MAPA_TENTACULOS, ALVOS_PONTA, GRIPS_CONFIG, OCTO_OFFSET_Z } from '../data/tentacles';
import type {
  ExpressaoBoca,
  ExpressaoOlhos,
  GripPose,
  TentacleId,
  TentacleMeta,
  ToucaPose,
  UtensilioId,
} from '../types/studio';

export interface TentacleRuntime {
  meta: TentacleMeta;
  root: THREE.Vector3;
  currentTip: THREE.Vector3;
  targetTip: THREE.Vector3;
  arch: number;
  targetArch: number;
  grip: GripPose;
  targetUtensilio: UtensilioId | null;
  activeUtensilio: UtensilioId | null;
  swapProgress: number; // 0 = no shelf/descida, 1 = firme na ponta
  luva: boolean;
  ritmo: number;
  tremor: number;
  oscilacao: number;
  segments: THREE.Mesh[];
  suctionCups: THREE.Mesh[];
  coilBeads: THREE.Mesh[];
  mittMesh: THREE.Group;
}

export interface OctopusRig {
  root: THREE.Group;
  body: THREE.Group;
  toque: THREE.Group;
  apronGroup: THREE.Group;
  apronMat: THREE.MeshPhysicalMaterial;
  apronStain: THREE.Mesh;
  flourSmudge: THREE.Group;
  tents: Record<TentacleId, TentacleRuntime>;
  utensils: Record<UtensilioId, THREE.Group>;
  setExpression: (olhos: ExpressaoOlhos, boca: ExpressaoBoca, bochechaCorada: boolean) => void;
  setToquePose: (pose: ToucaPose) => void;
  setApronColor: (hex: string) => void;
  setApronVisible: (visible: boolean) => void;
  setApronStain: (stained: boolean) => void;
  updateTentacles: (dt: number, elapsed: number, excite: number, reduceMotion: boolean) => void;
}

const SEGMENTS = 18;

function createHeartGeo(size = 0.22): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -size * 0.65);
  s.bezierCurveTo(-size, -size * 0.1, -size * 0.9, size * 0.75, 0, size * 0.35);
  s.bezierCurveTo(size * 0.9, size * 0.75, size, -size * 0.1, 0, -size * 0.65);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
  g.center();
  return g;
}

function buildUtensil(lib: FeltMaterialLibrary, id: UtensilioId): THREE.Group {
  const g = new THREE.Group();
  switch (id) {
    case 'batedor': {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.92, 16), lib.felt('#ff9f1c', 1, 1));
      h.position.y = 0.32;
      h.castShadow = true;
      g.add(h);
      for (let k = 0; k < 6; k += 1) {
        const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 6, 22), lib.metal);
        w.scale.y = 1.65;
        w.position.y = -0.62;
        w.rotation.y = (k / 6) * Math.PI;
        w.castShadow = true;
        g.add(w);
      }
      break;
    }
    case 'saco-confeitar': {
      const cg = new THREE.ConeGeometry(0.52, 1.85, 24);
      cg.rotateX(Math.PI);
      cg.translate(0, 0.15, 0);
      const cone = new THREE.Mesh(cg, lib.felt('#ffd23f', 3, 3));
      cone.castShadow = true;
      g.add(cone);
      lib.ell(g, '#ffd23f', [0, 1.12, 0], [0.52, 0.28, 0.52]);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 12), lib.metal);
      tip.rotation.x = Math.PI;
      tip.position.y = -0.86;
      g.add(tip);
      break;
    }
    case 'saco-fino': {
      const cg = new THREE.ConeGeometry(0.28, 1.4, 20);
      cg.rotateX(Math.PI);
      const cone = new THREE.Mesh(cg, lib.felt('#ffffff', 2, 2));
      cone.castShadow = true;
      g.add(cone);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 10), lib.metal);
      tip.rotation.x = Math.PI;
      tip.position.y = -0.78;
      g.add(tip);
      break;
    }
    case 'colher-pau': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.45, 14), lib.wood);
      handle.position.y = 0.05;
      handle.castShadow = true;
      g.add(handle);
      const bowl = new THREE.Mesh(lib.unitSphere, lib.wood);
      bowl.scale.set(0.28, 0.36, 0.12);
      bowl.position.y = -0.72;
      bowl.castShadow = true;
      g.add(bowl);
      break;
    }
    case 'colherzinha': {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.9, 12), lib.metal);
      g.add(h);
      const b = new THREE.Mesh(lib.unitSphere, lib.metal);
      b.scale.set(0.14, 0.2, 0.07);
      b.position.y = -0.5;
      g.add(b);
      break;
    }
    case 'espatula': {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 12), lib.felt('#ff5e8a', 1, 1));
      h.position.y = 0.2;
      g.add(h);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.045), lib.metal);
      blade.position.y = -0.6;
      blade.castShadow = true;
      g.add(blade);
      break;
    }
    case 'concha': {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.35, 12), lib.metal);
      h.position.y = 0.1;
      g.add(h);
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lib.metal);
      cup.position.set(0, -0.55, 0.2);
      g.add(cup);
      break;
    }
    case 'rolo-massa': {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.65, 20), lib.wood);
      barrel.rotation.z = Math.PI / 2;
      barrel.castShadow = true;
      g.add(barrel);
      const hL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 12), lib.felt('#ff5e8a', 1, 1));
      hL.rotation.z = Math.PI / 2;
      hL.position.x = -1.0;
      g.add(hL);
      const hR = hL.clone();
      hR.position.x = 1.0;
      g.add(hR);
      break;
    }
    case 'forminha-estrela': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 5), lib.felt('#ffd23f', 1, 1));
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      break;
    }
    case 'forminha-coracao': {
      const heart = new THREE.Mesh(createHeartGeo(0.32), lib.felt('#ff4f8b', 1, 1));
      heart.rotation.x = Math.PI / 2;
      g.add(heart);
      break;
    }
    case 'faca-feltro': {
      lib.box(g, '#ff8a2b', [0, 0.35, 0], [0.16, 0.65, 0.14], [1, 1]);
      // Lâmina redonda de feltro (sem fio de verdade!)
      lib.box(g, '#cfd6df', [0, -0.4, 0], [0.26, 0.85, 0.08], [1, 1]);
      lib.ell(g, '#cfd6df', [0, -0.82, 0], [0.13, 0.14, 0.04], [0, 0, 0], [1, 1]);
      break;
    }
    case 'ralador': {
      lib.box(g, '#cfd6df', [0, 0, 0], [0.58, 0.92, 0.36], [2, 2]);
      lib.box(g, '#ff5e8a', [0, 0.52, 0], [0.32, 0.14, 0.12], [1, 1]);
      break;
    }
    case 'pano': {
      lib.box(g, '#4aa8ff', [0, -0.1, 0], [0.75, 0.1, 0.55], [2, 2]);
      lib.box(g, '#ffffff', [0, -0.09, 0.14], [0.75, 0.11, 0.1], [1, 1]);
      break;
    }
    case 'forma-bolo': {
      lib.cyl(g, '#cfd6df', [0, 0.25, 0], 1.15, 1.05, 0.55, 24);
      lib.ell(g, '#f0c080', [0, 0.45, 0], [1.05, 0.24, 1.05], [0, 0, 0], [2, 2]);
      break;
    }
    case 'prato-bolo': {
      lib.cyl(g, '#fff8ee', [0, 0.1, 0], 1.35, 1.28, 0.16, 28);
      lib.cyl(g, '#fff0d8', [0, -0.22, 0], 0.36, 0.55, 0.52, 20);
      break;
    }
    case 'ingrediente-na-mao': {
      lib.box(g, '#fff7ea', [0, 0, 0], [0.5, 0.65, 0.32], [2, 2]);
      lib.box(g, '#ff5e8a', [0, 0, 0.17], [0.38, 0.28, 0.04], [1, 1]);
      break;
    }
  }
  g.visible = false;
  return g;
}

const _p = new THREE.Vector3();
const _d = new THREE.Vector3();
const _w = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _targetTmp = new THREE.Vector3();
const _shelfOrigin = new THREE.Vector3(0, 4.9, -2.5);

export function buildOctopusRig(lib: FeltMaterialLibrary): OctopusRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.z = OCTO_OFFSET_Z;
  root.add(body);

  const PUR = '#8e3fd0';
  // Corpo de feltro em 2 camadas + pintinhas
  lib.ell(body, PUR, [0, 2.3, -0.3], [1.55, 1.7, 1.4]);
  lib.ell(body, PUR, [0, 3.0, -0.4], [1.3, 1.4, 1.2]);
  for (const [x, y, z, r] of [
    [-0.92, 3.3, 0.38, 0.16],
    [0.82, 3.0, 0.6, 0.2],
    [0.2, 3.6, 0.32, 0.14],
    [-0.42, 2.9, 0.9, 0.12],
  ]) {
    lib.ell(body, '#b57bec', [x, y, z], r);
  }

  // Olhos expressivos intercambiáveis
  const scleraMeshes: THREE.Mesh[] = [];
  const pupilMeshes: THREE.Mesh[] = [];
  const highlightMeshes: THREE.Mesh[] = [];
  const happyArcs: THREE.Mesh[] = [];
  const heartEyes: THREE.Mesh[] = [];
  const sleepyLids: THREE.Mesh[] = [];
  const cheekMeshes: THREE.Mesh[] = [];
  const heartGeo = createHeartGeo(0.24);

  for (const s of [-1, 1]) {
    const sclera = lib.ell(body, '#ffffff', [s * 0.58, 2.55, 0.98], [0.36, 0.4, 0.28], [0, 0, 0], [2, 2]);
    scleraMeshes.push(sclera);

    const pupil = new THREE.Mesh(lib.unitSphere, lib.bead);
    pupil.scale.set(0.17, 0.2, 0.1);
    pupil.position.set(s * 0.58, 2.5, 1.2);
    pupil.castShadow = true;
    body.add(pupil);
    pupilMeshes.push(pupil);

    const hl = new THREE.Mesh(lib.unitSphere, lib.eyeHighlight);
    hl.scale.setScalar(0.055);
    hl.position.set(s * 0.58 + 0.06, 2.6, 1.28);
    body.add(hl);
    highlightMeshes.push(hl);

    // Olho feliz fechado (arco)
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.05, 8, 20, Math.PI),
      lib.felt('#2c1038', 1, 1),
    );
    arc.position.set(s * 0.58, 2.5, 1.18);
    arc.visible = false;
    body.add(arc);
    happyArcs.push(arc);

    // Olho de coração
    const heart = new THREE.Mesh(heartGeo, lib.felt('#ff2e6e', 1, 1));
    heart.position.set(s * 0.58, 2.55, 1.2);
    heart.visible = false;
    body.add(heart);
    heartEyes.push(heart);

    // Pálpebra sonolenta
    const lid = lib.ell(body, PUR, [s * 0.58, 2.7, 1.14], [0.34, 0.22, 0.14], [0, 0, 0], [1, 1]);
    lid.visible = false;
    sleepyLids.push(lid);

    // Bochechas
    const cheek = lib.ell(body, '#ff7aa8', [s * 0.98, 2.02, 0.76], [0.22, 0.15, 0.07], [0, s * 0.62, 0], [1, 1]);
    cheekMeshes.push(cheek);
  }

  // Bocas expressivas
  const mouthSmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.05, 10, 24, Math.PI),
    lib.felt('#5a1a6e', 2, 1),
  );
  mouthSmile.rotation.z = Math.PI;
  mouthSmile.position.set(0, 2.2, 1.06);
  body.add(mouthSmile);

  const mouthOpen = lib.ell(body, '#5a1a6e', [0, 2.06, 1.12], [0.26, 0.22, 0.1], [0, 0, 0], [1, 1]);
  mouthOpen.visible = false;

  const mouthO = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 10, 20), lib.felt('#5a1a6e', 1, 1));
  mouthO.position.set(0, 2.06, 1.14);
  mouthO.visible = false;
  body.add(mouthO);

  const tongue = lib.ell(body, '#ff5e8a', [0, 1.93, 1.2], [0.14, 0.18, 0.06], [0.25, 0, 0], [1, 1]);
  tongue.visible = false;

  // Manchinha de farinha na cara (para bagunca!)
  const flourSmudge = new THREE.Group();
  flourSmudge.visible = false;
  lib.ell(flourSmudge, '#ffffff', [-0.45, 2.28, 1.14], [0.22, 0.16, 0.04], [0, 0, 0.2], [1, 1]);
  lib.ell(flourSmudge, '#ffffff', [0.52, 2.75, 1.08], [0.18, 0.12, 0.04], [0, 0, -0.3], [1, 1]);
  body.add(flourSmudge);

  // Touca de confeiteiro
  const toque = new THREE.Group();
  toque.position.set(0, 0, -0.2);
  body.add(toque);
  lib.cyl(toque, '#ffffff', [0, 4.35, 0], 1.0, 1.0, 0.55);
  lib.cyl(toque, '#ff4f8b', [0, 4.12, 0], 1.02, 1.02, 0.1);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    lib.ell(toque, '#ffffff', [Math.cos(a) * 0.62, 5.0, Math.sin(a) * 0.62], 0.5);
  }
  lib.ell(toque, '#ffffff', [0, 5.35, 0], 0.62);
  lib.ell(toque, '#ffffff', [0, 5.0, 0], 0.62);
  const toqueFlour = lib.ell(toque, '#ffffff', [0.35, 5.42, 0.45], [0.34, 0.16, 0.24], [0, 0, -0.2], [1, 1]);
  toqueFlour.visible = false;

  // Avental (muda de cor por episódio + mancha opcional!)
  const apronGroup = new THREE.Group();
  body.add(apronGroup);
  const apronMat = lib.felt('#ff4f8b', 4, 4).clone();
  const apronBib = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.08, 0.16), apronMat);
  apronBib.position.set(0, 1.24, 1.12);
  apronBib.rotation.x = -0.18;
  apronBib.castShadow = true;
  apronGroup.add(apronBib);
  const apronStrapL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.12), apronMat);
  apronStrapL.position.set(-0.56, 1.88, 0.96);
  apronStrapL.rotation.z = -0.22;
  apronGroup.add(apronStrapL);
  const apronStrapR = apronStrapL.clone();
  apronStrapR.position.x = 0.56;
  apronStrapR.rotation.z = 0.22;
  apronGroup.add(apronStrapR);
  // Bolsinho branco do avental
  lib.box(apronGroup, '#fff8ee', [0, 1.08, 1.24], [0.76, 0.42, 0.05], [2, 2]);
  // Mancha de bagunça
  const apronStain = lib.ell(apronGroup, '#ffffff', [-0.24, 1.38, 1.24], [0.22, 0.18, 0.04], [0, 0, 0.4], [1, 1]);
  apronStain.visible = false;

  // Pool de utensílios
  const utensils = {} as Record<UtensilioId, THREE.Group>;
  const allUtensilIds: UtensilioId[] = [
    'batedor', 'saco-confeitar', 'saco-fino', 'colher-pau', 'colherzinha', 'espatula',
    'concha', 'rolo-massa', 'forminha-estrela', 'forminha-coracao', 'faca-feltro',
    'ralador', 'pano', 'forma-bolo', 'prato-bolo', 'ingrediente-na-mao',
  ];
  allUtensilIds.forEach((id) => {
    const u = buildUtensil(lib, id);
    root.add(u);
    utensils[id] = u;
  });

  // Tentáculos articulados com mapa explícito
  const tents = {} as Record<TentacleId, TentacleRuntime>;
  MAPA_TENTACULOS.forEach((meta) => {
    const segments: THREE.Mesh[] = [];
    for (let k = 0; k < SEGMENTS; k += 1) {
      const m = new THREE.Mesh(lib.unitSphere, lib.felt(PUR, 3, 3));
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
      segments.push(m);
    }
    const suctionCups: THREE.Mesh[] = [];
    for (let k = 2; k < SEGMENTS - 1; k += 2) {
      const d = new THREE.Mesh(lib.unitSphere, lib.felt('#ffb3d9', 1, 1));
      root.add(d);
      suctionCups.push(d);
    }
    // Volta de esferas menores para grip "enrolar" no cabo do utensílio
    const coilBeads: THREE.Mesh[] = [];
    for (let c = 0; c < 6; c += 1) {
      const b = new THREE.Mesh(lib.unitSphere, lib.felt(PUR, 2, 2));
      b.visible = false;
      root.add(b);
      coilBeads.push(b);
    }
    // Luva de forno de feltro (entra/sai na ponta quando vai ao forno)
    const mittMesh = new THREE.Group();
    lib.ell(mittMesh, '#e63946', [0, 0, 0], [0.28, 0.34, 0.2], [0, 0, 0], [2, 2]);
    lib.ell(mittMesh, '#e63946', [0.24, 0.04, 0], [0.14, 0.16, 0.14], [0, 0, -0.5], [1, 1]);
    lib.box(mittMesh, '#ffd23f', [0, 0.28, 0], [0.46, 0.12, 0.32], [1, 1]);
    mittMesh.visible = false;
    root.add(mittMesh);

    const def = ALVOS_PONTA[meta.defaultTarget];
    tents[meta.id] = {
      meta,
      root: new THREE.Vector3(...meta.root),
      currentTip: new THREE.Vector3(...def),
      targetTip: new THREE.Vector3(...def),
      arch: meta.defaultArch,
      targetArch: meta.defaultArch,
      grip: 'nenhum',
      targetUtensilio: meta.id === 'T0' ? 'batedor' : meta.id === 'T1' ? 'saco-confeitar' : null,
      activeUtensilio: meta.id === 'T0' ? 'batedor' : meta.id === 'T1' ? 'saco-confeitar' : null,
      swapProgress: 1,
      luva: false,
      ritmo: 1,
      tremor: 0,
      oscilacao: 0.4,
      segments,
      suctionCups,
      coilBeads,
      mittMesh,
    };
  });

  let currentEyes: ExpressaoOlhos = 'normal';
  let currentToque: ToucaPose = 'normal';

  const setExpression = (olhos: ExpressaoOlhos, boca: ExpressaoBoca, bochechaCorada: boolean) => {
    currentEyes = olhos;
    for (let i = 0; i < 2; i += 1) {
      const isLeft = i === 0;
      const winking = olhos === 'piscando' && isLeft;
      const showNormal = olhos === 'normal' || olhos === 'arregalado' || olhos === 'tonto' || (olhos === 'piscando' && !isLeft) || olhos === 'sonolento';
      scleraMeshes[i].visible = showNormal;
      pupilMeshes[i].visible = showNormal;
      highlightMeshes[i].visible = showNormal;
      happyArcs[i].visible = olhos === 'feliz' || winking;
      heartEyes[i].visible = olhos === 'coracao';
      sleepyLids[i].visible = olhos === 'sonolento';

      if (olhos === 'arregalado') {
        scleraMeshes[i].scale.set(0.42, 0.46, 0.3);
        pupilMeshes[i].scale.set(0.21, 0.24, 0.11);
      } else {
        scleraMeshes[i].scale.set(0.36, 0.4, 0.28);
        pupilMeshes[i].scale.set(0.17, 0.2, 0.1);
      }

      const cheekMat = cheekMeshes[i].material as THREE.MeshPhysicalMaterial;
      cheekMat.color.set(bochechaCorada ? '#ff4275' : '#ff7aa8').multiplyScalar(1.28);
    }

    mouthSmile.visible = boca === 'sorriso' || boca === 'provando';
    mouthOpen.visible = boca === 'aberto' || boca === 'mastigando';
    mouthO.visible = boca === 'surpresa';
    tongue.visible = boca === 'provando';
  };

  const setToquePose = (pose: ToucaPose) => {
    currentToque = pose;
    toqueFlour.visible = pose === 'farinha' || pose === 'torta';
    flourSmudge.visible = pose === 'farinha' || pose === 'torta';
  };

  const setApronColor = (hex: string) => {
    const col = new THREE.Color(hex);
    col.offsetHSL(0, 0.14, 0.01);
    apronMat.color.copy(col).multiplyScalar(1.48);
    apronMat.sheenColor.copy(col).lerp(new THREE.Color(1, 1, 1), 0.42);
  };

  const setApronVisible = (visible: boolean) => {
    apronGroup.visible = visible;
  };

  const setApronStain = (stained: boolean) => {
    apronStain.visible = stained;
  };

  const updateTentacles = (dt: number, elapsed: number, excite: number, reduceMotion: boolean) => {
    const s = reduceMotion ? 0 : 1;
    const damp = 1 - Math.exp(-dt * 5.2);

    // Animação sutil do corpo e touca
    body.position.y = Math.sin(elapsed * 2.1) * 0.06 * s + Math.abs(Math.sin(elapsed * 9)) * 0.14 * excite * s;
    body.rotation.z = Math.sin(elapsed * 0.9) * 0.03 * s + Math.sin(elapsed * 7) * 0.05 * excite * s;

    // Olhos tontos giram!
    if (currentEyes === 'tonto') {
      for (let i = 0; i < 2; i += 1) {
        const sign = i === 0 ? -1 : 1;
        pupilMeshes[i].position.x = sign * 0.58 + Math.cos(elapsed * 7 + i) * 0.09;
        pupilMeshes[i].position.y = 2.5 + Math.sin(elapsed * 7 + i) * 0.09;
      }
    } else {
      for (let i = 0; i < 2; i += 1) {
        const sign = i === 0 ? -1 : 1;
        pupilMeshes[i].position.x = sign * 0.58;
        pupilMeshes[i].position.y = 2.5;
      }
    }

    // Pose da touca
    if (currentToque === 'torta') {
      toque.rotation.z = THREE.MathUtils.damp(toque.rotation.z, 0.34, 6, dt);
      toque.position.y = THREE.MathUtils.damp(toque.position.y, -0.08, 6, dt);
    } else if (currentToque === 'pendurada') {
      toque.rotation.z = THREE.MathUtils.damp(toque.rotation.z, -0.78, 4, dt);
      toque.position.y = THREE.MathUtils.damp(toque.position.y, -0.35, 4, dt);
    } else if (currentToque === 'pulando') {
      toque.rotation.z = Math.sin(elapsed * 8) * 0.12 * s;
      toque.position.y = Math.abs(Math.sin(elapsed * 8)) * 0.24 * s;
    } else {
      toque.rotation.z = THREE.MathUtils.damp(toque.rotation.z, Math.sin(elapsed * 1.8) * 0.045 * s, 6, dt);
      toque.position.y = THREE.MathUtils.damp(toque.position.y, 0, 6, dt);
    }

    // Limpa visibilidade dos utensílios antes de posicionar os ativos
    Object.values(utensils).forEach((u) => {
      u.visible = false;
    });

    MAPA_TENTACULOS.forEach((meta) => {
      const q = tents[meta.id];
      // Interpola alvo da ponta suavemente (nunca teleporta)
      q.currentTip.lerp(q.targetTip, damp);
      q.arch = THREE.MathUtils.damp(q.arch, q.targetArch, 5, dt);

      // Troca suave de utensílio (desce/sobe voando da prateleira)
      if (q.activeUtensilio !== q.targetUtensilio) {
        q.swapProgress -= dt * 3.4;
        if (q.swapProgress <= 0) {
          q.activeUtensilio = q.targetUtensilio;
          q.swapProgress = 0;
        }
      } else if (q.activeUtensilio !== null) {
        q.swapProgress = Math.min(1, q.swapProgress + dt * 3.2);
      }

      _targetTmp.copy(q.currentTip);

      // Movimento rítmico por função + exagero visual para vídeo kids
      const spd = q.ritmo * (1 + excite * 0.9);
      if (q.activeUtensilio === 'batedor' || q.activeUtensilio === 'colher-pau') {
        _targetTmp.x += Math.cos(elapsed * 6.5 * spd) * 0.42 * s;
        _targetTmp.z += Math.sin(elapsed * 6.5 * spd) * 0.36 * s;
      } else if (q.activeUtensilio === 'saco-confeitar' || q.activeUtensilio === 'saco-fino') {
        _targetTmp.x += Math.sin(elapsed * 2.8 * spd) * 0.55 * s;
        _targetTmp.z += Math.cos(elapsed * 2.8 * spd) * 0.4 * s;
        _targetTmp.y += Math.sin(elapsed * 5.6 * spd) * 0.14 * s;
      } else if (q.activeUtensilio === 'rolo-massa') {
        _targetTmp.z += Math.sin(elapsed * 4.5 * spd) * 0.5 * s;
      } else if (q.activeUtensilio === 'pano') {
        _targetTmp.x += Math.sin(elapsed * 5.0 * spd) * 0.72 * s;
        _targetTmp.z += Math.cos(elapsed * 2.5 * spd) * 0.28 * s;
      } else if (meta.idleMode === 'batidinha') {
        // Tentáculo livre nunca fica morto: batidinha no balcão no ritmo da música!
        _targetTmp.y += Math.abs(Math.sin(elapsed * 4.2 + meta.index * 1.1)) * 0.18 * (1 + q.oscilacao * 0.45) * s;
      } else if (meta.idleMode === 'balanco') {
        _targetTmp.x += Math.sin(elapsed * 2.2 + meta.index) * 0.24 * s;
        _targetTmp.y += Math.cos(elapsed * 2.8 + meta.index) * 0.12 * s;
      } else if (meta.idleMode === 'touca') {
        _targetTmp.x += Math.sin(elapsed * 3.1) * 0.15 * s;
      }

      if (q.tremor > 0 && s > 0) {
        _targetTmp.x += Math.sin(elapsed * 8.5 + meta.index) * q.tremor * 0.28;
        _targetTmp.y += Math.cos(elapsed * 9.5 + meta.index) * q.tremor * 0.2;
      }

      _d.copy(_targetTmp).sub(q.root);
      _w.crossVectors(_up, _d).normalize();
      if (_w.lengthSq() < 0.001) _w.set(1, 0, 0);

      let tipPos = q.currentTip;
      const sideBend =
        meta.id === 'T7' ? -0.38 : meta.id === 'T6' ? 0.38 : meta.id === 'T3' ? -0.22 : 0;
      const bowlX = -3.6;
      const bowlZ = 1.95;
      const bowlSafeR = 1.65;
      for (let m = 0; m < SEGMENTS; m += 1) {
        const u = m / (SEGMENTS - 1);
        _p.copy(q.root).addScaledVector(_d, u);
        _p.y += Math.sin(u * Math.PI) * q.arch;
        if (sideBend !== 0) {
          _p.x += Math.sin(u * Math.PI) * sideBend;
          _p.z -= Math.sin(u * Math.PI) * Math.abs(sideBend) * 0.3;
        }
        const sway = Math.sin(elapsed * 2.1 + meta.index * 1.4 - u * 4.5);
        _p.addScaledVector(_w, sway * (0.1 + q.oscilacao * 0.05) * u * (1 - u * 0.35) * (1 + excite * 0.65) * s);

        // Grip "pinça": pontinha fina dobrada
        if (q.grip === 'pinca' && u > 0.8) {
          _p.y -= (u - 0.8) * 0.48;
        }
        const radius = 0.35 * Math.pow(1 - u * 0.82, 1.08) + (q.grip === 'pinca' ? 0.035 : 0.055);
        _p.y = Math.max(_p.y, radius * 0.92);

        // Desvio suave ao redor da tigela (sem tremer na borda)
        if (meta.id !== 'T0' && _p.y < 1.55) {
          const dx = _p.x - bowlX;
          const dz = _p.z - bowlZ;
          const dist = Math.sqrt(dx * dx + dz * dz) || 0.001;
          if (dist < bowlSafeR) {
            const k = (bowlSafeR - dist) / bowlSafeR;
            const smoothPush = k * k * bowlSafeR * 1.4;
            _p.x += (dx / dist) * smoothPush;
            _p.z += (dz / dist) * smoothPush;
          }
        }

        q.segments[m].position.copy(_p);
        q.segments[m].scale.setScalar(radius);
        if (m === SEGMENTS - 1) {
          tipPos = _p;
        }
      }

      // Ventosas acompanham a cadeia em qualquer pose
      q.suctionCups.forEach((cup, j) => {
        const seg = q.segments[2 + j * 2];
        cup.position.copy(seg.position);
        cup.position.y -= seg.scale.x * 0.54;
        cup.position.z += seg.scale.x * 0.35;
        cup.scale.setScalar(seg.scale.x * 0.28);
      });

      // Grip "enrolar": volta de esferas menores ao redor do cabo do utensílio
      const gripCfg = GRIPS_CONFIG[q.grip];
      const showCoil = Boolean(q.activeUtensilio && gripCfg.enrolarVolta && q.swapProgress > 0.65);
      q.coilBeads.forEach((bead, j) => {
        bead.visible = showCoil;
        if (showCoil) {
          const ang = (j / q.coilBeads.length) * Math.PI * 1.85;
          bead.position.set(
            tipPos.x + Math.cos(ang) * 0.14,
            tipPos.y + 0.06 + j * 0.025,
            tipPos.z + Math.sin(ang) * 0.14,
          );
          bead.scale.setScalar(0.065);
        }
      });

      // Luva de forno de feltro na ponta
      q.mittMesh.visible = q.luva;
      if (q.luva) {
        q.mittMesh.position.copy(tipPos);
        q.mittMesh.rotation.z = Math.sin(elapsed * 3 + meta.index) * 0.08;
      }

      // Posiciona utensílio ativo com interpolação de troca (sem teleporte!)
      if (q.activeUtensilio) {
        const uMesh = utensils[q.activeUtensilio];
        uMesh.visible = true;
        const swapT = q.swapProgress;
        uMesh.position.lerpVectors(_shelfOrigin, tipPos, swapT);
        uMesh.position.x += gripCfg.offsetPos[0];
        uMesh.position.y += gripCfg.offsetPos[1];
        uMesh.position.z += gripCfg.offsetPos[2];
        uMesh.rotation.set(
          gripCfg.offsetRot[0],
          gripCfg.offsetRot[1],
          gripCfg.offsetRot[2] + Math.sin(elapsed * 3.8 * spd + meta.index) * 0.07,
        );
      }
    });
  };

  return {
    root,
    body,
    toque,
    apronGroup,
    apronMat,
    apronStain,
    flourSmudge,
    tents,
    utensils,
    setExpression,
    setToquePose,
    setApronColor,
    setApronVisible,
    setApronStain,
    updateTentacles,
  };
}
