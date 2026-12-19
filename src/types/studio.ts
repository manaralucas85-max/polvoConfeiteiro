export type TentacleId = 'T0' | 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7';

export type TentacleRole =
  | 'mao-principal-esquerda'
  | 'mao-principal-direita'
  | 'ajudante-direito'
  | 'ajudante-esquerdo'
  | 'apoio-equilibrio'
  | 'comedia-touca'
  | 'comedia-furtivo';

export type AlvoNomeado =
  | 'tigela'
  | 'tigela-borda'
  | 'bolo-topo'
  | 'bolo-lateral'
  | 'forma'
  | 'forno-porta'
  | 'forno-dentro'
  | 'prateleira'
  | 'ingrediente-0'
  | 'ingrediente-1'
  | 'ingrediente-2'
  | 'ingrediente-3'
  | 'ingrediente-4'
  | 'ingrediente-5'
  | 'boca'
  | 'chapeu'
  | 'acenar'
  | 'repouso-balcao-esq'
  | 'repouso-balcao-dir'
  | 'repouso-frente-esq'
  | 'repouso-frente-dir'
  | 'repouso-tras'
  | 'alto-comemorar'
  | 'alto-esq'
  | 'alto-dir'
  | 'livro'
  | 'frigideira'
  | 'panela'
  | 'chaleira'
  | 'bancada-massa'
  | 'prato-apresentar'
  | 'geladeira'
  | 'pia'
  | 'lixo'
  | 'tabua-corte';

export type GripPose =
  | 'nenhum'
  | 'segurar-vertical'
  | 'segurar-inclinado'
  | 'segurar-horizontal'
  | 'enrolar'
  | 'pinca'
  | 'palma';

export type UtensilioId =
  | 'batedor'
  | 'saco-confeitar'
  | 'saco-fino'
  | 'colher-pau'
  | 'colherzinha'
  | 'espatula'
  | 'concha'
  | 'rolo-massa'
  | 'forminha-estrela'
  | 'forminha-coracao'
  | 'faca-feltro'
  | 'ralador'
  | 'pano'
  | 'forma-bolo'
  | 'prato-bolo'
  | 'ingrediente-na-mao';

export type ItemId =
  | 'farinha'
  | 'acucar'
  | 'ovos'
  | 'leite'
  | 'manteiga'
  | 'fermento'
  | 'chocolate'
  | 'cenoura'
  | 'morango'
  | 'cereja'
  | 'granulado'
  | 'velinhas'
  | 'mel'
  | 'queijo'
  | 'molho-tomate'
  | 'massa-pizza'
  | 'limao'
  | 'laranja'
  | 'chantilly'
  | 'acucar-confeiteiro';

export type ExpressaoOlhos =
  | 'normal'
  | 'feliz'
  | 'arregalado'
  | 'piscando'
  | 'coracao'
  | 'sonolento'
  | 'tonto';

export type ExpressaoBoca =
  | 'sorriso'
  | 'aberto'
  | 'provando'
  | 'surpresa'
  | 'mastigando';

export type ToucaPose =
  | 'normal'
  | 'torta'
  | 'pulando'
  | 'farinha'
  | 'pendurada';

export type CameraPlan =
  | 'cozinha-aberta'
  | 'medio-polvo'
  | 'close-tigela'
  | 'close-forno'
  | 'apresentacao';

export type LuzDia = 'manha' | 'tarde' | 'noite';

export type SomEvento =
  | 'nenhum'
  | 'acordar'
  | 'livro'
  | 'pegar'
  | 'despejar'
  | 'ovo'
  | 'mexer'
  | 'bater'
  | 'provar-delicia'
  | 'provar-oops'
  | 'forno-porta'
  | 'timer'
  | 'apito'
  | 'borbulha'
  | 'frigideira'
  | 'confeitar'
  | 'pop'
  | 'apresentar'
  | 'aplauso'
  | 'bagunca'
  | 'limpar'
  | 'boa-noite'
  | 'furtivo';

export type EstadoCozinha =
  | 'acordar-cozinha'
  | 'escolher-receita'
  | 'pegar-ingrediente'
  | 'despejar'
  | 'quebrar-ovo'
  | 'mexer-massa'
  | 'bater-massa'
  | 'provar'
  | 'corrigir-tempero'
  | 'amassar'
  | 'abrir-massa'
  | 'cortar-forminha'
  | 'encher-forminhas'
  | 'montar-camadas'
  | 'espalhar-cobertura'
  | 'confeitar'
  | 'decorar'
  | 'escrever-no-bolo'
  | 'ralar'
  | 'picar'
  | 'espremer'
  | 'montar-pizza'
  | 'levar-ao-forno'
  | 'esperar-forno'
  | 'tirar-do-forno'
  | 'frigideira'
  | 'virar-panqueca'
  | 'mexer-panela'
  | 'ferver'
  | 'apresentar'
  | 'cortar-fatia'
  | 'servir'
  | 'comer-junto'
  | 'danca-da-receita'
  | 'bagunca'
  | 'limpar'
  | 'boa-noite-cozinha'
  | 'tudo-ao-mesmo-tempo'
  | 'no-embalo'
  | 'tentaculo-furtivo';

export type ReceitaTipo =
  | 'bolo-aniversario'
  | 'cupcakes'
  | 'biscoitos'
  | 'panquecas'
  | 'pizza'
  | 'bolo-cenoura';

export interface TentacleMeta {
  id: TentacleId;
  index: number;
  funcao: TentacleRole;
  nome: string;
  descricao: string;
  root: [number, number, number];
  defaultTarget: AlvoNomeado;
  defaultArch: number;
  idleMode: 'batidinha' | 'balanco' | 'touca' | 'curioso' | 'pronto';
}

export interface TentaclePoseTarget {
  alvo: AlvoNomeado;
  grip?: GripPose;
  utensilio?: UtensilioId | null;
  luva?: boolean;
  arch?: number;
  ritmo?: number;
  tremor?: number;
  oscilacao?: number;
}

export interface EstadoDefinicao {
  id: EstadoCozinha;
  label: string;
  categoria: 'preparo' | 'forno' | 'festa' | 'comedia';
  descricao: string;
  pontas: Partial<Record<TentacleId, TentaclePoseTarget>>;
  olhos: ExpressaoOlhos;
  boca: ExpressaoBoca;
  bochechaCorada?: boolean;
  touca?: ToucaPose;
  camera: CameraPlan;
  som: SomEvento;
  ritmoBase: number;
  aventalManchado?: boolean;
  aventalVisivel?: boolean;
}

export interface CenaDeclarativa {
  estado: EstadoCozinha;
  dur: number;
  fala?: string;
  legenda?: string;
  item?: ItemId;
  qtd?: number;
  resultado?: 'delicia' | 'falta-acucar' | 'azedo';
  camera?: CameraPlan;
  palavraBolo?: string;
}

export interface Episodio {
  id: string;
  receitaTipo: ReceitaTipo;
  receita: string;
  tituloCurto: string;
  duracaoAlvo: number;
  avental: string;
  corMassaBase: string;
  corCobertura: string;
  ingredientes: ItemId[];
  cenas: CenaDeclarativa[];
  luzPadrao: LuzDia;
  palavraBolo?: string;
}

export interface SeoOutput {
  titulo: string;
  descricao: string;
  hashtags: string[];
  tags: string[];
  categoria: string;
  capitulos: { tempo: string; rotulo: string }[];
}

export interface EngineSnapshot {
  episodioId: string;
  cenaIndex: number;
  totalCenas: number;
  estadoAtual: EstadoCozinha;
  estadoLabel: string;
  legenda: string;
  fala: string;
  contagemAtual: number;
  contagemTotal: number;
  tempoEpisodio: number;
  duracaoTotal: number;
  playing: boolean;
  recording: boolean;
  recordSeconds: number;
  cameraPlan: CameraPlan;
  luzDia: LuzDia;
  audioEnabled: boolean;
  musicDucking: boolean;
  ariaFileLoaded: string | null;
  aventalColor: string;
  olhos: ExpressaoOlhos;
  boca: ExpressaoBoca;
  touca: ToucaPose;
  progressoMassa: number;
  progressoForno: number;
  progressoConfeitar: number;
  tentaculosEmUso: Record<TentacleId, { alvo: AlvoNomeado; grip: GripPose; utensilio: string | null; luva: boolean }>;
  introVisivel: boolean;
}
