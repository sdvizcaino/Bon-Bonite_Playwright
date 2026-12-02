import { By, PageElement } from '@serenity-js/web';

/** /mi-cuenta sin sesión: formulario "Regístrate · Crea tu cuenta". Solo localizadores. */
export class RegisterForm {
  // "Regístrate" no es un enlace real: es un texto con clic que muestra el formulario.
  static registerLink = () =>
    PageElement.located(By.css(':text-is("Regístrate"):visible >> nth=0')).describedAs('el enlace "Regístrate"');

  static title = () =>
    PageElement.located(By.css('#form-register :text("Crea tu cuenta")')).describedAs('el título "Crea tu cuenta"');

  static cedulaInput = () => PageElement.located(By.id('reg_username')).describedAs('el campo cédula');
  static firstNameInput = () => PageElement.located(By.id('first_name')).describedAs('el campo nombres');
  static lastNameInput = () => PageElement.located(By.id('last_name')).describedAs('el campo apellidos');
  static emailInput = () => PageElement.located(By.id('reg_email')).describedAs('el campo correo');
  static passwordInput = () => PageElement.located(By.id('reg_password')).describedAs('el campo contraseña');
  static confirmPasswordInput = () =>
    PageElement.located(By.id('reg_password2')).describedAs('el campo confirmar contraseña');
  static privacyPolicyCheckbox = () =>
    PageElement.located(By.id('privacy_policy_reg')).describedAs('la casilla de tratamiento de datos');
  static registerButton = () =>
    PageElement.located(By.css('button[name="register"]')).describedAs('el botón de registro');
}
