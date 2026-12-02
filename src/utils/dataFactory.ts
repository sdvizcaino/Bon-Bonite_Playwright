import { faker } from '@faker-js/faker';

/** Datos de un usuario ficticio para registrarse en bon-bonite.com. */
export interface TestUser {
  cedula: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/** Datos de facturación ficticios con formato de Colombia. */
export interface BillingData {
  phone: string;
  state: string;
  city: string;
  address: string;
  postcode: string;
}

/** Quita tildes y caracteres especiales para usar el texto en un email. */
function toEmailSafe(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toLowerCase();
}

/** Crea un usuario nuevo y único: cédula de 10 dígitos y email @yopmail.com. */
export function createUser(): TestUser {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const uniqueSuffix = faker.string.alphanumeric({ length: 6, casing: 'lower' });

  return {
    cedula: faker.string.numeric({ length: 10, allowLeadingZeros: false }),
    firstName,
    lastName,
    email: `${toEmailSafe(firstName)}.${toEmailSafe(lastName)}.${uniqueSuffix}@yopmail.com`,
    // Sufijo fijo para cumplir reglas comunes de complejidad (mayúscula, número, símbolo).
    password: `${faker.internet.password({ length: 10, memorable: false })}Aa1!`,
  };
}

// Prefijos reales de celulares en Colombia. Con un prefijo inventado (por ejemplo 326),
// el formulario de PQRS muestra "Introduce un número de teléfono válido".
const MOBILE_PREFIXES = ['300', '301', '302', '304', '305', '310', '311', '312', '313', '314', '315', '316', '317', '318', '319', '320', '321', '350', '351'];

/** Celular colombiano válido: prefijo real + 7 dígitos (10 en total). */
export function createPhone(): string {
  return `${faker.helpers.arrayElement(MOBILE_PREFIXES)}${faker.string.numeric(7)}`;
}

// Textos exactos de las listas Departamento y Ciudad del checkout de bon-bonite.com.
const COLOMBIAN_CITIES = [
  { state: 'Cundinamarca', city: 'Chía' },
  { state: 'Cundinamarca', city: 'Cajicá' },
  { state: 'Cundinamarca', city: 'Funza' },
  { state: 'Cundinamarca', city: 'Mosquera' },
];

/** Crea datos de facturación ficticios de Colombia. */
export function createBillingData(): BillingData {
  const location = faker.helpers.arrayElement(COLOMBIAN_CITIES);
  const street = faker.number.int({ min: 1, max: 150 });
  const number = faker.number.int({ min: 1, max: 99 });
  const plate = faker.number.int({ min: 1, max: 99 });

  return {
    phone: createPhone(),
    state: location.state,
    city: location.city,
    address: `Calle ${street} # ${number}-${plate}`,
    postcode: faker.string.numeric(6),
  };
}

/** Datos ficticios para llenar (sin enviar) el formulario de PQRS. */
export interface PqrsData {
  pointOfSale: string;
  /** Fecha esperada: el sitio la llena solo y bloquea el campo. */
  expectedDate: string;
  fullName: string;
  address: string;
  documentType: string;
  documentNumber: string;
  phone: string;
  email: string;
  requestType: string;
  cause: string;
  description: string;
}

// Textos exactos de las listas del formulario de PQRS de bon-bonite.com.
const POINTS_OF_SALE = ['Bon-Bonite Sucre', 'Bon-Bonite Tesoro', 'Bon-Bonite Sandiego Uno', 'Bon-Bonite Almacentro', 'Bon-Bonite Unicentro'];
const PQRS_CAUSES = [
  'Víctima de un fraude',
  'Operación no solicitada',
  'Producto no entregado dentro del término de 30 días calendario',
  'Producto recibido se encuentra defectuoso',
];

/**
 * Fecha de hoy en Bogotá, en formato DD/MM/AAAA.
 * Coincide con la que el sitio escribe en la PQRS, porque el navegador
 * de las pruebas también usa la zona horaria de Bogotá (playwright.config.ts).
 */
function todayInBogota(): string {
  // 'en-GB' da el formato DD/MM/AAAA.
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota' }).format(new Date());
}

/**
 * Crea los datos de una PQRS ficticia. El tipo es siempre "Solicitud de reversión total"
 * porque es el que hace aparecer el campo condicional "Causal" (así también se prueba).
 */
export function createPqrsData(): PqrsData {
  const user = createUser();
  const location = faker.helpers.arrayElement(COLOMBIAN_CITIES);
  return {
    pointOfSale: faker.helpers.arrayElement(POINTS_OF_SALE),
    expectedDate: todayInBogota(),
    fullName: `${user.firstName} ${user.lastName}`,
    address: `Calle ${faker.number.int({ min: 1, max: 150 })} # ${faker.number.int({ min: 1, max: 99 })}-${faker.number.int({ min: 1, max: 99 })}, ${location.city}`,
    documentType: 'Cédula de Ciudadanía (CC)',
    documentNumber: user.cedula,
    phone: createPhone(),
    email: user.email,
    requestType: 'Solicitud de reversión total',
    cause: faker.helpers.arrayElement(PQRS_CAUSES),
    description: `Prueba automatizada QA (no procesar). ${faker.lorem.sentence()}`,
  };
}
