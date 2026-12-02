import { Task, Wait } from '@serenity-js/core';
import { Enter, Navigate } from '@serenity-js/web';
import { isDisplayed } from '../expectations/isDisplayed';
import { Highlight } from '../interactions/Highlight';
import { DispatchClick, SelectHidden } from '../interactions/NativeActions';
import { Pqrs } from '../userinterfaces/Pqrs';
import { PqrsData } from '../utils/dataFactory';

/*
 * IMPORTANTE: no existe ninguna Task que pulse "CREAR PQRS".
 * El escenario llena y valida el formulario, pero NUNCA lo envía.
 */

/** Abre la página de PQRS. */
export const OpenPqrsForm = () => Task.where('#actor abre el formulario de PQRS', Navigate.to('/pqrs/'));

/** Llena todos los campos visibles del formulario y marca el consentimiento, sin enviarlo. */
export const FillPqrsForm = {
  with: (data: PqrsData) =>
    Task.where(
      `#actor llena una PQRS de tipo "${data.requestType}"`,
      SelectHidden.option(data.pointOfSale).from(Pqrs.pointOfSale()),
      Highlight.the(Pqrs.pointOfSaleBox()),
      // La Fecha no se escribe: el sitio la llena con la fecha de hoy y deja el campo de solo lectura.
      Highlight.the(Pqrs.date()),
      Highlight.the(Pqrs.fullName()),
      Enter.theValue(data.fullName).into(Pqrs.fullName()),
      Highlight.the(Pqrs.address()),
      Enter.theValue(data.address).into(Pqrs.address()),
      SelectHidden.option(data.documentType).from(Pqrs.documentType()),
      Highlight.the(Pqrs.documentTypeBox()),
      Highlight.the(Pqrs.documentNumber()),
      Enter.theValue(data.documentNumber).into(Pqrs.documentNumber()),
      Highlight.the(Pqrs.phone()),
      Enter.theValue(data.phone).into(Pqrs.phone()),
      Highlight.the(Pqrs.email()),
      Enter.theValue(data.email).into(Pqrs.email()),
      SelectHidden.option(data.requestType).from(Pqrs.requestType()),
      Highlight.the(Pqrs.requestTypeBox()),
      // "Causal" solo aparece cuando el tipo es una "Solicitud de reversión".
      Wait.until(Pqrs.causeBox(), isDisplayed()),
      SelectHidden.option(data.cause).from(Pqrs.cause()),
      Highlight.the(Pqrs.causeBox()),
      Highlight.the(Pqrs.description()),
      Enter.theValue(data.description).into(Pqrs.description()),
      // En WebKit (Safari) check({ force: true }) no cambia esta casilla de Forminator;
      // el evento click enviado directamente al input sí la marca en los 3 navegadores.
      DispatchClick.on(Pqrs.consent()),
      Highlight.the(Pqrs.consentBox()),
    ),
};
