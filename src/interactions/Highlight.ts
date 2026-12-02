import { Answerable, Interaction, the } from '@serenity-js/core';
import { PageElement } from '@serenity-js/web';
import { Locator } from '@playwright/test';
import { highlight } from '../utils/evidence';

/**
 * Interaction propia: dibuja un recuadro rojo alrededor de un elemento.
 * El recuadro queda en el video y en las capturas de evidencia.
 *
 * Uso: actor.attemptsTo(Highlight.the(RegisterForm.emailInput))
 */
export class Highlight {
  static the(element: Answerable<PageElement>) {
    return Interaction.where(the`#actor resalta ${element}`, async (actor) => {
      const pageElement = await actor.answer(element);
      // Serenity/JS envuelve el Locator de Playwright; aquí recuperamos el original.
      const locator = (await pageElement.nativeElement()) as Locator;
      await highlight(locator);
    });
  }
}
