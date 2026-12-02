# bon-bonite.com · Pruebas E2E con Playwright + Screenplay

Automatización de 9 escenarios end-to-end sobre [www.bon-bonite.com](https://www.bon-bonite.com) con **Playwright + TypeScript** y el patrón **Screenplay** implementado con [Serenity/JS](https://serenity-js.org). Corre en **Chromium**, **WebKit** (Safari de escritorio) e **iPhone 15** (Safari móvil).

> Esta es la rama `develop`. La rama `main` conserva la versión original con Page Object Model (POM).

| ID | Módulo | Escenario | Archivo |
|---|---|---|---|
| ESC-01 | Mi cuenta | Registro de un usuario nuevo y acceso a Mi cuenta | `tests/registro.spec.ts` |
| ESC-02 | Mi cuenta | Modificación de nombre, apellido y teléfono en Datos, con verificación de persistencia | `tests/editar-datos.spec.ts` |
| ESC-03 | Bolsos | Compra de un bolso hasta el paso de pago, **sin confirmar la orden** | `tests/compra.spec.ts` |
| ESC-04 | Zapatos | Elegir talla y agregar un zapato al carrito (sin sesión) | `tests/zapatos.spec.ts` |
| ESC-05 | Cinturones | Elegir talla y agregar un cinturón al carrito (sin sesión) | `tests/cinturones.spec.ts` |
| ESC-06 | Accesorios | Agregar un accesorio al carrito (sin sesión) | `tests/accesorios.spec.ts` |
| ESC-07 | Outlet | Verificar el precio rebajado (menor que el tachado) y agregar al carrito (sin sesión) | `tests/outlet.spec.ts` |
| ESC-08 | Bonos de regalo | Bono de $50.000 hasta el paso de pago, **sin confirmar la orden** | `tests/bono-regalo.spec.ts` |
| ESC-09 | PQRS | Llenar el formulario y validar cada campo, **sin enviarlo** | `tests/pqrs.spec.ts` |

## Consideraciones importantes

Los tests corren contra el **sitio de producción**. Por eso:

- Todos los datos son **ficticios** y se generan con [Faker](https://fakerjs.dev): cédula de 10 dígitos, nombres, correos `@yopmail.com`, celulares con prefijos reales de Colombia y direcciones de Colombia.
- Cada test que necesita sesión registra **su propio usuario**: no hay cuentas fijas ni credenciales en el código.
- **Nunca se confirma una compra ni se envía una PQRS.** Hay dos barreras:
  1. No existe ninguna Task que haga clic en "REGISTRAR ORDEN" o en "CREAR PQRS".
  2. **Red de seguridad** (`fixtures/test.ts`): bloquea a nivel de red la petición que crea un pedido (`wc-ajax=checkout`) y la que envía la PQRS (`forminator_submit`). Si alguna se intenta, el test **falla** con un mensaje claro.
- Se ejecuta **un test a la vez** (`workers: 1`) para no saturar el sitio.
- **Espera entre tests:** el balanceador de AWS del sitio responde "403 Forbidden" si recibe muchas peticiones seguidas desde la misma IP (pasa desde el 4.º test). La variable `PAUSA_ENTRE_TESTS_SEGUNDOS` agrega una espera fija antes de cada test, salvo el primero. En el CI vale 45; en local es 0, pero se puede usar: `PAUSA_ENTRE_TESTS_SEGUNDOS=45 npm test`.

## Requisitos

- Node.js 22.22.2 o superior
- npm

## Instalación

```bash
npm ci
npx playwright install chromium webkit   # iPhone 15 usa WebKit
cp .env.example .env                      # opcional: solo define BASE_URL
```

## Ejecución

```bash
npm test                  # los 9 escenarios en los 3 navegadores
npm run test:chromium     # solo Chromium
npm run test:webkit       # solo WebKit (Safari de escritorio)
npm run test:iphone       # solo iPhone 15 (Safari móvil)

npm run test:registro     # un escenario (también: datos, compra, zapatos, cinturones,
npm run test:pqrs         #   accesorios, outlet, bono, pqrs)

npm run test:headed       # viendo el navegador
npm run report            # abrir el reporte HTML
npm run typecheck         # verificar tipos de TypeScript
```

Se pueden combinar, por ejemplo: `npx playwright test --project=iphone-15 --grep @outlet`.

## Evidencias

Cada ejecución genera evidencia en `evidencias/<navegador>/<escenario>/`, por ejemplo `evidencias/iphone-15/ESC-07/`:

- **Capturas numeradas por paso** (`01_producto_outlet_precio_rebajado.png`, `02_...`). Cada campo o botón que usa el test y cada elemento que se valida queda marcado con un **recuadro rojo**.
- **Video del test** (`video_OK.webm` o `video_FAIL.webm`), también con los recuadros.
- Las capturas también se adjuntan al **reporte HTML** (`playwright-report/`).
- En la consola, el reporte de Serenity/JS muestra cada paso del actor en lenguaje natural ("Cliente añade el producto al carrito").

## Screenplay explicado en 1 minuto

En POM el test le pide cosas a una **página**. En Screenplay el test cuenta una historia sobre una **persona** (el actor):

```ts
await actor.attemptsTo(
  OpenFirstProduct.of('zapatos-mujer'),
  ChooseFirstAvailableSize(),
  AddToCart(),
  Ensure.eventually(Text.of(Product.addedToCartMessage()), matches(/se ha añadido a tu carrito/i)),
);
```

| Pieza | Qué es | Dónde está |
|---|---|---|
| **Actor** | Quién usa el sitio ("Cliente") | Lo crea Serenity/JS (fixture `actor`) |
| **Ability** | Qué sabe hacer el actor: navegar con Playwright | `BrowseTheWebWithPlaywright`, automática |
| **Task** | Un objetivo de negocio formado por pasos | `src/tasks/` |
| **Interaction** | Una acción pequeña | `Click`, `Enter`, `Navigate` de Serenity/JS y las propias de `src/interactions/` |
| **Question** | Algo que el actor consulta | `src/questions/` y `Text.of`, `Value.of` de Serenity/JS |
| **User interface** | Dónde están los elementos (solo localizadores) | `src/userinterfaces/` |
| **Ensure** | La verificación | En los specs, con `@serenity-js/assertions` |

### De POM a Screenplay

| Antes (POM, rama `main`) | Ahora (Screenplay, rama `develop`) |
|---|---|
| `pages/AccountPage.ts` con localizadores **y** métodos | `src/userinterfaces/RegisterForm.ts` (localizadores) + `src/tasks/Account.ts` (acciones) |
| `await accountPage.registerNewUser(user)` | `RegisterNewUser.with(user)` |
| `expect(locator).toBeVisible()` | `Ensure.that(elemento, isDisplayed())` |
| `test.step('...')` | Cada Task aparece sola como paso en el reporte, con su descripción |
| `fixtures/evidence.ts` | `fixtures/test.ts` (video + red de seguridad) |

## Estructura

```
├── .github/workflows/playwright.yml   # CI: Chromium en cada push a develop; manual con selector de navegador
├── fixtures/
│   └── test.ts                        # test de Serenity/JS + red de seguridad + errores del sitio + video
├── src/
│   ├── userinterfaces/                # solo localizadores (PageElement)
│   ├── tasks/                         # Account, PersonalData, Shopping, Checkout, Pqrs
│   ├── interactions/                  # Highlight, TakeEvidence y acciones para controles personalizados
│   ├── questions/                     # ProductName, PreviousPrice, SalePrice
│   ├── expectations/                  # isDisplayed
│   └── utils/                         # dataFactory.ts (Faker) y evidence.ts (recuadro rojo y capturas)
├── tests/                             # un spec por escenario
└── playwright.config.ts               # 3 navegadores, reporte de Serenity/JS + HTML
```

### Decisiones técnicas para explicar

- **`isDisplayed()` en lugar de `isVisible()`:** el `isVisible()` de Serenity/JS exige que el elemento esté dentro de la pantalla y que nada lo tape. En este sitio el menú superior fijo y el botón flotante de WhatsApp tapan elementos que el usuario sí ve, así que `isDisplayed()` usa el criterio de Playwright (`toBeVisible()`).
- **Interactions para controles personalizados:** el sitio oculta el `<select>` y algunos checkboxes reales detrás de un diseño propio (select2). `SelectHidden`, `CheckHidden` y `DispatchClick` actúan sobre el control real.
- **Esperas sin pausas fijas:** no hay `waitForTimeout`. Se usa `Wait.until(...)` y `Ensure.eventually(...)`, por ejemplo hasta que "Añadir al carrito" deja de estar deshabilitado tras elegir la talla.

## Integración continua

El workflow `.github/workflows/playwright.yml`:

- En cada **push a `develop`** corre los 9 escenarios en **Chromium**.
- **Manual:** Actions → **Playwright E2E · bon-bonite.com** → **Run workflow**, eligiendo `chromium`, `webkit`, `iphone-15` o `todos`.
- Publica dos artefactos por ejecución: `playwright-report-<navegador>` y `evidencias-<navegador>`.

## Hallazgos durante la automatización

| ID | Módulo | Severidad | Descripción |
|---|---|---|---|
| HAL-01 | Checkout | Media | El botón flotante de WhatsApp se superpone al checkbox "Autorizo el tratamiento de mis datos personales" y puede interceptar el clic. Un usuario puede creer que lo marcó y la orden no avanza. |
| HAL-02 | Checkout | Baja | Sin sesión iniciada, el resumen de Finalizar compra indica "IVA estimado para el/la/los Estados Unidos (EEUU)" en un sitio colombiano. |
| HAL-03 | Mi cuenta | Baja | Tras registrarse aparece "Confirma tu dirección de correo electrónico", pero el usuario puede operar sin confirmar; conviene validar si es la regla de negocio esperada. |
| HAL-04 | PQRS | Media | El formulario carga la librería `uuid@latest` desde un CDN externo (`cdn.jsdelivr.net`) sin fijar la versión. Si ese CDN no responde o publica una versión incompatible, los campos Fecha y número de PQRS quedan vacíos. Conviene fijar la versión o servir la librería desde el propio sitio. |
