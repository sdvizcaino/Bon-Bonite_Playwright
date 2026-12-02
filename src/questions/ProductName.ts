import { Text } from '@serenity-js/web';
import { Product } from '../userinterfaces/Product';

/** Nombre del producto abierto (texto del título h1, sin espacios sobrantes). */
export const ProductName = () => Text.of(Product.title()).trim().describedAs('el nombre del producto');
