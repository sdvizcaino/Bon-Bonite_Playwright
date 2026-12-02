import { By, PageElement } from '@serenity-js/web';

/** Pestaña "Datos" de Mi cuenta (/mi-cuenta/edit-account/). Solo localizadores. */
export class AccountDetails {
  // En móvil existe una copia oculta del botón: se toma la visible.
  static updateInfoButton = () =>
    PageElement.located(By.css('button:has-text("Actualizar información"):visible >> nth=0')).describedAs('el botón "Actualizar información"');

  static firstNameInput = () => PageElement.located(By.css('input[name="first_name"]')).describedAs('el campo nombres');
  static lastNameInput = () => PageElement.located(By.css('input[name="last_name"]')).describedAs('el campo apellidos');
  static phoneInput = () => PageElement.located(By.css('input[name="billing_phone"]')).describedAs('el campo teléfono');
  static saveButton = () =>
    PageElement.located(By.css('button:has-text("Guardar"):visible >> nth=0')).describedAs('el botón "GUARDAR"');

  // Tarjeta "Datos Personales": el contenedor más interno que tiene el título y los valores.
  static personalDataCard = () =>
    PageElement.located(By.css('div:has(:is(h1, h2, h3, h4, h5, h6):has-text("Datos Personales")):has-text("Nombres") >> nth=-1'))
      .describedAs('la tarjeta "Datos Personales"');

  static successMessage = () =>
    PageElement.located(By.css(':text("Datos personales actualizados correctamente")')).describedAs('el mensaje de datos actualizados');
}
