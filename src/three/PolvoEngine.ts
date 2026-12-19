import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FeltMaterialLibrary } from './feltMaterials';
import { buildKitchen, type KitchenRefs } from './kitchenBuilder';
import { buildOctopusRig, type OctopusRig } from './octopusRig';
import { buildFoodAndParticles, type FoodAndParticlesRefs } from './foodAndParticles';
import { SoundEngine } from '../audio/soundEngine';
import { ALVOS_PONTA, ESTADOS_DEFINICAO, MAPA_TENTACULOS } from '../data/tentacles';
import { EPISODIOS, somaDuracaoEpisodio } from '../data/episodes';
import type {
  CameraPlan,
  CenaDeclarativa,
  EngineSnapshot,
  Episodio,
  EstadoCozinha,
  ExpressaoBoca,
  ExpressaoOlhos,
  LuzDia,
  TentacleId,
  ToucaPose,
} from '../types/studio';

const CAMERA_PRESETS: Record<CameraPlan, { pos: [number, number, number]; target: [number, number, number] }> = {
  'cozinha-aberta': { pos: [0, 5.1, 17.6], target: [0, 2.4, 0.9] },
  'medio-polvo': { pos: [0.3, 4.1, 12.2], target: [0, 2.5, 0.4] },
  'close-tigela': { pos: [-3.0, 3.7, 8.8], target: [-3.2, 1.35, 1.85] },
  'close-forno': { pos: [-5.6, 3.2, 8.2], target: [-7.0, 1.5, -1.2] },
  apresentacao: { pos: [3.4, 3.8, 10.2], target: [3.6, 1.9, 1.4] },
};

const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _bowlOrigin = new THREE.Vector3(-3.6, 1.4, 1.95);
const _pourOrigin = new THREE.Vector3(-3.6, 2.5, 1.95);
const _ovenOrigin = new THREE.Vector3(-7.0, 1.8, -0.6);
const _kettleOrigin = new THREE.Vector3(7.9, 1.9, -2.0);
const _potOrigin = new THREE.Vector3(5.5, 1.9, -1.75);
const _cakeOrigin = new THREE.Vector3(4.95, 2.8, 1.65);
const _sinkOrigin = new THREE.Vector3(-9.2, 0.75, 2.35);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class PolvoEngine {
  private mount: HTMLElement;
  private onSnapshot: (snap: EngineSnapshot) => void;
  private isSoftwareGl: boolean;
  private reduceMotion: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private warmLight: THREE.PointLight;
  private rimLight: THREE.DirectionalLight;

  private lib: FeltMaterialLibrary;
  private kitchen: KitchenRefs;
  private octo: OctopusRig;
  private food: FoodAndParticlesRefs;
  public readonly sound: SoundEngine;

  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;
  private snapTimer = 0;
  private particleTimer = 0;

  // Estado da simulação / episódio
  private episodio: Episodio = EPISODIOS[0];
  private cenaIndex = 0;
  private cenaElapsed = 0;
  private tempoEpisodio = 0;
  private playing = false;
  private estadoAtual: EstadoCozinha = 'bater-massa';
  private customLegenda = 'Clique no polvo para animar ou dê play no episódio!';
  private customFala = '';
  private contagemAtual = 0;
  private contagemTotal = 0;
  private excite = 0;
  private cameraPlan: CameraPlan = 'cozinha-aberta';
  private cameraTransitioning = false;
  private luzDia: LuzDia = 'manha';
  private introVisivel = false;
  private introTimer = 0;

  private olhos: ExpressaoOlhos = 'feliz';
  private boca: ExpressaoBoca = 'sorriso';
  private touca: ToucaPose = 'normal';
  private aventalColor = EPISODIOS[0].avental;

  private progressoMassa = 0.35;
  private progressoForno = 0.45;
  private progressoConfeitar = 1.0;
  private decorarCount = 1;

  // Gravação 1920x1080
  private mediaRecorder: MediaRecorder | null = null;
  private recordChunks: BlobPart[] = [];
  private recording = false;
  private recordSeconds = 0;
  private savedWidth = 0;
  private savedHeight = 0;
  private savedPixelRatio = 1;

  // Interação raycast
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private downAt: [number, number] | null = null;

  constructor(mount: HTMLElement, onSnapshot: (snap: EngineSnapshot) => void) {
    this.mount = mount;
    this.onSnapshot = onSnapshot;
    this.isSoftwareGl = detectSoftwareGl();
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.sound = new SoundEngine();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.26;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.cursor = 'grab';
    this.mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x3a2230);
    this.scene.fog = new THREE.Fog(0x3a2230, 32, 58);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;
    pmrem.dispose();

    const w = Math.max(1, mount.clientWidth);
    const h = Math.max(1, mount.clientHeight);
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    this.camera.position.set(...CAMERA_PRESETS['cozinha-aberta'].pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_PRESETS['cozinha-aberta'].target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minPolarAngle = 0.68;
    this.controls.maxPolarAngle = 1.65;
    this.controls.minAzimuthAngle = -0.95;
    this.controls.maxAzimuthAngle = 0.95;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 28;
    this.controls.addEventListener('start', () => {
      this.cameraTransitioning = false;
    });

    // Iluminação 3 pontos saturada e quente (fiel ao original)
    this.hemiLight = new THREE.HemisphereLight(0xfff0dc, 0x8a6a7a, 1.5);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe0b8, 2.4);
    this.keyLight.position.set(-4, 10.5, 12);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    Object.assign(this.keyLight.shadow.camera, {
      left: -15,
      right: 15,
      top: 11,
      bottom: -6,
      near: 1,
      far: 40,
    });
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.03;
    this.keyLight.shadow.radius = 4;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xffd7b5, 0.35);
    this.rimLight.position.set(7, 8, -4);
    this.scene.add(this.rimLight);

    this.warmLight = new THREE.PointLight(0xffd9a0, 30, 20, 2);
    this.warmLight.position.set(0, 6.2, 4.6);
    this.scene.add(this.warmLight);

    // Materiais & construção 3D
    this.lib = new FeltMaterialLibrary(this.renderer.capabilities.getMaxAnisotropy(), this.isSoftwareGl);
    this.kitchen = buildKitchen(this.lib);
    this.scene.add(this.kitchen.group);

    this.octo = buildOctopusRig(this.lib);
    this.scene.add(this.octo.root);

    this.food = buildFoodAndParticles(this.lib);
    this.scene.add(this.food.group);

    this.loadEpisode(EPISODIOS[0].id, false);
    this.applyState('bater-massa', undefined, true);
    this.applyLighting('manha');
    this.resize();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Eventos
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.lastTime = performance.now();
    this.emitSnapshot();
    this.scheduleNext();
  }

  private handleResize = () => {
    if (!this.recording) this.resize();
  };

  private resize(): void {
    const w = Math.max(1, this.mount.clientWidth);
    const h = Math.max(1, this.mount.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.stopLoop();
  };

  private handleContextRestored = () => {
    this.scheduleNext();
  };

  private pickTarget(ev: PointerEvent): 'octo' | number | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const cupGroups = this.kitchen.cupcakes.map((c) => c.group);
    const hits = this.raycaster.intersectObjects([this.octo.body, ...cupGroups], true);
    if (!hits.length) return null;
    let obj: THREE.Object3D | null = hits[0].object;
    while (obj) {
      if (obj === this.octo.body) return 'octo';
      if (obj.userData.cupcakeGuest) {
        return this.kitchen.cupcakes.indexOf(obj.userData.cupcakeGuest);
      }
      obj = obj.parent;
    }
    return null;
  }

  private handlePointerDown = (ev: PointerEvent) => {
    this.downAt = [ev.clientX, ev.clientY];
  };

  private handlePointerUp = (ev: PointerEvent) => {
    if (!this.downAt || Math.hypot(ev.clientX - this.downAt[0], ev.clientY - this.downAt[1]) > 6) {
      return;
    }
    const hit = this.pickTarget(ev);
    if (hit === 'octo') {
      this.excite = 1.0;
      this.sound.play('pop');
      this.food.spawn('spark', new THREE.Vector3(0, 4.2, 0.8), 6, '#ffd23f');
    } else if (typeof hit === 'number' && hit >= 0) {
      this.kitchen.cupcakes[hit].hop = 1.0;
      this.sound.play('pop');
    }
  };

  private handlePointerMove = (ev: PointerEvent) => {
    if (ev.buttons) return;
    const hit = this.pickTarget(ev);
    this.renderer.domElement.style.cursor = hit !== null ? 'pointer' : 'grab';
  };

  public loadEpisode(id: string, autoPlay = false): void {
    const found = EPISODIOS.find((e) => e.id === id) ?? EPISODIOS[0];
    this.episodio = found;
    this.cenaIndex = 0;
    this.cenaElapsed = 0;
    this.tempoEpisodio = 0;
    this.aventalColor = found.avental;
    this.progressoMassa = 0.2;
    this.progressoForno = 0.3;
    this.progressoConfeitar = 0.35;
    this.decorarCount = 1;

    this.octo.setApronColor(found.avental);
    this.octo.setApronVisible(true);
    this.octo.setApronStain(false);
    this.kitchen.updateEpisodeProps(found);
    this.food.configureForRecipe(found.receitaTipo, found.corMassaBase, found.corCobertura);
    this.applyLighting(found.luzPadrao);

    if (autoPlay) {
      this.playing = true;
      this.introVisivel = true;
      this.introTimer = 4.2;
      this.sound.playAriaTrack(0);
    } else {
      this.playing = false;
      this.introVisivel = false;
    }

    const first = found.cenas[0];
    if (first) {
      this.applyState(first.estado, first, false);
    }
    this.emitSnapshot();
  }

  public togglePlay(): void {
    if (this.playing) {
      this.playing = false;
      this.sound.stopAriaTrack();
    } else {
      if (this.tempoEpisodio >= somaDuracaoEpisodio(this.episodio) - 0.5) {
        this.cenaIndex = 0;
        this.cenaElapsed = 0;
        this.tempoEpisodio = 0;
        this.introVisivel = true;
        this.introTimer = 4.2;
      }
      this.playing = true;
      const first = this.episodio.cenas[this.cenaIndex];
      if (first) this.applyState(first.estado, first, false);
      this.sound.playAriaTrack(this.tempoEpisodio);
    }
    this.emitSnapshot();
  }

  public restartEpisode(): void {
    this.loadEpisode(this.episodio.id, true);
  }

  public jumpToScene(index: number): void {
    const clamped = Math.max(0, Math.min(this.episodio.cenas.length - 1, index));
    let elapsedSum = 0;
    for (let i = 0; i < clamped; i += 1) {
      elapsedSum += this.episodio.cenas[i].dur;
    }
    this.cenaIndex = clamped;
    this.cenaElapsed = 0;
    this.tempoEpisodio = elapsedSum;
    const cena = this.episodio.cenas[clamped];
    if (cena) this.applyState(cena.estado, cena, false);
    this.emitSnapshot();
  }

  public applyState(estado: EstadoCozinha, cena?: CenaDeclarativa, playSfx = true): void {
    this.estadoAtual = estado;
    const def = ESTADOS_DEFINICAO[estado];
    if (!def) return;

    // Aplica expressão
    this.olhos = def.olhos;
    this.boca = def.boca;
    this.touca = def.touca ?? 'normal';
    if (cena?.resultado === 'azedo') {
      this.olhos = 'arregalado';
      this.boca = 'surpresa';
    }
    this.octo.setExpression(this.olhos, this.boca, Boolean(def.bochechaCorada));
    this.octo.setToquePose(this.touca);
    if (typeof def.aventalVisivel === 'boolean') this.octo.setApronVisible(def.aventalVisivel);
    if (typeof def.aventalManchado === 'boolean') this.octo.setApronStain(def.aventalManchado);

    // Atualiza pontas dos tentáculos usando o mapa explícito
    MAPA_TENTACULOS.forEach((meta) => {
      const runtime = this.octo.tents[meta.id];
      const override = def.pontas[meta.id];
      if (override) {
        const coords = ALVOS_PONTA[override.alvo];
        runtime.targetTip.set(coords[0], coords[1], coords[2]);
        runtime.grip = override.grip ?? 'nenhum';
        runtime.targetUtensilio = override.utensilio ?? null;
        runtime.luva = Boolean(override.luva);
        runtime.targetArch = override.arch ?? meta.defaultArch;
        runtime.ritmo = override.ritmo ?? def.ritmoBase;
        runtime.tremor = override.tremor ?? 0;
        runtime.oscilacao = override.oscilacao ?? 0.5;
      } else {
        const coords = ALVOS_PONTA[meta.defaultTarget];
        runtime.targetTip.set(coords[0], coords[1], coords[2]);
        runtime.grip = 'nenhum';
        runtime.targetUtensilio = null;
        runtime.luva = false;
        runtime.targetArch = meta.defaultArch;
        runtime.ritmo = 0.85;
        runtime.tremor = 0;
        runtime.oscilacao = 0.6;
      }
    });

    this.customLegenda = cena?.legenda ?? def.descricao;
    this.customFala = cena?.fala ?? '';
    this.contagemTotal = cena?.qtd ?? 0;
    this.contagemAtual = 0;

    if (estado === 'boa-noite-cozinha') {
      this.applyLighting('noite');
    } else if (estado === 'acordar-cozinha') {
      this.applyLighting(this.episodio.luzPadrao);
    }

    if (estado === 'danca-da-receita' || estado === 'apresentar') {
      this.kitchen.cupcakes.forEach((c) => {
        c.hop = 1.0;
      });
    }

    const cam = cena?.camera ?? def.camera;
    this.setCameraPlan(cam, false);

    if (playSfx || this.playing) {
      this.sound.play(def.som);
    }
    this.emitSnapshot();
  }

  public setExpressionOverride(olhos: ExpressaoOlhos, boca: ExpressaoBoca): void {
    this.olhos = olhos;
    this.boca = boca;
    this.octo.setExpression(olhos, boca, olhos === 'coracao');
    this.emitSnapshot();
  }

  public setApronColor(hex: string): void {
    this.aventalColor = hex;
    this.octo.setApronColor(hex);
    this.emitSnapshot();
  }

  public setCameraPlan(plan: CameraPlan, hardCut = false): void {
    this.cameraPlan = plan;
    const preset = CAMERA_PRESETS[plan];
    if (hardCut) {
      this.camera.position.set(...preset.pos);
      this.controls.target.set(...preset.target);
      this.controls.update();
      this.cameraTransitioning = false;
    } else {
      this.cameraTransitioning = true;
    }
    this.emitSnapshot();
  }

  public applyLighting(luz: LuzDia): void {
    this.luzDia = luz;
    this.kitchen.updateSky(luz);
    if (luz === 'manha') {
      this.hemiLight.intensity = 1.5;
      this.keyLight.color.set(0xffe0b8);
      this.keyLight.intensity = 2.4;
      this.warmLight.intensity = 30;
      (this.scene.background as THREE.Color).set(0x3a2230);
    } else if (luz === 'tarde') {
      this.hemiLight.intensity = 1.35;
      this.keyLight.color.set(0xffb878);
      this.keyLight.intensity = 2.55;
      this.warmLight.intensity = 32;
      (this.scene.background as THREE.Color).set(0x3d2224);
    } else {
      this.hemiLight.intensity = 0.78;
      this.keyLight.color.set(0x9fb8ff);
      this.keyLight.intensity = 1.2;
      this.warmLight.intensity = 36;
      (this.scene.background as THREE.Color).set(0x1b1629);
    }
    (this.scene.fog as THREE.Fog).color.copy(this.scene.background as THREE.Color);
    this.emitSnapshot();
  }

  public setAudioEnabled(enabled: boolean): void {
    this.sound.setEnabled(enabled);
    this.emitSnapshot();
  }

  public setDucking(duck: boolean): void {
    this.sound.setDucking(duck);
    this.emitSnapshot();
  }

  public triggerIntroPlaque(): void {
    this.introVisivel = true;
    this.introTimer = 4.0;
    this.emitSnapshot();
  }

  public startRecording(): boolean {
    if (this.recording) return false;
    if (typeof MediaRecorder === 'undefined') return false;

    try {
      this.savedWidth = this.mount.clientWidth;
      this.savedHeight = this.mount.clientHeight;
      this.savedPixelRatio = this.renderer.getPixelRatio();

      // Configura buffer 1920x1080 real para o YouTube
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(1920, 1080, false);
      this.camera.aspect = 1920 / 1080;
      this.camera.updateProjectionMatrix();

      const canvasStream = this.renderer.domElement.captureStream(30);
      const audioStream = this.sound.getRecordAudioStream();
      if (audioStream) {
        audioStream.getAudioTracks().forEach((track) => canvasStream.addTrack(track));
      }

      const mimeOptions = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

      this.recordChunks = [];
      this.mediaRecorder = new MediaRecorder(
        canvasStream,
        mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : { videoBitsPerSecond: 6_000_000 },
      );

      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordChunks.push(ev.data);
      };
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordChunks, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.episodio.id}-1920x1080.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);

        // Restaura viewport normal
        this.renderer.setPixelRatio(this.savedPixelRatio);
        this.resize();
      };

      this.mediaRecorder.start(250);
      this.recording = true;
      this.recordSeconds = 0;
      this.emitSnapshot();
      return true;
    } catch {
      this.renderer.setPixelRatio(this.savedPixelRatio);
      this.resize();
      return false;
    }
  }

  public stopRecording(): void {
    if (!this.recording || !this.mediaRecorder) return;
    this.recording = false;
    try {
      this.mediaRecorder.stop();
    } catch {
      this.renderer.setPixelRatio(this.savedPixelRatio);
      this.resize();
    }
    this.emitSnapshot();
  }

  private scheduleNext(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(this.tick, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 6);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    if (this.recording) {
      this.recordSeconds += dt;
    }

    this.excite = Math.max(0, this.excite - dt * 0.45);

    // Avança episódio declarativo
    if (this.playing) {
      const cena = this.episodio.cenas[this.cenaIndex];
      if (cena) {
        this.cenaElapsed += dt;
        this.tempoEpisodio += dt;
        if (cena.qtd && cena.qtd > 0) {
          const novoPasso = Math.min(cena.qtd, Math.floor((this.cenaElapsed / cena.dur) * cena.qtd) + 1);
          if (novoPasso !== this.contagemAtual) {
            this.contagemAtual = novoPasso;
            if (this.estadoAtual === 'decorar') {
              this.decorarCount = Math.min(5, novoPasso);
            }
            this.sound.play('pop');
          }
        }
        if (this.cenaElapsed >= cena.dur) {
          this.cenaElapsed = 0;
          if (this.cenaIndex < this.episodio.cenas.length - 1) {
            this.cenaIndex += 1;
            const nextCena = this.episodio.cenas[this.cenaIndex];
            this.applyState(nextCena.estado, nextCena, true);
          } else {
            this.playing = false;
            this.sound.stopAriaTrack();
          }
        }
      }
    }

    // Placa de intro desce no começo do episódio
    if (this.introVisivel) {
      this.introTimer -= dt;
      if (this.introTimer <= 0) this.introVisivel = false;
    }
    const plaqueTargetY = this.introVisivel ? 5.95 : 10.6;
    this.kitchen.plaqueGroup.position.y = THREE.MathUtils.damp(
      this.kitchen.plaqueGroup.position.y,
      plaqueTargetY,
      5.0,
      dt,
    );

    // Progresso visual de massa, forno e confeitaria
    if (this.estadoAtual === 'bater-massa' || this.estadoAtual === 'mexer-massa' || this.estadoAtual === 'despejar') {
      this.progressoMassa = Math.min(1, this.progressoMassa + dt * 0.08);
    }
    if (this.estadoAtual === 'esperar-forno') {
      this.progressoForno = Math.min(1, this.progressoForno + dt * 0.08);
    }
    if (this.estadoAtual === 'confeitar' || this.estadoAtual === 'espalhar-cobertura') {
      this.progressoConfeitar = Math.min(1, this.progressoConfeitar + dt * 0.14);
    }
    this.food.setProgressVisuals(
      this.progressoMassa,
      this.progressoForno,
      this.progressoConfeitar,
      this.decorarCount,
    );

    // Animações da cozinha (forno, fogão, relógio, passarinho, livro, cupcakes)
    const ovenOpen = this.estadoAtual === 'levar-ao-forno' || this.estadoAtual === 'tirar-do-forno';
    const ovenHot = ovenOpen || this.estadoAtual === 'esperar-forno';
    this.kitchen.ovenDoorPivot.rotation.x = THREE.MathUtils.damp(
      this.kitchen.ovenDoorPivot.rotation.x,
      ovenOpen ? 1.25 : 0,
      5.0,
      dt,
    );
    this.kitchen.ovenRack.position.z = THREE.MathUtils.damp(
      this.kitchen.ovenRack.position.z,
      ovenOpen ? 0.85 : 0.1,
      4.5,
      dt,
    );
    this.kitchen.ovenLight.intensity = THREE.MathUtils.damp(
      this.kitchen.ovenLight.intensity,
      ovenHot ? 6.5 : 0,
      5.0,
      dt,
    );
    this.kitchen.ovenGlowMat.opacity = ovenHot ? 0.72 : 0.18;

    const timerSpin = this.estadoAtual === 'esperar-forno' ? 6.5 : 0.4;
    this.kitchen.timerPointer.rotation.z -= dt * timerSpin;

    const clockSpeed = this.estadoAtual === 'esperar-forno' ? 4.2 : 0.15;
    this.kitchen.clockMinuteHand.rotation.z -= dt * clockSpeed;
    this.kitchen.clockHourHand.rotation.z -= dt * (clockSpeed / 12);

    const stoveOn =
      this.estadoAtual === 'frigideira' ||
      this.estadoAtual === 'virar-panqueca' ||
      this.estadoAtual === 'mexer-panela' ||
      this.estadoAtual === 'ferver';
    this.kitchen.stoveFlames.forEach((f, i) => {
      f.visible = stoveOn;
      if (stoveOn) {
        const s = 0.94 + Math.sin(this.elapsed * 18 + i) * 0.08;
        f.scale.set(s, s, s);
      }
    });
    this.kitchen.potLid.position.y =
      this.estadoAtual === 'mexer-panela' ? 0.98 + Math.abs(Math.sin(this.elapsed * 9)) * 0.12 : 0.98;
    this.kitchen.kettleGroup.rotation.z =
      this.estadoAtual === 'ferver' ? Math.sin(this.elapsed * 26) * 0.06 : 0;

    // Página do livro vira em escolher-receita
    const pageTarget = this.estadoAtual === 'escolher-receita' ? Math.PI * (0.5 + 0.45 * Math.sin(this.elapsed * 2.4)) : 0;
    this.kitchen.bookPageFlip.rotation.z = THREE.MathUtils.damp(
      this.kitchen.bookPageFlip.rotation.z,
      pageTarget,
      5,
      dt,
    );

    // Balança reage quando pesa/despeja
    this.kitchen.scaleNeedle.rotation.z =
      this.estadoAtual === 'pegar-ingrediente' || this.estadoAtual === 'despejar'
        ? Math.sin(this.elapsed * 5) * 0.8
        : THREE.MathUtils.damp(this.kitchen.scaleNeedle.rotation.z, 0, 4, dt);

    // Geladeira abre quando pega ingredientes gelados
    const fridgeOpen =
      this.estadoAtual === 'pegar-ingrediente' &&
      (this.episodio.cenas[this.cenaIndex]?.item === 'leite' ||
        this.episodio.cenas[this.cenaIndex]?.item === 'ovos' ||
        this.episodio.cenas[this.cenaIndex]?.item === 'manteiga');
    this.kitchen.fridgeDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.kitchen.fridgeDoorPivot.rotation.y,
      fridgeOpen ? -1.15 : 0,
      4.5,
      dt,
    );
    this.kitchen.fridgeLight.intensity = fridgeOpen ? 4.0 : 0;

    // Passarinho na janela
    this.kitchen.birdGroup.position.x = Math.sin(this.elapsed * 0.35) * 1.1;
    this.kitchen.birdGroup.position.y = 0.25 + Math.sin(this.elapsed * 3.5) * 0.1;

    // Cupcakes pulando (dança ou clique)
    this.kitchen.cupcakes.forEach((c) => {
      if (this.estadoAtual === 'danca-da-receita') {
        c.hop = Math.max(c.hop, 0.55);
      }
      c.hop = Math.max(0, c.hop - dt * 1.4);
      c.group.position.y = Math.abs(Math.sin(this.elapsed * 7 + c.phase)) * 0.45 * c.hop;
      // Pisca olhinhos fofos
      const blink = Math.sin(this.elapsed * 1.4 + c.phase) > 0.96 ? 0.15 : 1;
      c.leftEye.scale.y = 0.065 * blink;
      c.rightEye.scale.y = 0.065 * blink;
    });

    // Animações especiais de comida
    this.food.animateEggCrack(this.elapsed * 0.9, this.estadoAtual === 'quebrar-ovo');
    this.food.animatePancakeFlip(this.elapsed * 0.85, this.estadoAtual === 'virar-panqueca');

    // Partículas contextuais (vapor, farinha, cheirinho, granulado, gotas)
    this.particleTimer += dt;
    if (this.particleTimer > 0.16) {
      this.particleTimer = 0;
      if (this.estadoAtual === 'despejar') {
        this.food.spawn('flour', _pourOrigin, 4, '#fffaf0');
      } else if (this.estadoAtual === 'esperar-forno') {
        this.food.spawn('aroma', _ovenOrigin, 2);
      } else if (this.estadoAtual === 'tirar-do-forno') {
        this.food.spawn('steam', _ovenOrigin, 4);
      } else if (this.estadoAtual === 'ferver') {
        this.food.spawn('steam', _kettleOrigin, 4);
      } else if (this.estadoAtual === 'mexer-panela') {
        this.food.spawn('steam', _potOrigin, 2);
      } else if (this.estadoAtual === 'confeitar' || this.estadoAtual === 'decorar') {
        this.food.spawn('sprinkle', _cakeOrigin, 2);
      } else if (this.estadoAtual === 'apresentar' || this.estadoAtual === 'danca-da-receita') {
        this.food.spawn('spark', _cakeOrigin, 2, '#ffe46b');
      } else if (this.estadoAtual === 'limpar') {
        this.food.spawn('drop', _sinkOrigin, 2, '#7ad8ff');
      } else if (this.estadoAtual === 'bagunca') {
        this.food.spawn('flour', _bowlOrigin, 5, '#ffffff');
      }
    }
    this.food.updateParticles(dt, this.elapsed);

    // Atualiza polvo & 8 tentáculos
    this.octo.updateTentacles(dt, this.elapsed, this.excite, this.reduceMotion);

    // Câmera com damping exponencial
    if (this.cameraTransitioning) {
      const preset = CAMERA_PRESETS[this.cameraPlan];
      _camPosTarget.set(...preset.pos);
      _camLookTarget.set(...preset.target);
      const dampF = 1 - Math.exp(-dt * 4.5);
      this.camera.position.lerp(_camPosTarget, dampF);
      this.controls.target.lerp(_camLookTarget, dampF);
      if (this.camera.position.distanceTo(_camPosTarget) < 0.05) {
        this.cameraTransitioning = false;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.snapTimer += dt;
    if (this.snapTimer > 0.14) {
      this.snapTimer = 0;
      this.emitSnapshot();
    }

    this.scheduleNext();
  };

  private emitSnapshot(): void {
    const def = ESTADOS_DEFINICAO[this.estadoAtual];
    const tentaculosEmUso = {} as EngineSnapshot['tentaculosEmUso'];
    MAPA_TENTACULOS.forEach((meta) => {
      const r = this.octo.tents[meta.id];
      const override = def?.pontas[meta.id];
      tentaculosEmUso[meta.id] = {
        alvo: override?.alvo ?? meta.defaultTarget,
        grip: r.grip,
        utensilio: r.activeUtensilio,
        luva: r.luva,
      };
    });

    this.onSnapshot({
      episodioId: this.episodio.id,
      cenaIndex: this.cenaIndex,
      totalCenas: this.episodio.cenas.length,
      estadoAtual: this.estadoAtual,
      estadoLabel: def?.label ?? this.estadoAtual,
      legenda: this.customLegenda,
      fala: this.customFala,
      contagemAtual: this.contagemAtual,
      contagemTotal: this.contagemTotal,
      tempoEpisodio: this.tempoEpisodio,
      duracaoTotal: somaDuracaoEpisodio(this.episodio),
      playing: this.playing,
      recording: this.recording,
      recordSeconds: this.recordSeconds,
      cameraPlan: this.cameraPlan,
      luzDia: this.luzDia,
      audioEnabled: this.sound.isEnabled(),
      musicDucking: this.sound.isDucking(),
      ariaFileLoaded: this.sound.getAriaFileName(),
      aventalColor: this.aventalColor,
      olhos: this.olhos,
      boca: this.boca,
      touca: this.touca,
      progressoMassa: this.progressoMassa,
      progressoForno: this.progressoForno,
      progressoConfeitar: this.progressoConfeitar,
      tentaculosEmUso,
      introVisivel: this.introVisivel,
    });
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    if (this.recording) this.stopRecording();
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.controls.dispose();
    this.sound.dispose();
    this.lib.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.mount) {
      this.mount.removeChild(this.renderer.domElement);
    }
  }
}
