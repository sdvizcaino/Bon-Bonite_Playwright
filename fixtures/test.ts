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
 * 2. evidence: reinicia el contador de capturas y guarda el video del test en
 *    evidencias/<navegador>/<escenario>/video_OK.webm (o video_FAIL.webm).
 *
 * Los specs importan `test` desde aquí y usan el fixture `actor` de Serenity/JS.
 */
export const test = serenityTest.extend<{ safetyNet: void; evidence: void }>({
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
