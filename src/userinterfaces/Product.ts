import { By, PageElement, PageElements } from '@serenity-js/web';

/** Detalle de un producto (/producto/<slug>/). Solo localizadores. */
export class Product {
  static title = () => PageElement.located(By.css('h1 >> nth=0')).describedAs('el nombre del producto');

  // La talla se elige con botones; el <select> real está oculto. Las agotadas tienen la clase "disabled".
  static availableSizes = () =>
    PageElements.located(By.css('.variation-button[data-attribute_name="attribute_pa_talla"]:not(.disabled)'))
      .describedAs('las tallas disponibles');

  static addToCartButton = () =>
    PageElement.located(By.css('.single_add_to_cart_button')).describedAs('el botón "Añadir al carrito"');

  static addedToCartMessage = () =>
    PageElement.located(By.css('.woocommerce-message')).describedAs('el mensaje de producto añadido');
}
