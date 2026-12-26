// A camera que acompanha sozinha. No celular os dois polegares ja estao ocupados, entao ela vira para onde se anda e para o inimigo da vez.
const PI = Math.PI, volta = (a) => ((((a + PI) % (PI * 2)) + PI * 2) % (PI * 2)) - PI;
/** Folga, em radianos, em que o alvo pode ficar fora do centro sem a camera se mexer. */
export const FOLGA = 0.42;
/**
 * Quanto a camera gira neste quadro, em radianos.
 * yaw: giro atual · x, y: alavanca · livre: segundos desde a ultima vez que o dedo mexeu na camera · alvo: angulo do heroi ate o inimigo, ou null
 */
export function giroSozinho({ yaw, x = 0, y = 0, livre = 9, alvo = null, dt }) {
  const forca = Math.max(0, Math.min(1, (livre - 0.7) / 0.6)); if (!forca || !(dt > 0)) return 0;
  if (alvo !== null) { const falta = volta(alvo - PI - yaw), sobra = Math.abs(falta) - FOLGA; return sobra <= 0 ? 0 : Math.sign(falta) * Math.min(sobra, Math.min(3, sobra * 3.2 + 0.25) * forca * dt); }
  // so o lado da alavanca conta: andar de frente ou de costas nao gira, e correr de lado faz uma curva aberta
  const lado = Math.abs(x) < 0.18 ? 0 : x; return -lado * (y > 0.5 ? 0.6 : 1.05) * forca * dt;
}
/** O quanto falta para a camera ficar atras do heroi (r e para onde ele olha). */
export const atras = (yaw, r) => volta(r + PI - yaw);
