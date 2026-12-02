import { By, PageElements } from '@serenity-js/web';

/** Listado de una categoría (/categoria-producto/<slug>/). Solo localizadores. */
export class Category {
  // Enlaces a productos, excluyendo el bono de regalo que aparece en algunos listados.
  static productLinks = () =>
    PageElements.located(By.css('a[href*="/producto/"]:not([href*="bono"])')).describedAs('los productos del listado');
}
