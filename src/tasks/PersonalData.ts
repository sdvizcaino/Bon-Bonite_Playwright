import { Task, Wait } from '@serenity-js/core';
import { Click, Enter, Page } from '@serenity-js/web';
import { includes } from '@serenity-js/assertions';
import { Highlight } from '../interactions/Highlight';
import { AccountDetails } from '../userinterfaces/AccountDetails';
import { MyAccount } from '../userinterfaces/MyAccount';

export interface PersonalData {
  firstName: string;
  lastName: string;
  phone: string;
}

/** Desde Mi cuenta, entra a la pestaña "Datos". */
export const OpenAccountDetails = () =>
  Task.where(
    '#actor abre la pestaña Datos de Mi cuenta',
    Highlight.the(MyAccount.tab('Datos')),
    Click.on(MyAccount.tab('Datos')),
    Wait.until(Page.current().url().href, includes('/mi-cuenta/edit-account')),
  );

/** Activa la edición y cambia nombre, apellido y teléfono, sin guardar. */
export const EditPersonalData = {
  with: (data: PersonalData) =>
    Task.where(
      '#actor cambia su nombre, apellido y teléfono',
      Highlight.the(AccountDetails.updateInfoButton()),
      Click.on(AccountDetails.updateInfoButton()),
      Highlight.the(AccountDetails.firstNameInput()),
      Enter.theValue(data.firstName).into(AccountDetails.firstNameInput()),
      Highlight.the(AccountDetails.lastNameInput()),
      Enter.theValue(data.lastName).into(AccountDetails.lastNameInput()),
      Highlight.the(AccountDetails.phoneInput()),
      Enter.theValue(data.phone).into(AccountDetails.phoneInput()),
    ),
};

/** Guarda los datos personales. */
export const SavePersonalData = () =>
  Task.where(
    '#actor guarda sus datos personales',
    Highlight.the(AccountDetails.saveButton()),
    Click.on(AccountDetails.saveButton()),
  );
