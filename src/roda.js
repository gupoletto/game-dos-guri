// A Roda da Berenice na tela (`jogo.roda`): o cartaz com o chefe da semana ao vivo, as galinhas da arquibancada, o gongo, a briga e o premio. Numeros e calendario em semanal.js.
import * as THREE from 'three';
import { som } from './audio.js';
import { INIMIGOS } from './dados.js';
import { acordada } from './encantos.js';
import { acharGema, ganharGema, nomeDaGema, ORDEM_GEMAS } from './gemas.js';
import { criarObjeto } from './modelos.js';
import { criarAnimal, criarInimigo } from './criaturas.js';
import { criarItem, sortear, xpPara } from './regras.js';
import { CARTAZES, GONGO, N, NIVEL_SEMANA, RODA, cartazDa, cartazesVencidos, semanaAgora, venceuSemana } from './semanal.js';
import { altura } from './terreno.js';

const { sin, cos, hypot, max, random, round } = Math, dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const CARTAZ = { x: 37.4, z: 76.4, r: -2.69 }, BANCOS = [0.62, 2.52, 3.68, 5.76], LONGE = 62, TOM = ['#f6efe0', '#c98a4a', '#5a4a44', '#e8b04a'];
export class Roda {
  constructor(jogo) { this.j = jogo; this.grupo = new THREE.Group(); jogo.cena.add(this.grupo); this.plateia = []; this.viva = false; this.batida = 0; this.festa = 0; this.pediu = 0; }
  get semana() { return semanaAgora(); }
  get tipo() { return cartazDa(this.semana); }
  perto(por) {
    const j = this.j; if (hypot(j.eu.x - RODA.x, j.eu.z - RODA.z) > 40) return;
    por(CARTAZ, 3.4, 'Ver o cartaz', () => j.ui.abrir('semana')); if (!this.viva) por(GONGO, 3, 'Tocar o gongo', () => this.tocar());
  }
  tocar() {
    const j = this.j, e = j.eu; if (this.viva || !e.vivo || e.acao || j.social.duelo || this.pediu > j.t) return; if (j.heroi.nivel < NIVEL_SEMANA) { som('erro'); return j.ui.aviso(`A Berenice só deixa tocar a partir do nível ${NIVEL_SEMANA}`, 'ruim'); }
    this.pediu = j.t + 2.6; j.desmontar(); e.r = Math.atan2(GONGO.x - e.x, GONGO.z - e.z);
    j._agir('quebrar', 0.95, () => { this._gongo(); j.rede.enviar('fx', { k: 'gg' }); if (j.mando) j.sim.convocar(e.id, 'semana', 0); else j.rede.enviar('cv', ['semana', 0], j.rede.anfitriao); j.apos(1.8, () => { if (!this.viva) j.ui.aviso('O gongo ainda está tremendo da última luta. Espere uns minutos.', 'ruim'); }); });
  }
  _gongo() { const j = this.j; this.batida = 1; som('gongo', dist(GONGO, j.eu)); j.ef.anel(GONGO.x, GONGO.z, 5, '#ffcf5a', 0.7); if (dist(GONGO, j.eu) < 20) j.ef.tremer(0.25); }
  /** Avisos da briga, vindos de quem manda na sala. */
  luta(d) {
    if (!/^semana:/.test(d.k)) return false; const j = this.j, longe = dist(RODA, j.eu);
    if (d.fase === 'onda') { this.viva = true; this.meu = this.tipo; const c = INIMIGOS[this.tipo]; if (longe < 60) { j.ui.banner(c.nome, CARTAZES[this.tipo].frase); som('torcida', longe); this.festa = j.t + 3; } else if (longe < 260) j.ui.aviso(`Tocaram o gongo: ${c.nome} entrou na roda!`, '', 'Trophy'); }
    if (d.fase === 'fugiu') { this.viva = false; if (longe < 80) j.ui.aviso(`${INIMIGOS[this.tipo].nome} cansou de esperar e foi embora.`, 'ruim'); }
    if (d.fase === 'venceu') { this.viva = false; this.festa = j.t + 9; if (longe < 60) { som('torcida', longe); for (let i = 0; i < 10; i++) j.apos(i * 0.22, () => { const a = random() * 6.28, r = 6 + random() * 9, x = RODA.x + sin(a) * r, z = RODA.z + cos(a) * r; j.ef.explosao(x, altura(x, z) + 5 + random() * 3, z, 2.2, sortear(['#ff5a4a', '#ffd23a', '#4fb8ff', '#8ae05a', '#ff8ad0'])); }); } if (Array.isArray(d.quem) && d.quem.includes(j.eu.id)) j.apos(2.2, () => this._premio()); }
    return true;
  }
  _premio() {
    const j = this.j, h = j.heroi, tipo = this.meu || this.tipo, p = venceuSemana(h, tipo, this.semana); j.progresso('cartaz', tipo);
    if (!p) { j.ui.aviso(`Mais uma vitória! O prêmio grande desta semana já é seu. (${h.arena.n} na semana)`, 'bom', 'Trophy'); return j.salvar(); }
    const item = acordada(criarItem({ nivel: h.nivel, raridade: p.raridade })), g = ganharGema(h, [sortear(ORDEM_GEMAS), p.grau]); j.dar({ ouro: round(p.ouro * j.ficha.ouro), xp: round(xpPara(h.nivel) * p.xpDe), item }); j.pontuar(p.pontos);
    j.ui.ganho(nomeDaGema(g), '#ffe08a'); som('raro'); j.ui.banner('Prêmio da semana', `${INIMIGOS[tipo].nome} vencido · ${cartazesVencidos(h)} de ${N} cartazes`); j.salvar();
  }
  remoto() { this._gongo(); }
  _montar() {
    const g = this.grupo; if (!this.montado) { const o = (this.disco = criarObjeto('gongo_disco')); o.position.set(GONGO.x, altura(GONGO.x, GONGO.z) + 3.04, GONGO.z); o.rotation.y = Math.PI; g.add(o); } this.montado = true; const tipo = this.tipo; this.mostra?.grupo.removeFromParent(); const d = INIMIGOS[tipo], c = (this.mostra = criarInimigo(tipo)); this.mostraDe = tipo; g.add(c.grupo);
    const caixa = new THREE.Box3().setFromObject(c.grupo), t = caixa.getSize(new THREE.Vector3()), k = Math.min(2.2 / t.y, 2.5 / max(t.x, t.z)) * (d.escala || 1); c.grupo.scale.setScalar(k); c.grupo.position.set(CARTAZ.x, altura(CARTAZ.x, CARTAZ.z) + 0.5 + (d.voa ? 0.5 : 0), CARTAZ.z); c.grupo.rotation.y = CARTAZ.r;
    if (!this.plateia.length) { const cheia = !/baixa/.test(this.j.ui.config?.qualidade || ''); for (const [b, a] of BANCOS.entries()) for (let i = 0; i < (cheia ? 3 : 1); i++) { const l = (i + b) % 3, fora = -0.95 + l * 0.95, lado = -2 + i * 2 + (b % 2) * 0.6, r = 19.4 + fora, x = RODA.x + sin(a) * r + cos(a) * lado, z = RODA.z + cos(a) * r - sin(a) * lado, bi = criarAnimal('galinha'), y = altura(RODA.x + sin(a) * 19.4, RODA.z + cos(a) * 19.4) + 0.56 + l * 0.5; bi.grupo.scale.setScalar(1.05 + ((i * 5 + b * 3) % 4) * 0.12); bi.grupo.position.set(x, y, z); bi.grupo.rotation.y = a + Math.PI; g.add(bi.grupo); this.plateia.push({ bi, y, f: i * 1.7 + b, r: a + Math.PI }); } }
  }
  quadro(dt) {
    const j = this.j, d = dist(RODA, j.eu), ve = d < LONGE; this.grupo.visible = ve; if (this.batida > 0) this.batida = max(0, this.batida - dt * 0.7); if (this.disco) this.disco.rotation.x = sin(j.t * 5.2) * 0.42 * this.batida + sin(j.t * 41) * 0.03 * this.batida;
    if (this.viva && j.mando && j._q % 60 === 0 && !j.sim?.lutas.has('semana:0')) this.viva = false; if (!ve) return; if (!this.montado || (j._q % 300 === 0 && this.mostraDe !== this.tipo)) this._montar();
    const c = this.mostra; this.tm = (this.tm || 0) + dt; if (this.tm % 5 < dt) this.ac = { anim: c.animAtaque, t: 0 }; if (this.ac && (this.ac.t += dt / 1.1) >= 1) this.ac = null; c.animar(dt, { vel: 0, acao: this.ac }); c.grupo.rotation.y = CARTAZ.r + sin(this.tm * 0.6) * 0.35;
    if (d < 46) for (const p of this.plateia) { const pula = this.festa > j.t || this.viva ? max(0, sin(j.t * (this.festa > j.t ? 9 : 5) + p.f * 2)) * (this.festa > j.t ? 0.5 : 0.18) : 0; p.bi.animar(dt, { vel: pula > 0.02 ? 5 : 0 }); p.bi.grupo.position.y = p.y + pula; p.bi.grupo.rotation.y = p.r + sin(j.t * 0.7 + p.f) * 0.4; } if (this.viva && j._q % 240 === 0) som('torcida', d + 8);
  }
  parar() { this.viva = false; this.festa = 0; }
}
