// O jeito de cada classe: magias que ela aprende mais cedo e lanca mais forte, o embalo que essas magias dao, os elementos que combinam com a arma dela e um dom que esta sempre ligado.
// So numeros, sem tela. Nada disso entra no duelo (fichaDuelo nao olha para ca).
export const JEITO = { arma: 1.2, preco: 0.75, magia: 1.25, mana: 0.85, usos: 0.6, nivel: 3 };
/** magias e armas: ids de magias.js e encantos.js. dom: bonus de sempre. embalo: bonus que a magia preferida da ao ser lancada. */
export const DOM = {
  guerreiro: { magias: ['fogo', 'terra'], armas: ['fogo', 'terra'], dom: { nome: 'Mão Pesada', bonus: { dano: 5 }, diz: '+5% de dano' }, embalo: { nome: 'Sangue Quente', icone: 'Swords', cor: '#ff8a4c', bonus: { dano: 20 }, dura: 10, diz: '+20% de dano' } },
  paladino: { magias: ['luz', 'fogo'], armas: ['luz', 'fogo'], dom: { nome: 'Fé de Ferro', bonus: { defesa: 10 }, diz: '+10% de defesa' }, embalo: { nome: 'Juramento', icone: 'ShieldHalf', cor: '#ffd86a', bonus: { dano: 12, defesa: 25 }, escudo: 1.4, dura: 12, diz: '+12% de dano, +25% de defesa e um escudo' } },
  barbaro: { magias: ['raio', 'terra'], armas: ['terra', 'raio'], dom: { nome: 'Pressa de Brigar', bonus: { velAtaque: 5 }, diz: '+5% de velocidade de ataque' }, embalo: { nome: 'Trovão nas Veias', icone: 'Zap', cor: '#ff6a5a', bonus: { velAtaque: 20, roubo: 4 }, dura: 10, diz: '+20% de velocidade de ataque e 4% do dano vira vida' } },
  arqueiro: { magias: ['vento', 'gelo'], armas: ['vento', 'gelo'], dom: { nome: 'Pé Ligeiro', bonus: { velocidade: 5 }, diz: '+5% de velocidade' }, embalo: { nome: 'Olho de Gavião', icone: 'Eye', cor: '#7fe0a0', bonus: { danoCritico: 30, critico: 10, velocidade: 12 }, dura: 10, diz: '+30% de dano crítico, +10% de crítico e +12% de velocidade' } },
  ladino: { magias: ['vazio', 'raio'], armas: ['veneno', 'sombra'], dom: { nome: 'Olho Clínico', bonus: { critico: 4 }, diz: '+4% de chance de crítico' }, embalo: { nome: 'Bote', icone: 'Sword', cor: '#c07aff', bonus: { critico: 25, danoCritico: 10 }, dura: 10, diz: '+25% de chance de crítico e +10% de dano crítico' } },
  mago: { magias: ['raio', 'fogo', 'gelo', 'estrela'], armas: ['fogo', 'gelo', 'raio'], dom: { nome: 'Cabeça Cheia', bonus: { mana: 10, regenMana: 15 }, diz: '+10% de mana e +15% de recuperação de mana' }, embalo: { nome: 'Mente Acesa', icone: 'Brain', cor: '#8fb0ff', bonus: { dano: 12, regenMana: 100 }, dura: 10, diz: '+12% de dano e a mana volta em dobro' } },
  clerigo: { magias: ['luz', 'agua', 'estrela'], armas: ['luz', 'gelo'], dom: { nome: 'Mão que Cura', bonus: { regen: 0.5 }, diz: 'a vida volta aos poucos' }, embalo: { nome: 'Graça', icone: 'HeartPulse', cor: '#ffe9a0', bonus: { regen: 2, defesa: 20 }, grupo: true, raio: 12, dura: 12, diz: 'vida voltando e +20% de defesa para a turma toda' } },
};
const POR_ATRIBUTO = { forca: 'guerreiro', destreza: 'ladino', inteligencia: 'mago', sabedoria: 'clerigo' };
/** Classe propria herda o jeito da classe que usa o mesmo atributo. */
export const classeDoJeito = (h) => (Object.hasOwn(DOM, h?.classe || '') ? h.classe : POR_ATRIBUTO[h?.classePropria?.attr] || 'guerreiro');
export const jeitoDe = (h) => DOM[classeDoJeito(h)];
export const jeitoComArma = (h, el) => (jeitoDe(h).armas.includes(el) ? JEITO.arma : 1);
export const precoDoJeito = (h, el) => (jeitoDe(h).armas.includes(el) ? JEITO.preco : 1);
export const jeitoComMagia = (h, id) => jeitoDe(h).magias.includes(id);
/** Quem combina com a magia, para mostrar no painel. */
export const quemGosta = (id) => Object.keys(DOM).filter((c) => DOM[c].magias.includes(id));
