import { Ensure, isTrue, matches } from '@serenity-js/assertions';
import { isEnabled, Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { RegisterNewUser } from '../src/tasks/Account';
import { ContinueToBilling, FillBilling, OpenCheckout } from '../src/tasks/Checkout';
import { AddToCart, ChooseGiftCardValue } from '../src/tasks/Shopping';
import { Checkout } from '../src/userinterfaces/Checkout';
import { Product } from '../src/userinterfaces/Product';
import { createBillingData, createUser } from '../src/utils/dataFactory';

const GIFT_CARD_VALUE = '50-000'; // $50.000, valor fijo para que el resultado sea repetible

test.describe('ESC-08 · Bono de regalo', () => {
  test('un usuario registrado lleva un bono de $50.000 hasta el paso de pago sin confirmar @bono', async ({ actor }) => {
    const user = createUser();
    const billing = createBillingData();

    await actor.attemptsTo(
      // Precondición: un usuario nuevo con sesión iniciada (la compra lo exige)
      RegisterNewUser.with(user),

      ChooseGiftCardValue.of(GIFT_CARD_VALUE),
      TakeEvidence.called('bono_valor_elegido'),
      AddToCart(),
      Ensure.eventually(Text.of(Product.addedToCartMessage()), matches(/bono de regalo.*se ha añadido a tu carrito/i)),
      Highlight.the(Product.addedToCartMessage()),
      TakeEvidence.called('bono_en_carrito'),

      OpenCheckout(),
      Ensure.eventually(Checkout.productInSummary('Bono de regalo'), isDisplayed()),
      Ensure.that(Checkout.total(), isDisplayed()),
      Highlight.the(Checkout.productInSummary('Bono de regalo')),
      TakeEvidence.called('resumen_carrito'),
      ContinueToBilling(),

      FillBilling.with(billing),
      Ensure.eventually(Checkout.termsCheckbox().isSelected(), isTrue()),
      TakeEvidence.called('facturacion_llena', { fullPage: true }),

      // Fin: se verifica que se puede pagar, pero NUNCA se hace clic en "REGISTRAR ORDEN".
      Ensure.that(Checkout.productInSummary('Bono de regalo'), isDisplayed()),
      Ensure.eventually(Checkout.paymentMethod(), isDisplayed()),
      Ensure.that(Checkout.placeOrderButton(), isDisplayed()),
      Ensure.that(Checkout.placeOrderButton(), isEnabled()),
      Highlight.the(Checkout.paymentMethod()),
      Highlight.the(Checkout.placeOrderButton()),
      TakeEvidence.called('pago_sin_confirmar_OK', { fullPage: true }),
    );
  });
});
