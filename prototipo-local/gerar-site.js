// Uso: node gerar-site.js (cria a pasta site/, que vai para a branch gh-pages)
// Gera a versão estática (GitHub Pages) do protótipo local: mesmas telas e regras, sem servidor e sem senhas.
const fs=require('fs'),path=require('path');
const R=__dirname+'/',O=R+'site/';
fs.rmSync(O,{recursive:true,force:true});fs.cpSync(R+'public',O,{recursive:true});fs.writeFileSync(O+'.nojekyll','');
const lf=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const sv=lf(R+'server.js');let regras=sv.slice(sv.indexOf('let db;'),sv.indexOf('function lerCorpo'));
regras=regras.replace('const sessoes = new Map();\n','');
if(/senha|require\(/.test(regras))throw 'sobrou';
const troca=(s,a,b)=>{if(s.split(a).length!==2)throw (s.split(a).length-1)+'x '+a;return s.replace(a,()=>b)};
regras=troca(regras,"return prefixo + crypto.randomBytes(4).toString('hex');","return prefixo + Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');");
regras=troca(regras,'crypto.randomBytes(6)','crypto.getRandomValues(new Uint8Array(6))');
fs.writeFileSync(O+'dados.js',`// Versão de demonstração: faz no navegador o que o server.js faz no protótipo local.
// Os dados são fictícios e ficam no localStorage, por isso só são vistos neste navegador.
(() => {
'use strict';
const HORA = 60 * 60 * 1000;
const CHAVE = 'mp-demo-2'; // muda quando o formato dos dados muda (v2: torneios e classes)
const VALIDADE = 12 * HORA; // depois disso recomeça, para as datas da demonstração não ficarem velhas
const USUARIOS = {
  professor: { id: 'p1', nome: 'Prof. Carlos', papel: 'professor' },
  aluno: { id: 'a1', nome: 'João Silva', papel: 'aluno' }
};

${regras}
let memoria = null;
function novo() { db = criarBanco(); db.criadoEm = Date.now(); salvar(); }
function salvar() { memoria = JSON.stringify(db); try { localStorage.setItem(CHAVE, memoria); } catch { /* sem storage: vale só nesta aba */ } }
function carregar() {
  let s = memoria;
  try { s = localStorage.getItem(CHAVE); } catch { /* usa a memória da aba */ }
  try { db = JSON.parse(s); } catch { db = null; }
  const primeira = db && db.aulas && db.aulas.find((a) => a.id === 'au1');
  if (!primeira || Date.now() - db.criadoEm > VALIDADE || Date.parse(primeira.inicio) - Date.now() < 4 * HORA) novo();
}
function responder(status, dados) { return Promise.resolve(new Response(JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json' } })); }

const fetchOriginal = window.fetch.bind(window);
window.fetch = (url, opcoes = {}) => {
  if (!String(url).startsWith('/api/')) return fetchOriginal(url, opcoes);
  const rota = String(url).slice(5);
  const corpo = opcoes.body ? JSON.parse(opcoes.body) : {};
  if (rota === 'reset') { novo(); return responder(200, { ok: true }); }
  carregar();
  if (rota === 'login') {
    const u = USUARIOS[corpo.email];
    return u ? responder(200, { sid: corpo.email, estado: estadoPara(u) }) : responder(401, { erro: 'Escolha um perfil.' });
  }
  const u = USUARIOS[(opcoes.headers || {})['X-Sessao']];
  if (!u) return responder(401, { erro: 'Faça login novamente.' });
  if (rota === 'logout') return responder(200, { ok: true });
  if (rota === 'estado') return responder(200, estadoPara(u));
  if (rota === 'acao') {
    const { tipo, ...dados } = corpo;
    const acao = ACOES[u.papel][tipo];
    if (!acao) return responder(400, { erro: 'Ação não permitida para o perfil ' + u.papel + '.' });
    try {
      const mensagem = acao(u, dados);
      salvar();
      return responder(200, { mensagem, estado: estadoPara(u) });
    } catch (e) {
      if (e instanceof ErroRegra) return responder(422, { erro: e.message });
      throw e;
    }
  }
  return responder(404, { erro: 'Rota não encontrada.' });
};
})();
`);
let a=lf(O+'app.js');
const i=a.indexOf("    '<form data-form=\"login\""),k=a.indexOf("    '<div class=\"teste\">");if(i<0||k<i)throw 'form';
a=a.slice(0,i)+a.slice(k);
a=troca(a,'Usuários de teste','Escolha um perfil de demonstração');
a=a.replace(/ data-email="(professor|aluno)@[^"]*" data-senha="[^"]*"/g,' data-email="$1"');
a=troca(a,"    case 'login': entrar(fd.get('email'), fd.get('senha')); break;\n",'');
a=troca(a,'Protótipo local · FATEC Olímpia','Demonstração · FATEC Olímpia');
a=troca(a,'Abra outra janela e entre como','Neste mesmo navegador, abra outra janela e entre como');
a=troca(a,'Abra o professor e o aluno em duas janelas lado a lado','Abra o professor e o aluno em duas janelas deste navegador');
fs.writeFileSync(O+'app.js',a);
fs.writeFileSync(O+'index.html',troca(lf(O+'index.html'),'  <script src="app.js','  <script src="dados.js?v=20261203t"></script>\n  <script src="app.js'));
if(/data-senha=/.test(a))throw 'sobrou senha';
console.log('site/ pronto');
