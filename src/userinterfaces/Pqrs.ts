import { By, PageElement, PageElements } from '@serenity-js/web';

/**
 * Formulario de PQRS (/pqrs/). Solo localizadores.
 * El botón "CREAR PQRS" NO se declara a propósito: ningún test debe enviar el formulario.
 * Las listas usan select2 (el <select> real está oculto); `listBox` es la caja visible que lo representa.
 */
const field = (name: string, description: string) =>
  PageElement.located(By.css(`form.forminator-custom-form [name="${name}"] >> nth=0`)).describedAs(description);

const listBox = (name: string, description: string) =>
  PageElement.located(By.css(`form.forminator-custom-form [name="${name}"] + .select2 >> nth=0`)).describedAs(description);

export class Pqrs {
  static pointOfSale = () => field('select-1', 'la lista Punto de venta');
  static date = () => field('text-2', 'el campo Fecha');
  static fullName = () => field('name-1', 'el campo Nombre completo');
  static address = () => field('address-1-street_address', 'el campo Dirección y ciudad');
  static documentType = () => field('select-2', 'la lista Tipo de documento');
  static documentNumber = () => field('text-1', 'el campo Número de documento');
  static phone = () => field('phone-1', 'el campo Teléfono');
  static email = () => field('email-1', 'el campo Correo electrónico');
  static requestType = () => field('select-3', 'la lista Tipo');
  static cause = () => field('select-4', 'la lista Causal');
  static description = () => field('textarea-1', 'el campo Descripción de la solicitud');
  static attachments = () => field('upload-1[]', 'el campo Adjuntar archivos');
  static consent = () => field('consent-1', 'la casilla de consentimiento');
  // El checkbox real está oculto; esta es la casilla visible que lo representa (para el recuadro rojo).
  static consentBox = () =>
    PageElement.located(By.css('form.forminator-custom-form label.forminator-consent .forminator-checkbox-box >> nth=0')).describedAs('la casilla visible de consentimiento');

  // Mensajes de error de validación que el formulario muestra debajo de los campos.
  static visibleErrors = () =>
    PageElements.located(By.css('form.forminator-custom-form .forminator-error-message:visible')).describedAs('los mensajes de error del formulario');

  // Cajas visibles de las listas select2 (para resaltarlas y verificar que se muestran).
  static pointOfSaleBox = () => listBox('select-1', 'la caja Punto de venta');
  static documentTypeBox = () => listBox('select-2', 'la caja Tipo de documento');
  static requestTypeBox = () => listBox('select-3', 'la caja Tipo');
  static causeBox = () => listBox('select-4', 'la caja Causal');
}
