import { Answerable, Interaction, the } from '@serenity-js/core';
import { BrowseTheWebWithPlaywright, PlaywrightPage } from '@serenity-js/playwright';
import { PageElement } from '@serenity-js/web';
import { Locator } from '@playwright/test';

/**
 * Interactions para los controles "personalizados" de bon-bonite.com,
 * donde las Interactions estándar de Serenity/JS (Click, Select) no alcanzan:
 * el sitio oculta el <select> o el checkbox real y muestra un diseño propio encima.
 */

async function locatorOf(actor: Parameters<Parameters<typeof Interaction.where>[1]>[0], element: Answerable<PageElement>): Promise<Locator> {
  const pageElement = await actor.answer(element);
  return (await pageElement.nativeElement()) as Locator;
}

/** Marca un checkbox oculto detrás de un diseño propio (equivale a check({ force: true })). */
export class CheckHidden {
  static the(element: Answerable<PageElement>) {
    return Interaction.where(the`#actor marca ${element}`, async (actor) => {
      await (await locatorOf(actor, element)).check({ force: true });
    });
  }
}

/** Elige una opción (por su valor o su texto) en un <select> oculto por select2. */
export class SelectHidden {
  static option(option: string) {
    return {
      from: (element: Answerable<PageElement>) =>
        Interaction.where(the`#actor elige "${option}" en ${element}`, async (actor) => {
          await (await locatorOf(actor, element)).selectOption(option, { force: true });
        }),
    };
  }
}

/**
 * Envía el evento click directamente al elemento, sin mover el mouse.
 * Se usa en la casilla de términos del checkout: el botón flotante de WhatsApp
 * queda encima y "roba" el clic normal (hallazgo HAL-01).
 */
export class DispatchClick {
  static on(element: Answerable<PageElement>) {
    return Interaction.where(the`#actor hace clic directo en ${element}`, async (actor) => {
      await (await locatorOf(actor, element)).dispatchEvent('click');
    });
  }
}

/** Espera a que la página termine sus peticiones de red (por ejemplo, el AJAX del checkout). */
export class WaitForNetworkIdle {
  static now() {
    return Interaction.where('#actor espera a que la página termine de cargar', async (actor) => {
      const page = (await BrowseTheWebWithPlaywright.as(actor).currentPage()) as PlaywrightPage;
      await (await page.nativePage()).waitForLoadState('networkidle');
    });
  }
}

/**
 * Espera a que la página termine de cargar (evento "load").
 * Necesario tras abrir un producto: los botones de talla solo funcionan cuando
 * el JavaScript de la página ya cargó; si se pulsan antes, el clic no hace nada.
 */
export class WaitForPageLoad {
  static now() {
    return Interaction.where('#actor espera a que la página cargue por completo', async (actor) => {
      const page = (await BrowseTheWebWithPlaywright.as(actor).currentPage()) as PlaywrightPage;
      await (await page.nativePage()).waitForLoadState('load');
    });
  }
}
