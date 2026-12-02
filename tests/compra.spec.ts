import { Ensure, includes, isTrue, matches, not, equals } from '@serenity-js/assertions';
import { isEnabled, Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { RegisterNewUser } from '../src/tasks/Account';
import { ContinueToBilling, FillBilling, OpenCheckout } from '../src/tasks/Checkout';
import { AddToCart, OpenFirstProduct } from '../src/tasks/Shopping';
import { ProductName } from '../src/questions/ProductName';
import { Checkout } from '../src/userinterfaces/Checkout';
import { Product } from '../src/userinterfaces/Product';
import { createBillingData, createUser } from '../src/utils/dataFactory';

test.describe('ESC-03 · Compra de producto', () => {
  test('un usuario registrado lleva un bolso hasta el paso de pago sin confirmar @compra', async ({ actor }) => {
    const user = createUser();
    const billing = createBillingData();

    await actor.attemptsTo(
      // Precondición: un usuario nuevo con sesión iniciada (la compra lo exige)
      RegisterNewUser.with(user),
      OpenFirstProduct.of('bolsos-mujer'),
    );

    const productName = await actor.answer(ProductName());

    await actor.attemptsTo(
      Ensure.that(productName, not(equals(''))),
      Highlight.the(Product.title()),
      TakeEvidence.called('producto_bolsos'),

      AddToCart(),
      Ensure.eventually(Text.of(Product.addedToCartMessage()), matches(/se ha añadido a tu carrito/i)),
      Ensure.that(Text.of(Product.addedToCartMessage()).toLocaleLowerCase(), includes(productName.toLocaleLowerCase())),
      Highlight.the(Product.addedToCartMessage()),
      TakeEvidence.called('producto_en_carrito'),

      OpenCheckout(),
      Ensure.eventually(Checkout.productInSummary(productName), isDisplayed()),
      Ensure.that(Checkout.total(), isDisplayed()),
      Highlight.the(Checkout.productInSummary(productName)),
      Highlight.the(Checkout.total()),
      TakeEvidence.called('resumen_carrito'),
      ContinueToBilling(),

      FillBilling.with(billing),
      Ensure.eventually(Checkout.termsCheckbox().isSelected(), isTrue()),
      TakeEvidence.called('facturacion_llena', { fullPage: true }),

      // Fin: se verifica que se puede pagar, pero NUNCA se hace clic en "REGISTRAR ORDEN".
      Ensure.that(Checkout.productInSummary(productName), isDisplayed()),
      Ensure.eventually(Checkout.paymentMethod(), isDisplayed()),
      Ensure.that(Checkout.placeOrderButton(), isDisplayed()),
      Ensure.that(Checkout.placeOrderButton(), isEnabled()),
      Highlight.the(Checkout.paymentMethod()),
      Highlight.the(Checkout.placeOrderButton()),
      TakeEvidence.called('pago_sin_confirmar_OK', { fullPage: true }),
    );
  });
});
