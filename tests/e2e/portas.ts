// Porta do e2e do site. Vem de E2E_DEV_PORT (a esteira a entrega a cada vaga);
// sem variável vale o padrão abaixo, nunca 3000 nem 3150 (portas proibidas no projeto).
const PADRAO = 3500;
const PROIBIDAS = [3000, 3150];

export function portaDoE2e(env: NodeJS.ProcessEnv = process.env): number {
  const bruto = env.E2E_DEV_PORT;
  if (bruto === undefined || bruto === '') return PADRAO;

  const porta = /^\d+$/.test(bruto) ? Number(bruto) : NaN;
  if (!Number.isInteger(porta) || porta < 1024 || porta > 65535 || PROIBIDAS.includes(porta)) {
    throw new Error(
      `E2E_DEV_PORT inválida: "${bruto}" (use um inteiro de 1024 a 65535, fora de 3000 e 3150)`,
    );
  }
  return porta;
}
