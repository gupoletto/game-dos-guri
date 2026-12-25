// Montarias: o que existe, quanto custa, onde a pessoa senta. So regras, sem desenho (isso fica em cavalgar.js).
import { limitar } from './regras.js';

const pelo = (nome, pelo, pelo2, escuro, manta, mais = {}) => ({ nome, cores: { pelo, pelo2, escuro, manta, ...mais } });
/** vel: quanto anda a mais (%). sela: [altura, frente] no tamanho original. abre: abertura das pernas. salto: altura do pulo. */
export const MONTARIAS = [
  { id: 'capivara', nome: 'Capivara', rig: 'capivara', escala: 1, nivel: 3, ouro: 350, vel: 40, sela: [0.9, -0.05], tamSela: 1.16, abre: 0.72, salto: 0.7, som: 'capivara', nada: true, dito: 'Não tem pressa. Nada sem perder o ritmo e nunca brigou com ninguém.', bom: 'Nada sem ficar lenta',
    pelos: [pelo('Castanha', '#9a6a43', '#5f4230', '#3a2a20', '#3f7a5a'), pelo('Mel', '#c9954f', '#7c5a34', '#4a3524', '#a83a44'), pelo('Cinza', '#8d8780', '#57524d', '#2f2c2a', '#3a5a9a')] },
  { id: 'cavalo', nome: 'Cavalo', rig: 'cavalo', escala: 1, nivel: 7, ouro: 900, vel: 65, sela: [1.29, 0.0], tamSela: 1.04, abre: 0.62, salto: 1.5, som: 'relincho', dito: 'O clássico. Pula cerca, buraco e, se deixar, a janta.', bom: 'O melhor pulo',
    pelos: [pelo('Alazão', '#a8623a', '#f0e6d4', '#3b241a', '#a83a44'), pelo('Preto', '#2f2b30', '#4a444a', '#15131a', '#c9a23a'), pelo('Branco', '#ece6da', '#d8cbb8', '#b9ab98', '#3a5a9a'), pelo('Baio', '#d2a866', '#8a6238', '#2c211c', '#3f7a5a'), pelo('Tordilho', '#8f949e', '#d5d8dc', '#4b4e58', '#6a4a9a')] },
  { id: 'galinha', nome: 'Galinha Gigante', rig: 'galinha', escala: 2.7, nivel: 11, ouro: 1800, vel: 60, sela: [0.5, -0.02], tamSela: 0.62, abre: 0.7, salto: 2.3, som: 'galinha', plana: true, dito: 'Prima da Clotilde. Também pensa demais, só que correndo.', bom: 'Plana no pulo',
    pelos: [pelo('Branca', '#f4efe4', '#e0d6c4', '#1b1613', '#a83a44'), pelo('Carijó', '#5a5a62', '#d9d6cf', '#1b1613', '#c9a23a'), pelo('Caipira', '#b5622c', '#2f3a34', '#1b1613', '#3f7a5a')] },
  { id: 'javali', nome: 'Javali de Sela', rig: 'javali', escala: 1.5, nivel: 15, ouro: 3000, vel: 70, sela: [0.79, 0.02], tamSela: 0.92, abre: 0.72, salto: 0.9, som: 'javali', firme: true, dito: 'Vai em linha reta. Curva é opinião.', bom: 'Não cai quando apanha',
    pelos: [pelo('Pardo', '#6d5140', '#a88a70', '#2c211c', '#3a5a9a'), pelo('Ruivo', '#9a5230', '#c99a78', '#3b1f14', '#3f7a5a')] },
  { id: 'guara', nome: 'Lobo-guará', rig: 'guara', escala: 1.04, nivel: 19, ouro: 4800, vel: 82, sela: [1.22, 0.0], tamSela: 0.84, abre: 0.52, salto: 1.6, som: 'uivo', dito: 'Pernas de meia preta e um uivo que parece latido rouco. Corre que é um absurdo.', bom: 'A mais rápida do chão',
    pelos: [pelo('Laranja', '#c96f32', '#f0e6d8', '#1f1a1c', '#6a4a9a'), pelo('Queimado', '#a2512a', '#e8d6bf', '#241a1a', '#c9a23a')] },
  { id: 'urso', nome: 'Urso Manso', rig: 'urso', escala: 0.98, nivel: 24, ouro: 8000, vel: 74, sela: [1.33, -0.02], tamSela: 1.5, abre: 0.85, salto: 0.8, som: 'rugido', firme: true, quente: true, dito: 'Manso depois do almoço. Leve almoço.', bom: 'Não cai e não sente o frio',
    pelos: [pelo('Marrom', '#7a5438', '#b08a64', '#2a1d16', '#a83a44'), pelo('Polar', '#eef2f4', '#d5dde2', '#23262c', '#3a5a9a')] },
  { id: 'dragao', nome: 'Dragão Filhote', rig: 'dragao', escala: 0.72, nivel: 30, ouro: 16000, vel: 100, sela: [1.72, 0.18], tamSela: 1.5, abre: 0.85, salto: 2.6, som: 'rugido', voa: 0.55, plana: true, nada: true, chefe: 'dragao', dito: 'O ovo estava no ninho do Pico. Ele acha que você é a mãe dele. Não corrija.', bom: 'Voa por cima da água e da lava',
    pelos: [pelo('Gelo', '#3a6fb0', '#cfe8f5', '#1b1613', '#c9a23a', { gelo: '#9bd4ee', gelo2: '#4f93c9' }), pelo('Brasa', '#a83a2c', '#f0c89a', '#1b1613', '#3a2a20', { gelo: '#f0a24a', gelo2: '#b8432f' }), pelo('Mata', '#3f7a4a', '#dfe8b8', '#1b1613', '#a83a44', { gelo: '#a9d468', gelo2: '#4a8a4f' })] },
];
export const montaria = (id) => MONTARIAS.find((m) => m.id === id);
export const temMontaria = (h, id) => !!h.montarias && Object.hasOwn(h.montarias.tem, id);
export const montariaEmUso = (h) => (h.montarias?.usa && temMontaria(h, h.montarias.usa) ? montaria(h.montarias.usa) : null);
/** Por que nao da para comprar agora; vazio quando da. */
export function impedeMontaria(h, m, ouro = m.ouro) { if (temMontaria(h, m.id)) return 'Já é sua'; if (h.nivel < m.nivel) return `Precisa de nível ${m.nivel}`; if (m.chefe && !h.chefes?.[m.chefe]) return 'Vença o Dragão de Gelo primeiro'; return h.ouro < ouro ? 'Falta ouro' : ''; }
export function comprarMontaria(h, id, ouro = montaria(id)?.ouro) { const m = montaria(id); if (!m || impedeMontaria(h, m, ouro)) return false; h.ouro -= ouro; h.montarias.tem[id] = 0; h.montarias.usa = id; return true; }
export function escolherMontaria(h, id, pelo = null) { const m = montaria(id); if (!m || !temMontaria(h, id)) return false; h.montarias.usa = id; if (pelo !== null) h.montarias.tem[id] = limitar(Math.floor(+pelo) || 0, 0, m.pelos.length - 1); return true; }
/** Do jogo salvo: so bichos que existem, com pelagem que existe. */
export function montariasValidas(l) { const tem = {}; for (const m of MONTARIAS) if (l?.tem && Object.hasOwn(l.tem, m.id)) tem[m.id] = limitar(Math.floor(+l.tem[m.id]) || 0, 0, m.pelos.length - 1); return { usa: typeof l?.usa === 'string' && Object.hasOwn(tem, l.usa) ? l.usa : Object.keys(tem)[0] || null, tem }; }
/** Como a montaria vai para os amigos: [bicho, pelagem]. */
export const montariaParaRede = (h) => { const m = montariaEmUso(h); return m ? [m.id, h.montarias.tem[m.id]] : null; };
export function montariaDaRede(v) { const m = Array.isArray(v) && typeof v[0] === 'string' ? montaria(v[0]) : null; return m ? { m, pelo: limitar(Math.floor(+v[1]) || 0, 0, m.pelos.length - 1) } : null; }
