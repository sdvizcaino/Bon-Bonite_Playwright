import { defineConfig, devices } from '@playwright/test';
import type { SerenityFixtures, SerenityWorkerFixtures } from '@serenity-js/playwright-test';
import 'dotenv/config';

/**
 * Configuración de Playwright + Serenity/JS para bon-bonite.com (sitio de producción).
 * - 1 worker: los tests corren uno a la vez para no saturar el sitio real.
 * - Video y screenshot siempre activos: son la evidencia de cada escenario.
 * - Trace solo cuando un test falla (diagnóstico sin inflar artefactos).
 * - 3 navegadores: Chromium, WebKit (Safari de escritorio) e iPhone 15 (Safari móvil).
 */
export default defineConfig<SerenityFixtures, SerenityWorkerFixtures>({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [
    // Reporte de consola de Serenity/JS: muestra cada Task del actor como un paso legible.
    ['@serenity-js/playwright-test', { crew: ['@serenity-js/console-reporter'] }],
    ['html', { open: 'never' }],
    // En CI también el reporte "list": muestra los avisos de diagnóstico (errores del sitio, página al fallar).
    ...(process.env.CI ? [['list'] as ['list']] : []),
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.bon-bonite.com',
    locale: 'es-CO',
    timezoneId: 'America/Bogota', // el sitio es colombiano; la PQRS usa la fecha del navegador
    video: 'on',
    screenshot: 'on',
    trace: 'retain-on-failure',
    navigationTimeout: 60_000,
    actionTimeout: 15_000, // ninguna acción o lectura de un elemento espera más de 15 s
    // Serenity/JS
    defaultActorName: 'Cliente',
    interactionTimeout: 15_000, // cuánto esperan Wait.until y Ensure.eventually
    crew: [], // sin capturas automáticas de Serenity/JS: las hace TakeEvidence con el recuadro rojo
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone-15', use: { ...devices['iPhone 15'] } },
  ],
});
