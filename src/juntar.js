// Junta o progresso de varios aparelhos na conta. Sem rede e sem tela: roda igual no servidor (api/) e nos testes.
// Cada personagem tem uma revisao (r), que sobe a cada mudanca aceita, e um resumo do conteudo (h). O aparelho lembra a
// ultima dupla que viu (base): e assim que se sabe quem mudou desde entao. Se os dois mudaram, fica o mais adiantado e o
// outro vai para "guardados", de onde a pessoa pode recuperar. Nada some calado.
export const LIMITE = { herois: 12, guardados: 6, mortos: 60, letras: 90000 };
const ID = /^[a-z0-9]{1,24}$/i;

const ordenado = (x) => (Array.isArray(x) ? `[${x.map((y) => ordenado(y ?? null)).join()}]` : x && typeof x === 'object' ? `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${ordenado(x[k])}`).join()}}` : JSON.stringify(x) ?? 'null');
/** Resumo do que importa no personagem. A hora em que foi salvo nao conta: ela muda sozinha a cada 12 segundos. */
export function resumo(h) {
  const { salvo, ...x } = h || {}, t = ordenado(x); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
const passos = (h) => [h.nivel || 0, h.xp || 0, Object.keys(h.hist?.feitas || {}).length, h.salvo || 0];
/** Quem esta mais adiantado: nivel, experiencia, missoes feitas e, por ultimo, o mais recente. */
export const maisAdiantado = (a, b) => { const x = passos(a), y = passos(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] > y[i]; return true; };
export const heroiValido = (h) => !!h && typeof h === 'object' && !Array.isArray(h) && ID.test(h.id) && typeof h.nome === 'string' && h.nome.length > 0 && h.nome.length <= 40 && Number.isFinite(h.nivel) && !!h.equip && !!h.aparencia && JSON.stringify(h).length <= LIMITE.letras;

/** "Luisão  Gamer" e "luisao gamer" sao a mesma conta. */
export const chaveDoNome = (n) => String(n ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
export const docVazio = () => ({ herois: {}, mortos: {}, guardados: [] });
/** doc: o que esta na conta. pedido: { base: {id: {r, h}}, locais: {id: h}, herois: [os que mudaram aqui], apagados: [ids], mandei: {id: [h]} }.
 *  Devolve { doc, mudou, resposta: { herois (para gravar no aparelho), remover, base (a nova), avisos } }. */
export function juntar(doc, pedido, agora = Date.now()) {
  const D = structuredClone({ ...docVazio(), ...doc }), base = pedido.base || {}, locais = pedido.locais || {}, vem = new Map((pedido.herois || []).filter(heroiValido).map((h) => [h.id, h])), mandei = pedido.mandei || {}, apagados = new Set((pedido.apagados || []).filter((i) => ID.test(i)));
  const r = { herois: [], remover: [], base: {}, avisos: [] }; let mudou = false;
  const poe = (h, rev) => { D.herois[h.id] = { r: rev, h: resumo(h), d: h }; delete D.mortos[h.id]; mudou = true; };
  const guarda = (h, porque) => { const x = resumo(h); if (!D.guardados.some((g) => g.h === x)) { D.guardados.unshift({ h: x, em: agora, porque, d: h }); D.guardados.length = Math.min(D.guardados.length, LIMITE.guardados); mudou = true; } };
  for (const id of new Set([...Object.keys(D.herois), ...Object.keys(locais), ...vem.keys()])) {
    if (!ID.test(id)) continue; const s = D.herois[id], b = base[id], tem = locais[id], l = vem.get(id);
    if (!tem && !l) {   // so na conta: apagado aqui, ou aparelho que ainda nao tem
      if (apagados.has(id) && b && s.r <= b.r) { delete D.herois[id]; D.mortos[id] = { r: s.r, em: agora }; mudou = true; continue; }
      r.herois.push(s.d); r.base[id] = { r: s.r, h: s.h }; continue;
    }
    const hl = l ? resumo(l) : tem, mexeu = !b || hl !== b.h;
    if (!s) {   // so no aparelho: novo, ou apagado em outro lugar
      if (D.mortos[id] && !mexeu) { r.remover.push(id); continue; }
      if (!l) { r.base[id] = null; continue; }   // a conta perdeu este: pede o conteudo na proxima vez
      if (Object.keys(D.herois).length >= LIMITE.herois) { r.avisos.push({ tipo: 'cheia', nome: l.nome }); continue; }
      poe(l, Math.max(b?.r || 0, D.mortos[id]?.r || 0) + 1);
    } else if (hl !== s.h) {
      const mexeram = (!b || s.r > b.r || (s.r === b.r && s.h !== b.h)) && !(Array.isArray(mandei[id]) && mandei[id].includes(s.h));   // o que esta la fui eu que mandei, so nao ouvi a resposta
      if (b && s.r < b.r) { if (l) poe(l, b.r + 1); else { r.base[id] = null; continue; } }   // a conta voltou no tempo: vale o aparelho
      else if (!mexeu) { r.herois.push(s.d); }
      else if (!l) { r.base[id] = null; continue; }
      else if (!mexeram) poe(l, s.r + 1);
      else {
        const meu = maisAdiantado(l, s.d), fica = meu ? l : s.d, sai = meu ? s.d : l; guarda(sai, 'dois aparelhos'); poe(fica, s.r + 1); if (!meu) r.herois.push(s.d);
        r.avisos.push({ tipo: 'guardado', nome: fica.nome, nivel: fica.nivel, outro: sai.nivel });
      }
    }
    const f = D.herois[id]; r.base[id] = { r: f.r, h: f.h };
  }
  const m = Object.entries(D.mortos).sort((a, b) => b[1].em - a[1].em); if (m.length > LIMITE.mortos) D.mortos = Object.fromEntries(m.slice(0, LIMITE.mortos));
  return { doc: D, mudou, resposta: r };
}
/** So o que a tela precisa para listar as versoes guardadas. */
export const guardadosDe = (doc) => (doc.guardados || []).map((g) => ({ h: g.h, em: g.em, nome: g.d.nome, nivel: g.d.nivel }));
