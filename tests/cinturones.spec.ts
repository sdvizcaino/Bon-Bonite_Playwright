import { Ensure, includes, matches, not, equals } from '@serenity-js/assertions';
import { Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { ProductName } from '../src/questions/ProductName';
import { AddToCart, ChooseFirstAvailableSize, OpenFirstProduct } from '../src/tasks/Shopping';
import { Product } from '../src/userinterfaces/Product';

test.describe('ESC-05 · Cinturones', () => {
  test('un visitante sin sesión agrega un cinturón (con talla) al carrito @cinturones', async ({ actor }) => {
    await actor.attemptsTo(OpenFirstProduct.of('cinturones-mujer'));

    const productName = await actor.answer(ProductName());

    await actor.attemptsTo(
      Ensure.that(productName, not(equals(''))),
      Highlight.the(Product.title()),
      TakeEvidence.called('producto'),

      ChooseFirstAvailableSize(),
      AddToCart(),

      Ensure.eventually(Text.of(Product.addedToCartMessage()), matches(/se ha añadido a tu carrito/i)),
      Ensure.that(Text.of(Product.addedToCartMessage()).toLocaleLowerCase(), includes(productName.toLocaleLowerCase())),
      Highlight.the(Product.addedToCartMessage()),
      TakeEvidence.called('producto_en_carrito_OK'),
    );
  });
});
