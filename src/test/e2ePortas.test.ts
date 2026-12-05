// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const raiz = resolve(__dirname, '../..');
const ler = (arquivo: string) => readFileSync(resolve(raiz, arquivo), 'utf-8');

type Config = {
  use?: { baseURL?: string };
  projects?: { name: string; use?: { baseURL?: string } }[];
  webServer?: { url?: string; command?: string; reuseExistingServer?: boolean };
};

// Carrega o playwright.config.ts com o ambiente dado (undefined = variável ausente).
async function carregar(env: { E2E_DEV_PORT?: string; CI?: string }): Promise<Config> {
  vi.resetModules();
  vi.unstubAllEnvs();
  for (const chave of ['E2E_DEV_PORT', 'CI'] as const) {
    const valor = env[chave];
    if (valor === undefined) delete process.env[chave];
    else vi.stubEnv(chave, valor);
  }
  return (await import('../../playwright.config')).default as Config;
}

function confere(config: Config, porta: number) {
  expect(config.use?.baseURL).toBe(`http://localhost:${porta}`);
  expect(config.webServer?.url).toBe(`http://localhost:${porta}`);
  expect(config.webServer?.command?.match(/--port (\d+)/)?.[1]).toBe(String(porta));
}

describe('porta do e2e do site', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('sem E2E_DEV_PORT, ausente ou vazia, o playwright.config usa 3500 no baseURL, na url do webServer e no --port', async () => {
    confere(await carregar({}), 3500);
    confere(await carregar({ E2E_DEV_PORT: '' }), 3500);
  });

  it('com E2E_DEV_PORT=4430, com e sem CI, o playwright.config usa 4430 no baseURL, na url do webServer e no --port, e nenhum projeto define baseURL própria', async () => {
    for (const CI of [undefined, '1']) {
      const config = await carregar({ E2E_DEV_PORT: '4430', CI });
      confere(config, 4430);
      expect(config.projects?.map((p) => p.name)).toEqual([
        'chromium',
        'firefox',
        'webkit',
        'mobile-chrome',
        'mobile-safari',
      ]);
      for (const projeto of config.projects ?? []) {
        expect(projeto.use?.baseURL, projeto.name).toBeUndefined();
      }
    }
  });

  it('E2E_DEV_PORT inválida faz carregar o playwright.config falhar com o nome da variável e o valor', async () => {
    for (const valor of ['abc', '3000', '3150', '1023', '65536', '4430.5', ' 4430']) {
      await expect(carregar({ E2E_DEV_PORT: valor }), valor).rejects.toThrow(
        `E2E_DEV_PORT inválida: "${valor}" (use um inteiro de 1024 a 65535, fora de 3000 e 3150)`,
      );
    }
  });

  it('E2E_DEV_PORT 1024 e 65535 valem', async () => {
    confere(await carregar({ E2E_DEV_PORT: '1024' }), 1024);
    confere(await carregar({ E2E_DEV_PORT: '65535' }), 65535);
  });

  it('webServer.reuseExistingServer é false com e sem CI', async () => {
    expect((await carregar({})).webServer?.reuseExistingServer).toBe(false);
    expect((await carregar({ CI: '1' })).webServer?.reuseExistingServer).toBe(false);
  });

  it('o playwright.config não escreve 3000 nem 3500 e o módulo de porta escreve 3500 uma vez', () => {
    expect(ler('playwright.config.ts')).not.toMatch(/3000|3500/);
    expect(ler('tests/e2e/portas.ts').match(/3500/g)).toHaveLength(1);
  });

  it('o README tem a linha de E2E_DEV_PORT com padrão 3500, a regra de valor e a falha com porta ocupada', () => {
    const linha = ler('README.md')
      .split('\n')
      .find((l) => l.startsWith('| `E2E_DEV_PORT`'));
    expect(linha).toBeDefined();
    const [, , padrao, uso] = linha!.split('|').map((c) => c.trim());
    expect(padrao).toBe('`3500`');
    expect(uso).toContain('npm run test:e2e');
    expect(uso).toContain('next dev');
    expect(uso).toMatch(/1024 a 65535/);
    expect(uso).toMatch(/3000 e 3150/);
    expect(uso).toMatch(/ocupada/);
    expect(uso).toMatch(/não reaproveita/);
  });

  it('package.json e package-lock.json fixam @playwright/test e playwright-core em 1.61.1', () => {
    const pkg = JSON.parse(ler('package.json'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(deps['@playwright/test']).toBe('1.61.1');
    const lock = JSON.parse(ler('package-lock.json'));
    expect(lock.packages['node_modules/@playwright/test'].version).toBe('1.61.1');
    expect(lock.packages['node_modules/playwright-core'].version).toBe('1.61.1');
  });

  it('a imagem do docker-compose.test.yml traz a mesma versão do Playwright que o package.json fixa', () => {
    const pkg = JSON.parse(ler('package.json'));
    const fixada = { ...pkg.dependencies, ...pkg.devDependencies }['@playwright/test'];
    expect(fixada).toBe('1.61.1');
    const imagem = ler('docker-compose.test.yml').match(/^\s*image:\s*(\S+)\s*$/m)?.[1];
    expect(imagem).toBe(`mcr.microsoft.com/playwright:v${fixada}-jammy`);
  });
});
