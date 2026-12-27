// Ponto de partida: carrega tudo, liga as partes e roda o laco do jogo.
import '@fontsource-variable/baloo-2'; import '@fontsource-variable/nunito'; import './estilo.css';
import * as THREE from 'three';
import { aplicarVolume, clima, ligarSom, pausarSom, volumes } from './audio.js';
import { carregarVozes } from './voz.js';
import { avisoDeVirar, guardarNoAparelho, pedeVirar, segurarZoom, telaAcesa, telaCheia, temVersaoNova, trazerDoEndereco } from './celular.js';
import { conta } from './conta.js';
import { Controles, toque } from './controles.js';
import { leveProntos } from './leve.js';
import { Efeitos } from './efeitos.js';
import { Imagem } from './imagem.js';
import { Inicio } from './inicio.js';
import { Jogo } from './jogo.js';
import { carregarModelos, recorte } from './modelos.js';
import { Mundo } from './mundo.js';
import { Boneco } from './personagem.js';
import { ligarRetratos } from './retrato.js';
import { config } from './save.js';
import { altura } from './terreno.js';
import { UI } from './ui.js';

const raiz = document.getElementById('app'), carga = document.getElementById('carga'), barra = carga.querySelector('i'), texto = carga.querySelector('span');
const passo = (k, t) => { barra.style.transform = `scaleX(${k})`; if (t) texto.textContent = t; }, respira = () => new Promise((r) => setTimeout(r, 0));
async function comecar() {
  const tela = document.getElementById('tela'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: !toque, powerPreference: 'high-performance' }); } catch { texto.textContent = 'Este navegador não conseguiu abrir gráficos 3D (WebGL 2). Tente atualizar ou usar outro.'; return; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  passo(0.05, 'Buscando os modelos'); await Promise.all([leveProntos, carregarModelos((k) => passo(0.05 + k * 0.5))]); passo(0.55, 'Plantando a floresta'); await respira();
  const mundo = new Mundo(cena, renderer), imagem = new Imagem(renderer), ef = new Efeitos(cena);
  let nivel = config.qualidade === 'auto' ? 'media' : config.qualidade; const ajustar = () => { mundo.definirQualidade(nivel); imagem.definir(mundo.q.imagem); medir(); }, medir = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mundo.q.pixel)); renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 60 : 50; camera.updateProjectionMatrix(); imagem.tamanho(); };
  ajustar(); for (const k of mundo.montar()) { passo(0.55 + k * 0.4); await respira(); }
  const ctl = new Controles(tela, (n, solta) => acao(n, solta)), jogo = new Jogo({ cena, camera, renderer, mundo, ef, imagem, ctl }), ui = new UI(raiz, jogo); ligarRetratos(renderer); ef.opcaoSangue(config.sangue); volumes.efeitos = config.efeitos; volumes.musica = config.musica; volumes.vozes = config.vozes; volumes.sempre = config.somSempre; carregarVozes();
  ctl.livre = () => jogo.ligado && !ui.aberto && !jogo.emCena; ctl.cena = (c, repete) => { if (!jogo.palco.ativa) return false; if (!repete) jogo.palco.tecla(c); return true; }; const doce = { b: new Boneco(), x: 1.6, z: 9.5, alvo: 'corpo' }; doce.b.grupo.position.set(doce.x, altura(doce.x, doce.z), doce.z); doce.b.grupo.rotation.y = 0.15; doce.b.grupo.visible = false; cena.add(doce.b.grupo);
  function acao(n, solta) {
    if (n === 'tela') { ligarSom(); ui.maisBotoes(false); return; } if (solta || !jogo.ligado || jogo.emCena) return; if (n === 'fechar') return ui.aberto ? ui.fechar() : ui.abrir('config'); if (['mochila', 'habilidades', 'missoes', 'mapa', 'grupo', 'ranking'].includes(n)) return ui.abrir(n); if (n === 'chat') return ui.escrever(); if (n === 'emotes') return document.getElementById('gestos').click(); if (n === 'travar') return ui.aberto ? null : ui.travarMouse(); if (n === 'roupa') return jogo.trocarVisual(); if (n === 'montar') return ui.aberto ? null : jogo.montar(); if (ui.aberto) return;
    if (n.startsWith('macro')) return jogo.macro(config.macros[+n.slice(5)]); jogo.fazer(n);
  }
  const inicio = new Inicio(raiz, { mostrar: (ap, v, a) => { doce.b.montar(ap, v); doce.alvo = a || 'corpo'; doce.b.grupo.visible = true; }, ajustes: () => ui.abrir('config'), jogar: async (h, codigo) => { ligarSom(); if (toque) { telaCheia(); telaAcesa(true); } await Promise.race([carregarVozes(), new Promise((r) => setTimeout(r, 4000))]); await jogo.iniciar(h, { codigo }); doce.b.grupo.visible = false; camera.clearViewOffset(); if (codigo && (!jogo.mundao.ativo || jogo.mundao.primeira)) ui.abrir('grupo'); } });
  conta.ranking = jogo.ranking; conta.salvarJogo = () => jogo.salvar(); conta.aviso = (t, tipo) => { if (jogo.ligado) ui.aviso(t, tipo); else { inicio.recado = t; inicio.desenhar(); } };
  // O personagem que esta aberto aqui avancou em outro aparelho: volta para a lista, ja atualizada, em vez de continuar com o velho
  conta.antes = async (ids) => { if (!jogo.ligado || !ids.includes(jogo.heroi.id)) return; const nome = jogo.heroi.nome; conta.quieta = true; await jogo.aoSair(); conta.quieta = false; inicio.recado = `${nome} foi jogado em outro aparelho. Já trouxe a versão mais nova.`; };
  segurarZoom(); avisoDeVirar(); jogo.aoSair = async () => { telaAcesa(false); await jogo.parar(); ui.sair(); mundo.irParaHora(0.37); inicio.abrir(); if (!conta.quieta) conta.juntar(); clima('vila'); imagem.efeito.dor.value = imagem.efeito.fogo.value = imagem.efeito.gelo.value = 0; }; jogo.aoMudarQualidade = () => { nivel = config.qualidade === 'auto' ? 'media' : config.qualidade; ajustar(); lento = rapido = 0; };
  addEventListener('resize', () => { medir(); if (!ui.aberto) camera.clearViewOffset(); if (jogo.ligado && !config.distancia) jogo.cam.dist = jogo.distPadrao(); }); for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, ligarSom, { capture: true, passive: true }); addEventListener('beforeunload', () => jogo.salvar()); document.addEventListener('visibilitychange', () => { if (document.hidden) jogo.salvar(); if (toque) pausarSom(document.hidden); });
  const olho = new THREE.Vector3(1, 2, 16), mira = new THREE.Vector3(), foco = { x: doce.x, y: 0, z: doce.z };
  function titulo(dt) {
    const perto = doce.alvo === 'rosto', d = perto ? 2.3 : 4.6, h = altura(doce.x, doce.z) + (perto ? 1.2 : 0.95), w = innerWidth, a = innerHeight; doce.b.animar(dt, { vel: 0 }); olho.lerp(mira.set(doce.x + 0.35 * d * 0.4, h + 0.25, doce.z + d), 1 - Math.exp(-dt * 5)); camera.position.copy(olho); camera.lookAt(doce.x, h, doce.z); if (w > a) camera.setViewOffset(w, a, -w * 0.2, 0, w, a); else camera.setViewOffset(w, a, 0, a * 0.27, w, a); camera.updateMatrixWorld(); recorte.dist.value = 0; foco.y = h; mundo.atualizar(dt, foco, camera, renderer.domElement.height); ef.escala = renderer.domElement.height * 0.9; ef.atualizar(dt);
  }
  mundo.irParaHora(0.37); passo(1, 'Pronto'); await trazerDoEndereco(); conta.juntar(); inicio.abrir(); setTimeout(guardarNoAparelho, 2500); let saiu = 0; document.addEventListener('visibilitychange', async () => { if (document.hidden) { saiu = Date.now(); return; } if (Date.now() - saiu > 6e5 && await temVersaoNova()) { if (jogo.ligado) ui.aviso('Saiu uma versão nova. Ela entra quando você abrir o jogo de novo.', 'bom'); else location.reload(); } });
  let antes = performance.now(), lento = 0, rapido = 0, n = 0, soma = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro); if (guri.parado) return; const dt = Math.min(0.25, Math.max(0.001, (agora - antes) / 1000)); antes = agora; if (jogo.ligado) { if (!pedeVirar() || jogo.rede.online) jogo.quadro(dt); } else titulo(Math.min(dt, 0.05)); imagem.desenhar(cena, camera, mundo);
    // Qualidade automatica: mede a cada 2 segundos e troca se ficar pesado ou sobrar folga.
    if (config.qualidade === 'auto' && !document.hidden && dt < 0.24) { soma += dt; if (++n && soma > 2) { const fps = n / soma; n = soma = 0; lento = fps < 34 ? lento + 1 : 0; rapido = fps > 57 && !toque ? rapido + 1 : 0; if (lento >= 2 && nivel !== 'baixa') { nivel = nivel === 'alta' ? 'media' : 'baixa'; ajustar(); lento = 0; rapido = -999; } else if (rapido >= 4 && nivel === 'media') { nivel = 'alta'; ajustar(); rapido = 0; } } }
  }
  // Para testes e curiosos: guri.parado = true congela; guri.avancar(2) roda 2 segundos de jogo sem desenhar e mostra o resultado.
  window.guri = { jogo, ui, mundo, inicio, config, parado: false, avancar: (s, passo = 1 / 30) => { for (let t = 0; t < s; t += passo) jogo.quadro(passo); imagem.desenhar(cena, camera, mundo); }, ajustar: (q) => { config.qualidade = q; nivel = q; ajustar(); } }; requestAnimationFrame(quadro); setTimeout(() => { carga.classList.add('fim'); setTimeout(() => carga.remove(), 500); }, 60);
}
comecar().catch((e) => { console.error(e); window.falhou(); });
