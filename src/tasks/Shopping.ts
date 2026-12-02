import { Check, Task, Wait } from '@serenity-js/core';
import { Click, CssClasses, Navigate, Page } from '@serenity-js/web';
import { contain, includes, isGreaterThan, isPresent, not } from '@serenity-js/assertions';
import { Highlight } from '../interactions/Highlight';
import { WaitForPageLoad } from '../interactions/NativeActions';
import { Category } from '../userinterfaces/Category';
import { Product } from '../userinterfaces/Product';

/** Abre una categoría (por ejemplo 'bolsos-mujer') y entra al primer producto del listado. */
export const OpenFirstProduct = {
  of: (categorySlug: string) =>
    Task.where(
      `#actor abre el primer producto de la categoría ${categorySlug}`,
      Navigate.to(`/categoria-producto/${categorySlug}/`),
      Highlight.the(Category.productLinks().first()),
      Click.on(Category.productLinks().first()),
      Wait.until(Page.current().url().href, includes('/producto/')),
      WaitForPageLoad.now(),
    ),
};

/**
 * Si el producto tiene tallas (zapatos, cinturones, outlet), elige la primera disponible.
 * Si no tiene (accesorios), no hace nada.
 */
export const ChooseFirstAvailableSize = () =>
  Task.where(
    '#actor elige la primera talla disponible',
    Check.whether(Product.availableSizes().count(), isGreaterThan(0)).andIfSo(
      Highlight.the(Product.availableSizes().first()),
      Click.on(Product.availableSizes().first()),
      // El sitio marca el botón como "selected" cuando registró la talla...
      Wait.until(Product.selectedSize(), isPresent()),
      // ...y habilita "Añadir al carrito" (quita la clase "disabled") cuando encontró la variación.
      Wait.until(CssClasses.of(Product.addToCartButton()), not(contain('disabled'))),
    ),
  );

/** Abre el bono de regalo y elige su valor, por ejemplo '50-000' ($50.000). */
export const ChooseGiftCardValue = {
  of: (value: string) =>
    Task.where(
      `#actor elige un bono de regalo de ${value}`,
      Navigate.to('/producto/bono-de-regalo/'),
      WaitForPageLoad.now(),
      Highlight.the(Product.giftCardValue(value)),
      Click.on(Product.giftCardValue(value)),
      Wait.until(CssClasses.of(Product.addToCartButton()), not(contain('disabled'))),
    ),
};

/** Pulsa "Añadir al carrito" en el detalle del producto. */
export const AddToCart = () =>
  Task.where(
    '#actor añade el producto al carrito',
    Highlight.the(Product.addToCartButton()),
    Click.on(Product.addToCartButton()),
  );
