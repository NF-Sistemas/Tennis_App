// Cliente do protótipo MatchPoint: uma SPA simples, com rotas por hash (#/prof, #/aluno/ranking...).
// A sessão fica no sessionStorage da aba, então dá para abrir o professor numa aba e o aluno em outra.
'use strict';

// Modo apresentação: com ?duo=1 a página mostra dois celulares lado a lado, cada um num iframe
// (?f=professor e ?f=aluno) com login próprio. Fora disso, é o app normal.
const PARAMS = new URLSearchParams(location.search);
const QUADRO = ['professor', 'aluno'].includes(PARAMS.get('f')) ? PARAMS.get('f') : null;
const DUO = PARAMS.has('duo') && !QUADRO;

// Painel lateral escondido ou não: preferência de quem está apresentando, guardada neste navegador.
function painelFechado() { try { return localStorage.getItem('mp-painel') === 'fechado'; } catch { return false; } }
function mostrarPainel(fechado) {
  document.body.classList.toggle('sem-painel', fechado);
  const b = document.querySelector('.recolher');
  if (b) { b.setAttribute('aria-expanded', String(!fechado)); b.setAttribute('aria-label', fechado ? 'Mostrar painel lateral' : 'Esconder painel lateral'); b.title = fechado ? 'Mostrar painel' : 'Esconder painel'; }
  try { localStorage.setItem('mp-painel', fechado ? 'fechado' : 'aberto'); } catch { /* sem storage: vale só até recarregar */ }
}
if (!QUADRO && painelFechado()) mostrarPainel(true);

// Modo escuro: escolha de quem usa, guardada neste navegador e igual em todas as janelas.
function temaEscuro() { return document.documentElement.dataset.tema === 'escuro'; }
function aplicarTema(escuro) {
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro';
  document.querySelector('meta[name="theme-color"]').content = escuro ? '#003B73' : '#1F6F43';
  document.querySelectorAll('[data-acao="tema"]').forEach((b) => { b.classList.toggle('on', escuro); b.setAttribute('aria-checked', String(escuro)); });
}
function lerTema() { try { return localStorage.getItem('mp-tema') === 'escuro'; } catch { return false; } }
function trocarTema() {
  const escuro = !temaEscuro();
  aplicarTema(escuro);
  try { localStorage.setItem('mp-tema', escuro ? 'escuro' : 'claro'); } catch { /* sem storage: vale só até recarregar */ }
}
aplicarTema(lerTema());
window.addEventListener('storage', (ev) => { if (ev.key === 'mp-tema') aplicarTema(lerTema()); });
if (QUADRO) document.body.classList.add('quadro');

const HORA = 3600 * 1000;
const FUNDAMENTOS = [['saque', 'Saque'], ['forehand', 'Forehand'], ['backhand', 'Backhand'], ['voleio', 'Voleio'], ['movimentacao', 'Movimentação']];
// Ícones de traço do protótipo do Gabriel, com os da barra inferior desenhados pelo Túlio no brandbook.
const ICONES = {
  inicio: '<path d="M2 13 12 3l10 10M4.500 11v10h5v-5a2.500 2.500 0 0 1 5 0v5h5V11"/>',
  alunos: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 19c.5-4 2.5-6 5.5-6s5 2 5.5 6m.5-5c2.8.2 4.5 1.8 5 4.5"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 11h18"/>',
  perfil: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="9.500" r="3.200"/><path d="M5.800 19.500c1.500-5 10.900-5 12.400 0"/>',
  bola: '<circle cx="12" cy="12" r="9"/><path d="M5.5 6.2c3 1 4.4 3.3 4.4 5.8s-1.4 4.8-4.4 5.8M18.5 6.2c-3 1-4.4 3.3-4.4 5.8s1.4 4.8 4.4 5.8"/>',
  desempenho: '<path d="M4 21V12m8 9V2m8 19V9"/>',
  ranking: '<path d="M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3.500c0 4 1.500 5.500 4 5.500M17 5h3.500c0 4-1.500 5.500-4 5.500M12 15v4M8 21c0-1.500 1-2 4-2s4 .5 4 2Z"/>',
  seta: '<path d="M5 12h13m-5-5 5 5-5 5"/>',
  voltar: '<path d="m15 18-6-6 6-6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  sair: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m10 16-4-4 4-4M6 12h10"/>',
  alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  convite: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M14 8v8"/>',
  reiniciar: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>',
  coroa: '<path d="m4 8 4 4 4-7 4 7 4-4-2 10H6Z"/>',
  podio: '<path d="M3 21h18M5 21v-6h4v6M10 21V8h4v13M15 21v-9h4v9"/>',
  menu: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  local: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>'
};

const CHAVE_SESSAO = QUADRO ? 'sid-' + QUADRO : 'sid';
const ui = {
  sid: lerSessao(),
  estado: null,
  turmaSel: null,
  cancelando: false,
  contestando: null,
  filtroTorneio: 'abertos',
  rankSexo: null,
  rankClasse: null,
  abaTorneio: {},
  ultimoJson: ''
};

function lerSessao() { try { return sessionStorage.getItem(CHAVE_SESSAO); } catch { return null; } }
function gravarSessao(v) { try { v ? sessionStorage.setItem(CHAVE_SESSAO, v) : sessionStorage.removeItem(CHAVE_SESSAO); } catch { /* sem storage: só vale até recarregar */ } }

// ---------- utilidades ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function dataHora(iso) {
  const d = new Date(iso);
  const hoje = new Date(ui.estado ? ui.estado.agora : Date.now());
  const mesmoDia = d.toDateString() === hoje.toDateString();
  const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return (mesmoDia ? 'Hoje' : SEMANA[d.getDay()] + ' ' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })) + ' · ' + hm;
}
const so_data = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const iniciais = (nome) => nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
const agora = () => Date.parse(ui.estado.agora);
const nome = (id) => ui.estado.nomes[id] || 'Professor';
// Na barra de presenças conta quem confirmou e quem o professor já marcou como presente.
const ocupaVaga = (p) => !!p && ['confirmado', 'presente'].includes(p.status);
const placar = (p) => p.sets.map((s) => s.join('-')).join(' · ');
// Placar do ponto de vista de um jogador (os games dele primeiro).
const placarPara = (p, id) => (id === p.b ? p.sets.map(([x, y]) => y + '-' + x).join(' · ') : placar(p));
function vencedor(p) {
  let a = 0, b = 0;
  for (const [x, y] of p.sets) { if (x > y) a++; else if (y > x) b++; }
  return a > b ? p.a : p.b;
}
function horasRestantes(p) {
  const h = Math.max(0, Math.ceil((Date.parse(p.criadoEm) + 24 * HORA - agora()) / HORA));
  return h + 'h';
}
function turmaAtual() {
  const ts = ui.estado.turmas;
  return ts.find((t) => t.id === ui.turmaSel) || ts[0];
}
function svg(nomeIcone, tam = 20) { return '<svg class="ic" width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONES[nomeIcone] + '</svg>'; }
// Símbolo do brandbook: bola amarela com costura branca, para fundo escuro.
let idsBola = 0;
function logoBola(tam) {
  const id = 'bola' + (++idsBola);
  return '<svg class="logo-bola" width="' + tam + '" height="' + tam + '" viewBox="0 0 48 48" aria-hidden="true"><clipPath id="' + id + '"><circle cx="24" cy="24" r="24"/></clipPath><g clip-path="url(#' + id + ')"><circle cx="24" cy="24" r="24" fill="#D7F05A"/><path d="M4.500 7.500C18.500 15.500 18.500 32.500 4.500 40.500M43.500 7.500C29.500 15.500 29.500 32.500 43.500 40.500" fill="none" stroke="#fff" stroke-width="3.200"/></g></svg>';
}
// Uma bolinha por vaga da aula: cheia é vaga ocupada, clara é vaga livre.
function bolinhas(ocupadas, vagas) {
  return '<span class="vagas" role="img" aria-label="' + ocupadas + ' de ' + vagas + ' vagas ocupadas">' + Array.from({ length: vagas }, (_, i) => '<i' + (i < ocupadas ? ' class="cheia"' : '') + '></i>').join('') + '</span>';
}
const hora = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
// "Hoje", "Amanhã" ou "Sex 24/10"
function diaCurto(iso) {
  const d = new Date(iso);
  const hoje = new Date(agora());
  const amanha = new Date(agora() + 24 * HORA);
  if (d.toDateString() === hoje.toDateString()) return 'Hoje';
  if (d.toDateString() === amanha.toDateString()) return 'Amanhã';
  return SEMANA[d.getDay()] + ' ' + so_data(iso);
}
const decimal = (n) => n.toFixed(1).replace('.', ',');
function media(fundamentos) {
  const notas = FUNDAMENTOS.map(([k]) => fundamentos && fundamentos[k]).filter(Number.isFinite);
  return notas.length ? notas.reduce((s, n) => s + n, 0) / notas.length : 0;
}
// Cor do avatar fixa por pessoa (as quatro cores do protótipo do Gabriel).
function avatar(id, nomePessoa, extra = '') {
  const cor = [...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % 4 + 1;
  return '<span class="avatar cor' + cor + (extra ? ' ' + extra : '') + '" aria-hidden="true">' + esc(iniciais(nomePessoa)) + '</span>';
}
const primeiroNome = (n) => n.replace(/^Prof\.\s*/, '').split(' ')[0];
function setsGanhos(p) {
  let a = 0, b = 0;
  for (const [x, y] of p.sets) { if (x > y) a++; else if (y > x) b++; }
  return [a, b];
}

// ---------- API ----------
async function api(caminho, corpo) {
  const res = await fetch('/api/' + caminho, {
    method: corpo === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', ...(ui.sid ? { 'X-Sessao': ui.sid } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo)
  });
  const dados = await res.json().catch(() => ({}));
  if (res.status === 401 && caminho !== 'login') { sair(false); throw new Error(dados.erro || 'Sessão expirada.'); }
  if (!res.ok) throw new Error(dados.erro || 'Erro inesperado.');
  return dados;
}

async function acao(tipo, dados) {
  try {
    const r = await api('acao', { tipo, ...dados });
    ui.estado = r.estado;
    ui.ultimoJson = JSON.stringify({ ...r.estado, agora: "" });
    aviso(r.mensagem);
    return true;
  } catch (e) {
    aviso(e.message, true);
    return false;
  } finally {
    render();
  }
}

let timerAviso;
function aviso(msg, erro) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast' + (erro ? ' erro' : '');
  el.hidden = false;
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => { el.hidden = true; }, 3200);
}

async function entrar(email, senha) {
  try {
    const r = await api('login', { email, senha });
    ui.sid = r.sid;
    gravarSessao(r.sid);
    ui.estado = r.estado;
    ui.ultimoJson = JSON.stringify({ ...r.estado, agora: "" });
    location.hash = r.estado.usuario.papel === 'professor' ? '#/prof' : '#/aluno';
    render();
  } catch (e) { aviso(e.message, true); }
}

// Volta os dados ao começo. A tela logada se atualiza na hora; as outras janelas, no próximo ciclo de 3s.
async function reiniciar() {
  try {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (!res.ok) throw new Error();
    if (ui.sid) {
      const e = await api('estado');
      ui.estado = e;
      ui.ultimoJson = JSON.stringify({ ...e, agora: '' });
      render();
    }
    aviso('Dados da demonstração reiniciados.');
  } catch { aviso('Não foi possível reiniciar os dados.', true); }
}

function sair(chamarApi = true) {
  if (chamarApi && ui.sid) api('logout', {}).catch(() => {});
  ui.sid = null; ui.estado = null; ui.turmaSel = null;
  gravarSessao(null);
  location.hash = '#/login';
  render();
}

// Atualização "em tempo real": a cada 3s busca o estado; só redesenha se mudou e ninguém está digitando.
setInterval(async () => {
  if (!ui.sid || !ui.estado) return;
  try {
    const e = await api('estado');
    const j = JSON.stringify({ ...e, agora: '' });
    if (j === ui.ultimoJson) return;
    ui.ultimoJson = j;
    ui.estado = e;
    const foco = document.activeElement;
    if (foco && ['INPUT', 'TEXTAREA', 'SELECT'].includes(foco.tagName)) return;
    render();
  } catch { /* servidor fora do ar: tenta de novo no próximo ciclo */ }
}, 3000);

// ---------- componentes ----------
function topo(titulo, { voltar } = {}) {
  const perfil = '#/' + (ui.estado.usuario.papel === 'professor' ? 'prof' : 'aluno') + '/perfil';
  return '<header class="top-bar">' +
    (voltar ? '<a class="icone-btn" href="' + voltar + '" aria-label="Voltar">' + svg('voltar', 24) + '</a>' : logoBola(30)) +
    '<h1>' + esc(titulo) + '</h1>' +
    '<a class="icone-btn" href="' + perfil + '" aria-label="Perfil" title="Perfil">' + svg('perfil', 28) + '</a></header>';
}
const saudacao = () => '<h2>Olá, ' + esc(primeiroNome(ui.estado.usuario.nome)) + '!</h2>';

// Ponto branco na barra: placar esperando a decisão de quem está logado.
function temNovidade(rota) {
  const e = ui.estado;
  if (rota === '#/prof/mais') return e.partidas.some((p) => p.status === 'disputa');
  if (rota === '#/prof/torneios') return pendenciasTorneio().length > 0;
  if (rota === '#/aluno') return e.partidas.some((p) => p.status === 'pendente' && (p.a === e.usuario.id || p.b === e.usuario.id) && p.registradoPor !== e.usuario.id);
  return false;
}
const RECORTE = '<svg class="recorte" viewBox="0 0 88 41" aria-hidden="true"><path d="M0 0C7 0 9 4 11 9A34 34 0 0 0 76 9C78 4 80 0 88 0Z"/></svg>';
function nav(itens, atual) {
  return '<nav class="nav" aria-label="Navegação principal">' + itens.map(([rota, rotulo, icone]) =>
    '<a href="' + rota + '"' + (rota === atual ? ' class="on" aria-current="page"' : '') + '>' + (rota === atual ? RECORTE : '') + '<span class="nav-ic">' + svg(icone, rota === atual ? 28 : 24) + (rota !== atual && temNovidade(rota) ? '<i class="ponto" title="Novidade"></i>' : '') + '</span>' + rotulo + '</a>'
  ).join('') + '</nav>';
}
// Menu no formato das referências do cliente: torneios e ranking na frente, aulas e turma em "Mais".
const NAV_PROF = [['#/prof', 'Início', 'inicio'], ['#/prof/torneios', 'Torneios', 'ranking'], ['#/prof/rankings', 'Rankings', 'podio'], ['#/prof/alunos', 'Alunos', 'alunos'], ['#/prof/mais', 'Mais', 'menu']];
const NAV_ALUNO = [['#/aluno', 'Início', 'inicio'], ['#/aluno/torneios', 'Torneios', 'ranking'], ['#/aluno/rankings', 'Rankings', 'podio'], ['#/aluno/jogadores', 'Jogadores', 'alunos'], ['#/aluno/mais', 'Mais', 'menu']];
const base = () => (ui.estado.usuario.papel === 'professor' ? '#/prof' : '#/aluno');

// ---------- torneios e ranking por classe ----------
const CLASSES = ['1ª', '2ª', '3ª', '4ª', '5ª'];
const NOME_FASE = { quartas: 'Quartas', semi: 'Semifinal', final: 'Final' };
const SEXO = { M: 'Masculino', F: 'Feminino', todos: 'Aberto a todos' };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const jogadorDe = (id) => ui.estado.jogadores.find((j) => j.id === id);
const torneioDe = (id) => ui.estado.torneios.find((t) => t.id === id);
function periodo(t) {
  const a = new Date(t.inicio), b = new Date(t.fim);
  if (a.toDateString() === b.toDateString()) return a.getDate() + ' de ' + MESES[a.getMonth()];
  if (a.getMonth() === b.getMonth()) return a.getDate() + ' a ' + b.getDate() + ' de ' + MESES[a.getMonth()];
  return a.getDate() + ' de ' + MESES[a.getMonth()] + ' a ' + b.getDate() + ' de ' + MESES[b.getMonth()];
}
function classesDe(t) {
  const c = t.classes.length === CLASSES.length ? 'Todas as classes' : t.classes.length > 2 ? t.classes[0] + ' a ' + t.classes[t.classes.length - 1] + ' Classe' : t.classes.join(' e ') + ' Classe';
  return c + (t.sexo === 'todos' ? '' : ' · ' + SEXO[t.sexo]);
}
function seloTorneio(t) {
  if (t.status === 'inscricoes') return agora() <= Date.parse(t.inscricoesAte) ? '<span class="selo ok">Inscrições abertas</span>' : '<span class="selo pend">Inscrições fechadas</span>';
  if (t.status === 'andamento') return '<span class="selo ok">Em andamento</span>';
  return '<span class="selo pend">Encerrado</span>';
}
function rankingClasse(sexo, classe) {
  const pts = ui.estado.pontosTorneio;
  return ui.estado.jogadores.filter((j) => j.sexo === sexo && j.classe === classe)
    .map((j) => ({ ...j, ...pts[j.id] })).sort((x, y) => y.pontos - x.pontos || y.titulos - x.titulos || x.nome.localeCompare(y.nome));
}
function posicaoClasse(id) {
  const j = jogadorDe(id);
  const r = rankingClasse(j.sexo, j.classe);
  const i = r.findIndex((x) => x.id === id);
  return { pos: i + 1, linha: r[i], acima: i > 0 ? r[i - 1] : null };
}
// Posso me inscrever? Devolve o motivo quando não pode.
function inscricao(t) {
  const e = ui.estado;
  if (e.usuario.papel !== 'aluno') return { pode: false };
  const minha = t.inscricoes.find((i) => i.alunoId === e.usuario.id);
  if (minha) return { pode: false, minha };
  if (t.status !== 'inscricoes' || agora() > Date.parse(t.inscricoesAte)) return { pode: false, motivo: 'Inscrições encerradas.' };
  const eu = jogadorDe(e.usuario.id);
  if (!t.classes.includes(eu.classe)) return { pode: false, motivo: 'Não tem a sua classe (' + eu.classe + ').' };
  if (t.sexo !== 'todos' && t.sexo !== eu.sexo) return { pode: false, motivo: 'É de outra categoria.' };
  if (t.inscricoes.length >= t.vagas) return { pode: false, motivo: 'Vagas esgotadas.' };
  return { pode: true };
}
function vagasTorneio(t) {
  const n = t.inscricoes.length;
  return '<div class="barra" role="img" aria-label="' + n + ' de ' + t.vagas + ' vagas ocupadas"><span style="width:' + Math.round(n / t.vagas * 100) + '%"></span></div><span class="muted">' + n + ' de ' + t.vagas + ' vagas ocupadas</span>';
}
const abrevia = (id) => { const n = nome(id).split(' '); return n.length > 1 ? n[0][0] + '. ' + n[n.length - 1] : n[0]; };
// Chave em colunas (quartas, semi, final). Jogos que ainda não existem aparecem como "A definir".
function chave(t) {
  if (!t.jogos.length) return '<p class="vazio">A chave sai quando o professor fechar as inscrições.</p>';
  const fases = ['quartas', 'semi', 'final'].filter((f, i, todas) => t.jogos.some((j) => j.fase === f) || todas.slice(0, i).some((g) => t.jogos.some((j) => j.fase === g)));
  const qtd = { quartas: 4, semi: 2, final: 1 };
  return '<div class="chave-torneio" style="--fases:' + fases.length + '">' + fases.map((f) => {
    const jogos = t.jogos.filter((j) => j.fase === f).sort((x, y) => x.ordem - y.ordem);
    const lista = Array.from({ length: qtd[f] }, (_, i) => jogos.find((j) => j.ordem === i));
    return '<div class="chave-col"><span>' + NOME_FASE[f] + '</span><div class="chave-jogos">' + lista.map((j) => {
      if (!j) return '<div class="jogo-chave"><div>A definir</div><div>A definir</div></div>';
      const w = j.sets ? vencedor(j) : null;
      const [sa, sb] = j.sets ? setsGanhos(j) : ['', ''];
      const linha = (pid, s) => '<div class="' + (w === pid ? 'venc' : w ? '' : 'aberto') + '"><span>' + esc(abrevia(pid)) + '</span><span>' + (j.sets ? s : '') + '</span></div>';
      return '<div class="jogo-chave" title="' + esc(nome(j.a) + ' x ' + nome(j.b) + (j.sets ? ' · ' + placar(j) : '')) + '">' + linha(j.a, sa) + linha(j.b, sb) + '</div>';
    }).join('') + '</div></div>';
  }).join('') + '</div>';
}
function pontosFaseCard() {
  const p = ui.estado.pontosFase;
  return '<section class="card"><span class="eyebrow">Pontos para o ranking</span><div class="metricas" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
    [[p.campeao, 'Campeão'], [p.vice, 'Vice'], [p.semi, 'Semifinal'], [p.quartas, 'Quartas']].map(([v, r]) => '<div class="metrica"><strong><b class="pts">' + v + '</b></strong><span>' + r + '</span></div>').join('') + '</div></section>';
}
// Jogos de torneio e partidas confirmadas de um jogador, do mais recente para o mais antigo.
function jogosDe(id) {
  const e = ui.estado;
  const doTorneio = e.torneios.flatMap((t) => t.jogos.filter((j) => j.sets && (j.a === id || j.b === id)).map((j) => ({ ...j, onde: t.nome + ' · ' + NOME_FASE[j.fase].toLowerCase(), em: j.quando })));
  const partidas = e.partidas.filter((p) => p.status === 'confirmada' && (p.a === id || p.b === id)).map((p) => ({ ...p, onde: 'Desafio · ' + so_data(p.criadoEm), em: p.criadoEm }));
  return [...doTorneio, ...partidas].sort((x, y) => y.em.localeCompare(x.em));
}

function secao(titulo, link, rotulo) {
  return '<div class="secao"><h3>' + titulo + '</h3>' + (link ? '<a href="' + link + '">' + rotulo + '</a>' : '') + '</div>';
}
function atalho(rota, icone, rotulo) {
  return '<a class="atalho" href="' + rota + '"><span>' + svg(icone) + '</span>' + rotulo + svg('seta', 16) + '</a>';
}
function metrica(valor, rotulo) { return '<div class="metrica"><strong>' + valor + '</strong><span>' + rotulo + '</span></div>'; }
function aviso_card(icone, titulo, texto, tipo = '', rota) {
  const tag = rota ? 'a' : 'div';
  return '<' + tag + ' class="aviso-card ' + tipo + '"' + (rota ? ' href="' + rota + '"' : '') + '><span class="insight-ic">' + svg(icone) + '</span><span><strong>' + titulo + '</strong>' + texto + '</span>' + (rota ? svg('chevron', 18) : '') + '</' + tag + '>';
}

function chipsTurma() {
  const ts = ui.estado.turmas;
  if (ts.length < 2) return '';
  const atual = turmaAtual();
  return '<div class="chips" role="group" aria-label="Turma">' + ts.map((t) =>
    '<button type="button" class="chip' + (t.id === atual.id ? ' on' : '') + '" data-acao="turma" data-id="' + t.id + '"' + (t.id === atual.id ? ' aria-pressed="true"' : '') + '>' + esc(t.nome) + '</button>'
  ).join('') + '</div>';
}

// Sem resposta: antes do prazo de 4h ainda dá para confirmar; depois, o status fica incerto (RN06).
function seloPresenca(p, aula) {
  const s = p ? p.status : 'pendente';
  if (s === 'confirmado') return '<span class="selo ok">Confirmado</span>';
  if (s === 'presente') return '<span class="selo ok">Presente</span>';
  if (s === 'ausente') return '<span class="selo erro">Ausente</span>';
  if (s === 'cancelado') return '<span class="selo erro">Cancelou</span>';
  if (aula && agora() < Date.parse(aula.inicio) - 4 * HORA) return '<span class="selo pend">A confirmar</span>';
  return '<span class="selo pend">Status incerto</span>';
}

function seloPartida(p) {
  if (p.status === 'confirmada') return '<span class="selo ok">' + (p.validadoPeloProfessor ? 'Validada' : p.confirmadoAutomaticamente ? 'Confirmada (24h)' : 'Confirmada') + '</span>';
  if (p.status === 'disputa') return '<span class="selo erro">Em disputa</span>';
  return '<span class="selo pend">Pendente</span>';
}

// Placar grande no estilo do protótipo do Gabriel: sets ganhos por jogador e o placar set a set embaixo.
function placarBox(p) {
  const [a, b] = setsGanhos(p);
  return '<div class="placar-box"><div><span class="' + (a > b ? 'venc' : '') + '">' + esc(nome(p.a)) + '</span><strong>' + a + '</strong></div><span class="x">×</span>' +
    '<div><span class="' + (b > a ? 'venc' : '') + '">' + esc(nome(p.b)) + '</span><strong>' + b + '</strong></div></div>' +
    '<div class="sets-mini">' + placar(p) + '</div>';
}

function camposSets(nomeA, nomeB, sets = []) {
  let h = '<div class="sets"><span></span><span class="cab">' + esc(nomeA) + '</span><span class="cab">' + esc(nomeB) + '</span>';
  for (let i = 0; i < 3; i++) {
    const s = sets[i] || ['', ''];
    h += '<span class="set-nome">SET ' + (i + 1) + (i === 2 ? ' <span style="font-weight:400;letter-spacing:0">(se houver)</span>' : '') + '</span>' +
      '<input name="s' + i + 'a" inputmode="numeric" maxlength="1" value="' + s[0] + '" aria-label="Set ' + (i + 1) + ' ' + esc(nomeA) + '">' +
      '<input name="s' + i + 'b" inputmode="numeric" maxlength="1" value="' + s[1] + '" aria-label="Set ' + (i + 1) + ' ' + esc(nomeB) + '">';
  }
  return h + '</div>';
}
function lerSets(fd) {
  const sets = [];
  for (let i = 0; i < 3; i++) {
    const a = fd.get('s' + i + 'a'), b = fd.get('s' + i + 'b');
    if (a === '' && b === '') continue;
    sets.push([Number(a), Number(b)]);
  }
  return sets;
}

// ---------- telas ----------
function telaLogin() {
  return '<div class="auth"><div class="auth-arte"><div class="marca-login">' + logoBola(48) + '<div class="wordmark">MatchPoint</div></div>' +
    '<p>Aulas, desafios e ranking do seu grupo de tênis.</p></div>' +
    '<div class="auth-form"><div><h2>Boas-vindas</h2><p class="muted" style="margin-top:4px">Entre para ver suas aulas e o ranking da turma.</p></div>' +
    '<form data-form="login" style="display:flex;flex-direction:column;gap:12px">' +
    '<label class="campo">E-mail<input name="email" type="email" autocomplete="username" required></label>' +
    '<label class="campo">Senha<input name="senha" type="password" autocomplete="current-password" required></label>' +
    '<button class="btn" type="submit">' + svg('seta', 18) + 'Entrar</button></form>' +
    '<div class="teste"><span class="muted">Usuários de teste</span>' +
    (QUADRO && QUADRO !== 'professor' ? '' : '<button type="button" class="btn sec pequeno" data-acao="login-teste" data-email="professor@matchpoint.app" data-senha="prof123">Entrar como professor (Carlos)</button>') +
    (QUADRO && QUADRO !== 'aluno' ? '' : '<button type="button" class="btn sec pequeno" data-acao="login-teste" data-email="aluno@matchpoint.app" data-senha="aluno123">Entrar como aluno (João)</button>') + '</div>' +
    '</div></div>';
}

// ----- Professor -----
function profDashboard() {
  const e = ui.estado;
  const futuras = e.aulas.filter((a) => Date.parse(a.inicio) > agora());
  const prox = futuras[0];
  const disputas = e.partidas.filter((p) => p.status === 'disputa');
  const pendentes = e.partidas.filter((p) => p.status === 'pendente');

  const emAndamento = e.torneios.filter((t) => t.status === 'andamento').length;
  const pendT = pendenciasTorneio();
  let h = topo('MatchPoint') + '<main class="conteudo">' +
    '<div>' + saudacao() + '<p class="muted" style="margin-top:2px">' + e.turmas.length + (e.turmas.length === 1 ? ' turma' : ' turmas') + ' · ' + emAndamento + (emAndamento === 1 ? ' torneio em andamento' : ' torneios em andamento') + '</p></div>';

  if (prox) {
    const t = e.turmas.find((x) => x.id === prox.turmaId);
    const conf = t.membros.filter((m) => ocupaVaga(prox.presencas[m])).length;
    h += secao('Próxima aula', '#/prof/aulas', 'Ver aulas') +
      cardAulaProf(prox) +
      '<section class="card"><h3>Lista de presença</h3><span class="muted">' + conf + ' de ' + t.membros.length + ' alunos confirmaram</span>' +
      '<div class="barra"><span style="width:' + (t.membros.length ? Math.round(conf / t.membros.length * 100) : 0) + '%"></span></div>' +
      '<ul class="lista chamada">' + t.membros.map((m) => {
        const p = prox.presencas[m];
        return '<li>' + avatar(m, nome(m), 'mini') + '<div class="nome"><strong>' + esc(nome(m)) + '</strong><span>' + seloPresenca(p, prox) + '</span>' + (p && p.motivo ? '<span class="muted">Motivo: ' + esc(p.motivo) + '</span>' : '') + '</div>' +
          '<button class="btn sec pequeno" data-acao="marcar" data-aula="' + prox.id + '" data-aluno="' + m + '" data-status="presente" aria-label="Marcar ' + esc(nome(m)) + ' presente">P</button>' +
          '<button class="btn perigo pequeno" data-acao="marcar" data-aula="' + prox.id + '" data-aluno="' + m + '" data-status="ausente" aria-label="Marcar ' + esc(nome(m)) + ' ausente">A</button></li>';
      }).join('') + '</ul><span class="muted">P = presente, A = ausente. Quem não confirmou até 4h antes aparece como "Status incerto".</span></section>';
  }

  h += secao('Para resolver') +
    pendT.map((p) => aviso_card('ranking', p.titulo, esc(p.t.nome), 'neutro', '#/prof/torneio/' + p.t.id)).join('') +
    disputas.map((p) => aviso_card('alerta', 'Placar em disputa', esc(nome(p.a)) + ' x ' + esc(nome(p.b)) + ' · você decide o placar final', '', '#/prof/partidas')).join('') +
    (pendentes.length ? aviso_card('relogio', pendentes.length + (pendentes.length > 1 ? ' placares aguardando' : ' placar aguardando') + ' o adversário', 'Confirmação automática em 24h', 'neutro', '#/prof/partidas') : '') +
    (!disputas.length && !pendentes.length && !pendT.length ? aviso_card('check', 'Tudo em dia', 'Nenhuma pendência no momento.', 'ok') : '');

  h += '<div class="atalhos">' + atalho('#/prof/aulas', 'agenda', 'Criar aula') + atalho('#/prof/novo-torneio', 'ranking', 'Criar torneio') + '</div></main>' + nav(NAV_PROF, '#/prof');
  return h;
}

function profAlunos() {
  const t = turmaAtual();
  const c = t.codigo;
  const ativo = c.ativo && Date.parse(c.expira) > agora();
  return topo('Alunos') + '<main class="conteudo">' + chipsTurma() +
    '<section class="convite-card"><span class="eyebrow">Código de convite · ' + esc(t.nome) + '</span>' +
    '<div class="codigo" style="' + (ativo ? '' : 'text-decoration:line-through;opacity:.5') + '">' + esc(c.valor) + '</div>' +
    '<span class="muted">' + (ativo ? 'Válido até ' + so_data(c.expira) + ' às 23:00 · uso ilimitado · entrada direta' : 'Código revogado. Gere um novo para convidar alunos.') + '</span>' +
    '<div class="botoes"><button class="btn sec pequeno" data-acao="gerar-codigo" data-turma="' + t.id + '">Gerar novo</button>' +
    (ativo ? '<button class="btn sec pequeno" data-acao="revogar-codigo" data-turma="' + t.id + '">Revogar</button>' : '') + '</div></section>' +
    secao('Seus alunos · ' + t.membros.length) + '<p class="muted" style="margin-top:-10px">Toque em um aluno para avaliar.</p>' +
    '<div class="lista">' + t.ranking.map((r) => '<a class="item" href="#/prof/avaliar/' + r.id + '">' + avatar(r.id, r.nome) +
      '<span class="nome"><strong>' + esc(r.nome) + '</strong><span class="muted">' + esc(ui.estado.alunos[r.id].nivel) + ' · ' + r.pontos + ' pts · ' + r.v + 'V ' + r.d + 'D</span></span>' + svg('chevron') + '</a>').join('') +
    '</div></main>' + nav(NAV_PROF, '#/prof/alunos');
}

function profAvaliar(alunoId) {
  const al = ui.estado.alunos[alunoId];
  if (!al) return profAlunos();
  const m = media(al.fundamentos);
  return topo('Avaliação', { voltar: '#/prof/alunos' }) + '<main class="conteudo">' +
    '<div class="perfil">' + avatar(al.id, al.nome, 'grande') + '<div><h2>' + esc(al.nome) + '</h2><p>' + esc(al.nivel) + ' · ' + (al.avaliadoEm ? 'última avaliação em ' + so_data(al.avaliadoEm) : 'ainda não avaliado') + '</p></div></div>' +
    '<section class="nota-card"><span>MÉDIA DOS FUNDAMENTOS</span><strong>' + (m ? decimal(m) : '–') + ' <small>de 5</small></strong>' +
    '<div class="barra clara"><span style="width:' + Math.round(m * 20) + '%"></span></div><p>Média das notas de 1 a 5 abaixo.</p></section>' +
    '<form data-form="avaliar" data-aluno="' + al.id + '" style="display:flex;flex-direction:column;gap:16px">' +
    '<label class="campo">Nível do aluno<select name="nivel">' + ['Iniciante', 'Intermediário', 'Avançado'].map((n) => '<option' + (n === al.nivel ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
    secao('Fundamentos') +
    FUNDAMENTOS.map(([k, rotulo]) => '<fieldset class="fund-campo"><legend>' + rotulo + '</legend><div class="notas">' +
      [1, 2, 3, 4, 5].map((v) => '<input type="radio" id="' + k + v + '" name="' + k + '" value="' + v + '"' + (al.fundamentos[k] === v ? ' checked' : '') + '><label for="' + k + v + '">' + v + '</label>').join('') +
      '</div></fieldset>').join('') +
    '<label class="campo">Comentário para o aluno<textarea name="comentario" rows="3">' + esc(al.comentario) + '</textarea></label>' +
    '<button class="btn" type="submit">' + svg('check', 18) + 'Salvar avaliação</button></form></main>';
}

function profAulas() {
  const e = ui.estado;
  const amanha = new Date(agora() + 24 * HORA).toISOString().slice(0, 10);
  const futuras = e.aulas.filter((a) => Date.parse(a.inicio) > agora());
  const passadas = e.aulas.filter((a) => Date.parse(a.inicio) <= agora()).reverse();
  return topo('Aulas') + '<main class="conteudo">' +
    '<form data-form="criar-aula" style="display:flex;flex-direction:column;gap:12px">' +
    '<div><span class="eyebrow">Nova aula</span><h2 style="margin-top:4px">Detalhes da aula</h2><p class="muted" style="margin-top:4px">Defina turma, data e local. Os alunos veem na agenda na hora.</p></div>' +
    '<label class="campo">Turma<select name="turmaId">' + e.turmas.map((t) => '<option value="' + t.id + '">' + esc(t.nome) + '</option>').join('') + '</select></label>' +
    '<div class="grade2"><label class="campo">Data<input name="data" type="date" value="' + amanha + '" required></label><label class="campo">Horário<input name="hora" type="time" value="18:00" required></label></div>' +
    '<div class="grade2"><label class="campo">Quadra<select name="quadra"><option>Quadra 1</option><option selected>Quadra 2</option><option>Quadra 3</option></select></label>' +
    '<label class="campo">Limite de alunos<input name="vagas" type="number" min="1" max="6" value="6" required></label></div>' +
    '<label class="campo">Tema<input name="tema" value="Saque e devolução"></label>' +
    aviso_card('alunos', 'Até 6 alunos por aula', 'Limite por quadra e horário.', 'neutro') +
    '<button class="btn" type="submit">' + svg('check', 18) + 'Salvar e avisar alunos</button></form>' +
    secao('Próximas aulas') + (futuras.length ? futuras.map((a) => cardAulaProf(a)).join('') : '<p class="vazio">Nenhuma aula agendada.</p>') +
    secao('Aulas realizadas') + (passadas.length ? passadas.map((a) => cardAulaProf(a, true)).join('') : '<p class="vazio">Nenhuma aula ainda.</p>') +
    '</main>' + nav(NAV_PROF, '#/prof/mais');
}
function cardAulaProf(a, passada) {
  const t = ui.estado.turmas.find((x) => x.id === a.turmaId);
  const membros = t ? t.membros : [];
  // Aula passada: quem esteve presente. Próxima aula: quem da turma já ocupa vaga.
  const conf = passada ? Object.values(a.presencas).filter((p) => p.status === 'presente').length : membros.filter((m) => ocupaVaga(a.presencas[m])).length;
  return '<article class="aula-card"><h3>' + esc(a.tema || 'Aula') + '</h3><p>' + diaCurto(a.inicio) + ', ' + hora(a.inicio) + ' - ' + esc(a.quadra) + ' - ' + conf + ' de ' + a.vagas + (passada ? ' presentes' : ' vagas') + '</p>' +
    (passada ? '' : bolinhas(conf, a.vagas)) + '<div class="rodape-aula">' + (passada ? '<span class="selo ok">Realizada</span>' : conf ? '<span class="selo ok">' + conf + (conf > 1 ? ' confirmados' : ' confirmado') + '</span>' : '<span class="selo pend">Sem confirmação</span>') + '<span>' + esc(t ? t.nome : '') + '</span></div>' +
    (a.comentario ? '<span class="comentario">Comentário: ' + esc(a.comentario) + '</span>' : '') + '</article>';
}

function profPartidas() {
  const e = ui.estado;
  const disputas = e.partidas.filter((p) => p.status === 'disputa');
  const pendentes = e.partidas.filter((p) => p.status === 'pendente');
  const confirmadas = e.partidas.filter((p) => p.status === 'confirmada').slice(0, 5);
  const t = turmaAtual();
  let h = topo('Partidas') + '<main class="conteudo">' + secao('Em disputa');
  h += disputas.length ? disputas.map((p) => '<form class="card" data-form="validar" data-partida="' + p.id + '">' +
    '<div class="linha"><span class="eyebrow" style="color:var(--erro)">Contestação</span>' + seloPartida(p) + '</div>' + placarBox(p) +
    '<span class="muted"><strong style="color:var(--texto)">' + esc(nome(p.registradoPor)) + '</strong> registrou o placar acima.</span>' +
    '<span class="comentario" style="background:var(--coral-claro);color:var(--coral-texto)">“' + esc(p.motivo) + '”</span>' +
    '<strong style="font-size:14px">Placar final (set a set)</strong>' + camposSets(nome(p.a), nome(p.b), p.sets) +
    '<button class="btn" type="submit">' + svg('check', 18) + 'Validar placar final</button></form>').join('') : '<p class="vazio">Nenhuma disputa.</p>';
  h += secao('Aguardando o adversário') + (pendentes.length ? pendentes.map((p) =>
    '<div class="card"><div class="linha"><span class="eyebrow">Aguardando</span>' + seloPartida(p) + '</div>' + placarBox(p) +
    '<span class="muted">' + esc(nome(p.registradoPor)) + ' registrou. Confirmação automática em ' + horasRestantes(p) + '.</span></div>'
  ).join('') : '<p class="vazio">Nada pendente.</p>');
  h += '<form class="card" data-form="lancar"><span class="eyebrow">Placar de treino</span><h2>Como foi o jogo?</h2>' + chipsTurma() +
    '<input type="hidden" name="turmaId" value="' + t.id + '">' +
    '<div class="grade2"><label class="campo">Jogador 1<select name="a">' + t.membros.map((m, i) => '<option value="' + m + '"' + (i === 0 ? ' selected' : '') + '>' + esc(nome(m)) + '</option>').join('') + '</select></label>' +
    '<label class="campo">Jogador 2<select name="b">' + t.membros.map((m, i) => '<option value="' + m + '"' + (i === 1 ? ' selected' : '') + '>' + esc(nome(m)) + '</option>').join('') + '</select></label></div>' +
    camposSets('Jogador 1', 'Jogador 2') + '<span class="muted">O placar lançado pelo professor já vale para o ranking.</span><button class="btn" type="submit">' + svg('check', 18) + 'Lançar placar</button></form>';
  h += secao('Confirmadas recentes') + (confirmadas.length ? '<div class="card" style="gap:6px"><ul class="lista">' + confirmadas.map((p) => {
    const [a, b] = setsGanhos(p);
    return '<li><span class="nome"><strong>' + esc(nome(p.a)) + ' ' + a + ' × ' + b + ' ' + esc(nome(p.b)) + '</strong><span class="muted">' + placar(p) + ' · vencedor: ' + esc(nome(vencedor(p))) + '</span></span>' + seloPartida(p) + '</li>';
  }).join('') + '</ul></div>' : '<p class="vazio">Nenhuma partida confirmada.</p>');
  return h + '</main>' + nav(NAV_PROF, '#/prof/mais');
}

// ----- Aluno -----
function minhaPosicao(t) {
  const i = t.ranking.findIndex((r) => r.id === ui.estado.usuario.id);
  return { pos: i + 1, linha: t.ranking[i] };
}

function alunoHome() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const { pos, linha, acima } = posicaoClasse(eu);
  const euJ = jogadorDe(eu);
  const proxTorneio = e.torneios.find((x) => x.status === 'inscricoes' && (inscricao(x).pode || inscricao(x).minha)) || e.torneios.find((x) => x.status !== 'encerrado');
  const meuJogo = e.torneios.filter((x) => x.status === 'andamento').flatMap((x) => x.jogos.filter((j) => !j.sets && (j.a === eu || j.b === eu)).map((j) => ({ ...j, t: x })))[0];
  const prox = e.aulas.find((a) => Date.parse(a.inicio) > agora());
  const paraConfirmar = e.partidas.filter((p) => p.status === 'pendente' && (p.a === eu || p.b === eu) && p.registradoPor !== eu);
  const aguardando = e.partidas.filter((p) => p.status === 'pendente' && p.registradoPor === eu);
  const minhasDisputas = e.partidas.filter((p) => p.status === 'disputa' && (p.a === eu || p.b === eu));
  const desafios = e.desafios.filter((d) => d.para === eu || d.de === eu);

  let h = topo('MatchPoint') + '<main class="conteudo">' + '<div>' + saudacao() + '<p class="muted" style="margin-top:2px">' + euJ.classe + ' Classe · ' + SEXO[euJ.sexo] + '</p></div>' +
    '<a class="rank-hero" href="#/aluno/rankings"><div><small>Sua posição</small><strong>' + pos + 'º</strong></div><div class="rank-hero-txt"><b>' + linha.pontos + ' pts na sua classe</b><small>' + (acima ? (acima.pontos > linha.pontos ? 'Faltam ' + (acima.pontos - linha.pontos) + ' pts para o ' + (pos - 1) + 'º lugar.' : 'Empatado com ' + esc(acima.nome) + '.') : 'Você lidera a sua classe.') + '</small></div>' + svg('chevron', 22) + '</a>';
  if (meuJogo) h += aviso_card('ranking', 'Seu próximo jogo: ' + NOME_FASE[meuJogo.fase].toLowerCase() + ' · ' + esc(meuJogo.t.nome), 'Você x ' + esc(nome(meuJogo.a === eu ? meuJogo.b : meuJogo.a)) + ' · ' + esc(dataHora(meuJogo.quando)) + ' · ' + esc(meuJogo.quadra), 'ok', '#/aluno/torneio/' + meuJogo.t.id);
  if (proxTorneio) h += secao('Próximo torneio', '#/aluno/torneios', 'Ver todos') + cardTorneio(proxTorneio, true);
  if (!e.turmas.length) h += aviso_card('convite', 'Você ainda não está em uma turma', 'Peça o código ao professor para entrar e ver as aulas.', 'neutro', '#/aluno/convite');

  if (prox) {
    const minha = prox.presencas[eu];
    const status = minha ? minha.status : 'pendente';
    const limite = Date.parse(prox.inicio) - 4 * HORA;
    const pode = agora() < limite;
    const hl = new Date(limite).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const conf = Object.values(prox.presencas).filter(ocupaVaga).length;
    const tp = e.turmas.find((x) => x.id === prox.turmaId);
    h += secao('Sua próxima aula') + '<article class="aula-card"><h3>' + esc(prox.tema || (tp ? tp.nome : 'Aula')) + '</h3><p>' + diaCurto(prox.inicio) + ', ' + hora(prox.inicio) + ' - ' + esc(prox.quadra) + ' - ' + conf + ' de ' + prox.vagas + ' vagas</p>' +
      bolinhas(conf, prox.vagas) + '<div class="rodape-aula">' + seloPresenca(minha, prox) + '<span>' + svg('perfil', 22) + 'Professor</span></div></article>';
    if (status === 'confirmado' && !ui.cancelando) {
      h += '<div class="botoes"><a class="btn sec" href="#/aluno/agenda">Ver aula</a><button class="btn perigo" data-acao="cancelar-presenca"' + (pode ? '' : ' disabled') + '>Cancelar</button></div>';
    } else if (status !== 'presente' && !ui.cancelando) {
      h += '<button class="btn' + (proxTorneio && inscricao(proxTorneio).pode ? ' sec' : '') + '" data-acao="presenca" data-aula="' + prox.id + '"' + (pode ? '' : ' disabled') + '>' + (status === 'cancelado' ? 'Confirmar de novo' : 'Confirmar presença') + '</button>';
    }
    h += '<p class="muted">' + (status === 'presente' ? 'Presença registrada pelo professor. Bom treino!' : pode ? 'Confirme ou cancele até ' + hl + ' (4h antes da aula).' : 'Prazo encerrado. O professor marca a presença no dia.') + '</p>';
    if (ui.cancelando) {
      h += '<form class="card" data-form="cancelar" data-aula="' + prox.id + '"><h3>Cancelar presença</h3><label class="campo">Motivo (opcional)<input name="motivo" placeholder="Ex.: consulta médica"></label>' +
        '<div class="botoes"><button type="button" class="btn sec pequeno" data-acao="desistir-cancelar">Voltar</button><button class="btn perigo pequeno" type="submit">Cancelar presença</button></div></form>';
    }
  }

  for (const p of paraConfirmar) {
    h += '<section class="card"><div class="linha"><span class="eyebrow">Placar para confirmar</span>' + seloPartida(p) + '</div>' + placarBox(p) +
      '<span class="muted">' + esc(nome(p.registradoPor)) + ' registrou. Restam ' + horasRestantes(p) + '; sem resposta, o placar é confirmado automaticamente.</span>';
    if (ui.contestando === p.id) {
      h += '<form data-form="contestar" data-partida="' + p.id + '" style="display:flex;flex-direction:column;gap:10px"><label class="campo">O que estava errado?<input name="motivo" required placeholder="Ex.: o segundo set foi 6-4 para mim"></label>' +
        '<div class="botoes"><button type="button" class="btn sec pequeno" data-acao="desistir-contestar">Voltar</button><button class="btn perigo pequeno" type="submit">Enviar contestação</button></div></form>';
    } else {
      h += '<div class="botoes"><button class="btn perigo pequeno" style="min-height:44px" data-acao="contestar" data-id="' + p.id + '">Contestar</button><button class="btn sec pequeno" style="min-height:44px" data-acao="confirmar-placar" data-id="' + p.id + '">' + svg('check', 16) + 'Confirmar</button></div>';
    }
    h += '</section>';
  }
  for (const p of minhasDisputas) {
    h += aviso_card('alerta', 'Placar em disputa', esc(nome(p.a)) + ' x ' + esc(nome(p.b)) + ' · o professor vai decidir o placar final.');
  }
  for (const p of aguardando) {
    const adv = p.a === eu ? p.b : p.a;
    h += aviso_card('relogio', 'Aguardando ' + esc(nome(adv)), placar(p) + ' · confirmação automática em ' + horasRestantes(p) + '.', 'neutro');
  }

  if (desafios.length) {
    h += secao('Desafios') + desafios.map((d) => aviso_card('bola', d.de === eu ? 'Você desafiou ' + esc(nome(d.para)) : esc(nome(d.de)) + ' te desafiou', 'Enviado em ' + so_data(d.criadoEm), 'ok')).join('');
  }
  h += '</main>' + nav(NAV_ALUNO, '#/aluno');
  return h;
}

function alunoAgenda() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const futuras = e.aulas.filter((a) => Date.parse(a.inicio) > agora());
  const passadas = e.aulas.filter((a) => Date.parse(a.inicio) <= agora()).reverse();
  // Semana atual com um ponto nos dias que têm aula.
  const hoje = new Date(agora());
  const inicioSemana = new Date(hoje); inicioSemana.setHours(0, 0, 0, 0); inicioSemana.setDate(hoje.getDate() - hoje.getDay());
  const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(inicioSemana); d.setDate(inicioSemana.getDate() + i); return d; });
  const temAula = (d) => e.aulas.some((a) => new Date(a.inicio).toDateString() === d.toDateString());
  const mes = hoje.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  const item = (a, passada) => {
    const t = e.turmas.find((x) => x.id === a.turmaId);
    return '<div class="timeline"><span class="timeline-hora">' + hora(a.inicio) + '</span><div class="timeline-card' + (passada ? ' passada' : '') + '">' +
      '<div class="linha"><span class="eyebrow">' + diaCurto(a.inicio) + ' · ' + esc(t ? t.nome : '') + '</span>' + seloPresenca(a.presencas[eu], a) + '</div>' +
      '<strong>' + esc(a.tema || 'Aula') + '</strong><span class="muted">' + esc(a.quadra) + '</span>' +
      (a.comentario ? '<span class="comentario">Professor: “' + esc(a.comentario) + '”</span>' : '') + '</div></div>';
  };
  return topo('Agenda') + '<main class="conteudo">' +
    '<h2 class="mes">' + mes.charAt(0).toUpperCase() + mes.slice(1) + '</h2>' +
    '<div class="semana">' + SEMANA.map((s) => '<span class="dia-nome">' + s.charAt(0) + '</span>').join('') +
    dias.map((d) => '<span class="dia-num' + (d.toDateString() === hoje.toDateString() ? ' hoje' : '') + '">' + d.getDate() + (temAula(d) ? '<i></i>' : '') + '</span>').join('') + '</div>' +
    secao('Próximas aulas') + (futuras.length ? futuras.map((a) => item(a)).join('') : '<p class="vazio">Nenhuma aula agendada.</p>') +
    secao('Aulas anteriores') + (passadas.length ? passadas.map((a) => item(a, true)).join('') : '<p class="vazio">Nenhuma aula ainda.</p>') +
    '</main>' + nav(NAV_ALUNO, '#/aluno/mais');
}

function alunoDesempenho() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const t = turmaAtual();
  const { pos, linha } = t ? minhaPosicao(t) : { pos: 0, linha: { pontos: 0, v: 0, d: 0 } };
  const minhas = e.partidas.filter((p) => p.status === 'confirmada' && (p.a === eu || p.b === eu)).slice(0, 6);
  const jogos = linha.v + linha.d;
  return topo('Meu desempenho') + '<main class="conteudo">' + chipsTurma() +
    '<section class="desempenho-hero"><span>' + (t ? esc(t.nome).toUpperCase() : 'SEM TURMA') + '</span>' +
    '<div><strong>' + linha.pontos + '</strong><small>pontos no ranking</small></div><div><strong>' + (pos ? pos + 'º' : '–') + '</strong><small>posição na turma</small></div></section>' +
    '<div class="metricas">' + metrica(jogos, 'Partidas') + metrica(linha.v, 'Vitórias') + metrica(jogos ? Math.round(linha.v / jogos * 100) + '%' : '–', 'Aproveitamento') + '</div>' +
    '<div class="secao"><h3>Fundamentos</h3><span class="selo ok">' + esc(e.eu.nivel) + '</span></div>' +
    '<div class="habilidades">' + FUNDAMENTOS.map(([k, rotulo]) => {
      const n = e.eu.fundamentos[k] || 0;
      return '<div class="habilidade"><div><strong>' + rotulo + '</strong><span>' + n + ' de 5</span></div><div class="barra"><span style="width:' + n * 20 + '%"></span></div></div>';
    }).join('') + '</div>' +
    (e.eu.comentario ? aviso_card('desempenho', 'Comentário do professor', '“' + esc(e.eu.comentario) + '”' + (e.eu.avaliadoEm ? ' · ' + so_data(e.eu.avaliadoEm) : ''), 'ok') : '<p class="muted">' + (e.eu.avaliadoEm ? 'Avaliado em ' + so_data(e.eu.avaliadoEm) : 'Ainda não avaliado') + '</p>') +
    secao('Últimas partidas') + '<div class="card" style="padding:8px 12px"><ul class="lista">' + (minhas.length ? minhas.map((p) => {
      const ganhei = vencedor(p) === eu;
      const adv = p.a === eu ? p.b : p.a;
      return '<li><span class="avatar mini ' + (ganhei ? 'v' : 'd') + '">' + (ganhei ? 'V' : 'D') + '</span><span class="nome"><strong>vs ' + esc(nome(adv)) + '</strong><span class="muted">' + placar(p) + ' · ' + so_data(p.criadoEm) + '</span></span><span class="pts">' + (ganhei ? '+10' : '+0') + ' pts</span></li>';
    }).join('') : '<li class="vazio">Nenhuma partida confirmada.</li>') + '</ul></div></main>' + nav(NAV_ALUNO, '#/aluno/mais');
}

function alunoRanking() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const t = turmaAtual();
  if (!t) return alunoHome();
  const desafiados = new Set(e.desafios.filter((d) => d.de === eu).map((d) => d.para));
  const r = t.ranking;
  const { pos, linha } = minhaPosicao(t);
  const podioJogador = (i, classe) => r[i] ? '<div class="podio-jogador ' + classe + '">' + (i === 0 ? '<span class="coroa">' + svg('coroa', 18) + '</span>' : '') + avatar(r[i].id, r[i].nome) +
    '<strong>' + (r[i].id === eu ? 'Você' : esc(primeiroNome(r[i].nome))) + '</strong><small>' + r[i].pontos + ' pts</small><i>' + (i + 1) + '</i></div>' : '';
  const acima = pos > 1 ? r[pos - 2] : null;
  const falta = acima ? acima.pontos - linha.pontos : 0;
  return topo('Minha turma') + '<main class="conteudo">' + chipsTurma() +
    '<div class="podio">' + podioJogador(1, 'p2') + podioJogador(0, 'p1') + podioJogador(2, 'p3') + '</div>' +
    '<ul class="ranking-lista">' + r.map((x, i) =>
      '<li class="ranking-linha' + (x.id === eu ? ' eu' : '') + '"><span class="pos">' + (i + 1) + '</span>' + avatar(x.id, x.nome, 'mini') +
      '<span class="nome"><strong>' + esc(x.nome) + (x.id === eu ? ' (você)' : '') + '</strong><span class="muted">' + x.v + 'V · ' + x.d + 'D</span></span><span class="pts">' + x.pontos + ' pts</span>' +
      (x.id === eu ? '<span></span>' : desafiados.has(x.id) ? '<span class="selo ok">Enviado</span>' : '<button class="btn sec pequeno" data-acao="desafiar" data-id="' + x.id + '" data-turma="' + t.id + '" aria-label="Desafiar ' + esc(x.nome) + '">Desafiar</button>') + '</li>'
    ).join('') + '</ul>' +
    (acima ? aviso_card('ranking', falta > 0 ? 'Faltam ' + falta + ' pontos' : 'Empatado em pontos', falta > 0 ? 'para você alcançar o ' + (pos - 1) + 'º lugar. Uma vitória vale 10.' : 'com ' + esc(acima.nome) + '. A próxima vitória te leva para cima.') : pos === 1 ? aviso_card('coroa', 'Você lidera a turma', 'Continue vencendo para manter o 1º lugar.', 'ok') : '') +
    '<p class="muted">' + esc(t.nome) + ' · vitória +10 · derrota 0 · só contam partidas confirmadas. Desafios só entre alunos da mesma turma.</p>' +
    '<button class="link" style="align-self:center" data-acao="sair-turma" data-turma="' + t.id + '">Sair da turma ' + esc(t.nome) + '</button>' +
    '</main>' + nav(NAV_ALUNO, '#/aluno/mais');
}

function alunoConvite() {
  return '<div class="convite-tela"><div class="quadra-arte"><div class="linhas-quadra"></div><div class="bola-flutuante" aria-hidden="true">' + logoBola(78) + '</div>' +
    '<a class="icone-btn" href="#/aluno" aria-label="Voltar">' + svg('voltar') + '</a></div>' +
    '<div class="convite-texto"><span class="eyebrow">Convite da turma</span><h2>Seu jogo começa aqui.</h2>' +
    '<p class="muted">Digite o código que seu professor compartilhou. Pelo código você entra direto, sem aprovação.</p>' +
    '<form data-form="codigo" style="display:flex;flex-direction:column;gap:12px"><label class="codigo-campo"><span>CÓDIGO DO CONVITE</span><input name="codigo" maxlength="6" required placeholder="ABC123" autocomplete="off"></label>' +
    '<span class="muted" style="font-size:12px">Para testar: INI456 (entra na turma Iniciante B) ou XYZ789 (código expirado).</span>' +
    '<button class="btn" type="submit">' + svg('seta', 18) + 'Entrar na turma</button></form></div></div>' + nav(NAV_ALUNO, '#/aluno/mais');
}

function alunoRegistrar() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const t = turmaAtual();
  if (!t) return alunoHome();
  const outros = t.membros.filter((m) => m !== eu);
  return topo('Registrar partida', { voltar: '#/aluno' }) + '<main class="conteudo">' +
    '<div><span class="eyebrow">Nova partida</span><h2 style="margin-top:4px">Como foi o jogo?</h2><p class="muted" style="margin-top:4px">Registre o resultado. O adversário confirma e o ranking atualiza.</p></div>' + chipsTurma() +
    '<form data-form="registrar" style="display:flex;flex-direction:column;gap:14px"><input type="hidden" name="turmaId" value="' + t.id + '">' +
    '<label class="campo">Adversário<select name="adversarioId">' + outros.map((m) => '<option value="' + m + '">' + esc(nome(m)) + '</option>').join('') + '</select></label>' +
    '<div class="card">' + camposSets('Você', 'Adversário') + '</div>' +
    aviso_card('relogio', '24h para confirmar', 'O adversário confirma ou contesta. Sem resposta, o placar vale automaticamente.', 'neutro') +
    '<button class="btn" type="submit">' + svg('check', 18) + 'Enviar para confirmação</button></form></main>' + nav(NAV_ALUNO, '#/aluno/mais');
}

function telaPerfil() {
  const e = ui.estado;
  const u = e.usuario;
  const prof = u.papel === 'professor';
  return topo('Perfil') + '<main class="conteudo"><div class="perfil">' + avatar(u.id, u.nome.replace(/^Prof\.\s*/, ''), 'grande') + '<div><h2>' + esc(u.nome) + '</h2><p>' + (prof ? 'Professor' : 'Aluno · ' + esc(e.eu.nivel)) + '</p></div></div>' +
    secao(e.turmas.length === 1 ? 'Sua turma' : 'Suas turmas') + '<div class="card"><ul class="lista">' + (e.turmas.map((t) => '<li><span class="nome"><strong>' + esc(t.nome) + '</strong><span class="muted">' + t.membros.length + (t.membros.length === 1 ? ' aluno' : ' alunos') + '</span></span></li>').join('') || '<li class="vazio">Nenhuma turma.</li>') + '</ul></div>' +
    secao('Demonstração') + '<div class="modos perfil-tema">' + cartaoReset() + '</div>' +
    secao('Aparência') + '<div class="modos perfil-tema">' + cartaoTema() + '</div>' +
    '<button type="button" class="btn perigo" data-acao="sair">Sair da conta</button></main>' + nav(prof ? NAV_PROF : NAV_ALUNO, base() + '/mais');
}

// ----- Torneios, rankings e jogadores (aluno e professor) -----
// Cartão de torneio. "destaque" põe o botão principal (Inscrever-se) quando o aluno pode se inscrever.
function cardTorneio(t, destaque) {
  const prof = ui.estado.usuario.papel === 'professor';
  const rota = base() + '/torneio/' + t.id;
  const ins = inscricao(t);
  let acao;
  if (prof) acao = '<a class="btn sec pequeno" href="' + rota + '">Gerenciar</a>';
  else if (ins.minha) acao = ins.minha.status === 'aprovada' ? '<span class="selo ok">Inscrição aprovada</span>' : '<span class="selo pend">Aguardando aprovação</span>';
  else if (ins.pode && destaque) acao = '<button class="btn pequeno" data-acao="inscrever" data-torneio="' + t.id + '">Inscrever-se</button>';
  else acao = '<a class="btn sec pequeno" href="' + rota + '">Ver torneio</a>';
  const prazo = t.status === 'inscricoes' ? 'Inscrições até ' + so_data(t.inscricoesAte) : t.status === 'andamento' ? 'Termina em ' + so_data(t.fim) : 'Encerrado em ' + so_data(t.fim);
  return '<article class="card torneio-card"><div class="linha">' + seloTorneio(t) + '<span class="muted">' + esc(classesDe(t)) + '</span></div>' +
    '<a class="torneio-nome" href="' + rota + '"><h3>' + esc(t.nome) + '</h3></a>' +
    '<span class="info-ic">' + svg('agenda', 18) + esc(periodo(t)) + ' · ' + esc(t.local) + '</span>' +
    (t.status === 'inscricoes' ? vagasTorneio(t) : '') +
    '<div class="linha"><span class="muted">' + prazo + '</span>' + acao + '</div></article>';
}

function telaTorneios() {
  const e = ui.estado;
  const prof = e.usuario.papel === 'professor';
  const filtros = [['abertos', 'Abertos', (t) => t.status === 'inscricoes'], ['andamento', 'Em andamento', (t) => t.status === 'andamento'], ['encerrados', 'Encerrados', (t) => t.status === 'encerrado']];
  const [, , filtro] = filtros.find(([k]) => k === ui.filtroTorneio) || filtros[0];
  const lista = e.torneios.filter(filtro);
  if (ui.filtroTorneio === 'encerrados') lista.reverse();
  return topo('Torneios') + '<main class="conteudo">' +
    (prof ? '<a class="btn" href="#/prof/novo-torneio">' + svg('mais', 18) + 'Criar torneio</a>' : '') +
    '<div class="chips" role="group" aria-label="Filtrar torneios">' + filtros.map(([k, r]) => '<button type="button" class="chip' + (k === ui.filtroTorneio ? ' on" aria-pressed="true' : '') + '" data-acao="filtro-torneio" data-v="' + k + '">' + r + '</button>').join('') + '</div>' +
    (lista.length ? lista.map((t, i) => cardTorneio(t, !prof && i === lista.findIndex((x) => inscricao(x).pode))).join('') : '<p class="vazio">Nenhum torneio aqui.</p>') +
    '</main>' + nav(prof ? NAV_PROF : NAV_ALUNO, base() + '/torneios');
}

// Detalhe do torneio: o aluno vê e se inscreve; o professor gerencia (jogos, chave, inscritos).
function telaTorneio(id) {
  const e = ui.estado;
  const t = torneioDe(id);
  if (!t) return telaTorneios();
  const prof = e.usuario.papel === 'professor';
  const cab = '<div class="linha">' + seloTorneio(t) + '<span class="muted">' + esc(classesDe(t)) + '</span></div>' +
    '<span class="info-ic">' + svg('agenda', 18) + esc(periodo(t)) + '</span><span class="info-ic">' + svg('local', 18) + esc(t.local) + '</span>';
  let h = topo(t.nome, { voltar: base() + '/torneios' }) + '<main class="conteudo">' + cab;
  h += prof ? gerenciarTorneio(t) : verTorneio(t);
  return h + '</main>' + nav(prof ? NAV_PROF : NAV_ALUNO, base() + '/torneios');
}

function verTorneio(t) {
  const eu = ui.estado.usuario.id;
  let h = '';
  if (t.status === 'inscricoes') {
    const ins = inscricao(t);
    h += '<section class="card">' + vagasTorneio(t) + '<span class="muted">Inscrições até ' + so_data(t.inscricoesAte) + ' às 23:00. O professor aprova cada inscrição.</span>';
    if (ins.minha) {
      h += '<div class="linha">' + (ins.minha.status === 'aprovada' ? '<span class="selo ok">Inscrição aprovada</span>' : '<span class="selo pend">Aguardando aprovação</span>') +
        '<button class="btn perigo pequeno" data-acao="cancelar-inscricao" data-torneio="' + t.id + '">Cancelar inscrição</button></div>';
    } else if (ins.pode) {
      h += '<button class="btn" data-acao="inscrever" data-torneio="' + t.id + '">Inscrever-se</button>';
    } else {
      h += '<span class="muted"><strong style="color:var(--texto)">Você não pode se inscrever:</strong> ' + esc(ins.motivo) + '</span>';
    }
    h += '</section>';
    const aprovados = t.inscricoes.filter((i) => i.status === 'aprovada');
    h += secao('Inscritos · ' + aprovados.length) + '<div class="card" style="padding:8px 12px"><ul class="lista">' +
      (aprovados.length ? aprovados.map((i) => linhaJogador(i.alunoId)).join('') : '<li class="vazio">Ninguém aprovado ainda.</li>') + '</ul></div>';
  } else {
    const meu = t.jogos.find((j) => !j.sets && (j.a === eu || j.b === eu));
    if (meu) {
      const adv = meu.a === eu ? meu.b : meu.a;
      h += '<section class="card"><span class="eyebrow">Seu próximo jogo</span><div class="confronto">' + avatar(eu, nome(eu), 'mini') + '<strong>Você</strong><span class="muted">x</span>' + avatar(adv, nome(adv), 'mini') + '<strong>' + esc(nome(adv)) + '</strong></div>' +
        '<span class="info-ic">' + svg('relogio', 18) + NOME_FASE[meu.fase] + ' · ' + esc(dataHora(meu.quando)) + ' · ' + esc(meu.quadra) + '</span></section>';
    }
    if (t.status === 'encerrado') h += campeaoCard(t);
    h += secao('Chave') + chave(t);
  }
  return h + pontosFaseCard();
}

function campeaoCard(t) {
  const f = t.jogos.find((j) => j.fase === 'final' && j.sets);
  if (!f) return '';
  const w = vencedor(f);
  return '<a class="rank-hero" href="' + base() + '/jogador/' + w + '"><div><small>Campeão</small><strong>' + svg('coroa', 34) + '</strong></div><div class="rank-hero-txt"><b>' + esc(nome(w)) + '</b><small>Final: ' + esc(placarPara(f, w)) + ' contra ' + esc(nome(w === f.a ? f.b : f.a)) + '</small></div>' + svg('chevron', 22) + '</a>';
}

// Pendências dos torneios para o professor (início e ponto na barra).
function pendenciasTorneio() {
  const out = [];
  for (const t of ui.estado.torneios) {
    const pend = t.inscricoes.filter((i) => i.status === 'pendente').length;
    if (t.status === 'inscricoes' && pend) out.push({ t, titulo: 'Aprove ' + pend + (pend > 1 ? ' inscrições' : ' inscrição'), aba: 'inscritos', rotulo: 'Ver' });
    if (t.status === 'inscricoes' && agora() > Date.parse(t.inscricoesAte)) out.push({ t, titulo: 'Gere a chave', aba: 'inscritos', rotulo: 'Gerar' });
    if (t.status === 'andamento') {
      const j = t.jogos.find((x) => !x.sets);
      if (j) out.push({ t, titulo: 'Lance o placar: ' + NOME_FASE[j.fase].toLowerCase(), aba: 'jogos', rotulo: 'Lançar' });
      else out.push({ t, titulo: 'Encerre o torneio', aba: 'jogos', rotulo: 'Encerrar' });
    }
  }
  return out;
}

function gerenciarTorneio(t) {
  const padrao = t.status === 'inscricoes' ? 'inscritos' : t.status === 'andamento' ? 'jogos' : 'chave';
  const aba = ui.abaTorneio[t.id] || padrao;
  let h = '<div class="chips" role="group" aria-label="Seções do torneio">' + [['jogos', 'Jogos'], ['chave', 'Chave'], ['inscritos', 'Inscritos']].map(([k, r]) =>
    '<button type="button" class="chip' + (k === aba ? ' on" aria-pressed="true' : '') + '" data-acao="aba-torneio" data-torneio="' + t.id + '" data-v="' + k + '">' + r + '</button>').join('') + '</div>';
  if (aba === 'chave') return h + (t.status === 'encerrado' ? campeaoCard(t) : '') + chave(t) + pontosFaseCard();
  if (aba === 'inscritos') {
    const pend = t.inscricoes.filter((i) => i.status === 'pendente');
    const aprov = t.inscricoes.filter((i) => i.status === 'aprovada');
    if (t.status === 'inscricoes') h += '<section class="card">' + vagasTorneio(t) + '<span class="muted">Inscrições até ' + so_data(t.inscricoesAte) + '. A chave usa os 8 (ou 4) melhores do ranking entre os aprovados.</span>' +
      '<button class="btn" data-acao="gerar-chave" data-torneio="' + t.id + '"' + (aprov.length >= 4 ? '' : ' disabled') + '>Fechar inscrições e gerar chave</button>' +
      (aprov.length >= 4 ? '' : '<span class="muted">Precisa de pelo menos 4 inscrições aprovadas.</span>') + '</section>';
    if (pend.length) {
      h += secao('Para aprovar · ' + pend.length) + '<div class="card" style="padding:8px 12px"><ul class="lista">' + pend.map((i) =>
        '<li>' + avatar(i.alunoId, nome(i.alunoId), 'mini') + '<span class="nome"><strong>' + esc(nome(i.alunoId)) + '</strong><span class="muted">' + esc(jogadorDe(i.alunoId).classe) + ' Classe · ' + ui.estado.pontosTorneio[i.alunoId].pontos + ' pts</span></span>' +
        '<button class="btn perigo pequeno" data-acao="recusar" data-torneio="' + t.id + '" data-aluno="' + i.alunoId + '" aria-label="Recusar ' + esc(nome(i.alunoId)) + '">Recusar</button>' +
        '<button class="btn sec pequeno" data-acao="aprovar" data-torneio="' + t.id + '" data-aluno="' + i.alunoId + '" aria-label="Aprovar ' + esc(nome(i.alunoId)) + '">Aprovar</button></li>').join('') + '</ul></div>';
    }
    return h + secao('Aprovados · ' + aprov.length) + '<div class="card" style="padding:8px 12px"><ul class="lista">' + (aprov.length ? aprov.map((i) => linhaJogador(i.alunoId)).join('') : '<li class="vazio">Ninguém aprovado ainda.</li>') + '</ul></div>';
  }
  // Jogos
  if (t.status === 'inscricoes') return h + '<p class="vazio">Os jogos aparecem quando você gerar a chave.</p>';
  const prox = t.jogos.filter((j) => !j.sets).sort((x, y) => ['quartas', 'semi', 'final'].indexOf(x.fase) - ['quartas', 'semi', 'final'].indexOf(y.fase) || x.ordem - y.ordem)[0];
  if (prox && t.status === 'andamento') {
    h += '<form class="card" data-form="placar-torneio" data-torneio="' + t.id + '" data-jogo="' + prox.id + '"><span class="eyebrow">Próximo jogo · ' + NOME_FASE[prox.fase] + '</span>' +
      '<h3>' + esc(nome(prox.a)) + ' x ' + esc(nome(prox.b)) + '</h3><span class="info-ic">' + svg('relogio', 18) + esc(dataHora(prox.quando)) + ' · ' + esc(prox.quadra) + '</span>' +
      camposSets(primeiroNome(nome(prox.a)), primeiroNome(nome(prox.b))) + '<button class="btn" type="submit">' + svg('check', 18) + 'Lançar placar</button></form>';
  }
  const lancados = t.jogos.filter((j) => j.sets).sort((x, y) => y.quando.localeCompare(x.quando) || ['quartas', 'semi', 'final'].indexOf(y.fase) - ['quartas', 'semi', 'final'].indexOf(x.fase));
  h += secao('Jogos lançados · ' + lancados.length) + '<div class="card" style="padding:8px 12px"><ul class="lista">' + (lancados.length ? lancados.map((j) =>
    '<li><span class="nome"><span class="muted">' + NOME_FASE[j.fase] + '</span><strong>' + esc(nome(j.a)) + ' x ' + esc(nome(j.b)) + '</strong><span class="muted">' + placar(j) + ' · vencedor: ' + esc(primeiroNome(nome(vencedor(j)))) + '</span></span><span class="selo ok">Lançado</span></li>').join('') : '<li class="vazio">Nenhum jogo lançado.</li>') + '</ul></div>';
  if (t.status === 'andamento') {
    const pronto = !prox;
    h += '<button class="btn' + (pronto ? '' : ' sec') + '" data-acao="encerrar-torneio" data-torneio="' + t.id + '"' + (pronto ? '' : ' disabled') + '>Encerrar e somar pontos</button>' +
      '<p class="muted" style="text-align:center">' + (pronto ? 'O campeão e a pontuação de cada fase vão para o ranking.' : 'Fica liberado quando o placar da final for lançado.') + '</p>';
  }
  return h;
}

function linhaJogador(id) {
  const j = jogadorDe(id);
  const p = ui.estado.pontosTorneio[id];
  return '<li><a class="item" style="flex:1;min-height:0;padding:0" href="' + base() + '/jogador/' + id + '">' + avatar(id, j.nome, 'mini') + '<span class="nome"><strong>' + esc(j.nome) + (id === ui.estado.usuario.id ? ' (você)' : '') + '</strong><span class="muted">' + j.classe + ' Classe · ' + SEXO[j.sexo] + '</span></span><span class="pts">' + p.pontos + ' pts</span></a></li>';
}

function telaRankings() {
  const e = ui.estado;
  const prof = e.usuario.papel === 'professor';
  const eu = prof ? null : jogadorDe(e.usuario.id);
  const sexo = ui.rankSexo || (eu ? eu.sexo : 'M');
  const classe = ui.rankClasse || (eu ? eu.classe : '4ª');
  const r = rankingClasse(sexo, classe);
  return topo('Rankings') + '<main class="conteudo">' +
    '<div class="chips" role="group" aria-label="Categoria">' + [['M', 'Masculino'], ['F', 'Feminino']].map(([k, rot]) => '<button type="button" class="chip' + (k === sexo ? ' on" aria-pressed="true' : '') + '" data-acao="rank-sexo" data-v="' + k + '">' + rot + '</button>').join('') + '</div>' +
    '<div class="chips classes" role="group" aria-label="Classe"><span>Classe</span>' + CLASSES.map((c) => '<button type="button" class="chip' + (c === classe ? ' on" aria-pressed="true' : '') + '" data-acao="rank-classe" data-v="' + c + '">' + c + '</button>').join('') + '</div>' +
    '<ul class="ranking-lista">' + (r.length ? r.map((x, i) =>
      '<li class="ranking-linha' + (eu && x.id === eu.id ? ' eu' : '') + '"><span class="pos">' + (i + 1) + '</span>' + avatar(x.id, x.nome, 'mini') +
      '<a class="nome" href="' + base() + '/jogador/' + x.id + '"><strong>' + esc(x.nome) + (eu && x.id === eu.id ? ' (você)' : '') + '</strong><span class="muted">' + x.torneios + (x.torneios === 1 ? ' torneio' : ' torneios') + (x.titulos ? ' · ' + x.titulos + (x.titulos > 1 ? ' títulos' : ' título') : '') + '</span></a><span class="pts">' + x.pontos + ' pts</span></li>'
    ).join('') : '<li class="vazio">Ninguém nesta classe ainda.</li>') + '</ul>' +
    '<p class="muted">Soma dos pontos de torneio: campeão ' + e.pontosFase.campeao + ', vice ' + e.pontosFase.vice + ', semifinal ' + e.pontosFase.semi + ', quartas ' + e.pontosFase.quartas + '. O ranking da turma, com os desafios, fica em Mais.</p>' +
    '</main>' + nav(prof ? NAV_PROF : NAV_ALUNO, base() + '/rankings');
}

function alunoJogadores() {
  const e = ui.estado;
  const eu = e.usuario.id;
  const colegas = new Set(e.turmas.flatMap((t) => t.membros));
  const ordem = (x, y) => x.nome.localeCompare(y.nome);
  const daTurma = e.jogadores.filter((j) => colegas.has(j.id) && j.id !== eu).sort(ordem);
  const outros = e.jogadores.filter((j) => !colegas.has(j.id) && j.id !== eu).sort(ordem);
  const bloco = (lista) => '<div class="card" style="padding:8px 12px"><ul class="lista">' + lista.map((j) => linhaJogador(j.id)).join('') + '</ul></div>';
  return topo('Jogadores') + '<main class="conteudo">' +
    (daTurma.length ? secao('Da sua turma') + bloco(daTurma) : '') + secao('Outros jogadores do circuito') + bloco(outros) +
    '</main>' + nav(NAV_ALUNO, '#/aluno/jogadores');
}

function telaJogador(id) {
  const e = ui.estado;
  const j = jogadorDe(id);
  if (!j) return telaRankings();
  const prof = e.usuario.papel === 'professor';
  const eu = e.usuario.id;
  const { pos } = posicaoClasse(id);
  const p = e.pontosTorneio[id];
  const jogos = jogosDe(id);
  const v = j.v + jogos.filter((x) => !x.seed && vencedor(x) === id).length;
  const d = j.d + jogos.filter((x) => !x.seed && vencedor(x) !== id).length;
  let h = topo('Jogador', { voltar: base() + '/rankings' }) + '<main class="conteudo">' +
    '<div class="perfil">' + avatar(id, j.nome, 'grande') + '<div><h2>' + esc(j.nome) + (id === eu ? ' (você)' : '') + '</h2><p>' + j.classe + ' Classe · ' + SEXO[j.sexo] + ' · ' + esc(j.cidade) + '</p></div></div>' +
    '<div class="tags"><span class="tag">' + esc(j.mao) + '</span><span class="tag">Backhand ' + esc(j.backhand.toLowerCase()) + '</span><span class="tag">Joga desde ' + j.desde + '</span></div>' +
    '<div class="metricas">' + metrica(pos + 'º', 'Na classe') + metrica(v + '-' + d, 'Vitórias-derrotas') + metrica(p.titulos, p.titulos === 1 ? 'Título' : 'Títulos') + '</div>';
  if (!prof && id !== eu) {
    const turma = e.turmas.find((t) => t.membros.includes(id) && t.membros.includes(eu));
    const enviado = e.desafios.some((x) => x.de === eu && x.para === id);
    if (turma && !enviado) h += '<button class="btn" data-acao="desafiar" data-id="' + id + '" data-turma="' + turma.id + '">Desafiar ' + esc(primeiroNome(j.nome)) + '</button>';
    else if (enviado) h += '<span class="selo ok" style="align-self:center">Desafio enviado</span>';
    else h += '<p class="muted" style="text-align:center">Desafios só entre colegas da mesma turma. Vocês podem se enfrentar nos torneios.</p>';
    const entre = jogos.filter((x) => x.a === eu || x.b === eu);
    if (entre.length) {
      const meus = entre.filter((x) => vencedor(x) === eu).length;
      h += '<p class="muted" style="text-align:center">Confronto direto: você ' + meus + ' x ' + (entre.length - meus) + ' ' + esc(primeiroNome(j.nome)) + '</p>';
    }
  }
  h += secao('Últimos jogos') + '<div class="card" style="padding:8px 12px"><ul class="lista">' + (jogos.length ? jogos.slice(0, 5).map((x) => {
    const ganhou = vencedor(x) === id;
    const adv = x.a === id ? x.b : x.a;
    return '<li><span class="avatar mini ' + (ganhou ? 'v' : 'd') + '">' + (ganhou ? 'V' : 'D') + '</span><span class="nome"><strong>vs ' + esc(nome(adv)) + '</strong><span class="muted">' + esc(x.onde) + '</span></span><span class="placar-curto">' + placarPara(x, id) + '</span></li>';
  }).join('') : '<li class="vazio">Nenhum jogo ainda.</li>') + '</ul></div>';
  return h + '</main>' + nav(prof ? NAV_PROF : NAV_ALUNO, prof ? '#/prof/rankings' : '#/aluno/jogadores');
}

// "Mais": o que era menu antes (aulas, turma, desempenho) e a conta.
function telaMais() {
  const e = ui.estado;
  const prof = e.usuario.papel === 'professor';
  const item = (rota, icone, titulo, sub) => '<a class="item" href="' + rota + '"><span class="item-ic">' + svg(icone, 22) + '</span><span class="nome"><strong>' + titulo + '</strong>' + (sub ? '<span class="muted">' + sub + '</span>' : '') + '</span>' + svg('chevron') + '</a>';
  const grupo = (itens) => '<div class="card" style="padding:6px 8px"><div class="lista">' + itens.join('') + '</div></div>';
  const prox = e.aulas.find((a) => Date.parse(a.inicio) > agora());
  const disputas = e.partidas.filter((p) => p.status === 'disputa').length;
  let h = topo('Mais') + '<main class="conteudo">';
  if (prof) {
    h += secao('Aulas e turmas') + grupo([
      item('#/prof/aulas', 'agenda', 'Aulas', prox ? 'Próxima: ' + diaCurto(prox.inicio).toLowerCase() + ', ' + hora(prox.inicio) : 'Nenhuma aula agendada'),
      item('#/prof/partidas', 'bola', 'Partidas e disputas', disputas ? disputas + (disputas > 1 ? ' placares em disputa' : ' placar em disputa') : 'Nada para decidir'),
      item('#/prof/alunos', 'convite', 'Convite por código', 'Gere ou revogue o código da turma')]);
  } else {
    const t = e.turmas[0];
    h += secao('Aulas e turma') + grupo([
      item('#/aluno/agenda', 'agenda', 'Agenda de aulas', prox ? 'Próxima: ' + diaCurto(prox.inicio).toLowerCase() + ', ' + hora(prox.inicio) + ' · ' + esc(prox.quadra) : 'Nenhuma aula agendada'),
      item('#/aluno/ranking', 'ranking', 'Minha turma e desafios', t ? esc(t.nome) + ' · ' + t.membros.length + ' alunos' : 'Você ainda não está em uma turma'),
      item('#/aluno/desempenho', 'desempenho', 'Avaliação por fundamento', e.eu.avaliadoEm ? 'Média ' + decimal(media(e.eu.fundamentos)) + ' · ' + esc(e.eu.nivel) : 'Ainda não avaliado'),
      item('#/aluno/registrar', 'check', 'Registrar resultado', 'Desafio entre colegas da turma')]);
  }
  h += secao('Conta') + grupo([
    ...(prof ? [] : [item('#/aluno/convite', 'convite', 'Entrar em turma com código')]),
    item(base() + '/perfil', 'perfil', 'Perfil e aparência', temaEscuro() ? 'Tema escuro' : 'Tema claro'),
    '<button type="button" class="item" data-acao="sair" style="width:100%;border:0;background:none;font:inherit;text-align:left;cursor:pointer"><span class="item-ic">' + svg('sair', 22) + '</span><span class="nome"><strong>Sair da conta</strong></span></button>']);
  return h + '</main>' + nav(prof ? NAV_PROF : NAV_ALUNO, base() + '/mais');
}

function profNovoTorneio() {
  const d = (dias) => { const x = new Date(agora() + dias * 24 * HORA); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const opcao = (nomeCampo, tipo, valor, rotulo, marcado) => '<label class="opcao"><input type="' + tipo + '" name="' + nomeCampo + '" value="' + valor + '"' + (marcado ? ' checked' : '') + '>' + rotulo + '</label>';
  return topo('Novo torneio', { voltar: '#/prof/torneios' }) + '<main class="conteudo">' +
    '<form data-form="novo-torneio" style="display:flex;flex-direction:column;gap:14px">' +
    '<label class="campo">Nome<input name="nome" required minlength="3" value="Copa de Verão"></label>' +
    '<label class="campo">Local<input name="local" value="Clube de Tênis Olímpia"></label>' +
    '<div class="grade2"><label class="campo">Começa em<input name="inicio" type="date" value="' + d(21) + '" required></label><label class="campo">Termina em<input name="fim" type="date" value="' + d(22) + '" required></label></div>' +
    '<div class="grade2"><label class="campo">Inscrições até<input name="inscricoesAte" type="date" value="' + d(14) + '" required></label>' +
    '<label class="campo">Vagas<select name="vagas">' + [4, 8, 16, 32].map((v) => '<option' + (v === 8 ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label></div>' +
    '<fieldset class="grupo-opcoes"><legend>Classes</legend><div class="opcoes">' + CLASSES.map((c) => opcao('classes', 'checkbox', c, c, c === '4ª' || c === '5ª')).join('') + '</div></fieldset>' +
    '<fieldset class="grupo-opcoes"><legend>Categoria</legend><div class="opcoes">' + [['M', 'Masculino'], ['F', 'Feminino'], ['todos', 'Aberto a todos']].map(([v, r]) => opcao('sexo', 'radio', v, r, v === 'todos')).join('') + '</div></fieldset>' +
    '<span class="muted">Eliminatória simples. Pontos para o ranking: campeão ' + ui.estado.pontosFase.campeao + ', vice ' + ui.estado.pontosFase.vice + ', semifinal ' + ui.estado.pontosFase.semi + ', quartas ' + ui.estado.pontosFase.quartas + '.</span>' +
    '<button class="btn" type="submit">' + svg('check', 18) + 'Publicar torneio</button></form></main>' + nav(NAV_PROF, '#/prof/torneios');
}

// Painel lateral (só aparece no computador): mostra o fluxo do perfil logado, como no protótipo do Gabriel.
const PASSOS = {
  professor: [['#/prof', 'Início e presenças'], ['#/prof/torneios', 'Torneios'], ['#/prof/novo-torneio', 'Criar torneio'], ['#/prof/rankings', 'Ranking por classe'], ['#/prof/alunos', 'Alunos e convite'], ['#/prof/aulas', 'Criar aula'], ['#/prof/partidas', 'Partidas e disputas']],
  aluno: [['#/aluno', 'Início e presença'], ['#/aluno/torneios', 'Torneios e inscrição'], ['#/aluno/rankings', 'Ranking por classe'], ['#/aluno/jogadores', 'Jogadores'], ['#/aluno/ranking', 'Turma e desafios'], ['#/aluno/agenda', 'Agenda'], ['#/aluno/registrar', 'Registrar resultado']]
};
function cartaoReset() {
  return '<button type="button" class="modo" data-acao="reset"><span class="ic-modo">' + svg('reiniciar', 20) + '</span>' +
    '<span><strong>Reiniciar demonstração</strong>Volta aulas, presenças, partidas e pontos ao começo.</span></button>';
}
function cartaoTema() {
  return '<button type="button" class="modo' + (temaEscuro() ? ' on' : '') + '" data-acao="tema" role="switch" aria-checked="' + temaEscuro() + '"><span class="chave" aria-hidden="true"></span>' +
    '<span><strong>Tema escuro</strong>Troca o verde da quadra pelo azul.</span></button>';
}
function cartaoModo() {
  return '<div class="modos">' + cartaoTema() + '<a class="modo' + (DUO ? ' on' : '') + '" href="' + (DUO ? location.pathname : '?duo=1') + '" role="switch" aria-checked="' + DUO + '"><span class="chave" aria-hidden="true"></span>' +
    '<span><strong>Modo apresentação</strong>' + (DUO ? 'Dois celulares lado a lado. Clique para voltar a um só.' : 'Mostra professor e aluno lado a lado, cada um com o próprio login.') + '</span></a></div>';
}
function painel(rota) {
  const papel = ui.estado ? ui.estado.usuario.papel : null;
  const marca = '<div class="marca-painel"><div class="marca-q">' + logoBola(30) + '</div><div><strong>MatchPoint</strong><span>Protótipo local · FATEC Olímpia</span></div></div>';
  if (DUO) {
    return marca + '<span class="eyebrow" style="color:var(--cinza);margin:0 0 14px 14px">Como apresentar</span>' +
      '<p class="dica texto">1. No celular da esquerda, entre como <strong>professor</strong>.</p><p class="dica texto">2. No da direita, entre como <strong>aluno</strong>.</p>' +
      '<p class="dica texto">3. Confirme presença no aluno e mostre a lista do professor mudando na hora.</p>' + '<p class="dica texto">4. Inscreva o aluno no Open de Verão e aprove em Torneios, no professor.</p>' + cartaoModo();
  }
  let h = marca +
    '<div class="papel" aria-label="Perfil"><span class="' + (papel === 'professor' ? 'on' : '') + '">Professor</span><span class="' + (papel === 'aluno' ? 'on' : '') + '">Aluno</span></div>';
  if (!papel) {
    return h + '<span class="eyebrow" style="color:var(--cinza);margin:0 0 14px 14px">Como testar</span>' +
      '<p class="dica texto">1. Entre como <strong>professor</strong> nesta janela.</p><p class="dica texto">2. Abra outra janela e entre como <strong>aluno</strong>.</p>' +
      '<p class="dica texto">3. Confirme presença no aluno e veja a lista do professor mudar sozinha.</p>' + '<p class="dica texto">4. Inscreva o aluno no Open de Verão e aprove em Torneios, no professor.</p>' + cartaoModo();
  }
  const passos = PASSOS[papel];
  const atual = passos.some(([r]) => r === rota) ? rota : rota.startsWith('#/prof/avaliar') ? '#/prof/alunos' : rota.includes('/torneio/') ? base() + '/torneios' : rota.includes('/jogador/') ? base() + '/rankings' : '';
  return h + '<span class="eyebrow" style="color:var(--cinza);margin:0 0 14px 14px">Fluxo ' + papel + '</span><div class="passos">' +
    passos.map(([r, rotulo], i) => (i ? '<div class="passo-linha"></div>' : '') + '<a class="passo' + (r === atual ? ' on' : '') + '" href="' + r + '"><span>' + String(i + 1).padStart(2, '0') + '</span><strong>' + rotulo + '</strong>' + svg('seta', 18) + '</a>').join('') +
    '</div><p class="dica">Abra o professor e o aluno em duas janelas lado a lado: o que um faz aparece na tela do outro.</p>' + cartaoModo();
}

// ---------- roteamento ----------
function montarDuo() {
  document.body.classList.add('duo');
  document.getElementById('painel').innerHTML = painel('');
  document.querySelector('.area-aparelho').innerHTML = '<div class="duo-grade">' + ['professor', 'aluno'].map((p) =>
    '<div class="duo-col"><div class="cab-palco"><div><span class="eyebrow">Modo apresentação</span><h2>' + (p === 'professor' ? 'Professor' : 'Aluno') + '</h2></div><span class="vivo">Tempo real</span></div>' +
    '<div class="aparelho"><div class="status-bar" aria-hidden="true"><span>9:41</span><div><i></i><i></i><i></i></div></div>' +
    '<iframe title="Celular do ' + p + '" src="' + location.pathname + '?f=' + p + '"></iframe><div class="gesture-bar" aria-hidden="true"></div></div></div>'
  ).join('') + '</div>';
}

function render() {
  if (DUO) return;
  const app = document.getElementById('app');
  const rota = location.hash.replace(/^#/, '') || '/login';
  document.getElementById('painel').innerHTML = painel(location.hash || '#/login');
  document.getElementById('jornada').textContent = !ui.estado ? 'Entrar' : ui.estado.usuario.papel === 'professor' ? 'Jornada do professor' : 'Jornada do aluno';
  if (!ui.estado) { app.innerHTML = telaLogin(); return; }
  const papel = ui.estado.usuario.papel;
  if (papel === 'professor' && !rota.startsWith('/prof')) { location.hash = '#/prof'; return; }
  if (papel === 'aluno' && !rota.startsWith('/aluno')) { location.hash = '#/aluno'; return; }
  const partes = rota.split('/').filter(Boolean);
  const telas = {
    'prof': profDashboard, 'prof/alunos': profAlunos, 'prof/aulas': profAulas, 'prof/partidas': profPartidas, 'prof/perfil': telaPerfil,
    'prof/torneios': telaTorneios, 'prof/novo-torneio': profNovoTorneio, 'prof/rankings': telaRankings, 'prof/mais': telaMais,
    'aluno/torneios': telaTorneios, 'aluno/rankings': telaRankings, 'aluno/jogadores': alunoJogadores, 'aluno/mais': telaMais,
    'aluno': alunoHome, 'aluno/agenda': alunoAgenda, 'aluno/desempenho': alunoDesempenho, 'aluno/ranking': alunoRanking,
    'aluno/convite': alunoConvite, 'aluno/registrar': alunoRegistrar, 'aluno/perfil': telaPerfil
  };
  const rolagem = (app.querySelector('.conteudo') || {}).scrollTop || 0;
  const comId = { avaliar: profAvaliar, torneio: telaTorneio, jogador: telaJogador };
  app.innerHTML = partes.length === 3 && comId[partes[1]] && (partes[1] !== 'avaliar' || papel === 'professor') ? comId[partes[1]](partes[2]) : (telas[partes.join('/')] || telas[papel === 'professor' ? 'prof' : 'aluno'])();
  const c = app.querySelector('.conteudo');
  if (c && render.ultimaRota === rota) c.scrollTop = rolagem;
  render.ultimaRota = rota;
}

window.addEventListener('hashchange', () => { ui.cancelando = false; ui.contestando = null; render(); });

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-acao]');
  if (!el) return;
  const d = el.dataset;
  switch (d.acao) {
    case 'login-teste': entrar(d.email, d.senha); break;
    case 'reset': reiniciar(); break;
    case 'sair': sair(); break;
    case 'tema': trocarTema(); break;
    case 'painel': mostrarPainel(!document.body.classList.contains('sem-painel')); break;
    case 'turma': ui.turmaSel = d.id; render(); break;
    case 'marcar': acao('marcar_presenca', { aulaId: d.aula, alunoId: d.aluno, status: d.status }); break;
    case 'gerar-codigo': acao('gerar_codigo', { turmaId: d.turma }); break;
    case 'revogar-codigo': acao('revogar_codigo', { turmaId: d.turma }); break;
    case 'presenca': acao('presenca', { aulaId: d.aula, status: 'confirmado' }); break;
    case 'cancelar-presenca': ui.cancelando = true; render(); break;
    case 'desistir-cancelar': ui.cancelando = false; render(); break;
    case 'confirmar-placar': acao('placar_confirmar', { partidaId: d.id }); break;
    case 'contestar': ui.contestando = d.id; render(); break;
    case 'desistir-contestar': ui.contestando = null; render(); break;
    case 'desafiar': acao('desafiar', { paraId: d.id, turmaId: d.turma }); break;
    case 'inscrever': acao('inscrever_torneio', { torneioId: d.torneio }); break;
    case 'cancelar-inscricao': acao('cancelar_inscricao', { torneioId: d.torneio }); break;
    case 'aprovar': acao('aprovar_inscricao', { torneioId: d.torneio, alunoId: d.aluno }); break;
    case 'recusar': acao('recusar_inscricao', { torneioId: d.torneio, alunoId: d.aluno }); break;
    case 'gerar-chave': acao('gerar_chave', { torneioId: d.torneio }).then((ok) => { if (ok) { ui.abaTorneio[d.torneio] = 'chave'; render(); } }); break;
    case 'encerrar-torneio': acao('encerrar_torneio', { torneioId: d.torneio }).then((ok) => { if (ok) { ui.abaTorneio[d.torneio] = 'chave'; render(); } }); break;
    case 'filtro-torneio': ui.filtroTorneio = d.v; render(); break;
    case 'aba-torneio': ui.abaTorneio[d.torneio] = d.v; render(); break;
    case 'rank-sexo': ui.rankSexo = d.v; render(); break;
    case 'rank-classe': ui.rankClasse = d.v; render(); break;
    case 'sair-turma': acao('sair_turma', { turmaId: d.turma }).then((ok) => { if (ok) { ui.turmaSel = null; location.hash = '#/aluno'; } }); break;
  }
});

document.addEventListener('submit', async (ev) => {
  const f = ev.target.closest('form[data-form]');
  if (!f) return;
  ev.preventDefault();
  const fd = new FormData(f);
  const d = f.dataset;
  switch (d.form) {
    case 'login': entrar(fd.get('email'), fd.get('senha')); break;
    case 'avaliar': {
      const fundamentos = Object.fromEntries(FUNDAMENTOS.map(([k]) => [k, Number(fd.get(k))]));
      if (await acao('avaliar', { alunoId: d.aluno, nivel: fd.get('nivel'), fundamentos, comentario: fd.get('comentario') })) location.hash = '#/prof/alunos';
      break;
    }
    case 'criar-aula':
      acao('criar_aula', { turmaId: fd.get('turmaId'), data: fd.get('data'), hora: fd.get('hora'), quadra: fd.get('quadra'), tema: fd.get('tema'), vagas: Number(fd.get('vagas')) });
      break;
    case 'validar': acao('validar_placar', { partidaId: d.partida, sets: lerSets(fd) }); break;
    case 'lancar': acao('lancar_placar', { turmaId: fd.get('turmaId'), a: fd.get('a'), b: fd.get('b'), sets: lerSets(fd) }); break;
    case 'cancelar': ui.cancelando = false; acao('presenca', { aulaId: d.aula, status: 'cancelado', motivo: fd.get('motivo') }); break;
    case 'contestar': ui.contestando = null; acao('placar_contestar', { partidaId: d.partida, motivo: fd.get('motivo') }); break;
    case 'codigo':
      if (await acao('entrar_codigo', { codigo: fd.get('codigo') })) location.hash = '#/aluno';
      break;
    case 'placar-torneio': acao('placar_torneio', { torneioId: d.torneio, jogoId: d.jogo, sets: lerSets(fd) }); break;
    case 'novo-torneio':
      if (await acao('criar_torneio', { nome: fd.get('nome'), local: fd.get('local'), inicio: fd.get('inicio'), fim: fd.get('fim'), inscricoesAte: fd.get('inscricoesAte'), classes: fd.getAll('classes'), sexo: fd.get('sexo'), vagas: Number(fd.get('vagas')) })) { ui.filtroTorneio = 'abertos'; location.hash = '#/prof/torneios'; }
      break;
    case 'registrar':
      if (await acao('registrar_resultado', { adversarioId: fd.get('adversarioId'), turmaId: fd.get('turmaId'), sets: lerSets(fd) })) location.hash = '#/aluno';
      break;
  }
});

// Ao abrir a página: se a aba já tinha sessão, recupera o estado.
(async () => {
  if (DUO) { montarDuo(); return; }
  if (ui.sid) {
    try {
      ui.estado = await api('estado');
      ui.ultimoJson = JSON.stringify({ ...ui.estado, agora: '' });
    } catch { ui.estado = null; }
  }
  render();
})();
