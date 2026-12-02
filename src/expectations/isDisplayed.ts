import { Expectation } from '@serenity-js/core';
import { PageElement } from '@serenity-js/web';
import { Locator } from '@playwright/test';

/**
 * Expectation propia: el elemento se muestra en la página (mismo criterio que
 * `toBeVisible()` de Playwright: existe, tiene tamaño y no está oculto por CSS).
 *
 * ¿Por qué no usar `isVisible()` de Serenity/JS? Porque además exige que el elemento
 * esté dentro de la pantalla y que nada lo tape. En bon-bonite.com el menú superior fijo
 * y el botón flotante de WhatsApp tapan elementos que sí están visibles para el usuario,
 * y los elementos al final de un formulario largo quedan fuera de la pantalla.
 *
 * Uso: Ensure.eventually(Checkout.placeOrderButton(), isDisplayed())
 */
export const isDisplayed = Expectation.define(
  'isDisplayed',
  'be displayed',
  async (actual: PageElement) => ((await actual.nativeElement()) as Locator).isVisible(),
);
