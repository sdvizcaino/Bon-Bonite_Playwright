import { By, PageElement } from '@serenity-js/web';

/**
 * Finalizar compra (/finalizar-compra/): Carrito → Facturación → Pago. Solo localizadores.
 * El botón "REGISTRAR ORDEN" se declara SOLO para verificar que está visible y habilitado:
 * ninguna Task hace clic en él y, además, la red de seguridad bloquea la petición.
 */
export class Checkout {
  static total = () =>
    PageElement.located(By.css(':is(h1, h2, h3, h4, h5, h6):text-is("Total"):visible >> nth=0'))
      .describedAs('el total del pedido');

  static continueButton = () =>
    PageElement.located(By.css('button:has-text("Continuar"):visible >> nth=0')).describedAs('el botón "Continuar"');

  /** Producto dentro del resumen (el nombre también existe en el mini-carrito oculto; solo interesa el visible). */
  static productInSummary = (productName: string) =>
    PageElement.located(By.css(`:text("${productName}"):visible >> nth=0`)).describedAs(`el producto "${productName}" en el resumen`);

  static phoneInput = () => PageElement.located(By.id('billing_phone')).describedAs('el campo teléfono');
  static countrySelect = () => PageElement.located(By.id('billing_country')).describedAs('la lista País');
  // Departamento y Ciudad son <select> con buscador (select2).
  static stateSelect = () => PageElement.located(By.id('billing_state')).describedAs('la lista Departamento');
  static citySelect = () => PageElement.located(By.id('billing_city')).describedAs('la lista Ciudad');
  static addressInput = () => PageElement.located(By.id('billing_address_1')).describedAs('el campo dirección');
  static postcodeInput = () => PageElement.located(By.id('billing_postcode')).describedAs('el campo código postal');
  static termsCheckbox = () => PageElement.located(By.id('terms')).describedAs('la casilla de términos y datos personales');
  static loadingOverlay = () => PageElement.located(By.css('.blockUI >> nth=0')).describedAs('el overlay de carga');

  static paymentMethod = () =>
    PageElement.located(By.css(':text("Paga a través de Wompi.") >> nth=0')).describedAs('el método de pago Wompi');
  static placeOrderButton = () =>
    PageElement.located(By.id('place_order')).describedAs('el botón "REGISTRAR ORDEN"');
}
