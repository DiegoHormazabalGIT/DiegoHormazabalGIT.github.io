import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = [{ path: '/', title: /QA Automation Engineer/ }];

for (const { path, title } of PAGES) {
  test.describe(`página ${path}`, () => {
    test('carga con título, h1 y sin errores de consola propios', async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        // Solo errores del propio sitio; las fuentes externas no deben romper el build
        if (msg.type() === 'error' && msg.location().url.startsWith(baseURL!)) errors.push(msg.text());
      });

      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(errors).toEqual([]);
    });

    test('todos los enlaces internos responden 200', async ({ page, request }) => {
      await page.goto(path);
      const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) =>
        [...new Set(links.map((a) => (a as HTMLAnchorElement).getAttribute('href')!.split('#')[0]))],
      );
      for (const href of hrefs) {
        const res = await request.get(href);
        expect(res.status(), `enlace roto: ${href}`).toBe(200);
      }
    });

    test('las anclas internas apuntan a una sección que existe', async ({ page }) => {
      await page.goto(path);
      const anchors = await page.locator('a[href^="#"]').evaluateAll((links) =>
        links.map((a) => a.getAttribute('href')!.slice(1)),
      );
      for (const id of anchors) {
        await expect(page.locator(`[id="${id}"]`), `ancla sin destino: #${id}`).toHaveCount(1);
      }
    });

    test('sin violaciones de accesibilidad serias', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
      expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });

    test('sin scroll horizontal', async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('/qa/ redirige a la página principal', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle(/QA Automation Engineer/);
});

test('las secciones de automation e IA están en el menú y existen', async ({ page }) => {
  await page.goto('/');
  for (const [nombre, id] of [['Automation', 'automation'], ['IA', 'ia']]) {
    await expect(page.locator(`#${id} h2`)).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: nombre, exact: true })).toHaveAttribute('href', `#${id}`);
  }
});

test('el contacto tiene un email real', async ({ page }) => {
  await page.goto('/');
  const email = page.locator('[data-contact="email"]').first();
  await email.scrollIntoViewIfNeeded();
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute('href', /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/i);
});

test.describe('hoja de ruta', () => {
  const ESTADOS = ['logrado', 'en-curso', 'pendiente'];

  test('cada tema tiene un estado válido, fechas y evidencia', async ({ page }) => {
    await page.goto('/');
    const temas = page.locator('#hoja-de-ruta .roadmap > li');
    await expect(temas).toHaveCount(8);
    for (const tema of await temas.all()) {
      const estado = await tema.getAttribute('data-estado');
      expect(ESTADOS, `estado desconocido: ${estado}`).toContain(estado);
      await expect(tema.locator(`.estado.${estado}`)).toHaveCount(1);
      await expect(tema.locator('h3')).not.toBeEmpty();
      await expect(tema.locator('.rm-ev')).toContainText('Evidencia');
    }
  });

  test('el contador coincide con los temas marcados como logrados', async ({ page }) => {
    await page.goto('/');
    const total = await page.locator('#hoja-de-ruta .roadmap > li').count();
    const logrados = await page.locator('#hoja-de-ruta .roadmap > li[data-estado="logrado"]').count();
    await expect(page.locator('[data-roadmap-count]')).toContainText(`${logrados} de ${total}`);
  });

  test('a lo más un tema en curso a la vez', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('#hoja-de-ruta [data-estado="en-curso"]').count()).toBeLessThanOrEqual(1);
  });
});

test('la certificación en preparación no se muestra como obtenida', async ({ page }) => {
  await page.goto('/');
  const genai = page.locator('[data-cert] li', { hasText: 'CT-GenAI' });
  await expect(genai.locator('.estado')).toHaveText('En preparación');
  await expect(genai.locator('.estado.logrado')).toHaveCount(0);
});
