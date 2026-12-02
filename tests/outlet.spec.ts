import { Ensure, includes, isGreaterThan, isLessThan, matches, not, equals } from '@serenity-js/assertions';
import { Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { PreviousPrice, SalePrice } from '../src/questions/Prices';
import { ProductName } from '../src/questions/ProductName';
import { AddToCart, ChooseFirstAvailableSize, OpenFirstProduct } from '../src/tasks/Shopping';
import { Product } from '../src/userinterfaces/Product';

test.describe('ESC-07 · Outlet', () => {
  test('un visitante sin sesión ve el precio rebajado y agrega un producto de Outlet al carrito @outlet', async ({ actor }) => {
    await actor.attemptsTo(OpenFirstProduct.of('outlet'));

    const productName = await actor.answer(ProductName());
    const previousPrice = await actor.answer(PreviousPrice());

    await actor.attemptsTo(
      Ensure.that(productName, not(equals(''))),

      // El producto de Outlet muestra el precio anterior tachado y el rebajado, que debe ser menor.
      Ensure.that(Product.previousPrice(), isDisplayed()),
      Ensure.that(Product.salePrice(), isDisplayed()),
      Ensure.that(SalePrice(), isGreaterThan(0)),
      Ensure.that(SalePrice(), isLessThan(previousPrice)),
      Highlight.the(Product.title()),
      Highlight.the(Product.previousPrice()),
      Highlight.the(Product.salePrice()),
      TakeEvidence.called('producto_outlet_precio_rebajado'),

      ChooseFirstAvailableSize(),
      AddToCart(),

      Ensure.eventually(Text.of(Product.addedToCartMessage()), matches(/se ha añadido a tu carrito/i)),
      Ensure.that(Text.of(Product.addedToCartMessage()).toLocaleLowerCase(), includes(productName.toLocaleLowerCase())),
      Highlight.the(Product.addedToCartMessage()),
      TakeEvidence.called('producto_en_carrito_OK'),
    );
  });
});
