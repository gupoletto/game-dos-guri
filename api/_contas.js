// Contas do jogo: apelido e senha, sem e-mail nem dado pessoal. Aqui ficam as regras; onde guardar vem de fora (guarda).
// A senha nunca e guardada: so o resumo dela (scrypt com sal). O aparelho recebe um passe assinado, que vale 180 dias.
import { createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { docVazio, guardadosDe, juntar } from '../src/juntar.js';
import { Cheia, SemRede, derivar } from './_guarda.js';

const DIA = 864e5, VALE = 180 * DIA, LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CHAVE = /^[0-9a-f]{64}$/;
export class Recusa extends Error { constructor(codigo, msg, http = 400) { super(msg); this.codigo = codigo; this.http = http; } }
/** "Luisão  Gamer" e "luisao gamer" sao a mesma conta. */
export const chaveDoNome = (n) => String(n ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const nomeBom = (n) => /^[a-z0-9][a-z0-9 _.-]{1,18}[a-z0-9]$/.test(n), obvias = new Set(['123456', '1234567', '12345678', '123456789', '1234567890', '111111', '000000', '654321', 'senha123', 'abc123', 'qwerty', 'password', 'gamedosguri']);
const cozinha = (senha, sal) => new Promise((ok, ruim) => scrypt(senha.normalize('NFKC'), sal, 32, { N: 32768, r: 8, p: 1, maxmem: 64e6 }, (e, k) => (e ? ruim(e) : ok(k))));
const fecho = async (senha) => { const sal = randomBytes(16); return { sal: sal.toString('base64'), k: (await cozinha(senha, sal)).toString('base64') }; };
const abre = async (f, senha) => timingSafeEqual(await cozinha(senha, Buffer.from(f.sal, 'base64')), Buffer.from(f.k, 'base64'));
const codigoNovo = () => Array.from({ length: 12 }, (_, i) => (i && i % 4 === 0 ? '-' : '') + LETRAS[randomInt(LETRAS.length)]).join(''), limpaCodigo = (c) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export function criarContas({ guarda, segredo, agora = () => Date.now() }) {
  const selo = derivar(segredo, 'passe'), erros = new Map(), filas = new Map();
  const passe = (nome, v) => { const p = Buffer.from(JSON.stringify({ n: nome, v, e: agora() + VALE })).toString('base64url'); return `${p}.${createHmac('sha256', selo).update(p).digest('base64url')}`; };
  const doPasse = (t) => { const [p, s] = String(t ?? '').split('.'); if (!p || !s) throw new Recusa('entrar', 'Entre na conta de novo.', 401); const c = createHmac('sha256', selo).update(p).digest(), x = Buffer.from(s, 'base64url'); if (x.length !== c.length || !timingSafeEqual(x, c)) throw new Recusa('entrar', 'Entre na conta de novo.', 401); const d = JSON.parse(Buffer.from(p, 'base64url')); if (d.e < agora()) throw new Recusa('entrar', 'Faz muito tempo. Entre na conta de novo.', 401); return d; };
  /** Freio para quem tenta adivinhar senha ou criar conta em serie. */
  const freio = (k, max, janela = 6e5) => { const t = agora(), x = erros.get(k); if (x && x.ate > t && x.n >= max) throw new Recusa('calma', `Muitas tentativas. Espere ${Math.ceil((x.ate - t) / 6e4)} minutos.`, 429); return () => { const y = erros.get(k); if (!y || y.ate <= agora()) erros.set(k, { n: 1, ate: agora() + janela }); else y.n++; if (erros.size > 5000) erros.delete(erros.keys().next().value); }; };
  /** Uma conta de cada vez, para dois aparelhos nao gravarem por cima um do outro. */
  const naFila = (nome, f) => { const antes = filas.get(nome) || Promise.resolve(), eu = antes.catch(() => {}).then(f); filas.set(nome, eu); eu.catch(() => {}).finally(() => { if (filas.get(nome) === eu) filas.delete(nome); }); return eu; };
  const pega = async (nome) => { const x = await guarda.ler(nome); return x && !x.doc.fim ? x : { doc: null, quando: x?.quando || 0 }; };
  const nomeDe = (p) => { const n = chaveDoNome(p.nome); if (!nomeBom(n)) throw new Recusa('nome', 'O apelido da conta precisa ter de 3 a 20 letras ou números.'); return n; };
  const senhaDe = (s, n) => { if (typeof s !== 'string' || s.length < 6) throw new Recusa('senha', 'A senha precisa ter pelo menos 6 letras ou números.'); if (s.length > 100) throw new Recusa('senha', 'Essa senha é comprida demais.'); if (obvias.has(s.toLowerCase()) || chaveDoNome(s) === n) throw new Recusa('senha', 'Essa senha é fácil demais de adivinhar. Escolha outra.'); return s; };
  const comPasse = async (p) => { const d = doPasse(p.passe), x = await pega(d.n); if (!x.doc) throw new Recusa('entrar', 'Essa conta não existe mais.', 401); if (x.doc.v !== d.v) throw new Recusa('entrar', 'A senha mudou. Entre na conta de novo.', 401); return { d, ...x }; };
  /** Se nao couber, solta os guardados mais antigos antes de desistir. */
  const grava = async (nome, doc, quando) => { for (;;) { try { return await guarda.gravar(nome, doc, quando); } catch (e) { if (!(e instanceof Cheia)) throw e; if (!doc.guardados?.length) throw new Recusa('cheia', 'A conta está cheia. Apague um personagem que você não usa mais.', 413); doc.guardados.pop(); } } };

  const OP = {
    async criar(p, ip) {
      const nome = nomeDe(p), senha = senhaDe(p.senha, nome), conta = freio(`criar ${ip}`, 6, 36e5);
      return naFila(nome, async () => {
        const x = await pega(nome); if (x.doc) throw new Recusa('existe', 'Esse apelido já tem conta. Se for sua, toque em Entrar.', 409); const resgate = codigoNovo();
        const doc = { ...docVazio(), nome: String(p.nome).trim().slice(0, 20), v: agora(), desde: agora(), senha: await fecho(senha), resgate: await fecho(limpaCodigo(resgate)) }; const { copias } = await grava(nome, doc, x.quando); conta(); return { nome: doc.nome, passe: passe(nome, doc.v), resgate, copias };
      });
    },
    async entrar(p, ip) {
      const nome = nomeDe(p), a = freio(`entrar ${nome}`, 12), b = freio(`ip ${ip}`, 30), { doc } = await pega(nome); if (!doc) { b(); throw new Recusa('nao', 'Não achei essa conta. Confira o apelido ou crie uma.', 404); }
      if (typeof p.senha !== 'string' || p.senha.length > 100 || !(await abre(doc.senha, p.senha))) { a(); b(); throw new Recusa('errada', 'A senha não é essa.', 401); } return { nome: doc.nome, passe: passe(nome, doc.v) };
    },
    async juntar(p) {
      const { n } = doPasse(p.passe); return naFila(n, async () => {
        const { d, doc, quando } = await comPasse(p), x = juntar(doc, p, agora()); let { mudou } = x, copias = null;
        const k = p.ranking; if (CHAVE.test(k || '') && !x.doc.ranking) { x.doc.ranking = k; mudou = true; } if (mudou) ({ copias } = await grava(n, x.doc, quando));
        return { ...x.resposta, nome: doc.nome, guardados: guardadosDe(x.doc), ranking: x.doc.ranking || null, copias, ...(d.e - agora() < VALE / 2 ? { passe: passe(n, doc.v) } : {}) };
      });
    },
    async guardado(p) { const { doc } = await comPasse(p), g = doc.guardados.find((y) => y.h === p.h); if (!g) throw new Recusa('nao', 'Essa versão não está mais guardada.', 404); return { heroi: g.d }; },
    /** Troca com a senha de agora ou com o codigo de resgate. Os outros aparelhos precisam entrar de novo. */
    async senha(p, ip) {
      const nome = p.passe ? doPasse(p.passe).n : nomeDe(p), a = freio(`senha ${nome}`, 8, 36e5), b = freio(`ip ${ip}`, 30), nova = senhaDe(p.nova, nome);
      return naFila(nome, async () => {
        const { doc, quando } = await pega(nome); if (!doc) { b(); throw new Recusa('nao', 'Não achei essa conta. Confira o apelido.', 404); }
        const certo = p.resgate ? await abre(doc.resgate, limpaCodigo(p.resgate)) : typeof p.senha === 'string' && p.senha.length <= 100 && await abre(doc.senha, p.senha); if (!certo) { a(); b(); throw new Recusa('errada', p.resgate ? 'O código de resgate não é esse.' : 'A senha de agora não é essa.', 401); }
        doc.senha = await fecho(nova); doc.v = Math.max(agora(), doc.v + 1); let resgate = null; if (p.resgate) { resgate = codigoNovo(); doc.resgate = await fecho(limpaCodigo(resgate)); } await grava(nome, doc, quando); return { nome: doc.nome, passe: passe(nome, doc.v), resgate };
      });
    },
    /** Saude da rede, sem nada de ninguem: so o nome de cada ponto e se aceitou um teste. */
    async exame(p, ip) { freio(`exame ${ip}`, 5, 36e5)(); return { pontos: await guarda.exame() }; },
    async apagar(p, ip) {
      const { n } = doPasse(p.passe), a = freio(`senha ${n}`, 8, 36e5); freio(`ip ${ip}`, 30); return naFila(n, async () => { const { doc, quando } = await comPasse(p); if (typeof p.senha !== 'string' || !(await abre(doc.senha, p.senha))) { a(); throw new Recusa('errada', 'A senha não é essa.', 401); } await guarda.gravar(n, { fim: agora() }, quando); return { apagada: true }; });
    },
  };
  return {
    /** Devolve [codigo http, resposta]. Nunca conta o motivo tecnico para fora. */
    async atender(p, ip = '') {
      try { if (!p || typeof p !== 'object' || !Object.hasOwn(OP, p.op)) throw new Recusa('pedido', 'Não entendi o pedido.'); return [200, await OP[p.op](p, ip)]; }
      catch (e) { if (e instanceof Recusa) return [e.http, { erro: e.codigo, msg: e.message }]; if (!(e instanceof SemRede)) console.error('conta', e?.name, e?.message); return [503, { erro: 'fora', msg: 'A conta está fora do ar agora. Seu progresso continua salvo neste aparelho.' }]; }
    },
  };
}
