import { Task, Wait } from '@serenity-js/core';
import { Click, Enter, Navigate } from '@serenity-js/web';
import { isPresent, not } from '@serenity-js/assertions';
import { Highlight } from '../interactions/Highlight';
import { DispatchClick, SelectHidden, WaitForNetworkIdle } from '../interactions/NativeActions';
import { Checkout } from '../userinterfaces/Checkout';
import { BillingData } from '../utils/dataFactory';

/*
 * IMPORTANTE: en este archivo NO existe ninguna Task que haga clic en "REGISTRAR ORDEN".
 * Los escenarios de compra terminan verificando que el botón está habilitado.
 */

/** Abre Finalizar compra (paso Carrito). */
export const OpenCheckout = () =>
  Task.where('#actor abre Finalizar compra', Navigate.to('/finalizar-compra/'));

/** Pasa del paso Carrito a Facturación. */
export const ContinueToBilling = () =>
  Task.where(
    '#actor continúa a la facturación',
    Highlight.the(Checkout.continueButton()),
    Click.on(Checkout.continueButton()),
  );

/** Llena los campos de facturación que no vienen precargados del registro y acepta los términos. */
export const FillBilling = {
  with: (data: BillingData) =>
    Task.where(
      `#actor llena la facturación con una dirección en ${data.city}`,
      Highlight.the(Checkout.phoneInput()),
      Enter.theValue(data.phone).into(Checkout.phoneInput()),
      // Las listas usan select2: el sitio redibuja la caja al elegir, por eso se resalta después.
      SelectHidden.option('CO').from(Checkout.countrySelect()),
      Highlight.the(Checkout.countrySelect()),
      SelectHidden.option(data.state).from(Checkout.stateSelect()),
      Highlight.the(Checkout.stateSelect()),
      SelectHidden.option(data.city).from(Checkout.citySelect()),
      Highlight.the(Checkout.citySelect()),
      Highlight.the(Checkout.addressInput()),
      Enter.theValue(data.address).into(Checkout.addressInput()),
      Highlight.the(Checkout.postcodeInput()),
      Enter.theValue(data.postcode).into(Checkout.postcodeInput()),
      // Al cambiar la dirección, WooCommerce recarga el resumen por AJAX y redibuja la casilla de términos.
      WaitForNetworkIdle.now(),
      Wait.until(Checkout.loadingOverlay(), not(isPresent())),
      // El botón flotante de WhatsApp tapa la casilla (HAL-01): se envía el clic directo.
      DispatchClick.on(Checkout.termsCheckbox()),
      Highlight.the(Checkout.termsCheckbox()),
    ),
};
