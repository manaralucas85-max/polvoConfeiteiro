import { useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Film,
  Pause,
  Play,
  RotateCcw,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EPISODIOS,
  formatarTempo,
  gerarSeoEpisodio,
  INGREDIENTES_INFO,
  somaDuracaoEpisodio,
} from '../data/episodes';
import { LISTA_ESTADOS, MAPA_TENTACULOS } from '../data/tentacles';
import type {
  CameraPlan,
  EngineSnapshot,
  EstadoCozinha,
  ExpressaoBoca,
  ExpressaoOlhos,
  LuzDia,
} from '../types/studio';

type DockTab = 'episodio' | 'acoes' | 'seo' | 'gravar';
type EstadoCategoria = 'preparo' | 'forno' | 'festa' | 'comedia';

interface ControlDockProps {
  snap: EngineSnapshot;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onSelectEpisode: (id: string) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onJumpScene: (index: number) => void;
  onTriggerState: (estado: EstadoCozinha) => void;
  onCameraPlan: (plan: CameraPlan, hardCut?: boolean) => void;
  onLighting: (luz: LuzDia) => void;
  onToggleAudio: () => void;
  onToggleDucking: () => void;
  onExpression: (olhos: ExpressaoOlhos, boca: ExpressaoBoca) => void;
  onApronColor: (hex: string) => void;
  onStartRecord: () => void;
  onStopRecord: () => void;
  onLoadAriaFile: (file: File) => void;
  onClearAriaFile: () => void;
  onShowIntro: () => void;
}

const CAMERA_LABELS: { id: CameraPlan; label: string }[] = [
  { id: 'cozinha-aberta', label: 'Aberta' },
  { id: 'medio-polvo', label: 'Médio' },
  { id: 'close-tigela', label: 'Tigela' },
  { id: 'close-forno', label: 'Forno' },
  { id: 'apresentacao', label: 'Apresentar' },
];

const APRON_COLORS = ['#ff4f8b', '#4aa8ff', '#ff9f1c', '#2fc27a', '#9a5bff', '#e63946'];

const EXPRESSIONS: { label: string; olhos: ExpressaoOlhos; boca: ExpressaoBoca }[] = [
  { label: 'Feliz', olhos: 'feliz', boca: 'sorriso' },
  { label: 'Delícia', olhos: 'coracao', boca: 'mastigando' },
  { label: 'Provando', olhos: 'piscando', boca: 'provando' },
  { label: 'Surpresa', olhos: 'arregalado', boca: 'surpresa' },
  { label: 'Sonolento', olhos: 'sonolento', boca: 'sorriso' },
  { label: 'Tonto', olhos: 'tonto', boca: 'aberto' },
];

export function ControlDock(props: ControlDockProps) {
  const { snap, collapsed, onToggleCollapsed } = props;
  const [tab, setTab] = useState<DockTab>('episodio');
  const [actionCat, setActionCat] = useState<EstadoCategoria>('preparo');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ep = EPISODIOS.find((e) => e.id === snap.episodioId) ?? EPISODIOS[0];
  const duracaoReal = somaDuracaoEpisodio(ep);
  const passouDoAlvo = duracaoReal > ep.duracaoAlvo;
  const seo = gerarSeoEpisodio(ep);
  const progressPct = snap.duracaoTotal > 0 ? Math.min(100, (snap.tempoEpisodio / snap.duracaoTotal) * 100) : 0;

  const copyText = (key: string, text: string) => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 1600);
    });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-3">
      {/* Botão compacto para ocultar/mostrar controles (atalho H) */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#4d2f4f]/15 px-3 py-1 text-xs font-bold text-[#4a324d] shadow-sm transition-colors hover:text-[#d42a6c] focus-visible:outline-2 focus-visible:outline-[#e03274]"
        style={{ backgroundColor: 'rgba(255, 248, 238, 0.96)' }}
        aria-expanded={!collapsed}
        title="Ocultar ou mostrar painel (tecla H)"
      >
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>{collapsed ? 'Mostrar controles' : 'Ocultar controles'}</span>
      </button>

      {/* Legenda discreta da cena atual logo acima do dock quando está reproduzindo */}
      {snap.legenda && (
        <div
          className="pointer-events-none mb-2 max-w-2xl rounded-lg border border-[#4d2f4f]/12 px-3.5 py-1.5 text-center text-xs font-semibold text-[#342136] shadow-sm"
          style={{ backgroundColor: 'rgba(255, 248, 238, 0.94)' }}
        >
          {snap.legenda}
          {snap.fala && (
            <span className="ml-2 text-[#7c5f7f]">· fala: {snap.fala}</span>
          )}
        </div>
      )}

      {/* Dock principal unificado */}
      <div
        className={`pointer-events-auto w-full max-w-[940px] overflow-hidden rounded-xl border border-[#4d2f4f]/18 shadow-lg transition-transform duration-200 ${
          collapsed ? 'translate-y-[120%] pointer-events-none h-0 border-0 opacity-0' : 'translate-y-0 opacity-100'
        }`}
        style={{ backgroundColor: 'rgba(255, 248, 238, 0.96)' }}
      >
        {/* Cabeçalho de abas + barra rápida */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4d2f4f]/10 px-3 py-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="Abas do estúdio">
            {(
              [
                { id: 'episodio', label: 'Episódio' },
                { id: 'acoes', label: 'Ações e Tentáculos' },
                { id: 'seo', label: 'SEO e Roteiro' },
                { id: 'gravar', label: 'Gravar' },
              ] as { id: DockTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#e03274] ${
                  tab === t.id
                    ? 'bg-[#e03274] text-white'
                    : 'text-[#5a3e5d] hover:bg-[#4d2f4f]/8'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#6a4e6d]">
            <span className="tabular-nums font-bold">
              {formatarTempo(snap.tempoEpisodio)} / {formatarTempo(snap.duracaoTotal)}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={props.onToggleAudio}
              className="flex items-center gap-1 rounded-md px-2 py-1 font-bold text-[#4a324d] hover:bg-[#4d2f4f]/8"
              title="Ligar ou desligar música e efeitos sonoros"
            >
              {snap.audioEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#1fa59d]" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{snap.audioEnabled ? 'Som ligado' : 'Som mudo'}</span>
            </button>
          </div>
        </div>

        {/* Conteúdo da aba ativa */}
        <div className="dock-scroll max-h-[210px] overflow-y-auto px-3.5 py-2.5">
          {tab === 'episodio' && (
            <div className="flex flex-col gap-2.5">
              {/* Linha 1: Seletor de episódio + Playback */}
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="episodio-select" className="text-xs font-bold text-[#5a3e5d] whitespace-nowrap">
                  Receita:
                </label>
                <select
                  id="episodio-select"
                  value={snap.episodioId}
                  onChange={(e) => props.onSelectEpisode(e.target.value)}
                  className="rounded-md border border-[#4d2f4f]/20 bg-white px-2.5 py-1.5 text-xs font-bold text-[#342136] focus-visible:outline-2 focus-visible:outline-[#e03274]"
                >
                  {EPISODIOS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.tituloCurto} ({formatarTempo(somaDuracaoEpisodio(item))})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={props.onTogglePlay}
                  className="flex items-center gap-1.5 rounded-md bg-[#1fa59d] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#198c85] whitespace-nowrap"
                >
                  {snap.playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{snap.playing ? 'Pausar' : 'Reproduzir'}</span>
                </button>

                <button
                  type="button"
                  onClick={props.onRestart}
                  className="flex items-center gap-1 rounded-md border border-[#4d2f4f]/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#4a324d] hover:bg-[#4d2f4f]/5 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reiniciar</span>
                </button>

                <button
                  type="button"
                  onClick={props.onToggleDucking}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    snap.musicDucking
                      ? 'border-[#ff9f1c] bg-[#fff2db] text-[#9a5500]'
                      : 'border-[#4d2f4f]/15 bg-white text-[#5a3e5d]'
                  }`}
                >
                  {snap.musicDucking ? 'Ducking ativo' : 'Ducking voz'}
                </button>
              </div>

              {/* Barra de progresso com cenas clicáveis */}
              <div className="flex flex-col gap-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#4d2f4f]/12">
                  <div
                    className="h-full rounded-full bg-[#e03274] transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="dock-scroll flex items-center gap-1 overflow-x-auto pb-0.5">
                  {ep.cenas.map((c, idx) => (
                    <button
                      key={`${c.estado}-${idx}`}
                      type="button"
                      onClick={() => props.onJumpScene(idx)}
                      className={`whitespace-nowrap shrink-0 rounded px-2 py-0.5 text-[11px] font-bold transition-colors ${
                        snap.cenaIndex === idx
                          ? 'bg-[#342136] text-white'
                          : 'bg-[#4d2f4f]/8 text-[#5a3e5d] hover:bg-[#4d2f4f]/15'
                      }`}
                    >
                      {idx + 1}. {c.estado}
                    </button>
                  ))}
                </div>
              </div>

              {/* Linha 3: Câmera & Luz do Dia */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#4d2f4f]/10 pt-2">
                <div className="flex flex-wrap items-center gap-1">
                  <Camera className="mr-1 h-3.5 w-3.5 text-[#6a4e6d]" />
                  {CAMERA_LABELS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => props.onCameraPlan(cam.id, false)}
                      className={`rounded px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                        snap.cameraPlan === cam.id
                          ? 'bg-[#4a324d] text-white'
                          : 'bg-white text-[#5a3e5d] hover:bg-[#4d2f4f]/8'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <span className="mr-1 text-[11px] font-bold text-[#6a4e6d]">Janela:</span>
                  {(['manha', 'tarde', 'noite'] as LuzDia[]).map((luz) => (
                    <button
                      key={luz}
                      type="button"
                      onClick={() => props.onLighting(luz)}
                      className={`rounded px-2 py-1 text-[11px] font-bold whitespace-nowrap capitalize transition-colors ${
                        snap.luzDia === luz
                          ? 'bg-[#ff9f1c] text-white'
                          : 'bg-white text-[#5a3e5d] hover:bg-[#4d2f4f]/8'
                      }`}
                    >
                      {luz === 'manha' ? 'Manhã' : luz === 'tarde' ? 'Tarde' : 'Noite'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'acoes' && (
            <div className="flex flex-col gap-2.5">
              {/* Filtro de categoria + Expressões + Avental */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'preparo', label: 'Preparo' },
                      { id: 'forno', label: 'Forno e Fogão' },
                      { id: 'festa', label: 'Festa' },
                      { id: 'comedia', label: 'Comédia (8)' },
                    ] as { id: EstadoCategoria; label: string }[]
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActionCat(cat.id)}
                      className={`rounded px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${
                        actionCat === cat.id
                          ? 'bg-[#342136] text-white'
                          : 'bg-[#4d2f4f]/8 text-[#5a3e5d] hover:bg-[#4d2f4f]/15'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#6a4e6d]">Avental:</span>
                  {APRON_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => props.onApronColor(hex)}
                      aria-label={`Cor do avental ${hex}`}
                      className={`h-5 w-5 rounded-full border-2 transition-transform hover:scale-110 ${
                        snap.aventalColor.toLowerCase() === hex.toLowerCase()
                          ? 'border-[#342136]'
                          : 'border-white'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Botões de ações */}
              <div className="flex flex-wrap gap-1.5">
                {LISTA_ESTADOS.filter((e) => e.categoria === actionCat).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => props.onTriggerState(st.id)}
                    title={st.descricao}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                      snap.estadoAtual === st.id
                        ? 'border-[#e03274] bg-[#e03274] text-white'
                        : 'border-[#4d2f4f]/15 bg-white text-[#4a324d] hover:bg-[#4d2f4f]/6'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Expressões rápidas + Mapa explícito de tentáculos */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-[#4d2f4f]/10 pt-2">
                <span className="text-[11px] font-bold text-[#6a4e6d]">Expressão:</span>
                {EXPRESSIONS.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => props.onExpression(ex.olhos, ex.boca)}
                    className={`rounded px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                      snap.olhos === ex.olhos && snap.boca === ex.boca
                        ? 'bg-[#1fa59d] text-white'
                        : 'bg-white text-[#5a3e5d] hover:bg-[#4d2f4f]/8'
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 border-t border-[#4d2f4f]/10 pt-2 sm:grid-cols-4">
                {MAPA_TENTACULOS.map((meta) => {
                  const uso = snap.tentaculosEmUso[meta.id];
                  return (
                    <div
                      key={meta.id}
                      className="rounded-md border border-[#4d2f4f]/10 bg-white/80 px-2 py-1 text-[10px] leading-snug text-[#4a324d]"
                    >
                      <div className="font-extrabold text-[#342136]">
                        {meta.id} · {uso?.grip ?? 'nenhum'}
                        {uso?.luva ? ' (luva)' : ''}
                      </div>
                      <div className="truncate text-[#6c526e]">
                        {uso?.alvo ?? meta.defaultTarget}
                        {uso?.utensilio ? ` · ${uso.utensilio}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'seo' && (
            <div className="grid gap-3 md:grid-cols-2">
              {/* Coluna esquerda: Auditoria de duração e ingredientes */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-bold text-[#342136]">
                  Roteiro declarativo · {ep.cenas.length} cenas · {formatarTempo(duracaoReal)} (alvo {formatarTempo(ep.duracaoAlvo)})
                </div>
                {passouDoAlvo && (
                  <div className="rounded-md border border-[#d97706]/30 bg-[#fff7e6] px-2.5 py-1 text-[11px] font-bold text-[#9a5500]">
                    Atenção: a soma das cenas ultrapassa a duração alvo em {duracaoReal - ep.duracaoAlvo}s.
                  </div>
                )}
                <div className="text-[11px] text-[#5a3e5d]">
                  <span className="font-bold">Ingredientes na tela:</span>{' '}
                  {ep.ingredientes.map((id) => INGREDIENTES_INFO[id].nome).join(', ')}
                </div>
                <div className="dock-scroll max-h-[115px] space-y-1 overflow-y-auto pr-1 text-[11px]">
                  {seo.capitulos.map((cap, idx) => (
                    <button
                      key={`${cap.tempo}-${idx}`}
                      type="button"
                      onClick={() => props.onJumpScene(idx)}
                      className="flex w-full items-center gap-2 rounded px-1.5 py-0.5 text-left hover:bg-[#4d2f4f]/8"
                    >
                      <span className="font-mono font-bold text-[#e03274] tabular-nums">{cap.tempo}</span>
                      <span className="truncate text-[#4a324d]">{cap.rotulo}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Coluna direita: SEO procedural para YouTube */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#342136]">
                    SEO automático · {seo.categoria}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'tudo',
                        `${seo.titulo}\n\n${seo.descricao}\n\nTags: ${seo.tags.join(', ')}`,
                      )
                    }
                    className="flex items-center gap-1 rounded bg-[#e03274] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c52662]"
                  >
                    {copiedField === 'tudo' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedField === 'tudo' ? 'Copiado!' : 'Copiar tudo'}</span>
                  </button>
                </div>

                <div className="rounded-md border border-[#4d2f4f]/12 bg-white px-2.5 py-1.5 text-[11px]">
                  <div className="font-bold text-[#342136]">{seo.titulo}</div>
                  <div className="mt-1 max-h-[68px] overflow-y-auto whitespace-pre-line text-[#5a3e5d]">
                    {seo.descricao}
                  </div>
                </div>

                <div className="text-[11px] text-[#6a4e6d]">
                  <span className="font-bold text-[#342136]">Tags:</span> {seo.tags.join(', ')}
                </div>
              </div>
            </div>
          )}

          {tab === 'gravar' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {!snap.recording ? (
                  <button
                    type="button"
                    onClick={props.onStartRecord}
                    className="flex items-center gap-1.5 rounded-md bg-[#e03274] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#c52662] whitespace-nowrap"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Gravar vídeo 1920×1080 (.webm)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={props.onStopRecord}
                    className="flex items-center gap-1.5 rounded-md bg-[#342136] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#231524] whitespace-nowrap tabular-nums"
                  >
                    <Square className="h-3.5 w-3.5 fill-white" />
                    <span>Parar e baixar ({formatarTempo(snap.recordSeconds)})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={props.onShowIntro}
                  className="rounded-md border border-[#4d2f4f]/15 bg-white px-3 py-2 text-xs font-bold text-[#4a324d] hover:bg-[#4d2f4f]/6 whitespace-nowrap"
                >
                  Descer placa de intro
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) props.onLoadAriaFile(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-md border border-[#4d2f4f]/15 bg-white px-3 py-2 text-xs font-bold text-[#4a324d] hover:bg-[#4d2f4f]/6 whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Importar voz da Aria (MP3/WAV)</span>
                </button>

                {snap.ariaFileLoaded && (
                  <button
                    type="button"
                    onClick={props.onClearAriaFile}
                    className="flex items-center gap-1 rounded-md bg-[#1fa59d]/12 px-2.5 py-1.5 text-[11px] font-bold text-[#146e68]"
                  >
                    <span className="max-w-[160px] truncate">{snap.ariaFileLoaded}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <p className="text-xs leading-relaxed text-[#5a3e5d]">
                A gravação captura a cena 3D em 1920×1080 com a música procedural, efeitos sonoros e o áudio da Aria importado mixados juntos. Pressione <kbd className="rounded bg-[#4d2f4f]/10 px-1.5 py-0.5 font-mono text-[11px] font-bold">H</kbd> para ocultar o painel durante a captura.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
