import type { Episodio, ItemId, SeoOutput } from '../types/studio';

export interface IngredienteInfo {
  id: ItemId;
  nome: string;
  cor: string;
  corParticula: string;
  gelado?: boolean;
  contavel?: boolean;
}

export const INGREDIENTES_INFO: Record<ItemId, IngredienteInfo> = {
  farinha: { id: 'farinha', nome: 'farinha', cor: '#fff7ea', corParticula: '#ffffff' },
  acucar: { id: 'acucar', nome: 'açúcar', cor: '#f5efe6', corParticula: '#fff8e8' },
  ovos: { id: 'ovos', nome: 'ovos', cor: '#f8e6c8', corParticula: '#ffcc33', gelado: true, contavel: true },
  leite: { id: 'leite', nome: 'leite', cor: '#e8f4ff', corParticula: '#ffffff', gelado: true },
  manteiga: { id: 'manteiga', nome: 'manteiga', cor: '#ffe070', corParticula: '#ffd94a', gelado: true },
  fermento: { id: 'fermento', nome: 'fermento', cor: '#f06c7a', corParticula: '#ffffff' },
  chocolate: { id: 'chocolate', nome: 'chocolate', cor: '#5a3122', corParticula: '#6b3a26' },
  cenoura: { id: 'cenoura', nome: 'cenoura', cor: '#ff7b24', corParticula: '#ff9642' },
  morango: { id: 'morango', nome: 'morango', cor: '#e62e4d', corParticula: '#ff5270', gelado: true, contavel: true },
  cereja: { id: 'cereja', nome: 'cereja', cor: '#d9162e', corParticula: '#ff3652', contavel: true },
  granulado: { id: 'granulado', nome: 'granulado colorido', cor: '#ff5ea8', corParticula: '#ffd23f' },
  velinhas: { id: 'velinhas', nome: 'velinhas', cor: '#ffd23f', corParticula: '#ffdf6b', contavel: true },
  mel: { id: 'mel', nome: 'mel', cor: '#f5a623', corParticula: '#ffbd38' },
  queijo: { id: 'queijo', nome: 'queijo', cor: '#ffd94a', corParticula: '#ffe875', gelado: true },
  'molho-tomate': { id: 'molho-tomate', nome: 'molho de tomate', cor: '#d93829', corParticula: '#f24e3e' },
  'massa-pizza': { id: 'massa-pizza', nome: 'massa de pizza', cor: '#f5d9a8', corParticula: '#fff7ea' },
  limao: { id: 'limao', nome: 'limão', cor: '#76c945', corParticula: '#b7f27a', contavel: true },
  laranja: { id: 'laranja', nome: 'laranja', cor: '#ff9119', corParticula: '#ffb84d', contavel: true },
  chantilly: { id: 'chantilly', nome: 'chantilly', cor: '#fff9f2', corParticula: '#ffffff' },
  'acucar-confeiteiro': { id: 'acucar-confeiteiro', nome: 'açúcar de confeiteiro', cor: '#ffffff', corParticula: '#ffffff' },
};

export const EPISODIOS: Episodio[] = [
  {
    id: 'bolo-aniversario',
    receitaTipo: 'bolo-aniversario',
    receita: 'bolo de aniversário',
    tituloCurto: 'Bolo de Aniversário',
    duracaoAlvo: 180,
    avental: '#ff4f8b',
    corMassaBase: '#f7c2d6',
    corCobertura: '#fff3e2',
    luzPadrao: 'manha',
    palavraBolo: 'PARABÉNS',
    ingredientes: ['farinha', 'acucar', 'ovos', 'leite', 'manteiga', 'cereja'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 8, fala: 'intro', legenda: 'Bom dia! Hora de ligar a cozinha de feltro!' },
      { estado: 'escolher-receita', dur: 9, fala: 'hoje-tem-bolo', legenda: 'Hoje vamos fazer um bolo de aniversário!' },
      { estado: 'pegar-ingrediente', item: 'farinha', dur: 7, fala: 'farinha', legenda: 'Primeiro pegamos a farinha macia.' },
      { estado: 'despejar', item: 'farinha', dur: 7, legenda: 'Despejando a farinha na tigela!' },
      { estado: 'despejar', item: 'acucar', dur: 6, legenda: 'Agora um pouquinho de açúcar.' },
      { estado: 'quebrar-ovo', item: 'ovos', qtd: 3, dur: 11, fala: 'conta-ovos', legenda: 'Vamos contar os ovos: um, dois, três!' },
      { estado: 'despejar', item: 'leite', dur: 7, legenda: 'Um jatinho de leite fresquinho.' },
      { estado: 'bater-massa', dur: 13, fala: 'bate-bate', legenda: 'Bate, bate a massa até ficar fofinha!' },
      { estado: 'provar', resultado: 'delicia', dur: 8, fala: 'que-delicia', legenda: 'Hmm... que delícia!' },
      { estado: 'levar-ao-forno', dur: 11, legenda: 'Luva de forno posta! Cuidado que vai esquentar.' },
      { estado: 'esperar-forno', dur: 16, fala: 'cheirinho', legenda: 'Olha o bolo crescendo... sente esse cheirinho bom!' },
      { estado: 'tirar-do-forno', dur: 10, legenda: 'Plim! Saindo do forno bem douradinho!' },
      { estado: 'confeitar', dur: 15, fala: 'confeita', legenda: 'Desenhando pitangas e rosetas de cobertura!' },
      { estado: 'decorar', item: 'cereja', qtd: 5, dur: 14, fala: 'conta-cerejas', legenda: 'Decorando com cinco cerejas vermelhas!' },
      { estado: 'tentaculo-furtivo', dur: 9, legenda: 'Ei! Um tentáculo provou a cobertura escondido!' },
      { estado: 'apresentar', dur: 11, fala: 'pronto', legenda: 'Prontinho! Nosso bolo de aniversário!' },
      { estado: 'danca-da-receita', dur: 10, legenda: 'Vamos dançar com os cupcakes!' },
      { estado: 'boa-noite-cozinha', dur: 8, fala: 'ending', legenda: 'Boa noite, cozinha! Até a próxima receita.' },
    ],
  },
  {
    id: 'cupcakes-coloridos',
    receitaTipo: 'cupcakes',
    receita: 'cupcakes coloridos',
    tituloCurto: 'Cupcakes Coloridos',
    duracaoAlvo: 150,
    avental: '#4aa8ff',
    corMassaBase: '#ffe3a8',
    corCobertura: '#ff7eb0',
    luzPadrao: 'tarde',
    ingredientes: ['farinha', 'acucar', 'ovos', 'manteiga', 'chantilly', 'granulado'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 7, fala: 'intro', legenda: 'Chegou a hora dos cupcakes coloridos!' },
      { estado: 'escolher-receita', dur: 8, legenda: 'Abrindo o livro na receita de cupcakes!' },
      { estado: 'despejar', item: 'farinha', dur: 7, legenda: 'Farinha na tigela azul!' },
      { estado: 'quebrar-ovo', item: 'ovos', qtd: 2, dur: 9, fala: 'conta-ovos', legenda: 'Dois ovos bem redondinhos: um, dois!' },
      { estado: 'mexer-massa', dur: 10, legenda: 'Mexendo devagarzinho em círculos.' },
      { estado: 'encher-forminhas', qtd: 6, dur: 14, fala: 'conta-cupcakes', legenda: 'Enchendo as forminhas uma por uma!' },
      { estado: 'levar-ao-forno', dur: 10, legenda: 'Com luva de feltro, indo para o forno.' },
      { estado: 'esperar-forno', dur: 12, legenda: 'Eles estão crescendo bem rapidinho!' },
      { estado: 'tirar-do-forno', dur: 9, legenda: 'Cheirinho doce pela cozinha inteira!' },
      { estado: 'confeitar', dur: 13, legenda: 'Cobertura de chantilly bem fofinha!' },
      { estado: 'decorar', item: 'granulado', qtd: 4, dur: 11, legenda: 'Chuva de granulado colorido!' },
      { estado: 'tudo-ao-mesmo-tempo', dur: 10, legenda: 'Oito tentáculos confeitando ao mesmo tempo!' },
      { estado: 'apresentar', dur: 10, legenda: 'Olha que festa de cupcakes!' },
      { estado: 'danca-da-receita', dur: 10, legenda: 'Cupcakes pulando de alegria!' },
    ],
  },
  {
    id: 'biscoitos-estrela-coracao',
    receitaTipo: 'biscoitos',
    receita: 'biscoitos de estrela e coração',
    tituloCurto: 'Biscoitos de Estrela e Coração',
    duracaoAlvo: 150,
    avental: '#ff9f1c',
    corMassaBase: '#f0c98d',
    corCobertura: '#ffffff',
    luzPadrao: 'manha',
    ingredientes: ['farinha', 'acucar', 'manteiga', 'ovos', 'acucar-confeiteiro'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 7, fala: 'intro', legenda: 'Dia de biscoitos quentinhos!' },
      { estado: 'despejar', item: 'farinha', dur: 7, legenda: 'Farinha e açúcar na tigela.' },
      { estado: 'amassar', dur: 11, legenda: 'Amassando com dois tentáculos na bancada!' },
      { estado: 'abrir-massa', dur: 12, legenda: 'Rolo para frente e para trás!' },
      { estado: 'cortar-forminha', qtd: 5, dur: 13, legenda: 'Cortando estrelas e corações!' },
      { estado: 'levar-ao-forno', dur: 10, legenda: 'Assadeira indo para o forno quentinho.' },
      { estado: 'esperar-forno', dur: 12, legenda: 'Esperando os biscoitinhos dourarem.' },
      { estado: 'tirar-do-forno', dur: 9, legenda: 'Que cheiro gostoso de biscoito!' },
      { estado: 'despejar', item: 'acucar-confeiteiro', dur: 8, legenda: 'Nevando açúcar de confeiteiro por cima!' },
      { estado: 'bagunca', dur: 9, legenda: 'Ops! Caiu farinha na touca!' },
      { estado: 'limpar', dur: 9, legenda: 'Passando o paninho para deixar tudo limpo.' },
      { estado: 'apresentar', dur: 10, legenda: 'Biscoitos de estrela e coração prontinhos!' },
      { estado: 'comer-junto', dur: 9, legenda: 'Croc, croc... delicioso!' },
    ],
  },
  {
    id: 'panquecas-mel',
    receitaTipo: 'panquecas',
    receita: 'panquecas com mel',
    tituloCurto: 'Panquecas com Mel',
    duracaoAlvo: 140,
    avental: '#2fc27a',
    corMassaBase: '#f7d894',
    corCobertura: '#f5a623',
    luzPadrao: 'manha',
    ingredientes: ['farinha', 'leite', 'ovos', 'mel', 'morango'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 7, fala: 'intro', legenda: 'Café da manhã com panquecas!' },
      { estado: 'despejar', item: 'leite', dur: 7, legenda: 'Leite e farinha na tigela.' },
      { estado: 'quebrar-ovo', item: 'ovos', qtd: 2, dur: 9, legenda: 'Dois ovos fresquinhos.' },
      { estado: 'bater-massa', dur: 11, legenda: 'Misturando bem rapidinho!' },
      { estado: 'frigideira', dur: 11, legenda: 'Olha a panqueca chiando na frigideira!' },
      { estado: 'virar-panqueca', dur: 12, legenda: 'Um, dois, três e... virou no ar!' },
      { estado: 'ferver', dur: 9, legenda: 'Ui! A chaleira apitou!' },
      { estado: 'despejar', item: 'mel', dur: 9, legenda: 'Regando a pilha com mel dourado!' },
      { estado: 'decorar', item: 'morango', qtd: 4, dur: 11, legenda: 'Quatro morangos bem docinhos!' },
      { estado: 'apresentar', dur: 10, legenda: 'Que pilha linda de panquecas!' },
      { estado: 'comer-junto', dur: 9, legenda: 'Macia e quentinha!' },
    ],
  },
  {
    id: 'pizza-queijo',
    receitaTipo: 'pizza',
    receita: 'pizza de queijo',
    tituloCurto: 'Pizza de Queijo',
    duracaoAlvo: 155,
    avental: '#e63946',
    corMassaBase: '#f3d4a0',
    corCobertura: '#ffd94a',
    luzPadrao: 'noite',
    ingredientes: ['massa-pizza', 'molho-tomate', 'queijo'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 7, fala: 'intro', legenda: 'Noite da pizza na cozinha de feltro!' },
      { estado: 'amassar', dur: 10, legenda: 'Amassando a massa macia da pizza.' },
      { estado: 'abrir-massa', dur: 11, legenda: 'Deixando a massa bem redondinha!' },
      { estado: 'ralar', item: 'queijo', dur: 10, legenda: 'Ralando o queijo amarelinho.' },
      { estado: 'montar-pizza', item: 'molho-tomate', dur: 12, legenda: 'Espalhando molho de tomate e queijo!' },
      { estado: 'no-embalo', dur: 9, legenda: 'Empolgou! Girando no embalo da pizza!' },
      { estado: 'levar-ao-forno', dur: 10, legenda: 'Pizza indo para o forno!' },
      { estado: 'esperar-forno', dur: 14, legenda: 'O queijo está derretendo...' },
      { estado: 'tirar-do-forno', dur: 9, legenda: 'Pizza quentinha saindo do forno!' },
      { estado: 'cortar-fatia', dur: 10, legenda: 'Cortando uma fatia bem caprichada!' },
      { estado: 'apresentar', dur: 10, legenda: 'Que pizza maravilhosa!' },
      { estado: 'boa-noite-cozinha', dur: 8, legenda: 'Barriga cheia, boa noite!' },
    ],
  },
  {
    id: 'bolo-cenoura-chocolate',
    receitaTipo: 'bolo-cenoura',
    receita: 'bolo de cenoura com chocolate',
    tituloCurto: 'Bolo de Cenoura com Chocolate',
    duracaoAlvo: 165,
    avental: '#ff7b24',
    corMassaBase: '#ff9642',
    corCobertura: '#5a3122',
    luzPadrao: 'tarde',
    ingredientes: ['cenoura', 'farinha', 'ovos', 'acucar', 'chocolate'],
    cenas: [
      { estado: 'acordar-cozinha', dur: 7, fala: 'intro', legenda: 'Hora do bolo de cenoura com chocolate!' },
      { estado: 'escolher-receita', dur: 8, legenda: 'Separando cenoura laranjinha e chocolate!' },
      { estado: 'ralar', item: 'cenoura', dur: 11, legenda: 'Ralando a cenoura fresquinha!' },
      { estado: 'quebrar-ovo', item: 'ovos', qtd: 3, dur: 10, legenda: 'Contando três ovos: um, dois, três!' },
      { estado: 'despejar', item: 'farinha', dur: 7, legenda: 'Agora a farinha na tigela.' },
      { estado: 'bater-massa', dur: 12, legenda: 'Olha que cor laranjinha linda!' },
      { estado: 'levar-ao-forno', dur: 10, legenda: 'Indo para o forno com luva de proteção.' },
      { estado: 'esperar-forno', dur: 13, legenda: 'Enquanto assa, vamos preparar a calda!' },
      { estado: 'mexer-panela', item: 'chocolate', dur: 11, legenda: 'Mexendo o chocolate quentinho na panela.' },
      { estado: 'tirar-do-forno', dur: 9, legenda: 'Bolo fofinho pronto!' },
      { estado: 'espalhar-cobertura', item: 'chocolate', dur: 12, legenda: 'Espalhando a calda de chocolate!' },
      { estado: 'apresentar', dur: 10, legenda: 'Bolo de cenoura com chocolate pronto!' },
      { estado: 'servir', qtd: 3, dur: 9, legenda: 'Servindo fatias bem gostosas!' },
    ],
  },
];

export function somaDuracaoEpisodio(ep: Episodio): number {
  return ep.cenas.reduce((total, cena) => total + cena.dur, 0);
}

export function formatarTempo(seg: number): string {
  const s = Math.max(0, Math.floor(seg));
  const min = Math.floor(s / 60);
  const rem = s % 60;
  return `${min}:${rem.toString().padStart(2, '0')}`;
}

/**
 * Gerador procedural de SEO para o YouTube.
 * Lê APENAS a receita e os ingredientes que realmente aparecem no episódio.
 */
export function gerarSeoEpisodio(ep: Episodio): SeoOutput {
  const nomesIngredientes = ep.ingredientes.map((id) => INGREDIENTES_INFO[id].nome);
  const listaTexto =
    nomesIngredientes.length > 1
      ? `${nomesIngredientes.slice(0, -1).join(', ')} e ${nomesIngredientes[nomesIngredientes.length - 1]}`
      : nomesIngredientes[0] ?? '';

  const duracaoReal = somaDuracaoEpisodio(ep);
  const capitulos: { tempo: string; rotulo: string }[] = [];
  let cursor = 0;
  ep.cenas.forEach((cena) => {
    capitulos.push({
      tempo: formatarTempo(cursor),
      rotulo: cena.legenda ?? cena.estado,
    });
    cursor += cena.dur;
  });

  const receitaCap = ep.receita.charAt(0).toUpperCase() + ep.receita.slice(1);
  const titulo = `${receitaCap} do Polvo Confeiteiro! Receita de Feltro | Desenho Infantil`;

  const capitulosTexto = capitulos.map((c) => `${c.tempo} ${c.rotulo}`).join('\n');

  const descricao = [
    `Hoje o Polvo Confeiteiro preparou ${ep.receita} na cozinha de feltro!`,
    `Ingredientes que aparecem neste episódio (${formatarTempo(duracaoReal)}): ${listaTexto}.`,
    '',
    'Uma historinha lúdica e colorida para crianças acompanharem cada passo da receita, contarem ingredientes e se divertirem com os oito tentáculos atrapalhados.',
    '',
    'Capítulos:',
    capitulosTexto,
    '',
    `#incrivelementemirim #polvoconfeiteiro #desenhoinfantil #${ep.receitaTipo.replace(/[^a-z0-9]/g, '')}`,
  ].join('\n');

  const hashtags = [
    '#incrivelementemirim',
    '#polvoconfeiteiro',
    '#desenhoinfantil',
    '#canalinfantil',
    '#culinariakids',
    `#${ep.receita.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')}`,
  ];

  const tags = [
    'polvo confeiteiro',
    ep.receita,
    'desenho infantil',
    'vídeo para crianças',
    'cozinha de feltro',
    'história infantil',
    'incrivelementemirim',
    ...nomesIngredientes.map((n) => `receita com ${n}`),
  ];

  return {
    titulo,
    descricao,
    hashtags,
    tags,
    categoria: 'Entretenimento',
    capitulos,
  };
}
