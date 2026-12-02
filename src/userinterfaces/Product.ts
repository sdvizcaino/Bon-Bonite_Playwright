import { By, PageElement, PageElements } from '@serenity-js/web';

/** Detalle de un producto (/producto/<slug>/). Solo localizadores. */
export class Product {
  static title = () => PageElement.located(By.css('h1 >> nth=0')).describedAs('el nombre del producto');

  // La talla se elige con botones; el <select> real está oculto. Las agotadas tienen la clase "disabled".
  static availableSizes = () =>
    PageElements.located(By.css('.variation-button[data-attribute_name="attribute_pa_talla"]:not(.disabled)'))
      .describedAs('las tallas disponibles');

  static selectedSize = () =>
    PageElement.located(By.css('.variation-button.selected[data-attribute_name="attribute_pa_talla"] >> nth=0'))
      .describedAs('la talla seleccionada');

  // Bono de regalo: el valor también se elige con un botón (data-value="50-000" → "$50.000").
  static giftCardValue = (value: string) =>
    PageElement.located(By.css(`.variation-button[data-attribute_name="attribute_pa_valor-bono-regalo"][data-value="${value}"]`))
      .describedAs(`el valor del bono ${value}`);

  // Precio de un producto en oferta (Outlet): el anterior aparece tachado y el rebajado a su lado.
  static previousPrice = () =>
    PageElement.located(By.css('.price .line-through .woocommerce-Price-amount >> nth=0')).describedAs('el precio anterior (tachado)');
  static salePrice = () =>
    PageElement.located(By.css('.price .line-through + span .woocommerce-Price-amount >> nth=0')).describedAs('el precio rebajado');

  static addToCartButton = () =>
    PageElement.located(By.css('.single_add_to_cart_button')).describedAs('el botón "Añadir al carrito"');

  static addedToCartMessage = () =>
    PageElement.located(By.css('.woocommerce-message')).describedAs('el mensaje de producto añadido');
}
