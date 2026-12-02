import { By, PageElement } from '@serenity-js/web';

/** Mi cuenta con sesión iniciada (/mi-cuenta/orders/): saludo y pestañas. Solo localizadores. */
export class MyAccount {
  static greeting = () =>
    PageElement.located(By.css(':is(h1, h2, h3, h4, h5, h6):has-text("Hola,") >> nth=0')).describedAs('el saludo "Hola, <nombre>"');

  // Menú de pestañas (se ve en mayúsculas por CSS, pero el texto real es "Pedidos", "Datos"...).
  static accountNav = () =>
    PageElement.located(By.role('navigation', { name: 'Páginas de cuenta' })).describedAs('el menú de Mi cuenta');

  static tab = (name: 'Pedidos' | 'Datos' | 'Créditos' | 'PQRS') =>
    PageElement.located(By.role('link', { name, exact: true }))
      .of(MyAccount.accountNav())
      .describedAs(`la pestaña "${name}"`);
}
