import * as THREE from 'three';

/**
 * Biblioteca de materiais de feltro artesanais 100% procedurais.
 * Gera textura de fibras de feltro com Canvas2D (sRGB albedo + linear bump)
 * e reaproveita cache para manter baixo número de draw calls e texturas.
 */
export class FeltMaterialLibrary {
  private feltCanvas: HTMLCanvasElement;
  private textures = new Map<string, THREE.CanvasTexture>();
  private feltMaterials = new Map<string, THREE.MeshPhysicalMaterial>();
  private maxAnisotropy: number;

  public readonly metal: THREE.MeshStandardMaterial;
  public readonly darkMetal: THREE.MeshStandardMaterial;
  public readonly bead: THREE.MeshPhysicalMaterial;
  public readonly eyeHighlight: THREE.MeshBasicMaterial;
  public readonly wood: THREE.MeshStandardMaterial;
  public readonly glass: THREE.MeshPhysicalMaterial;
  public readonly flame: THREE.MeshBasicMaterial;
  public readonly ovenGlow: THREE.MeshBasicMaterial;
  public readonly steam: THREE.MeshStandardMaterial;
  public readonly shadowMat: THREE.MeshBasicMaterial;

  public readonly unitSphere = new THREE.SphereGeometry(1, 28, 18);

  constructor(maxAnisotropy: number, isSoftwareGl: boolean) {
    this.maxAnisotropy = Math.min(maxAnisotropy || 1, 8);
    this.feltCanvas = this.createFeltCanvas();

    this.metal = new THREE.MeshStandardMaterial({
      color: 0xd0d4dc,
      metalness: 0.88,
      roughness: 0.28,
    });
    this.darkMetal = new THREE.MeshStandardMaterial({
      color: 0x454754,
      metalness: 0.72,
      roughness: 0.42,
    });
    this.bead = new THREE.MeshPhysicalMaterial({
      color: 0x0f0e14,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    this.eyeHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.wood = new THREE.MeshStandardMaterial({
      color: 0xc9925a,
      roughness: 0.78,
      metalness: 0.02,
      map: this.getTex(2, 2, true),
      bumpMap: this.getTex(2, 2, false),
      bumpScale: 0.4,
    });
    this.glass = new THREE.MeshPhysicalMaterial({
      color: 0xeaf6ff,
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 0.32,
      depthWrite: false,
      clearcoat: 0.9,
      side: THREE.DoubleSide,
    });
    this.flame = new THREE.MeshBasicMaterial({
      color: 0x49c6ff,
      transparent: true,
      opacity: 0.9,
    });
    this.ovenGlow = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.25,
    });
    this.steam = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1a0c18,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
  }

  private createFeltCanvas(): HTMLCanvasElement {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d')!;
    g.fillStyle = '#dadada';
    g.fillRect(0, 0, S, S);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i += 1) {
      const x = rand() * S;
      const y = rand() * S;
      const a = rand() * Math.PI * 2;
      const l = 3 + rand() * 7;
      g.strokeStyle =
        rand() > 0.5
          ? `rgba(255,255,255,${0.14 + rand() * 0.28})`
          : `rgba(85,85,85,${0.1 + rand() * 0.24})`;
      g.lineWidth = 0.6 + rand() * 0.8;
      for (const dx of [-S, 0, S]) {
        for (const dy of [-S, 0, S]) {
          g.beginPath();
          g.moveTo(x + dx, y + dy);
          g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
          g.stroke();
        }
      }
    }
    return c;
  }

  private getTex(rx: number, ry: number, srgb: boolean): THREE.CanvasTexture {
    const key = `${rx}x${ry}-${srgb ? 's' : 'l'}`;
    let t = this.textures.get(key);
    if (!t) {
      t = new THREE.CanvasTexture(this.feltCanvas);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = this.maxAnisotropy;
      this.textures.set(key, t);
    }
    return t;
  }

  public felt(color: string, rx = 4, ry = 3): THREE.MeshPhysicalMaterial {
    const key = `${color}-${rx}-${ry}`;
    let mat = this.feltMaterials.get(key);
    if (!mat) {
      const col = new THREE.Color(color);
      col.offsetHSL(0, 0.14, 0.01);
      mat = new THREE.MeshPhysicalMaterial({
        color: col.clone().multiplyScalar(1.48),
        map: this.getTex(rx, ry, true),
        bumpMap: this.getTex(rx, ry, false),
        bumpScale: 1.65,
        roughness: 1.0,
        metalness: 0.0,
        sheen: 0.85,
        sheenRoughness: 0.78,
        sheenColor: col.clone().lerp(new THREE.Color(1, 1, 1), 0.42),
        side: THREE.DoubleSide,
      });
      this.feltMaterials.set(key, mat);
    }
    return mat;
  }

  public ell(
    parent: THREE.Object3D,
    color: string,
    pos: [number, number, number],
    rad: number | [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    rep: [number, number] = [4, 3],
  ): THREE.Mesh {
    const [a, b, c] = typeof rad === 'number' ? [rad, rad, rad] : rad;
    const mesh = new THREE.Mesh(this.unitSphere, this.felt(color, rep[0], rep[1]));
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(a, b, c);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  public cyl(
    parent: THREE.Object3D,
    color: string,
    pos: [number, number, number],
    rt: number,
    rb: number,
    h: number,
    segments = 32,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, segments),
      this.felt(color, 5, 1),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  public box(
    parent: THREE.Object3D,
    color: string,
    pos: [number, number, number],
    size: [number, number, number],
    rep: [number, number] = [6, 2],
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      this.felt(color, rep[0], rep[1]),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  public dispose(): void {
    this.unitSphere.dispose();
    this.textures.forEach((t) => t.dispose());
    this.feltMaterials.forEach((m) => m.dispose());
    this.metal.dispose();
    this.darkMetal.dispose();
    this.bead.dispose();
    this.eyeHighlight.dispose();
    this.wood.dispose();
    this.glass.dispose();
    this.flame.dispose();
    this.ovenGlow.dispose();
    this.steam.dispose();
    this.shadowMat.dispose();
    this.textures.clear();
    this.feltMaterials.clear();
  }
}
