import { test as serenityTest } from '@serenity-js/playwright-test';
import { getEvidenceFolder, resetEvidenceCounter } from '../src/utils/evidence';

/**
 * `test` de Serenity/JS extendido con dos fixtures automáticos (aplican a todos los tests):
 *
 * 1. safetyNet: red de seguridad. Bloquea a nivel de red las dos acciones prohibidas
 *    en producción y hace fallar el test si alguna se intentó:
 *    - crear un pedido (botón "REGISTRAR ORDEN" → POST con wc-ajax=checkout)
 *    - enviar una PQRS (botón "CREAR PQRS" → POST a admin-ajax.php con forminator_submit)
 *
 * 2. siteErrors: anota en el reporte si el sitio respondió con error (4xx/5xx) al abrir una página
 *    y, si el test falla, qué página estaba mostrando (URL, título y comienzo del texto).
 *    Sirve para distinguir un fallo del test de un bloqueo o límite de peticiones del sitio.
 *
 * 3. pauseBetweenTests: espera fija ANTES de cada test (salvo el primero) cuando la variable
 *    PAUSA_ENTRE_TESTS_SEGUNDOS es mayor que 0. Se usa en el CI: el balanceador de AWS del sitio
 *    responde "403 Forbidden" si recibe muchas peticiones seguidas desde la misma IP.
 *    Es la única espera fija del proyecto y es entre tests, nunca dentro de un test.
 *
 * 4. evidence: reinicia el contador de capturas y guarda el video del test en
 *    evidencias/<navegador>/<escenario>/video_OK.webm (o video_FAIL.webm).
 *
 * Los specs importan `test` desde aquí y usan el fixture `actor` de Serenity/JS.
 */
/** Segundos de espera entre tests (0 = sin espera). En CI se define en el workflow. */
const PAUSE_BETWEEN_TESTS_SECONDS = Number(process.env.PAUSA_ENTRE_TESTS_SEGUNDOS ?? 0);
let isFirstTestOfWorker = true;

export const test = serenityTest.extend<{ pauseBetweenTests: void; safetyNet: void; siteErrors: void; evidence: void }>({
  pauseBetweenTests: [
    async ({}, use, testInfo) => {
      if (PAUSE_BETWEEN_TESTS_SECONDS > 0 && !isFirstTestOfWorker) {
        // La espera no debe consumir el tiempo límite del test: se suma al timeout.
        testInfo.setTimeout(testInfo.timeout + PAUSE_BETWEEN_TESTS_SECONDS * 1000);
        await new Promise((resolve) => setTimeout(resolve, PAUSE_BETWEEN_TESTS_SECONDS * 1000));
      }
      isFirstTestOfWorker = false;
      await use();
    },
    { auto: true },
  ],

  safetyNet: [
    async ({ page }, use) => {
      const blockedRequests: string[] = [];

      // "wc-ajax=checkout" exacto: "wc-ajax=update_order_review" sí se necesita y no se bloquea.
      await page.route(/[?&]wc-ajax=checkout(&|$)/, async (route) => {
        blockedRequests.push(`Pedido: ${route.request().url()}`);
        await route.abort();
      });

      // La página de PQRS también llama a admin-ajax.php al cargar; solo se bloquea el envío del formulario.
      await page.route(/admin-ajax\.php/, async (route) => {
        const request = route.request();
        if (request.method() === 'POST' && (request.postData() ?? '').includes('forminator_submit')) {
          blockedRequests.push(`PQRS: ${request.url()}`);
          await route.abort();
        } else {
          await route.fallback();
        }
      });

      await use();

      if (blockedRequests.length > 0) {
        throw new Error(
          `Se intentó confirmar una compra o enviar una PQRS (bloqueado por la red de seguridad):\n${blockedRequests.join('\n')}`,
        );
      }
    },
    { auto: true },
  ],

  siteErrors: [
    // Depende de `evidence` para revisar la página ANTES de que `evidence` la cierre para guardar el video.
    async ({ page, evidence }, use, testInfo) => {
      const errors: string[] = [];
      page.on('response', (response) => {
        if (response.request().isNavigationRequest() && response.status() >= 400) {
          errors.push(`HTTP ${response.status()} en ${response.url()}`);
        }
      });

      await use();

      if (errors.length > 0) {
        testInfo.annotations.push({ type: 'Error del sitio', description: errors.join(' | ') });
        console.warn(`[${testInfo.title}] El sitio respondió con error: ${errors.join(' | ')}`);
      }

      if (testInfo.status !== testInfo.expectedStatus && !page.isClosed()) {
        const title = await page.title().catch(() => '(sin título)');
        const text = await page.locator('body').innerText({ timeout: 2_000 }).catch(() => '(sin texto)');
        const summary = `URL: ${page.url()} | Título: ${title} | Texto: ${text.replace(/\s+/g, ' ').slice(0, 300)}`;
        testInfo.annotations.push({ type: 'Página al fallar', description: summary });
        console.warn(`[${testInfo.title}] Página al fallar → ${summary}`);
      }
    },
    { auto: true },
  ],

  evidence: [
    async ({ page }, use, testInfo) => {
      resetEvidenceCounter();
      await use();

      const video = page.video();
      if (video) {
        await page.close(); // el video solo se puede guardar con la página cerrada
        const result = testInfo.status === 'passed' ? 'OK' : 'FAIL';
        await video.saveAs(`${getEvidenceFolder(testInfo)}/video_${result}.webm`);
      }
    },
    { auto: true },
  ],
});
