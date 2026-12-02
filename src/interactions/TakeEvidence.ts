import { Interaction } from '@serenity-js/core';
import { BrowseTheWebWithPlaywright, PlaywrightPage } from '@serenity-js/playwright';
import { test } from '@playwright/test';
import { takeEvidence } from '../utils/evidence';

/**
 * Interaction propia: toma una captura numerada de la pantalla actual
 * en evidencias/<navegador>/<escenario>/NN_<nombre>.png y la adjunta al reporte HTML.
 *
 * Uso: TakeEvidence.called('formulario_registro')
 *      TakeEvidence.called('facturacion_llena', { fullPage: true })
 */
export class TakeEvidence {
  static called(name: string, options: { fullPage?: boolean } = {}) {
    return Interaction.where(`#actor toma la evidencia "${name}"`, async (actor) => {
      const page = (await BrowseTheWebWithPlaywright.as(actor).currentPage()) as PlaywrightPage;
      const nativePage = await page.nativePage();
      await takeEvidence(nativePage, test.info(), name, options.fullPage ?? false);
    });
  }
}
