# Formulario después de pagar según lo que se compró (sin vuelos)

Fecha: 2026-12-02 · Rama: `fix/formulario-sin-vuelos` · Pedido del owner.

## Por qué

Hook Adventure **ya no compra boletos aéreos a nadie**. Pero después de pagar,
todos los clientes (también los de un tour de un día) reciben un correo que dice
"para comenzar a preparar tus opciones de vuelos a San Cristóbal y el hotel en tu
ciudad de conexión" y un formulario que pregunta si ya compraron vuelos
internacionales y pide pasaporte. El lunes hubo reservas de tours y los clientes
recibieron eso. Lo que se envía debe ir de acuerdo con lo que se ofrece.

Palabras del owner: en un tour "solo compran el tour y se hace pregunta de qué
come o si tienen alguna alergia"; en un paquete "sí se pregunta un poco más, pero
lo de comprar boletos aéreos eso no se hace". "Corrige eso en toda la plataforma
y correos que se envía a los clientes."

## Metas

1. Ningún texto que vea el cliente (correos, formulario, Política de Privacidad)
   promete, pregunta o insinúa que compramos o preparamos sus vuelos.
2. El formulario y sus correos cambian según lo que se compró:
   - **Tour** (tours de día y charters de pesca de medio día / día completo, y
     el charter privado): de cada persona, nombre y "¿Hay algo que no come o
     alguna alergia?" (opcional). Nada más.
   - **Paquete** (los 5 paquetes y la Expedición de pesca de 8 días):
     - de cada persona: nombre, fecha de nacimiento, nacionalidad, pasaporte
       (tipo, número, vencimiento, país emisor), comida/alergias y asistencia
       especial (incluye accesibilidad/movilidad);
     - **opcional**: "¿Desean estadía en Quito o Guayaquil y que los recojamos
       allá?". Si marcan que sí: ciudad (Quito o Guayaquil), noches,
       habitaciones, huéspedes, presupuesto aprox. (opcional), preferencias, y
       su vuelo de llegada a esa ciudad (día, hora, aerolínea y número de vuelo)
       para recogerlos. Si no lo marcan, no se pregunta nada de Quito/Guayaquil;
     - siempre: su llegada a San Cristóbal (día, hora, aerolínea y número de
       vuelo) para recogerlos en el aeropuerto.
3. En el panel se quita la opción de enviar/guardar "Tickets aéreos".

## No metas

- No se toca el pago, el checkout, los precios ni los depósitos.
- No se reactiva ni se cambia Milu Turismo (congelado y oculto).
- No se borran columnas ni datos viejos de la base.
- No se reenvía nada a los clientes del lunes en este cambio (eso es aparte y
  solo con el OK del owner).

## Lo que sería un fracaso aunque "funcione"

- A un cliente de tour se le pide pasaporte o se le habla de vuelos.
- Un enlace ya enviado deja de abrir, o un formulario a medio llenar pierde lo
  que ya estaba guardado (por ejemplo, el pasaporte de alguien que ya lo había
  escrito con el formulario viejo).
- El cliente de paquete ya no puede indicar su llegada y el owner no sabe a qué
  hora recogerlo.

## Restricciones

- Vercel está en 11/12 funciones: no se agrega ninguna función nueva.
- Archivos con CRLF.
- Las pruebas siguen el estilo `tests/*-tests.js` (líneas PASS/FAIL).
- La migración nueva (0029) se aplica en Producción **antes** de publicar, con el
  OK del owner (el código nuevo escribe columnas nuevas).
- La Política de Privacidad es texto legal: el owner aprueba el texto antes de
  publicarlo.
- Otra sesión trabaja en `C:\Users\Luisma\Documents\galahook` (rama
  `feat/signups`): este trabajo vive en el worktree
  `C:\Users\Luisma\Documents\galahook-sinvuelos`.

## Enfoques considerados

1. **Un solo enlace y un solo formulario que cambia según lo que se compró.**
   Elegido por el owner ("Opción 1"). Reusa el enlace seguro, el guardado
   cifrado, el aviso interno y la vista del panel; solo cambia qué se pregunta y
   qué dicen los correos.
2. Para tours, preguntar las alergias antes de pagar, en la ventana de reserva.
   Descartado: toca el flujo de pago y el cliente no puede corregir después.
3. Dos páginas y dos sistemas separados (tour / paquete). Descartado: duplica
   enlace, guardado, auditoría y panel sin ganar nada.

## Cómo (decidido)

### Tipo de formulario

- Una sola función en el servidor decide el tipo a partir de `bookings.tour_id`
  y el catálogo (`server/lib/tour-catalog.js`):
  - `package` si el tipo del catálogo es `package` **o** el id es `expedition`;
  - `package` también para ventas directas `custom` (*decisión del builder*:
    un viaje armado a mano puede incluir hoteles y traslados; el owner es quien
    registra esas ventas);
  - `tour` para todo lo demás (tipos `tour` y `fishing` excepto `expedition`).
- El tipo se calcula siempre al momento (no se guarda): así los enlaces ya
  enviados muestran la versión nueva.
- `POST /api/passenger-form` con `load` devuelve el tipo; la página dibuja la
  versión que corresponde.

### Formulario de tour

- Por persona: nombre y apellido (obligatorios al enviar) y "¿Hay algo que no
  come o alguna alergia? (opcional)" (`dietary_requirements`).
- La casilla de autorización sigue siendo obligatoria para enviar, con un texto
  corto: alergias y datos de menores, solo para atenderlos en el tour.
- Al guardar, el servidor **solo** actualiza nombre, apellido y alimentación:
  no borra lo que un formulario viejo ya tenía (pasaporte, etc.).
- Al enviar no se exigen fecha de nacimiento, nacionalidad, documento ni ciudad
  de conexión.

### Formulario de paquete

- Pasajeros: como hoy, pero sin "Género (si la aerolínea lo exige)" ni "Notas de
  equipaje" (eran para la aerolínea). Las columnas se quedan; la página deja de
  mostrarlas y el servidor no las borra.
- Se quitan: "¿Ya compró vuelos internacionales?", el texto "para comenzar a
  preparar opciones de vuelos" y la exigencia de elegir ciudad de conexión.
- Estadía opcional en Quito/Guayaquil: una casilla. Si está marcada, se piden la
  ciudad (solo Quito o Guayaquil), los datos de hotel que ya existen y la
  llegada a esa ciudad (día, hora, aerolínea y vuelo). Se reusan
  `preferred_connection_city`, `ecuador_arrival_date`, `ecuador_arrival_time` y
  la fila de `booking_lodging_requirements`; el vuelo va en una columna nueva.
  Si la desmarcan, la fila de hotel queda como "no requerido" y la ciudad y la
  llegada a Quito/Guayaquil se limpian.
- Llegada a San Cristóbal: día, hora, aerolínea y vuelo, **opcional al enviar**
  (*decisión del builder*: quien reserva con meses de anticipación puede no
  tener vuelo todavía; la página dice "si aún no lo tienes, déjalo en blanco y
  envíanoslo después respondiendo al correo").

### Migración 0029 (solo agrega)

En `booking_passenger_forms`:

- `mainland_stay_requested boolean` (null = sin responder)
- `mainland_arrival_flight text` (aerolínea y número de vuelo, máx. 80)
- `sc_arrival_date date`, `sc_arrival_time text` (máx. 40),
  `sc_arrival_flight text` (máx. 80)

Sin cambios de permisos (la tabla ya está cerrada a anon/authenticated).

### Correos al cliente (bilingües, inglés primero)

- **Invitación (7):**
  - Tour: asunto "Any food allergies? — CÓDIGO"; "Para atenderte bien en tu tour,
    cuéntanos si alguien de tu grupo tiene alguna alergia o algo que no come".
    Botón "Answer / Responder".
  - Paquete: asunto "Complete your passenger details — CÓDIGO"; "Para organizar
    tu viaje (hoteles, traslados y lanchas), completa los datos de cada
    pasajero. Si deseas, también puedes pedirnos estadía en Quito o Guayaquil y
    que te recojamos allá".
- **Formulario completado (10):**
  - Tour: "Gracias. Recibimos tus respuestas y las tendremos en cuenta en tu tour."
  - Paquete: "Gracias. Recibimos los datos de todos los pasajeros. Con ellos
    organizamos tu viaje."
- **Cambios solicitados (9):** el texto ya es general; solo se ajusta "pasajeros"
  → "datos" donde suene raro para un tour.
- Ninguno menciona vuelos.

### Correo interno (8) y panel

- El aviso interno muestra el tipo (Tour / Paquete). Paquete: estadía en
  Quito/Guayaquil (Sí, ciudad / No) y llegada a San Cristóbal.
- En el panel (detalle del formulario y lista): se quita la línea "Vuelos
  internacionales comprados"; se muestran la estadía en Quito/Guayaquil, el
  vuelo de llegada allá y la llegada a San Cristóbal; en tours, solo nombres y
  alimentación.
- "Tickets aéreos" sale de los menús de enviar mensaje y de guardar documento, y
  de las listas que acepta el servidor para envíos/documentos **nuevos**. Los
  registros viejos con ese tipo siguen mostrándose con su nombre.

### Política de Privacidad (texto legal: aprobación del owner)

- "Reservas y pagos": "(por ejemplo, tickets o vouchers)" → "(por ejemplo,
  vouchers o itinerarios)".
- "Datos de pasajeros": se dice que en tours solo pedimos nombres y, si quieren,
  alergias o lo que no comen; que en paquetes pedimos los datos del documento
  para hoteles, traslados, lanchas y los registros de pasajeros; se quitan
  "género" y "notas de equipaje" y la palabra "vuelos"; se agrega la llegada a
  San Cristóbal y, si la piden, a Quito/Guayaquil, para recogerlos.
- Proveedores: "(aerolíneas, alojamiento, embarcaciones y guías)" →
  "(alojamiento, embarcaciones, traslados y guías)".

## Casos especiales (decididos tras la revisión del builder)

Datos reales al 2026-12-02: solo hay 2 reservas reales (t360 del 1-dic y kicker
del 30-nov, web), ambas con formulario creado y **sin enviar**; ninguna venta
`custom`. Al abrir su enlace verán ya la versión corta de tour.

- **Tipo de reserva rara:** `tour_id` nulo o que no está en el catálogo (y no es
  `custom`) → `tour` (versión corta: nunca pedir pasaporte por error).
  `custom` → `package` (*decisión del builder, el owner puede corregirla*).
  `private` → `tour`.
- **Nada se borra.** Desmarcar la estadía guarda
  `mainland_stay_requested = false` y pone la fila de hotel del cliente como
  "no requerido" (igual que hoy cuando no se pide hotel); la ciudad y la llegada a
  Quito/Guayaquil ya guardadas **no** se limpian. En el panel se muestran si
  existen, aunque la estadía esté en "No".
- **Casilla de estadía al abrir un formulario viejo:** marcada si
  `mainland_stay_requested = true`, o si es nulo y la fila de hotel del cliente
  tiene `lodging_required = true`; si no, desmarcada. No hay relleno en la
  migración.
- **Ciudad `either` vieja:** se sigue leyendo; la página solo ofrece Quito o
  Guayaquil, así que quien marque la estadía debe elegir una. El servidor sigue
  aceptando `either` (compatibilidad), pero la página nueva no lo envía.
- **Formularios ya enviados / revisados / completos:** siguen de solo lectura y
  no se reabren. Para pedir la llegada a San Cristóbal a un paquete ya enviado,
  el owner usa "Solicitar cambios", que ya existe. La vista de solo lectura se
  dibuja según el tipo actual (un tour viejo muestra solo nombres y
  alimentación; lo demás sigue en el panel).
- **Tour: cuántas personas.** Al enviar se piden las `guests` filas, cada una con
  nombre y apellido (como hoy). Alimentación opcional. La autorización es
  obligatoria al enviar; al guardar borrador, solo si alguien escribió una
  alergia (no hay fecha de nacimiento en tours).
- **Milu (`buildTravelRequirements`):** no se toca; está congelado.
- **Textos:** el builder redacta inglés y español y se los muestra al owner
  (capturas) antes de publicar; la privacidad no se publica sin su "sí".
- **`air_ticket`:** se filtra solo en el servidor y en el panel; la migración no
  cambia las restricciones de 0019.

## Lo que queda al builder

- Nombres exactos de funciones, archivos de prueba y textos en inglés que no
  estén fijados arriba.
- Pruebas: tipo por producto; página por tipo; servidor (tour no exige
  documento, no borra datos viejos; paquete sin ciudad obligatoria; estadía
  opcional; llegada a San Cristóbal); correos 7/8/10 por tipo y sin la palabra
  vuelos/flight en lo del cliente; "air_ticket" fuera de lo nuevo; textos de la
  privacidad.
- Los recordatorios antes del viaje muestran "Vuelos" solo si el owner escribió
  el vuelo del cliente en la reserva: se quedan como están (no hablan de
  comprar).
