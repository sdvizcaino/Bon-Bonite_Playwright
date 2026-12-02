import { Ensure, equals, includes, isTrue } from '@serenity-js/assertions';
import { Selected, Value } from '@serenity-js/web';
import { test } from '../fixtures/test';
import { isDisplayed } from '../src/expectations/isDisplayed';
import { TakeEvidence } from '../src/interactions/TakeEvidence';
import { FillPqrsForm, OpenPqrsForm } from '../src/tasks/Pqrs';
import { Pqrs } from '../src/userinterfaces/Pqrs';
import { createPqrsData } from '../src/utils/dataFactory';

test.describe('ESC-09 · PQRS', () => {
  test('un visitante llena el formulario de PQRS y se valida su contenido SIN enviarlo @pqrs', async ({ actor }) => {
    const pqrs = createPqrsData();

    await actor.attemptsTo(
      OpenPqrsForm(),
      Ensure.eventually(Pqrs.fullName(), isDisplayed()),
      Ensure.eventually(Value.of(Pqrs.date()), equals(pqrs.expectedDate)),
      TakeEvidence.called('formulario_pqrs_vacio'),

      FillPqrsForm.with(pqrs),

      // Cada campo contiene exactamente lo que se escribió o eligió.
      Ensure.that(Selected.optionIn(Pqrs.pointOfSale()), equals(pqrs.pointOfSale)),
      // El sitio llena la Fecha con la fecha de hoy (Bogotá).
      Ensure.that(Value.of(Pqrs.date()), equals(pqrs.expectedDate)),
      Ensure.that(Value.of(Pqrs.fullName()), equals(pqrs.fullName)),
      Ensure.that(Value.of(Pqrs.address()), equals(pqrs.address)),
      Ensure.that(Selected.optionIn(Pqrs.documentType()), equals(pqrs.documentType)),
      Ensure.that(Value.of(Pqrs.documentNumber()), equals(pqrs.documentNumber)),
      // El campo teléfono puede darle formato al número (espacios); se comparan solo los dígitos.
      Ensure.that(Value.of(Pqrs.phone()).replace(/\D/g, ''), includes(pqrs.phone)),
      Ensure.that(Value.of(Pqrs.email()), equals(pqrs.email)),
      Ensure.that(Selected.optionIn(Pqrs.requestType()), equals(pqrs.requestType)),
      // Campo condicional: aparece solo con "Solicitud de reversión".
      Ensure.that(Pqrs.causeBox(), isDisplayed()),
      Ensure.that(Selected.optionIn(Pqrs.cause()), equals(pqrs.cause)),
      Ensure.that(Value.of(Pqrs.description()), equals(pqrs.description)),
      Ensure.that(Pqrs.consent().isSelected(), isTrue()),
      // Ningún campo muestra error de validación (por ejemplo, "teléfono no válido").
      Ensure.that(Pqrs.visibleErrors().count(), equals(0)),

      // Fin: el formulario queda listo, pero NUNCA se pulsa "CREAR PQRS".
      TakeEvidence.called('formulario_pqrs_lleno_sin_enviar_OK', { fullPage: true }),
    );
  });
});
