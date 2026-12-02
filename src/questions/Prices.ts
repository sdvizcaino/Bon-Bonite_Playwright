import { Question } from '@serenity-js/core';
import { PageElement, Text } from '@serenity-js/web';
import { Product } from '../userinterfaces/Product';

/** Convierte un precio como "$279,900" en el número 279900. */
const priceOf = (element: PageElement | ReturnType<typeof Product.previousPrice>, description: string) =>
  Question.about(description, async (actor) => {
    const text = await actor.answer(Text.of(element));
    return Number(text.replace(/\D/g, ''));
  });

/** Precio anterior (tachado) del producto en oferta, como número. */
export const PreviousPrice = () => priceOf(Product.previousPrice(), 'el precio anterior');

/** Precio rebajado del producto en oferta, como número. */
export const SalePrice = () => priceOf(Product.salePrice(), 'el precio rebajado');
