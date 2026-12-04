// ETAPAS 4 e 5 (já feitas): tipos, estado, renderização e indicadores.
// ETAPA 6: formulário para incluir uma nova faixa (com validação).
// ETAPA 7: botão para adicionar/remover uma faixa da playlist.
// ETAPA 8: filtro de faixas curtas, médias ou longas.

// ---------- TIPOS ----------

// União literal: a classificação de UMA faixa só pode ter um destes 3 valores.
type FaixaDuracao = "curta" | "media" | "longa";

// Classificação da PLAYLIST inteira (já existia no projeto).
type ClassificacaoPlaylist = "Curta" | "Média" | "Longa";

// ETAPA 8: o filtro aceita as 3 faixas OU "todas" (sem filtro).
type FiltroFaixa = FaixaDuracao | "todas";

// ETAPA 6: os 3 tipos de mensagem que a tela pode mostrar.
type TipoMensagem = "sucesso" | "erro" | "info";

// A entidade principal do projeto.
interface Musica {
  readonly id: number;        // readonly: depois de criado, o id não pode ser trocado
  titulo: string;
  artista: string;
  duracaoMinutos: number;
  adicionada: boolean;        // true = a música está na playlist e entra nos cálculos
  observacao?: string;        // o "?" significa opcional (ex.: "Ao Vivo")
}

// ETAPA 6: o resultado da validação é de UM de dois tipos:
// válido (com os dados limpos) ou inválido (com a mensagem e o campo com problema).
interface NovaMusicaValida {
  valido: true;
  titulo: string;
  artista: string;
  duracaoMinutos: number;
}

interface NovaMusicaInvalida {
  valido: false;
  mensagem: string;
  campoComErro: HTMLInputElement;
}

type ResultadoValidacao = NovaMusicaValida | NovaMusicaInvalida;

// Os três campos do formulário, reunidos num objeto.
interface CamposFormulario {
  titulo: HTMLInputElement;
  artista: HTMLInputElement;
  duracao: HTMLInputElement;
}

// ---------- CONFIGURAÇÕES (fáceis de alterar) ----------

const nomePlaylist: string = "Viagem de Estrada";
const LIMITE_MUSICA_MEDIA: number = 3;     // a partir de 3 min a música é "média"
const LIMITE_MUSICA_LONGA: number = 4;     // a partir de 4 min a música é "longa"
const LIMITE_PLAYLIST_CURTA: number = 20;  // total abaixo de 20 min = playlist "Curta"
const LIMITE_PLAYLIST_LONGA: number = 30;  // total a partir de 30 min = playlist "Longa"
const DURACAO_MINIMA: number = 0.1;        // ETAPA 6: menor duração aceita no formulário
const DURACAO_MAXIMA: number = 20;         // ETAPA 6: maior duração aceita no formulário
const mostrarNoConsole: boolean = true;

// Textos e estilos de cada faixa. Record<FaixaDuracao, string> obriga a ter
// uma entrada para "curta", "media" e "longa" (se faltar uma, o TypeScript avisa).
const ROTULOS_FAIXA: Record<FaixaDuracao, string> = {
  curta: "Música curta",
  media: "Música média",
  longa: "Música longa"
};

const ESTILOS_FAIXA: Record<FaixaDuracao, string> = {
  curta: "border border-verde text-verde",
  media: "border border-verde bg-verde/20 text-verde",
  longa: "bg-verde text-black"
};

// ETAPA 8: como cada opção do filtro aparece nas mensagens.
const NOMES_FILTRO: Record<FiltroFaixa, string> = {
  todas: "todas",
  curta: "curtas",
  media: "médias",
  longa: "longas"
};

// ETAPA 6: estilo e prefixo de cada tipo de mensagem.
// O prefixo em texto garante que a mensagem não dependa só da cor.
const ESTILOS_MENSAGEM: Record<TipoMensagem, string> = {
  sucesso: "text-verde",
  erro: "text-red-400",
  info: "text-white"
};

const PREFIXOS_MENSAGEM: Record<TipoMensagem, string> = {
  sucesso: "Sucesso: ",
  erro: "Erro: ",
  info: ""
};

// ---------- ESTADO ----------

// O "estado" da aplicação: a lista atual de músicas e o filtro escolhido.
let musicas: Musica[] = [
  { id: 1, titulo: "777-666", artista: "Matuê", duracaoMinutos: 2.7, adicionada: true },
  { id: 2, titulo: "Gorila Roxo", artista: "Matuê", duracaoMinutos: 2.8, adicionada: true },
  { id: 3, titulo: "Leal", artista: "Djonga", duracaoMinutos: 3.5, adicionada: true },
  { id: 4, titulo: "Ladrão", artista: "Djonga", duracaoMinutos: 4.4, adicionada: true },
  { id: 5, titulo: "Samarina", artista: "Edson Gomes", duracaoMinutos: 3.7, adicionada: true, observacao: "Ao Vivo" },
  { id: 6, titulo: "Perdido de Amor", artista: "Edson Gomes", duracaoMinutos: 4.1, adicionada: true, observacao: "Ao Vivo" }
];

let filtroAtual: FiltroFaixa = "todas";

// ---------- FUNÇÕES AUXILIARES ----------

// Busca um elemento pelo id e trata o caso de ele não existir (null).
function obterElemento(id: string): HTMLElement {
  const elemento = document.getElementById(id);
  if (elemento === null) {
    throw new Error(`Elemento #${id} não encontrado no HTML.`);
  }
  return elemento;
}

// ETAPA 6: igual à anterior, mas também confere o TIPO do elemento
// (para podermos usar .value num input, por exemplo).
function obterElementoTipado<T extends HTMLElement>(id: string, tipo: new () => T): T {
  const elemento = obterElemento(id);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento #${id} não é do tipo esperado.`);
  }
  return elemento;
}

// Devolve só as músicas que estão na playlist.
function obterAdicionadas(lista: Musica[]): Musica[] {
  return lista.filter((musica) => musica.adicionada);
}

function calcularTotal(lista: Musica[]): number {
  let soma = 0;
  for (const musica of lista) {
    soma = soma + musica.duracaoMinutos;
  }
  return Math.round(soma * 10) / 10;
}

// Se não houver músicas, não dá para calcular média: devolve null (em vez de NaN).
function calcularMedia(total: number, quantidade: number): number | null {
  if (quantidade === 0) {
    return null;
  }
  return total / quantidade;
}

function classificarFaixa(duracao: number): FaixaDuracao {
  if (duracao < LIMITE_MUSICA_MEDIA) {
    return "curta";
  }
  if (duracao < LIMITE_MUSICA_LONGA) {
    return "media";
  }
  return "longa";
}

function contarPorFaixa(lista: Musica[], faixa: FaixaDuracao): number {
  return lista.filter((musica) => classificarFaixa(musica.duracaoMinutos) === faixa).length;
}

function classificarPlaylist(total: number): ClassificacaoPlaylist {
  if (total < LIMITE_PLAYLIST_CURTA) {
    return "Curta";
  } else if (total < LIMITE_PLAYLIST_LONGA) {
    return "Média";
  } else {
    return "Longa";
  }
}

function formatarMinutos(valor: number): string {
  return valor.toFixed(1).replace(".", ",");
}

// Aceita número ou null: se for null, mostra "--".
function formatarMinutosOuTraco(valor: number | null): string {
  return valor === null ? "--" : `${formatarMinutos(valor)} min`;
}

// Monta o nome mostrado no cartão: "Artista - Título (Observação)".
function montarNomeExibido(musica: Musica): string {
  const base = `${musica.artista} - ${musica.titulo}`;
  return musica.observacao ? `${base} (${musica.observacao})` : base;
}

// ---------- ETAPA 6: MENSAGENS ----------

// Mostra uma mensagem na área de avisos (sucesso, erro ou informação).
function mostrarMensagem(texto: string, tipo: TipoMensagem): void {
  const area = obterElemento("mensagem");
  area.className = `mt-4 rounded-lg bg-painel p-4 font-bold ${ESTILOS_MENSAGEM[tipo]}`;
  area.textContent = `${PREFIXOS_MENSAGEM[tipo]}${texto}`;
}

// ---------- ETAPA 8: FILTRO ----------

// Confere se um texto qualquer é uma opção válida do filtro.
// "valor is FiltroFaixa" avisa o TypeScript: se devolver true, o texto é um FiltroFaixa.
function ehFiltroValido(valor: string): valor is FiltroFaixa {
  return valor === "todas" || valor === "curta" || valor === "media" || valor === "longa";
}

// Devolve uma CÓPIA da lista só com as músicas do filtro. A lista original não muda.
function filtrarMusicas(lista: Musica[], filtro: FiltroFaixa): Musica[] {
  if (filtro === "todas") {
    return [...lista];
  }
  return lista.filter((musica) => classificarFaixa(musica.duracaoMinutos) === filtro);
}

// ---------- RENDERIZAÇÃO ----------

function criarCartao(musica: Musica, numero: number): HTMLLIElement {
  const faixa = classificarFaixa(musica.duracaoMinutos);

  const item = document.createElement("li");
  const opacidade = musica.adicionada ? "" : " opacity-70";   // ETAPA 7: fora da playlist fica apagada
  item.className = `rounded-lg bg-painel p-4 transition hover:-translate-y-1 hover:bg-painel-hover${opacidade}`;

  const titulo = document.createElement("h3");
  titulo.className = "mb-1 text-base font-bold leading-tight text-white";
  titulo.textContent = `${numero}. ${montarNomeExibido(musica)}`;

  const duracao = document.createElement("p");
  duracao.className = "text-2xl font-extrabold text-verde";
  duracao.textContent = formatarMinutosOuTraco(musica.duracaoMinutos);

  // Etiqueta escrita (não depende só de cor)
  const tipo = document.createElement("p");
  tipo.className = `mb-3 inline-block rounded-full px-3 py-0.5 text-xs font-bold ${ESTILOS_FAIXA[faixa]}`;
  tipo.textContent = ROTULOS_FAIXA[faixa];

  // Barra decorativa: 6 min = barra cheia (100%), nunca passa disso
  const barra = document.createElement("div");
  barra.className = "h-1 overflow-hidden rounded-full bg-neutral-700";
  barra.setAttribute("aria-hidden", "true");
  const preenchimento = document.createElement("div");
  preenchimento.className = "h-full rounded-full bg-verde";
  preenchimento.style.width = `${Math.min((musica.duracaoMinutos / 6) * 100, 100)}%`;
  barra.appendChild(preenchimento);

  item.appendChild(titulo);
  item.appendChild(duracao);
  item.appendChild(tipo);

  // ETAPA 7: etiqueta escrita para quem está fora da playlist
  if (!musica.adicionada) {
    const fora = document.createElement("p");
    fora.className = "mb-3 ml-2 inline-block rounded-full bg-neutral-700 px-3 py-0.5 text-xs font-bold text-white";
    fora.textContent = "Fora da playlist";
    item.appendChild(fora);
  }

  item.appendChild(barra);

  // ETAPA 7: botão que adiciona ou remove a música da playlist.
  // Botão de verdade funciona com Tab, Enter e Espaço (teclado).
  const botao = document.createElement("button");
  botao.type = "button";
  botao.id = `botao-presenca-${musica.id}`;
  botao.className =
    "mt-3 rounded-full border border-verde px-4 py-1.5 text-sm font-bold text-verde transition hover:bg-verde hover:text-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
  botao.textContent = musica.adicionada ? "Remover da playlist" : "Adicionar à playlist";
  botao.setAttribute(
    "aria-label",
    `${musica.adicionada ? "Remover" : "Adicionar"} ${montarNomeExibido(musica)} ${musica.adicionada ? "da" : "à"} playlist`
  );
  botao.addEventListener("click", () => alternarPresenca(musica.id));
  item.appendChild(botao);

  return item;
}

// Apaga a lista e desenha tudo de novo (assim pode ser chamada várias vezes).
function mostrarMusicas(lista: Musica[]): void {
  const listaHtml = obterElemento("lista-musicas");
  listaHtml.replaceChildren();

  if (lista.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "rounded-lg bg-painel p-4 text-texto-suave";
    vazio.textContent =
      musicas.length === 0
        ? "Nenhuma música na lista. Use o formulário para incluir uma faixa."
        : "Nenhuma música encontrada neste filtro.";
    listaHtml.appendChild(vazio);
    return;
  }

  lista.forEach((musica) => {
    // O número do cartão é a posição na lista COMPLETA (não muda com o filtro).
    const numero = musicas.findIndex((m) => m.id === musica.id) + 1;
    listaHtml.appendChild(criarCartao(musica, numero));
  });
}

// ---------- INDICADORES (só entram as músicas adicionadas) ----------

function mostrarResultados(lista: Musica[]): void {
  const adicionadas = obterAdicionadas(lista);
  const total = calcularTotal(adicionadas);
  const media = calcularMedia(total, adicionadas.length);
  const curtas = contarPorFaixa(adicionadas, "curta");
  const medias = contarPorFaixa(adicionadas, "media");
  const longas = contarPorFaixa(adicionadas, "longa");

  obterElemento("resultado-total").textContent = `${formatarMinutos(total)} min`;
  obterElemento("resultado-media").textContent = formatarMinutosOuTraco(media);
  obterElemento("resultado-curtas").textContent = String(curtas);
  obterElemento("resultado-medias").textContent = String(medias);
  obterElemento("resultado-longas").textContent = String(longas);

  if (adicionadas.length === 0) {
    obterElemento("resultado-classificacao").textContent = "--";
    obterElemento("explicacao-classificacao").textContent =
      "Nenhuma música está na playlist, então ainda não há classificação.";
    return;
  }

  const classificacao = classificarPlaylist(total);
  obterElemento("resultado-classificacao").textContent = classificacao;
  obterElemento("explicacao-classificacao").textContent =
    `A playlist tem ${formatarMinutos(total)} min no total, por isso foi classificada como ${classificacao}.`;

  if (mostrarNoConsole) {
    console.log(`Duração total: ${formatarMinutos(total)} min`);
    console.log(`Média por música: ${formatarMinutosOuTraco(media)}`);
    console.log(`Músicas curtas: ${curtas}`);
    console.log(`Músicas médias: ${medias}`);
    console.log(`Músicas longas: ${longas}`);
    console.log(`Classificação da playlist: ${classificacao}`);
  }
}

function mostrarRegras(): void {
  obterElemento("regra-limite-musica").textContent = String(LIMITE_MUSICA_MEDIA);
  obterElemento("regra-media-de").textContent = String(LIMITE_MUSICA_MEDIA);
  obterElemento("regra-media-ate").textContent = String(LIMITE_MUSICA_LONGA);
  obterElemento("regra-limite-musica-2").textContent = String(LIMITE_MUSICA_LONGA);
  obterElemento("regra-playlist-curta").textContent = String(LIMITE_PLAYLIST_CURTA);
  obterElemento("regra-playlist-curta-2").textContent = String(LIMITE_PLAYLIST_CURTA);
  obterElemento("regra-playlist-longa").textContent = String(LIMITE_PLAYLIST_LONGA);
  obterElemento("regra-playlist-longa-2").textContent = String(LIMITE_PLAYLIST_LONGA);
  // ETAPA 6: dica embaixo do campo de duração
  obterElemento("dica-duracao").textContent =
    `Entre ${formatarMinutos(DURACAO_MINIMA)} e ${DURACAO_MAXIMA} minutos.`;
}

// ---------- ATUALIZAÇÃO DO ESTADO ----------

// Redesenha a tela inteira a partir do estado atual.
// A lista mostrada passa pelo filtro; os indicadores usam TODAS as músicas.
function renderizar(): void {
  mostrarMusicas(filtrarMusicas(musicas, filtroAtual));
  mostrarResultados(musicas);
}

// Troca a lista de músicas por uma nova e atualiza a tela.
function atualizarMusicas(novaLista: Musica[]): void {
  musicas = novaLista;
  renderizar();
}

// ---------- ETAPA 6: FORMULÁRIO DE NOVA FAIXA ----------

function obterCampos(): CamposFormulario {
  return {
    titulo: obterElementoTipado("campo-titulo", HTMLInputElement),
    artista: obterElementoTipado("campo-artista", HTMLInputElement),
    duracao: obterElementoTipado("campo-duracao", HTMLInputElement)
  };
}

// Confere o que a pessoa digitou. Devolve "inválido" (com mensagem) ou "válido" (com dados limpos).
function validarNovaMusica(campos: CamposFormulario): ResultadoValidacao {
  const titulo = campos.titulo.value.trim();       // trim() tira espaços do começo e do fim
  const artista = campos.artista.value.trim();
  const duracaoTexto = campos.duracao.value.trim();

  if (titulo === "") {
    return { valido: false, mensagem: "Informe o título da música.", campoComErro: campos.titulo };
  }
  if (artista === "") {
    return { valido: false, mensagem: "Informe o nome do artista.", campoComErro: campos.artista };
  }

  const mensagemDuracao = "Informe a duração em minutos, usando apenas números.";
  if (duracaoTexto === "") {
    return { valido: false, mensagem: mensagemDuracao, campoComErro: campos.duracao };
  }

  const duracao = Number(duracaoTexto);
  if (!Number.isFinite(duracao)) {
    return { valido: false, mensagem: mensagemDuracao, campoComErro: campos.duracao };
  }
  if (duracao < DURACAO_MINIMA || duracao > DURACAO_MAXIMA) {
    return {
      valido: false,
      mensagem: `A duração deve ficar entre ${formatarMinutos(DURACAO_MINIMA)} e ${DURACAO_MAXIMA} minutos.`,
      campoComErro: campos.duracao
    };
  }

  return {
    valido: true,
    titulo,
    artista,
    duracaoMinutos: Math.round(duracao * 10) / 10   // 1 casa decimal, como as outras
  };
}

// O próximo id é o maior id que existe + 1 (ids nunca se repetem).
function proximoId(lista: Musica[]): number {
  let maior = 0;
  for (const musica of lista) {
    if (musica.id > maior) {
      maior = musica.id;
    }
  }
  return maior + 1;
}

function criarNovaMusica(lista: Musica[], dados: NovaMusicaValida): Musica {
  return {
    id: proximoId(lista),
    titulo: dados.titulo,
    artista: dados.artista,
    duracaoMinutos: dados.duracaoMinutos,
    adicionada: true
  };
}

// Roda quando a pessoa clica em "Incluir faixa" ou aperta Enter no formulário.
function tratarEnvioFormulario(evento: SubmitEvent): void {
  evento.preventDefault();   // impede a página de recarregar

  const campos = obterCampos();
  const resultado = validarNovaMusica(campos);

  if (!resultado.valido) {
    mostrarMensagem(resultado.mensagem, "erro");
    resultado.campoComErro.focus();   // leva o cursor ao campo com problema
    return;
  }

  const nova = criarNovaMusica(musicas, resultado);
  atualizarMusicas([...musicas, nova]);   // cria uma lista NOVA em vez de mexer na antiga

  campos.titulo.value = "";
  campos.artista.value = "";
  campos.duracao.value = "";

  let texto = `${montarNomeExibido(nova)} foi incluída na playlist.`;
  if (filtroAtual !== "todas" && classificarFaixa(nova.duracaoMinutos) !== filtroAtual) {
    texto = `${texto} Ela não aparece na lista porque o filtro atual é "${NOMES_FILTRO[filtroAtual]}".`;
  }
  mostrarMensagem(texto, "sucesso");
  campos.titulo.focus();
}

// ---------- ETAPA 7: ADICIONAR / REMOVER DA PLAYLIST ----------

// Devolve uma lista NOVA em que só a música com esse id teve "adicionada" invertida.
// O { ...musica } copia o objeto, então o original não é alterado.
function alternarPresencaNaLista(lista: Musica[], id: number): Musica[] {
  return lista.map((musica) => (musica.id === id ? { ...musica, adicionada: !musica.adicionada } : musica));
}

function alternarPresenca(id: number): void {
  const musica = musicas.find((m) => m.id === id);   // find pode devolver undefined
  if (musica === undefined) {
    mostrarMensagem("Não encontrei essa música na lista.", "erro");
    return;
  }

  atualizarMusicas(alternarPresencaNaLista(musicas, id));

  const acao = musica.adicionada ? "removida da" : "adicionada à";   // "musica" ainda é a versão antiga
  mostrarMensagem(`${montarNomeExibido(musica)} foi ${acao} playlist.`, "sucesso");

  // A tela foi redesenhada: devolvemos o foco ao mesmo botão (importante para quem usa teclado).
  const botao = document.getElementById(`botao-presenca-${id}`);
  if (botao !== null) {
    botao.focus();
  }
}

// ---------- ETAPA 8: EVENTO DO FILTRO ----------

function tratarMudancaFiltro(): void {
  const select = obterElementoTipado("filtro-faixa", HTMLSelectElement);
  if (!ehFiltroValido(select.value)) {
    return;   // valor desconhecido: ignora
  }

  filtroAtual = select.value;
  renderizar();

  const quantidade = filtrarMusicas(musicas, filtroAtual).length;
  if (filtroAtual === "todas") {
    mostrarMensagem(`Mostrando todas as ${musicas.length} músicas.`, "info");
  } else if (quantidade === 0) {
    mostrarMensagem(`Nenhuma música encontrada no filtro "${NOMES_FILTRO[filtroAtual]}".`, "info");
  } else {
    mostrarMensagem(`Mostrando ${quantidade} de ${musicas.length} músicas (${NOMES_FILTRO[filtroAtual]}).`, "info");
  }
}

// ---------- LIGAR OS EVENTOS ----------

function configurarEventos(): void {
  const formulario = obterElementoTipado("formulario-musica", HTMLFormElement);
  formulario.addEventListener("submit", tratarEnvioFormulario);

  const filtro = obterElementoTipado("filtro-faixa", HTMLSelectElement);
  filtro.addEventListener("change", tratarMudancaFiltro);
}

// ---------- INÍCIO ----------

obterElemento("nome-playlist").textContent = nomePlaylist;
mostrarRegras();
renderizar();
configurarEventos();