import { Task, Wait } from '@serenity-js/core';
import { Click, Navigate, Page } from '@serenity-js/web';
import { includes } from '@serenity-js/assertions';
import { Highlight } from '../interactions/Highlight';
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
    ),
};

/** Pulsa "Añadir al carrito" en el detalle del producto. */
export const AddToCart = () =>
  Task.where(
    '#actor añade el producto al carrito',
    Highlight.the(Product.addToCartButton()),
    Click.on(Product.addToCartButton()),
  );
