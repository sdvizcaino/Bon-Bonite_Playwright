import { faker } from '@faker-js/faker';
import { Ensure, includes } from '@serenity-js/assertions';
import { Navigate, Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { RegisterNewUser } from '../src/tasks/Account';
import { EditPersonalData, OpenAccountDetails, SavePersonalData } from '../src/tasks/PersonalData';
import { AccountDetails } from '../src/userinterfaces/AccountDetails';
import { createPhone, createUser } from '../src/utils/dataFactory';

test.describe('ESC-02 · Modificar datos del usuario', () => {
  test('un usuario registrado actualiza nombre, apellido y teléfono @datos', async ({ actor }) => {
    const user = createUser();
    const newData = {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      phone: createPhone(),
    };
    const personalDataCard = Text.of(AccountDetails.personalDataCard());

    await actor.attemptsTo(
      // Precondición: un usuario nuevo con sesión iniciada
      RegisterNewUser.with(user),

      OpenAccountDetails(),
      Ensure.eventually(personalDataCard, includes(user.firstName)),
      Highlight.the(AccountDetails.personalDataCard()),
      TakeEvidence.called('datos_antes'),

      EditPersonalData.with(newData),
      TakeEvidence.called('datos_editados_antes_de_guardar'),
      SavePersonalData(),

      Ensure.eventually(AccountDetails.successMessage(), isDisplayed()),
      Highlight.the(AccountDetails.successMessage()),
      TakeEvidence.called('datos_guardados'),
      Ensure.eventually(personalDataCard, includes(newData.firstName)),
      Ensure.that(personalDataCard, includes(newData.lastName)),
      Ensure.that(personalDataCard, includes(newData.phone)),

      // Los cambios deben persistir al recargar la página
      Navigate.reloadPage(),
      Ensure.eventually(personalDataCard, includes(newData.firstName)),
      Ensure.that(personalDataCard, includes(newData.lastName)),
      Ensure.that(personalDataCard, includes(newData.phone)),
      Highlight.the(AccountDetails.personalDataCard()),
      TakeEvidence.called('datos_actualizados_tras_recargar_OK'),
    );
  });
});
