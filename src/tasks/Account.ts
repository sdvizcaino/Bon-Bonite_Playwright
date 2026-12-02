import { Task, Wait } from '@serenity-js/core';
import { Click, Enter, Navigate, Page } from '@serenity-js/web';
import { isDisplayed } from '../expectations/isDisplayed';
import { includes } from '@serenity-js/assertions';
import { Highlight } from '../interactions/Highlight';
import { CheckHidden } from '../interactions/NativeActions';
import { RegisterForm } from '../userinterfaces/RegisterForm';
import { TestUser } from '../utils/dataFactory';

/** Abre /mi-cuenta y muestra el formulario "Regístrate · Crea tu cuenta". */
export const OpenRegisterForm = () =>
  Task.where(
    '#actor abre el formulario de registro',
    Navigate.to('/mi-cuenta/'),
    Highlight.the(RegisterForm.registerLink()),
    Click.on(RegisterForm.registerLink()),
    Wait.until(RegisterForm.title(), isDisplayed()),
  );

/** Llena el formulario de registro, sin enviarlo. */
export const FillRegisterForm = {
  with: (user: TestUser) =>
    Task.where(
      `#actor llena el registro con la cédula ${user.cedula}`,
      Highlight.the(RegisterForm.cedulaInput()),
      Enter.theValue(user.cedula).into(RegisterForm.cedulaInput()),
      Highlight.the(RegisterForm.firstNameInput()),
      Enter.theValue(user.firstName).into(RegisterForm.firstNameInput()),
      Highlight.the(RegisterForm.lastNameInput()),
      Enter.theValue(user.lastName).into(RegisterForm.lastNameInput()),
      Highlight.the(RegisterForm.emailInput()),
      Enter.theValue(user.email).into(RegisterForm.emailInput()),
      Highlight.the(RegisterForm.passwordInput()),
      Enter.theValue(user.password).into(RegisterForm.passwordInput()),
      Highlight.the(RegisterForm.confirmPasswordInput()),
      Enter.theValue(user.password).into(RegisterForm.confirmPasswordInput()),
      Highlight.the(RegisterForm.privacyPolicyCheckbox()),
      CheckHidden.the(RegisterForm.privacyPolicyCheckbox()),
    ),
};

/** Envía el formulario de registro y espera a llegar a Mi cuenta. */
export const SubmitRegisterForm = () =>
  Task.where(
    '#actor envía el registro',
    Highlight.the(RegisterForm.registerButton()),
    Click.on(RegisterForm.registerButton()),
    Wait.until(Page.current().url().href, includes('/mi-cuenta/orders')),
  );

/** Atajo para los escenarios que necesitan un usuario con sesión iniciada. */
export const RegisterNewUser = {
  with: (user: TestUser) =>
    Task.where(
      '#actor se registra como cliente nuevo',
      OpenRegisterForm(),
      FillRegisterForm.with(user),
      SubmitRegisterForm(),
    ),
};
