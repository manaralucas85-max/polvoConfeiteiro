import * as THREE from 'three';
import { FeltMaterialLibrary } from './feltMaterials';
import type { ItemId, ReceitaTipo } from '../types/studio';
import { INGREDIENTES_INFO } from '../data/episodes';

export interface ParticleSlot {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  kind: 'steam' | 'flour' | 'sprinkle' | 'drop' | 'spark' | 'aroma';
}

export interface FoodAndParticlesRefs {
  group: THREE.Group;
  bowlGroup: THREE.Group;
  batterMesh: THREE.Mesh;
  batterMat: THREE.MeshPhysicalMaterial;
  cakeGroup: THREE.Group;
  frostingBeads: THREE.Mesh[];
  cherryMeshes: THREE.Mesh[];
  candleGroup: THREE.Group;
  candleFlames: THREE.Mesh[];
  eggGroup: THREE.Group;
  eggLeft: THREE.Mesh;
  eggRight: THREE.Mesh;
  eggYolk: THREE.Mesh;
  doughGroup: THREE.Group;
  doughMesh: THREE.Mesh;
  pancakeMesh: THREE.Mesh;
  cupcakeTrayGroup: THREE.Group;
  cupcakeTrayFills: THREE.Mesh[];
  pizzaGroup: THREE.Group;
  pizzaSauce: THREE.Mesh;
  pizzaCheese: THREE.Mesh;
  cookiesGroup: THREE.Group;
  cookieItems: THREE.Mesh[];
  spawn: (
    kind: ParticleSlot['kind'],
    origin: THREE.Vector3,
    count: number,
    colorHex?: string,
  ) => void;
  updateParticles: (dt: number, elapsed: number) => void;
  configureForRecipe: (tipo: ReceitaTipo, massaCor: string, coberturaCor: string) => void;
  setProgressVisuals: (
    massaProgress: number,
    fornoProgress: number,
    confeitarProgress: number,
    decorarCount: number,
  ) => void;
  animateEggCrack: (phase: number, active: boolean) => void;
  animatePancakeFlip: (phase: number, active: boolean) => void;
}

const PARTICLE_POOL = 96;

export function buildFoodAndParticles(lib: FeltMaterialLibrary): FoodAndParticlesRefs {
  const group = new THREE.Group();

  // Tigela azul de feltro + massa dinâmica
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-3.6, 0, 1.95);
  group.add(bowlGroup);
  const bShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 32, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    lib.felt('#4a8fe8', 5, 3),
  );
  bShell.position.y = 1.3;
  bShell.castShadow = true;
  bShell.receiveShadow = true;
  bowlGroup.add(bShell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.075, 10, 36), lib.felt('#2f6fc0', 3, 1));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.3;
  bowlGroup.add(rim);
  const batterMat = lib.felt('#ffd0e4', 2, 2).clone();
  const batterMesh = new THREE.Mesh(lib.unitSphere, batterMat);
  batterMesh.position.set(0, 1.0, 0);
  batterMesh.scale.set(1.12, 0.14, 1.12);
  bowlGroup.add(batterMesh);

  // Bolo de 3 andares (estreia & bolos)
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(4.95, 0, 1.65);
  group.add(cakeGroup);
  const tiers: [number, number, string][] = [
    [1.35, 0.9, '#f0357a'],
    [1.0, 0.8, '#fff0d6'],
    [0.7, 0.7, '#4ac8d6'],
  ];
  let ty = 0;
  const frostingBeads: THREE.Mesh[] = [];
  tiers.forEach(([r, h, col], i) => {
    lib.cyl(cakeGroup, col, [0, ty + h / 2, 0], r, r, h, 28);
    const top = ty + h;
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2;
      const bead = lib.ell(
        cakeGroup,
        i === 1 ? '#ff5e8a' : '#ffffff',
        [Math.cos(a) * r * 0.94, top - 0.02, Math.sin(a) * r * 0.94],
        0.15 + (k % 2) * 0.04,
        [0, 0, 0],
        [1, 1],
      );
      frostingBeads.push(bead);
    }
    ty = top;
  });

  // Cerejas/Morangos contáveis no topo
  const cherryMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i += 1) {
    const pos: [number, number, number] =
      i === 0
        ? [0, ty + 0.24, 0]
        : [Math.cos(((i - 1) / 5) * Math.PI * 2) * 0.44, ty + 0.16, Math.sin(((i - 1) / 5) * Math.PI * 2) * 0.44];
    const ch = lib.ell(cakeGroup, '#e01b2e', pos, i === 0 ? 0.24 : 0.17, [0, 0, 0], [1, 1]);
    ch.visible = i === 0;
    cherryMeshes.push(ch);
  }

  // Velinhas de aniversário que acendem no final!
  const candleGroup = new THREE.Group();
  candleGroup.position.y = ty;
  const candleFlames: THREE.Mesh[] = [];
  for (const ang of [0, 2.1, 4.2]) {
    const cx = Math.cos(ang) * 0.34;
    const cz = Math.sin(ang) * 0.34;
    lib.cyl(candleGroup, '#ffd23f', [cx, 0.3, cz], 0.05, 0.05, 0.56, 12);
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.24, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd147 }),
    );
    fl.position.set(cx, 0.68, cz);
    candleGroup.add(fl);
    candleFlames.push(fl);
  }
  candleGroup.visible = false;
  cakeGroup.add(candleGroup);

  // Ovo animado para quebrar-ovo
  const eggGroup = new THREE.Group();
  eggGroup.position.set(-3.6, 2.3, 1.95);
  eggGroup.visible = false;
  group.add(eggGroup);
  const eggLeft = lib.ell(eggGroup, '#fff6e6', [-0.08, 0, 0], [0.22, 0.28, 0.22], [0, 0, 0.2], [1, 1]);
  const eggRight = lib.ell(eggGroup, '#fff6e6', [0.08, 0, 0], [0.22, 0.28, 0.22], [0, 0, -0.2], [1, 1]);
  const eggYolk = lib.ell(eggGroup, '#ffcc33', [0, -0.2, 0], 0.14, [0, 0, 0], [1, 1]);

  // Massa na bancada (amassar / abrir-massa / cortar-forminha)
  const doughGroup = new THREE.Group();
  doughGroup.position.set(-0.2, 0.14, 3.3);
  doughGroup.visible = false;
  group.add(doughGroup);
  const doughMesh = lib.ell(doughGroup, '#f0c98d', [0, 0, 0], [0.95, 0.28, 0.78], [0, 0, 0], [2, 2]);

  // Pizza de feltro
  const pizzaGroup = new THREE.Group();
  pizzaGroup.position.set(-0.2, 0.08, 3.3);
  pizzaGroup.visible = false;
  group.add(pizzaGroup);
  lib.cyl(pizzaGroup, '#f3d4a0', [0, 0.08, 0], 1.45, 1.4, 0.14, 28);
  const pizzaSauce = lib.cyl(pizzaGroup, '#d93829', [0, 0.17, 0], 1.22, 1.22, 0.05, 28);
  const pizzaCheese = lib.cyl(pizzaGroup, '#ffd94a', [0, 0.21, 0], 1.12, 1.12, 0.04, 28);

  // Forma de cupcake (12 cavidades)
  const cupcakeTrayGroup = new THREE.Group();
  cupcakeTrayGroup.position.set(4.8, 0.04, 1.85);
  cupcakeTrayGroup.visible = false;
  group.add(cupcakeTrayGroup);
  lib.box(cupcakeTrayGroup, '#cfd6df', [0, 0.12, 0], [3.1, 0.24, 2.3], [3, 2]);
  const cupcakeTrayFills: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const fx = -1.05 + c * 0.7;
      const fz = -0.68 + r * 0.68;
      lib.cyl(cupcakeTrayGroup, '#ff7eb0', [fx, 0.28, fz], 0.24, 0.19, 0.22, 14);
      const fill = lib.ell(cupcakeTrayGroup, '#ffe3a8', [fx, 0.44, fz], [0.22, 0.16, 0.22], [0, 0, 0], [1, 1]);
      fill.visible = false;
      cupcakeTrayFills.push(fill);
    }
  }

  // Biscoitos de estrela e coração
  const cookiesGroup = new THREE.Group();
  cookiesGroup.position.set(4.8, 0.05, 1.85);
  cookiesGroup.visible = false;
  group.add(cookiesGroup);
  lib.box(cookiesGroup, '#cfd6df', [0, 0.05, 0], [3.0, 0.1, 2.2], [3, 2]);
  const cookieItems: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i += 1) {
    const cx = -0.85 + (i % 3) * 0.85;
    const cz = -0.45 + Math.floor(i / 3) * 0.9;
    const ck = lib.ell(cookiesGroup, i % 2 === 0 ? '#f0c98d' : '#ffcf70', [cx, 0.18, cz], [0.32, 0.1, 0.32], [0, 0, 0], [1, 1]);
    cookieItems.push(ck);
  }

  // Panqueca voadora
  const pancakeMesh = lib.cyl(group, '#f7d894', [6.85, 1.08, -1.4], 0.56, 0.54, 0.12, 24);
  pancakeMesh.visible = false;

  // Pool de partículas de feltro (vapor, farinha, granulado, aroma/cheirinho, brilho!)
  const particlePool: ParticleSlot[] = [];
  for (let i = 0; i < PARTICLE_POOL; i += 1) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(lib.unitSphere, mat);
    m.visible = false;
    group.add(m);
    particlePool.push({
      mesh: m,
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 1,
      kind: 'steam',
    });
  }

  const spawn = (
    kind: ParticleSlot['kind'],
    origin: THREE.Vector3,
    count: number,
    colorHex?: string,
  ) => {
    let spawned = 0;
    for (let i = 0; i < particlePool.length && spawned < count; i += 1) {
      const slot = particlePool[i];
      if (slot.life <= 0) {
        slot.kind = kind;
        slot.life = kind === 'aroma' ? 2.4 : kind === 'steam' ? 1.8 : 1.1;
        slot.maxLife = slot.life;
        slot.mesh.position.copy(origin);
        slot.mesh.visible = true;
        const mat = slot.mesh.material as THREE.MeshStandardMaterial;

        if (kind === 'steam') {
          mat.color.set('#ffffff');
          slot.vel.set((Math.random() - 0.5) * 0.6, 1.2 + Math.random() * 0.8, (Math.random() - 0.5) * 0.5);
          slot.mesh.scale.setScalar(0.16 + Math.random() * 0.14);
        } else if (kind === 'aroma') {
          const cols = ['#ff9ec4', '#ffe066', '#8be0ff'];
          mat.color.set(cols[i % cols.length]);
          slot.vel.set(1.8 + Math.random() * 0.6, 0.9 + Math.random() * 0.4, 0.45);
          slot.mesh.scale.set(0.24, 0.08, 0.08);
        } else if (kind === 'flour') {
          mat.color.set(colorHex ?? '#fffaf0');
          slot.vel.set((Math.random() - 0.5) * 1.1, -1.8 + Math.random() * 0.6, (Math.random() - 0.5) * 1.0);
          slot.mesh.scale.setScalar(0.08 + Math.random() * 0.07);
        } else if (kind === 'sprinkle') {
          const sp = ['#ffd23f', '#ff5e8a', '#4aa8ff', '#2fc27a', '#9a5bff'];
          mat.color.set(colorHex ?? sp[i % sp.length]);
          slot.vel.set((Math.random() - 0.5) * 2.2, 2.0 + Math.random() * 1.6, (Math.random() - 0.5) * 2.0);
          slot.mesh.scale.set(0.09, 0.09, 0.09);
        } else if (kind === 'spark') {
          mat.color.set(colorHex ?? '#ffe46b');
          slot.vel.set((Math.random() - 0.5) * 2.4, 1.5 + Math.random() * 2.0, (Math.random() - 0.5) * 2.0);
          slot.mesh.scale.setScalar(0.12);
        } else {
          mat.color.set(colorHex ?? '#6fc9ff');
          slot.vel.set((Math.random() - 0.5) * 0.5, -1.6 - Math.random() * 0.6, (Math.random() - 0.5) * 0.5);
          slot.mesh.scale.setScalar(0.08);
        }
        mat.opacity = 0.92;
        spawned += 1;
      }
    }
  };

  const updateParticles = (dt: number, elapsed: number) => {
    for (let i = 0; i < particlePool.length; i += 1) {
      const slot = particlePool[i];
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.mesh.visible = false;
        continue;
      }
      const ratio = slot.life / slot.maxLife;
      const mat = slot.mesh.material as THREE.MeshStandardMaterial;
      slot.mesh.position.addScaledVector(slot.vel, dt);
      if (slot.kind === 'sprinkle' || slot.kind === 'drop' || slot.kind === 'flour') {
        slot.vel.y -= 3.5 * dt;
      } else if (slot.kind === 'aroma') {
        slot.mesh.position.y += Math.sin(elapsed * 6 + i) * 0.018;
      } else if (slot.kind === 'steam') {
        slot.mesh.scale.addScalar(dt * 0.22);
      }
      mat.opacity = Math.max(0, ratio * 0.85);
    }

    // Velinhas tremulam suavemente
    if (candleGroup.visible) {
      candleFlames.forEach((fl, i) => {
        fl.scale.y = 0.85 + Math.sin(elapsed * 14 + i * 2) * 0.22;
      });
    }
  };

  const configureForRecipe = (tipo: ReceitaTipo, massaCor: string, coberturaCor: string) => {
    const col = new THREE.Color(massaCor);
    col.offsetHSL(0, 0.14, 0.01);
    batterMat.color.copy(col).multiplyScalar(1.48);
    batterMat.sheenColor.copy(col).lerp(new THREE.Color(1, 1, 1), 0.42);

    cakeGroup.visible = tipo === 'bolo-aniversario' || tipo === 'bolo-cenoura';
    cupcakeTrayGroup.visible = tipo === 'cupcakes';
    cookiesGroup.visible = tipo === 'biscoitos';
    pancakeMesh.visible = tipo === 'panquecas';
    pizzaGroup.visible = tipo === 'pizza';
    doughGroup.visible = tipo === 'biscoitos' || tipo === 'pizza';
    candleGroup.visible = tipo === 'bolo-aniversario';

    if (tipo === 'bolo-cenoura') {
      const fCol = new THREE.Color(coberturaCor);
      fCol.offsetHSL(0, 0.14, 0.01);
      frostingBeads.forEach((b) => {
        (b.material as THREE.MeshPhysicalMaterial).color.copy(fCol).multiplyScalar(1.48);
      });
    } else {
      frostingBeads.forEach((b, i) => {
        const c = new THREE.Color(i % 2 === 0 ? '#ffffff' : '#ff5e8a');
        c.offsetHSL(0, 0.14, 0.01);
        (b.material as THREE.MeshPhysicalMaterial).color.copy(c).multiplyScalar(1.48);
      });
    }
    void INGREDIENTES_INFO;
  };

  const setProgressVisuals = (
    massaProgress: number,
    fornoProgress: number,
    confeitarProgress: number,
    decorarCount: number,
  ) => {
    batterMesh.position.y = 0.88 + massaProgress * 0.28;
    const grow = 0.82 + fornoProgress * 0.26;
    cakeGroup.scale.set(1, grow, 1);

    const visibleBeads = Math.floor(frostingBeads.length * Math.min(1, Math.max(0.2, confeitarProgress)));
    frostingBeads.forEach((b, i) => {
      b.visible = i < visibleBeads;
    });

    cherryMeshes.forEach((ch, i) => {
      ch.visible = i === 0 || i <= decorarCount;
    });

    cupcakeTrayFills.forEach((f, i) => {
      f.visible = i < Math.max(1, Math.floor(massaProgress * 12));
    });
  };

  const animateEggCrack = (phase: number, active: boolean) => {
    eggGroup.visible = active;
    if (!active) return;
    const crack = Math.max(0, Math.sin(phase * Math.PI * 2));
    eggLeft.position.x = -0.08 - crack * 0.22;
    eggRight.position.x = 0.08 + crack * 0.22;
    eggLeft.rotation.z = crack * 0.6;
    eggRight.rotation.z = -crack * 0.6;
    eggYolk.position.y = -0.1 - crack * 0.85;
  };

  const animatePancakeFlip = (phase: number, active: boolean) => {
    if (!active) {
      pancakeMesh.position.set(6.85, 1.08, -1.4);
      pancakeMesh.rotation.set(0, 0, 0);
      return;
    }
    const arc = Math.abs(Math.sin(phase * Math.PI));
    pancakeMesh.position.set(6.85, 1.08 + arc * 3.1, -1.4);
    pancakeMesh.rotation.x = phase * Math.PI * 2;
  };

  return {
    group,
    bowlGroup,
    batterMesh,
    batterMat,
    cakeGroup,
    frostingBeads,
    cherryMeshes,
    candleGroup,
    candleFlames,
    eggGroup,
    eggLeft,
    eggRight,
    eggYolk,
    doughGroup,
    doughMesh,
    pancakeMesh,
    cupcakeTrayGroup,
    cupcakeTrayFills,
    pizzaGroup,
    pizzaSauce,
    pizzaCheese,
    cookiesGroup,
    cookieItems,
    spawn,
    updateParticles,
    configureForRecipe,
    setProgressVisuals,
    animateEggCrack,
    animatePancakeFlip,
  };
}
