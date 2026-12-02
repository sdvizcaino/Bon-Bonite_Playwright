import { Ensure, includes } from '@serenity-js/assertions';
import { Text } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { Highlight } from '../src/interactions/Highlight';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { FillRegisterForm, OpenRegisterForm, SubmitRegisterForm } from '../src/tasks/Account';
import { MyAccount } from '../src/userinterfaces/MyAccount';
import { RegisterForm } from '../src/userinterfaces/RegisterForm';
import { createUser } from '../src/utils/dataFactory';

test.describe('ESC-01 · Registro de usuario', () => {
  test('un visitante se registra con datos válidos y entra a Mi cuenta @registro', async ({ actor }) => {
    const user = createUser();

    await actor.attemptsTo(
      OpenRegisterForm(),
      Ensure.that(RegisterForm.title(), isDisplayed()),
      TakeEvidence.called('formulario_registro'),

      FillRegisterForm.with(user),
      TakeEvidence.called('formulario_registro_lleno', { fullPage: true }),
      SubmitRegisterForm(),

      Ensure.eventually(Text.of(MyAccount.greeting()), includes(user.firstName)),
      Ensure.that(MyAccount.tab('Pedidos'), isDisplayed()),
      Ensure.that(MyAccount.tab('Datos'), isDisplayed()),
      Ensure.that(MyAccount.tab('Créditos'), isDisplayed()),
      Ensure.that(MyAccount.tab('PQRS'), isDisplayed()),
      Highlight.the(MyAccount.greeting()),
      Highlight.the(MyAccount.accountNav()),
      TakeEvidence.called('mi_cuenta_registro_OK'),
    );
  });
});
