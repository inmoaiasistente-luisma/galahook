/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — content store
   Bilingual (en/es). Every field here is editable from /admin.
   Admin saves overrides to localStorage (key: GHA_CONTENT).
   ========================================================= */
window.GHA_DEFAULT = {
  meta: {
    brand: "Galápagos Hook Adventure",
    slogan: { en: "Local Roots · Wild Experiences", es: "Raíces Locales · Experiencias Salvajes" },
    whatsapp: "15513129717",
    instagram: "galapagoshookadventure",
    tiktok: "galapagoshookadve",
    facebook: "https://www.facebook.com/profile.php?id=61594066118424",
    email: "galahookadventure@outlook.com",
    phone: "+1 551-312-9717",
    address: { en: "Puerto Baquerizo Moreno · San Cristóbal, Galápagos, Ecuador", es: "Puerto Baquerizo Moreno · San Cristóbal, Galápagos, Ecuador" },
    addressUs: { en: "12515 Lake Square Cir, Orlando, Florida 32821 · United States", es: "12515 Lake Square Cir, Orlando, Florida 32821 · Estados Unidos" },
    phoneUs: "+1 (407) 000-0000",
    hours: { en: "Mon – Sun · 7:00 AM – 7:00 PM", es: "Lun – Dom · 7:00 AM – 7:00 PM" },
    /* ---- LEGADO — NO USAR ----------------------------------------------
       Los pagos y los correos los gestiona el SERVIDOR con variables de
       entorno (Stripe, Supabase y Resend). Estos tres campos quedaron sin
       uso y NO los lee ningún código.

       NUNCA pegues aquí una clave de Stripe ni un endpoint externo: este
       archivo se sirve al navegador y sería público.
       -------------------------------------------------------------------- */
    notifyEmail: "",      /* sin uso — el buzón interno es BOOKING_NOTIFICATION_EMAIL */
    stripeKey: "",        /* sin uso — la clave publicable la sirve /api/stripe-config */
    formEndpoint: "",     /* sin uso — los correos salen de Resend en el servidor */
    cancelDays: 15        /* free cancellation: MORE than this many days before (sí se usa en los textos) */
  },

  hero: {
    slides: ["assets/img/kicker-sunrise.jpg","assets/img/kicker-day.jpg","assets/img/sea-cave.jpg","assets/img/sealion-underwater.jpg"],
    kicker: { en: "San Cristóbal Island · Galápagos", es: "Isla San Cristóbal · Galápagos" },
    title: { en: "EXPERIENCE GALÁPAGOS", es: "VIVE GALÁPAGOS" },
    script: { en: "like a local", es: "como un local" },
    sub: {
      en: "All-inclusive island journeys, ocean tours and world-class sport fishing — run by a local San Cristóbal family who know these waters by heart.",
      es: "Viajes todo incluido, tours oceánicos y pesca deportiva de clase mundial — dirigidos por una familia local de San Cristóbal que conoce estas aguas de memoria."
    },
    cta1: { en: "Explore Packages", es: "Ver Paquetes" },
    cta2: { en: "Plan With Us", es: "Planifica con Nosotros" }
  },

  trust: [
    { en: "Local Operators", es: "Operadores Locales" },
    { en: "All-Inclusive Journeys", es: "Viajes Todo Incluido" },
    { en: "Responsible Tourism", es: "Turismo Responsable" },
    { en: "Private Boats", es: "Botes Privados" },
    { en: "San Cristóbal Based", es: "Con Base en San Cristóbal" }
  ],

  /* ---------------- PACKAGES (lead experience) ---------------- */
  packagesIntro: {
    title: { en: "All-Inclusive Galápagos, done the local way", es: "Galápagos Todo Incluido, a la manera local" },
    body: {
      en: "No middlemen, no crowds, no kayaks-by-numbers. Every package is hosted by our own family and crew — accommodation, meals, guided tours, transfers and airport pickup, all handled so you only think about the wildlife.",
      es: "Sin intermediarios, sin multitudes. Cada paquete es atendido por nuestra propia familia y tripulación — alojamiento, comidas, tours guiados, traslados y recogida en el aeropuerto, todo resuelto para que solo pienses en la vida silvestre."
    }
  },
  /* Paquetes (correcciones del owner, 2026-12-17): Island Escape retirado;
     +1 noche en todos; cada paquete se vende en dos niveles de hotel, LUX y
     MEDIA, cada uno con su id y precio (tiers). El precio que se cobra sale
     de Supabase (public.package_prices); "price" aquí es solo el espejo.
     "price" del paquete = precio LUX (compatibilidad). */
  packages: [
    {
      id: "p4",
      img: "assets/img/fishing/01.jpg",
      days: { en: "6 Days", es: "6 Días" }, nights: { en: "5 Nights", es: "5 Noches" },
      price: 3999, popular: true, minGuests: 2,
      tiers: [ { key: "lux", id: "p4", price: 3999 }, { key: "media", id: "p4m", price: 3599 } ],
      name: { en: "Hook Signature", es: "Hook Signature" },
      blurb: { en: "Our most-loved balance of ocean & land.", es: "Nuestro equilibrio más querido de mar y tierra." },
      includes: [
        { en: "5 nights · LUX or MID-RANGE hotel", es: "5 noches · hotel LUX o MEDIA" },
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "5-hour fishing trip (small-game & bottom)", es: "Pesca de 5 horas (chica y profunda)" },
        { en: "Highlands & El Junco lagoon", es: "Tierras altas y laguna El Junco" },
        { en: "1 free day & 1 dinner on Hook", es: "1 día libre y 1 cena por cuenta de Hook" },
        { en: "Airport pickup & all island transfers", es: "Recogida en el aeropuerto y todos los traslados en la isla" }
      ]
    },
    {
      id: "p7",
      img: "assets/img/sea-cave.jpg",
      days: { en: "8 Days", es: "8 Días" }, nights: { en: "7 Nights", es: "7 Noches" },
      price: 4799, popular: false, minGuests: 2,
      tiers: [ { key: "lux", id: "p7", price: 4799 }, { key: "media", id: "p7m", price: 4299 } ],
      name: { en: "Wild Galápagos", es: "Galápagos Salvaje" },
      blurb: { en: "The full enchanted-isles immersion.", es: "La inmersión completa en las islas encantadas." },
      includes: [
        { en: "7 nights · LUX or MID-RANGE hotel", es: "7 noches · hotel LUX o MEDIA" },
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "Diving or half-day fishing", es: "Buceo o medio día de pesca" },
        { en: "Highlands, Isla Lobos & beach", es: "Tierras altas, Isla Lobos y playa" },
        { en: "Full-day (8 hrs) Marlin fishing · catch & release", es: "Pesca de Marlín, día completo (8 h) · captura y liberación" },
        { en: "1 free day & 1 dinner on Hook", es: "1 día libre y 1 cena por cuenta de Hook" },
        { en: "Airport pickup & all island transfers", es: "Recogida en el aeropuerto y todos los traslados en la isla" }
      ]
    },
    {
      id: "p8sc",
      img: "assets/img/sealion-beach.jpg",
      days: { en: "9 Days", es: "9 Días" }, nights: { en: "8 Nights", es: "8 Noches" },
      price: 5319, popular: false, minGuests: 2,
      tiers: [ { key: "lux", id: "p8sc", price: 5319 }, { key: "media", id: "p8scm", price: 4719 } ],
      name: { en: "Island Hopper — Santa Cruz & San Cristóbal", es: "Island Hopper — Santa Cruz y San Cristóbal" },
      blurb: { en: "Two iconic islands in one journey.", es: "Dos islas icónicas en un solo viaje." },
      includes: [
        { en: "8 nights · LUX or MID-RANGE hotel", es: "8 noches · hotel LUX o MEDIA" },
        { en: "Tortuga Bay & Charles Darwin Station", es: "Tortuga Bay y Estación Charles Darwin" },
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o Seymour Norte" },
        { en: "Isla Lobos, and Kicker Rock or 360° tour", es: "Isla Lobos, y Kicker Rock o Tour 360" },
        { en: "Highlands & El Junco, plus 1 free day", es: "Tierras altas y El Junco, más 1 día libre" },
        { en: "2 dinners on Hook (one on each island)", es: "2 cenas por cuenta de Hook (una en cada isla)" },
        { en: "Inter-island ferry by boat & all transfers", es: "Ferry entre islas en lancha y todos los traslados" }
      ]
    },
    {
      id: "p8is",
      img: "assets/img/bartolome-penguins.jpg",
      days: { en: "9 Days", es: "9 Días" }, nights: { en: "8 Nights", es: "8 Noches" },
      price: 5319, popular: false, minGuests: 2,
      tiers: [ { key: "lux", id: "p8is", price: 5319 }, { key: "media", id: "p8ism", price: 4719 } ],
      name: { en: "Island Hopper — Santa Cruz & Isabela", es: "Island Hopper — Santa Cruz e Isabela" },
      blurb: { en: "From Tortuga Bay to the Sierra Negra volcano.", es: "De Tortuga Bay al volcán Sierra Negra." },
      includes: [
        { en: "8 nights · LUX or MID-RANGE hotel", es: "8 noches · hotel LUX o MEDIA" },
        { en: "Tortuga Bay & Charles Darwin Station", es: "Tortuga Bay y Estación Charles Darwin" },
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o Seymour Norte" },
        { en: "Sierra Negra volcano & Las Tintoreras", es: "Volcán Sierra Negra y Las Tintoreras" },
        { en: "1 free day in Puerto Villamil", es: "1 día libre en Puerto Villamil" },
        { en: "2 dinners on Hook (one on each island)", es: "2 cenas por cuenta de Hook (una en cada isla)" },
        { en: "Inter-island ferries by boat & all transfers", es: "Ferries entre islas en lancha y todos los traslados" }
      ]
    },
    {
      id: "p10",
      img: "assets/img/bartolome-sailboat.jpg",
      days: { en: "10 Days", es: "10 Días" }, nights: { en: "9 Nights", es: "9 Noches" },
      price: 5800, popular: false, minGuests: 2,
      tiers: [ { key: "lux", id: "p10", price: 5800 }, { key: "media", id: "p10m", price: 4999 } ],
      name: { en: "Island Hopping (3 islands)", es: "Island Hopping (3 islas)" },
      blurb: { en: "Three islands in one trip.", es: "Tres islas en un solo viaje." },
      includes: [
        { en: "9 nights · LUX or MID-RANGE hotel", es: "9 noches · hotel LUX o MEDIA" },
        { en: "San Cristóbal: 360° Tour, and Kicker Rock or highlands", es: "San Cristóbal: Tour 360, y Kicker Rock o tierras altas" },
        { en: "Fishing outing, your catch is yours", es: "Salida de pesca, lo que pesques es tuyo" },
        { en: "Santa Cruz: giant tortoises & Tortuga Bay", es: "Santa Cruz: tortugas gigantes y Tortuga Bay" },
        { en: "Isabela: Los Túneles, Las Tintoreras & Sierra Negra", es: "Isabela: Los Túneles, Las Tintoreras y Sierra Negra" },
        { en: "3 dinners on Hook (one on each island)", es: "3 cenas por cuenta de Hook (una en cada isla)" },
        { en: "Inter-island ferries by boat & all transfers", es: "Ferries entre islas en lancha y todos los traslados" }
      ]
    }
  ],


  pkgNote: {
    en: "Flights are not included: not the international flight to Ecuador, not the flight from Quito (UIO) or Guayaquil (GYE) to Galápagos, and not flights between islands. On the Island Hopper packages you travel between islands by boat; for an additional fee you can fly a local airline between islands instead.",
    es: "Los vuelos no están incluidos: ni el vuelo internacional a Ecuador, ni el vuelo desde Quito (UIO) o Guayaquil (GYE) a Galápagos, ni los vuelos entre islas. En los paquetes Island Hopper viajas entre islas en lancha; pagando una tarifa adicional puedes volar entre islas en una aerolínea local."
  },

  /* Ya NO hay descuento automático ni nota de grupo en la tarjeta del paquete.
     Los descuentos se configuran desde el panel (owner) y el checkout los aplica
     y muestra solo. 'summary' es solo la etiqueta del descuento real en el
     resumen de reserva. La nota de buceo/pesca vive fuera de los paquetes
     (packages.html). */
  pkgPromo: {
    summary: { en: "Discount", es: "Descuento" }
  },

  /* Promo de Navidad 2026 (pedido del owner, 2026-12-11). Los códigos viven
     en public.discount_rules (el servidor los valida y aplica); esto solo los
     ANUNCIA (barra de promo-bf.js + popup con la imagen + sugerencia en el
     checkout). Todo se apaga solo en endsAt = 6 ene 2027 23:59:59 hora de
     Galápagos (UTC-6) y se vuelve a precios normales. Lo comprado en este
     lapso sirve para viajar hasta el 31 dic 2027.
     (Black Friday 2026 usó este mismo bloque con HOOK20/HOOK10.) */
  promo: {
    id: "xmas2026",
    theme: "xmas",
    endsAt: "2027-01-07T05:59:59Z",
    badge: { en: "Christmas Sale", es: "Oferta de Navidad" },
    until: { en: "book by Wed, Jan 6 · 11:59 pm", es: "compra hasta el mié 6 ene · 11:59 pm" },
    travel: { en: "Travel through Dec 31, 2027", es: "Viaja hasta el 31 dic 2027" },
    /* Popup (una vez por sesión) */
    image: "/assets/img/promo/navidad-2026.webp",
    imageAlt: { en: "Christmas & New Year: give them Galápagos! 20% off multi-day packages & sport fishing, 10% off day tours", es: "Navidad y Año Nuevo: ¡regala Galápagos! 20% en paquetes de varios días y pesca deportiva, 10% en tours de día" },
    popSub: { en: "Only until Wednesday, January 6 · 11:59 pm (Galápagos time)", es: "Solo hasta el miércoles 6 de enero · 11:59 pm (hora de Galápagos)" },
    popTravel: { en: "Book now and travel through December 31, 2027.", es: "Compra ahora y viaja hasta el 31 de diciembre de 2027." },
    codes: [
      { code: "XMAS20", pct: 20, label: { en: "packages & sport fishing", es: "paquetes y pesca deportiva" },
        long: { en: "Multi-day packages & sport fishing", es: "Paquetes de varios días y pesca deportiva" },
        ids: ["p4", "p4m", "p7", "p7m", "p8sc", "p8scm", "p8is", "p8ism", "p10", "p10m", "half", "full", "mix", "expedition"] },
      { code: "XMAS10", pct: 10, label: { en: "day tours", es: "tours de día" },
        long: { en: "Day tours", es: "Tours de día" },
        ids: ["kicker", "t360", "diving", "lobos", "highlands", "espanola", "bartolome",
          "seymour", "plazas", "t180", "santafe", "floreana-land", "floreana-snorkel", "kayak", "bay-tour", "sz-highlands",
          "sierra-negra", "tuneles", "tintoreras"] }
    ]
  },

  mealNote: {
    en: "Snacks & lunch are included — dinner and alcoholic beverages are not.",
    es: "Snacks y almuerzo incluidos — la cena y las bebidas alcohólicas no."
  },
  /* 2026-12-17: cena por cuenta de Hook una noche en cada isla (comida y
     bebidas regulares, sin alcohol). Única excepción al alcohol: cerveza
     Pilsener en días de pesca. */
  pkgMealNote: {
    en: "Breakfast & lunch are included. Dinner is not, except the dinner on Hook: one night on each island of the package (food and regular drinks, no alcohol). On a multi-day package that dinner can be your own fresh catch.",
    es: "Desayuno y almuerzo incluidos. La cena no, salvo la cena por cuenta de Hook: una noche en cada isla del paquete (comida y bebidas regulares, sin alcohol). En paquetes de varios días esa cena puede ser con lo que pescaron, servido fresco por Hook."
  },
  /* 2026-12-17 (pedido del owner): los tours de los paquetes island hopper se pueden cambiar
     por otros de la lista de tours, +$50 por persona, sujeto a disponibilidad.
     Solo texto: el checkout no cobra este cargo. */
  pkgTourSwap: {
    /* Solo en los 3 paquetes de varias islas (Island Hopper SC, Island Hopper
       Isabela e Island Hopping 3 islas); no en Hook Signature ni Wild Galápagos. */
    packages: ["p8sc", "p8is", "p10"],
    title: { en: "Want a different tour?", es: "¿Prefieres otro tour?" },
    body: { en: "You can swap any tour in this package for another one from our tours list, for an extra $50 per person.", es: "Puedes cambiar cualquier tour de este paquete por otro de nuestra lista de tours, con un cargo adicional de $50 por persona." },
    avail: { en: "Always subject to availability of the tour you choose.", es: "Siempre sujeto a disponibilidad del tour que elijas." }
  },
  /* Bloque «No incluye» de cada paquete (documento del owner, sección 5). */
  pkgNotIncluded: [
    { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
    { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
    { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
    { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" }
  ],
  /* Etiquetas de los niveles de hotel (sin nombres ni precios de hotel). */
  pkgTiers: {
    lux: { en: "LUX / Premium", es: "LUX / Premium" },
    media: { en: "MID-RANGE", es: "MEDIA" }
  },

  policies: {
    title: { en: "Booking & cancellation policy", es: "Políticas de reserva y cancelación" },
    items: [
      { en: "To book, you pay the full price, or a 30% deposit if your trip is more than 30 days away (packages, day tours and fishing charters priced online).", es: "Para reservar pagas el total, o un depósito del 30 % si faltan más de 30 días para tu viaje (paquetes, tours de día y charters de pesca con precio en línea)." },
      { en: "If availability differs from what's shown on the site, we'll notify you within 24 hours of your reservation — you may then pick another date or receive a refund.", es: "Si la disponibilidad difiere de lo mostrado en el sitio, te avisaremos dentro de las 24 horas de tu reserva; podrás elegir otra fecha o recibir un reembolso." },
      { en: "Full payment: cancellation more than 15 days before the activity, 100% refund.", es: "Pago completo: cancelación con más de 15 días de anticipación, reembolso del 100 %." },
      { en: "Full payment: cancellation 15 days or less before the activity, no refund.", es: "Pago completo: cancelación con 15 días o menos de anticipación, sin reembolso." },
      { en: "30% deposit: refunded if you cancel more than 30 days before the trip; not refunded at 30 days or less.", es: "Depósito del 30 %: se reembolsa si cancelas con más de 30 días de anticipación; con 30 días o menos no se reembolsa." },
      { en: "Balance (70%): due 6 days before the trip, by 11:59 p.m. Galápagos time. We email you the payment link, with a reminder 7 days before and a last notice 6 days before. You can pay it early.", es: "Saldo (70 %): vence 6 días antes del viaje, hasta las 23:59 hora de Galápagos. Te enviamos el enlace de pago por correo, con un recordatorio 7 días antes y un último aviso 6 días antes. Puedes pagarlo antes." },
      { en: "If the balance is not paid on time, the booking is cancelled automatically 5 days before the trip and the deposit is not refunded.", es: "Si el saldo no se paga a tiempo, la reserva se cancela automáticamente 5 días antes del viaje y el depósito no se reembolsa." },
      { en: "Once paid, the balance follows the 15-day rule: it is refunded if you cancel more than 15 days before the trip.", es: "Una vez pagado, el saldo sigue la regla de 15 días: se reembolsa si cancelas con más de 15 días de anticipación." },
      { en: "A reservation made and confirmed 15 days or less before the date is non-refundable.", es: "Una reserva hecha y confirmada con 15 días o menos de anticipación no es reembolsable." },
      { en: "Itineraries may change without notice. Española tours run on Thursdays.", es: "Los itinerarios pueden cambiar sin previo aviso. Los tours a Española se realizan los jueves." },
      { en: "Date changes carry additional charges — contact us for any itinerary change.", es: "Los cambios de fecha tienen cargos adicionales; contáctanos para cualquier cambio de itinerario." },
      { en: "Ecuadorian travelers: 15% IVA tax is added to the displayed amount.", es: "Viajeros ecuatorianos: se añade el 15% de IVA al monto mostrado." }
    ]
  },

  /* ---------------- DAY TOURS ---------------- */
  toursIntro: {
    title: { en: "Ocean tours & island adventures", es: "Tours oceánicos y aventuras isleñas" },
    body: {
      en: "Hand-picked day tours on San Cristóbal, Santa Cruz and Isabela. Small groups, certified local guides and a final price per person.",
      es: "Tours de día seleccionados en San Cristóbal, Santa Cruz e Isabela. Grupos pequeños, guías locales certificados y precio final por persona."
    }
  },
  tourCats: [
    { id: "all", en: "All Tours", es: "Todos" },
    { id: "snorkeling", en: "Snorkeling", es: "Snorkel" },
    { id: "adventure", en: "Adventure", es: "Aventura" },
    { id: "diving", en: "Diving", es: "Buceo" },
    { id: "private", en: "Private", es: "Privado" }
  ],
  /* 2026-12-17 (documento v2, sección 6): tarjetas agrupadas por isla, en
     este orden. Precio final por persona: sin rangos, promedios ni fuentes. */
  tourIslands: [
    { id: "sc", en: "San Cristóbal", es: "San Cristóbal" },
    { id: "sz", en: "Santa Cruz", es: "Santa Cruz" },
    { id: "is", en: "Isabela", es: "Isabela" }
  ],
  tours: [
    {
      id: "kicker", island: "sc", cat: "snorkeling", img: "assets/img/kicker-sunrise.jpg",
      name: { en: "Kicker Rock — León Dormido", es: "Kicker Rock — León Dormido" },
      duration: { en: "6 hours · 8:30 am – 2:30 pm", es: "6 horas · 8:30 am – 2:30 pm" }, tag: { en: "Snorkeling", es: "Snorkel" },
      price: 195, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Snorkel the legendary channel between two towering tuff cones — hammerheads, Galápagos sharks, sea turtles and rays glide beneath you.",
        es: "Bucea en el legendario canal entre dos imponentes conos de toba — tiburones martillo, tiburones de Galápagos, tortugas y rayas se deslizan bajo tus pies."
      },
      /* Nota de disponibilidad (pedido del owner, 2026-11-25): la lancha de
         este tour por lo general sale en charters de buceo. Se muestra en la
         tarjeta (title + short) y en la ventana "Ver más" (title + body). */
      note: {
        title: { en: "Subject to boat availability", es: "Sujeto a disponibilidad de la lancha" },
        short: { en: "This tour depends heavily on the boat, which usually runs diving charters. Book 30 days ahead to secure your spot.", es: "Este tour depende mucho de la lancha, que por lo general sale en charters de buceo. Reserva con 30 días de anticipación para asegurar tu espacio." },
        body: {
          en: "This tour depends heavily on boat availability, since the boat usually runs diving charters. We recommend booking 30 days in advance to secure your spot. If it isn't available on your date, we'll let you know within 24 hours of your booking so you can pick another date or get a refund.",
          es: "Este tour depende mucho de la disponibilidad de la lancha, que por lo general sale en charters de buceo. Te recomendamos reservar con 30 días de anticipación para asegurar tu espacio. Si en tu fecha no está disponible, te avisamos dentro de las 24 horas de tu reserva para que elijas otra fecha o recibas el reembolso."
        }
      }
    },
    {
      id: "t360", island: "sc", cat: "adventure", img: "assets/img/highlands-hike.jpg",
      name: { en: "San Cristóbal 360°", es: "San Cristóbal 360°" },
      duration: { en: "8 hours", es: "8 horas" }, tag: { en: "Adventure", es: "Aventura" },
      price: 240, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Circumnavigate the island by boat — hidden beaches, snorkeling bays, dramatic cliffs and wildlife colonies all in a single unforgettable day.",
        es: "Rodea la isla en bote — playas escondidas, bahías para snorkel, acantilados imponentes y colonias de fauna en un solo día inolvidable."
      }
    },
    {
      id: "diving", island: "sc", cat: "diving", img: "assets/img/school-fish.jpg",
      name: { en: "Diving Kicker Rock", es: "Buceo en Kicker Rock" },
      duration: { en: "6–7 hours · 2 tanks", es: "6–7 horas · 2 tanques" }, tag: { en: "Diving", es: "Buceo" },
      price: 295, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "For certified divers: descend the wall of León Dormido amid schooling fish, sharks and the open-water blue. An unforgettable underwater experience.",
        es: "Para buzos certificados: desciende la pared de León Dormido entre cardúmenes, tiburones y el azul de mar abierto. Una experiencia submarina inolvidable."
      }
    },
    {
      id: "lobos", island: "sc", cat: "snorkeling", img: "assets/img/sealion-underwater.jpg",
      name: { en: "Isla Lobos & Playa Ochoa", es: "Isla Lobos y Playa Ochoa" },
      duration: { en: "Half day · 5 hrs", es: "Medio día · 5 hrs" }, tag: { en: "Snorkeling", es: "Snorkel" },
      price: 190, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Swim with playful sea lion pups, walk the 850 m wildlife trail past nesting frigatebirds and blue-footed boobies, then relax on Playa Ochoa — the gentlest, most joyful day on the island.",
        es: "Nada con juguetones lobos marinos, recorre el sendero de 850 m entre fragatas y piqueros de patas azules anidando, y relájate en Playa Ochoa — el día más suave y alegre de la isla."
      }
    },
    {
      id: "highlands", island: "sc", cat: "adventure", img: "assets/img/lagoon.jpg",
      name: { en: "Highlands & El Junco", es: "Tierras Altas y El Junco" },
      duration: { en: "Half day", es: "Medio día" }, tag: { en: "Adventure", es: "Aventura" },
      price: 90, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Climb to El Junco crater lake, meet giant tortoises at the breeding centre and finish on the white sand of Puerto Chino beach.",
        es: "Sube a la laguna del cráter El Junco, conoce tortugas gigantes en el centro de crianza y termina en la arena blanca de Puerto Chino."
      }
    },
    {
      id: "espanola", island: "sc", cat: "snorkeling", img: "assets/img/sealion-beach.jpg",
      name: { en: "Española Day Trip", es: "Excursión a Española" },
      duration: { en: "Full day", es: "Día completo" }, tag: { en: "Snorkeling", es: "Snorkel" },
      price: 315, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Gardner Bay's powder beaches, waved albatross and curious sea lions — a full-day voyage to the oldest island in the archipelago.",
        es: "Las playas de Gardner Bay, albatros ondulados y curiosos lobos marinos — un viaje de día completo a la isla más antigua del archipiélago."
      }
    },
    {
      id: "bartolome", island: "sz", cat: "adventure", img: "assets/img/tours/bartolome.jpg",
      name: { en: "Bartolomé Island", es: "Isla Bartolomé" },
      duration: { en: "Full day", es: "Día completo" }, tag: { en: "Adventure", es: "Aventura" },
      price: 350, priceLabel: { en: "per person", es: "por persona" },
      blurb: {
        en: "Climb La Escalinata's 795 m boardwalk to the iconic Pinnacle Rock viewpoint, then snorkel Sullivan Bay's lava flows alongside Galápagos penguins and sea turtles. Departs Puerto Ayora.",
        es: "Sube por la escalinata de madera de 795 m hasta el icónico mirador de Roca Pináculo, y haz snorkel entre los flujos de lava de Bahía Sullivan junto a pingüinos de Galápagos y tortugas marinas. Sale desde Puerto Ayora."
      }
    },
    /* Santa Cruz e Isabela (documento v2). img vacío = aún sin foto real del
       lugar: la tarjeta muestra un panel neutro, nunca la foto de otro sitio. */
    {
      id: "seymour", island: "sz", cat: "adventure", img: "assets/img/tours/seymour.jpg",
      name: { en: "North Seymour", es: "Seymour Norte" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 400,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Full day by boat from Santa Cruz: walk among land iguanas, frigatebirds and blue-footed boobies, with snorkeling at the end of the trail.", es: "Día completo en bote desde Santa Cruz: camina entre iguanas terrestres, fragatas y piqueros de patas azules, con snorkel al final del recorrido." }
    },
    {
      id: "plazas", island: "sz", cat: "adventure", img: "assets/img/tours/plazas.jpg",
      name: { en: "Plazas Island", es: "Islas Plazas" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 290,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Full day to South Plaza Island: land iguanas, sea lions and the cliff of the boobies and swallow-tailed gulls.", es: "Día completo a la isla Plaza Sur: iguanas terrestres, lobos marinos y el acantilado de los piqueros y las gaviotas de cola bifurcada." }
    },
    {
      id: "t180", island: "sz", cat: "adventure", img: "assets/img/tours/tour-180.jpg",
      name: { en: "Tour 180", es: "Tour 180" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 240,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Boat circuit of the classic spots near Puerto Ayora in a single day, with snorkel and beach stops.", es: "Recorrido en bote por los puntos clásicos cercanos a Puerto Ayora en un solo día, con paradas de snorkel y playa." }
    },
    {
      id: "santafe", island: "sz", cat: "snorkeling", img: "assets/img/tours/santa-fe.jpg",
      name: { en: "Santa Fe Island", es: "Isla Santa Fe" },
      tag: { en: "Snorkeling", es: "Snorkel" },
      price: 300,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Full boat day to Santa Fe: snorkeling in turquoise water with sea lions, and its own species of land iguana on shore.", es: "Día completo en bote a Santa Fe: snorkel en aguas turquesa con lobos marinos, y su propia especie de iguana terrestre en tierra." }
    },
    {
      id: "floreana-land", island: "sz", cat: "adventure", img: "assets/img/tours/floreana-tierra.jpg",
      name: { en: "Floreana — land tour", es: "Floreana — tierra" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 250,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Historic Floreana by land: the highlands, the pirate caves and the flamingo lagoon.", es: "La Floreana histórica por tierra: la parte alta, las cuevas de los piratas y la laguna de flamencos." }
    },
    {
      id: "floreana-snorkel", island: "sz", cat: "snorkeling", img: "assets/img/tours/floreana-snorkel.jpg",
      name: { en: "Floreana — snorkeling", es: "Floreana — snorkel" },
      tag: { en: "Snorkeling", es: "Snorkel" },
      price: 250,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Floreana by water: snorkeling its bays with turtles, rays and sea lions.", es: "La Floreana por el agua: snorkel en sus bahías con tortugas, rayas y lobos marinos." }
    },
    {
      id: "kayak", island: "sz", cat: "adventure", img: "assets/img/tours/kayak.jpg",
      name: { en: "Kayak", es: "Kayak" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 140,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Guided kayaking along the bay and coast of Puerto Ayora, among mangroves, birds and marine life.", es: "Remo guiado en kayak por la bahía y la costa de Puerto Ayora, entre manglares, aves y vida marina." }
    },
    {
      id: "bay-tour", island: "sz", cat: "snorkeling", img: "assets/img/tours/bahia.jpg",
      name: { en: "Bay Tour", es: "Tour de la Bahía" },
      tag: { en: "Snorkeling", es: "Snorkel" },
      price: 80,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Short boat tour of Puerto Ayora bay: Las Grietas, Germans Beach and snorkeling in the bay.", es: "Tour corto en bote por la bahía de Puerto Ayora: Las Grietas, la playa de los Alemanes y snorkel en la bahía." }
    },
    {
      id: "sz-highlands", island: "sz", cat: "adventure", img: "assets/img/tours/parte-alta-santa-cruz.jpg",
      name: { en: "Santa Cruz Highlands", es: "Parte alta / Highlands de Santa Cruz" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 90,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Short land tour: wild giant tortoises at El Chato, lava tunnels and the Los Gemelos craters.", es: "Tour corto por tierra: tortugas gigantes en libertad en El Chato, túneles de lava y los cráteres de Los Gemelos." }
    },
    {
      id: "sierra-negra", island: "is", cat: "adventure", img: "assets/img/tours/sierra-negra.jpg",
      name: { en: "Sierra Negra Volcano", es: "Volcán Sierra Negra" },
      tag: { en: "Adventure", es: "Aventura" },
      price: 70,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Hike to the active Sierra Negra caldera, at 1,124 m with a 10 km crater, the second-largest volcanic crater in the world.", es: "Caminata a la caldera activa del Sierra Negra, a 1.124 m y con un cráter de 10 km, el segundo cráter volcánico más grande del mundo." }
    },
    {
      id: "tuneles", island: "is", cat: "snorkeling", img: "assets/img/tours/tuneles.jpg",
      name: { en: "Los Túneles", es: "Los Túneles" },
      tag: { en: "Snorkeling", es: "Snorkel" },
      price: 200,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Isabela's most famous snorkel: lava arches underwater, seahorses, turtles and penguins.", es: "El snorkel más famoso de Isabela: arcos de lava bajo el agua, caballitos de mar, tortugas y pingüinos." }
    },
    {
      id: "tintoreras", island: "is", cat: "snorkeling", img: "assets/img/tours/tintoreras.jpg",
      name: { en: "Las Tintoreras", es: "Las Tintoreras" },
      tag: { en: "Snorkeling", es: "Snorkel" },
      price: 100,
      priceLabel: { en: "per person", es: "por persona" },
      blurb: { en: "Volcanic islets by Puerto Villamil: penguins, iguanas and snorkeling with white-tip sharks and turtles; combines with the wetlands and the Wall of Tears.", es: "Islotes volcánicos junto a Puerto Villamil: pingüinos, iguanas y snorkel con tiburones de punta blanca y tortugas; se combina con los humedales y el Muro de las Lágrimas." }
    },
    {
      id: "private", island: "sc", cat: "private", img: "assets/img/kicker-day.jpg",
      name: { en: "Private Boat Charter", es: "Charter Privado de Bote" },
      duration: { en: "Custom", es: "Personalizado" }, tag: { en: "Private", es: "Privado" },
      price: 0, priceLabel: { en: "Custom quote", es: "Cotización" },
      blurb: {
        en: "Your own boat, crew and itinerary. Perfect for families, couples and groups who want the islands entirely on their own terms.",
        es: "Tu propio bote, tripulación e itinerario. Perfecto para familias, parejas y grupos que quieren las islas a su manera."
      }
    }
  ],

  /* ---------------- SPORT FISHING ---------------- */
  fishing: {
    title: { en: "Sport Fishing", es: "Pesca Deportiva" },
    script: { en: "private expeditions", es: "expediciones privadas" },
    intro: {
      en: "Galápagos is one of the last great frontiers of sport fishing. We fish with local captains who have fished these seamounts their whole lives. Marlin is only on the 8-hour full day, always catch & release; on the 5-hour trip your catch is yours.",
      es: "Galápagos es una de las últimas grandes fronteras de la pesca deportiva. Pescamos con capitanes locales que han pescado estos montes submarinos toda su vida. El Marlín es solo en la pesca de 8 horas, siempre catch & release; en la de 5 horas lo que pescas es tuyo."
    },
    photos: ["assets/img/fishing-marlin.jpg","assets/img/fishing-mahi.jpg","assets/img/fishing-release.jpg"],
    species: [
      { en: "Black Marlin (200+ lbs)", es: "Marlín Negro (más de 200 libras)" },
      { en: "Blue Marlin (200+ lbs)", es: "Marlín Azul (más de 200 libras)" },
      { en: "Striped Marlin (200+ lbs)", es: "Marlín Rayado (más de 200 libras)" },
      { en: "Yellowfin Tuna", es: "Atún Aleta Amarilla" },
      { en: "Wahoo", es: "Wahoo" },
      { en: "Mahi-Mahi (Dorado)", es: "Dorado" },
      { en: "Yellowtail", es: "Jurel" }
    ],
    tripCarousel: ["assets/img/fishing-c1.jpg","assets/img/fishing-c2.jpg","assets/img/fishing-c3.jpg"],
    /* Precios mostrados = espejo del catálogo del servidor
       (server/lib/tour-catalog.js), que es la fuente del cobro. price:0 hace
       que el frontend lo trate como solicitud (sin Stripe). La expedición
       (ownSection) no se pinta como tarjeta: tiene su propia sección en
       sport-fishing.html. scope = qué pesca entra en cada charter (pedido
       del owner, 2026-11-26): medio día solo pesca chica y de profundidad;
       día completo todo incluido con Marlín, que está más lejos. */
    trips: [
      { id: "half", name: { en: "5-Hour Fishing", es: "Pesca 5 horas" }, duration: { en: "5 hrs · per boat", es: "5 hrs · por bote" }, price: 1900, includes: { en: "All gear, bait, crew and refreshments included.", es: "Incluye todo el equipo, carnada, tripulación y refrigerios." }, scope: { title: { en: "Small-game and bottom fishing · your catch is yours", es: "Pesca chica y profunda · lo pescado es tuyo" }, text: { en: "Take it with you or have it served. No Marlin on the 5-hour trip, and it is not catch & release. Pilsener beers included (18–24 depending on group size).", es: "Te lo llevas o te lo sirven. No hay pesca de Marlín en 5 horas y no es catch & release. Cervezas Pilsener incluidas (de 18 a 24 según el número de personas)." } }, photos: ["assets/img/fishing/01.jpg","assets/img/fishing/02.jpg","assets/img/fishing/03.jpg","assets/img/fishing/04.jpg","assets/img/fishing/05.jpg","assets/img/fishing/06.jpg","assets/img/fishing/07.jpg"] },
      /* Nuevo recorrido combinado (2026-12-17). El documento del owner le pone
         $2,900, igual que la pesca de 8 h de Marlín (pendiente de confirmar). */
      { id: "mix", name: { en: "Fishing + Kicker Rock + Bahía Sardina", es: "Pesca + Kicker Rock + Bahía Sardina" }, duration: { en: "Combined day · per boat", es: "Recorrido combinado · por bote" }, price: 2900, includes: { en: "All gear, bait, crew and refreshments included.", es: "Incluye todo el equipo, carnada, tripulación y refrigerios." }, scope: { title: { en: "Fishing, snorkel at Kicker Rock and Bahía Sardina beach", es: "Pesca, snorkel en Kicker Rock y playa Bahía Sardina" }, text: { en: "Small-game and bottom fishing, snorkeling at Kicker Rock and a rest at Bahía Sardina beach. No Marlin on this trip. Pilsener beers included (18–24 depending on group size).", es: "Pesca chica y profunda, snorkel en Kicker Rock y descanso en la playa Bahía Sardina. Sin Marlín en este recorrido. Cervezas Pilsener incluidas (de 18 a 24 según el número de personas)." } }, photos: ["assets/img/fishing-c1.jpg","assets/img/kicker-island.jpg","assets/img/fishing-mahi.jpg"] },
      { id: "full", name: { en: "8-Hour Marlin Fishing (Full Day)", es: "Pesca 8 horas all day — Marlín" }, duration: { en: "8 hrs · per boat", es: "8 hrs · por bote" }, price: 2900, includes: { en: "All gear, bait, crew and refreshments included.", es: "Incluye todo el equipo, carnada, tripulación y refrigerios." }, scope: { title: { en: "Marlin only on the 8-hour day, catch & release", es: "Marlín solo en 8 horas, catch & release" }, text: { en: "Marlin are always released. Marlin season: November – June. Small game too: Mahi Mahi, Wahoo and Tuna. Pilsener beers included (18–24 depending on group size).", es: "El Marlín siempre se libera. Temporada de Marlín: noviembre – junio. También pesca chica: Mahi Mahi, Wahoo y Atún. Cervezas Pilsener incluidas (de 18 a 24 según el número de personas)." } }, photos: ["assets/img/fishing/08.jpg","assets/img/fishing/09.jpg","assets/img/fishing/10.jpg","assets/img/fishing/11.jpg","assets/img/fishing/12.jpg","assets/img/fishing/13.jpg","assets/img/fishing/14.jpg"] },
      { id: "expedition", ownSection: true, name: { en: "8-Day Galápagos Fishing Expedition", es: "Expedición de Pesca en Galápagos de 8 Días" }, duration: { en: "8 days · 7 nights · per group", es: "8 días · 7 noches · por grupo" }, price: 0, photos: ["assets/img/fishing/15.jpg","assets/img/fishing/16.jpg","assets/img/fishing/17.jpg","assets/img/fishing/18.jpg","assets/img/fishing/19.jpg","assets/img/fishing/20.jpg"] }
    ],
    /* peak = best fishing months, good = decent */
    calendar: { peak: [10,11,0,1,2,3,4,5], good: [9], months: ["J","F","M","A","M","J","J","A","S","O","N","D"] },
    note: { en: "Best season: November – June. All gear, bait, crew and refreshments included. Marlin only on the 8-hour full day, always catch & release.", es: "Mejor temporada: Noviembre – Junio. Todo el equipo, carnada, tripulación y refrigerios incluidos. Marlín solo en la pesca de 8 horas, siempre catch & release." }
  },

  /* ---------------- ABOUT ---------------- */
  about: {
    title: { en: "We are a local family with the ocean in our blood", es: "Somos una familia local con el mar en la sangre" },
    body: {
      en: "Galápagos Hook Adventure was born in San Cristóbal — the easternmost and oldest island, the place Charles Darwin first set foot. For generations our family has fished, guided and protected these waters. We started Hook to share the islands the way we know them: unhurried, authentic and deeply local.\n\nWhen you travel with us there are no middlemen and no scripted bus tours. There is our crew, our boats, and the simple promise of our slogan — local roots, wild experiences.",
      es: "Galápagos Hook Adventure nació en San Cristóbal — la isla más oriental y antigua, donde Charles Darwin pisó por primera vez. Por generaciones nuestra familia ha pescado, guiado y protegido estas aguas. Creamos Hook para compartir las islas como las conocemos: sin prisa, auténticas y profundamente locales.\n\nCuando viajas con nosotros no hay intermediarios ni tours de bus con guion. Está nuestra tripulación, nuestros botes y la simple promesa de nuestro eslogan — raíces locales, experiencias salvajes."
    },
    image: "assets/img/sealion-blacksand.jpg",
    values: [
      { icon: "family", title: { en: "Family", es: "Familia" }, text: { en: "A local family business with strong values.", es: "Un negocio familiar local con valores firmes." } },
      { icon: "experience", title: { en: "Experience", es: "Experiencia" }, text: { en: "Generations of knowledge of these islands.", es: "Generaciones de conocimiento de estas islas." } },
      { icon: "commitment", title: { en: "Commitment", es: "Compromiso" }, text: { en: "We protect the ocean that feeds us.", es: "Protegemos el océano que nos alimenta." } },
      { icon: "community", title: { en: "Community", es: "Comunidad" }, text: { en: "We support our San Cristóbal community.", es: "Apoyamos a nuestra comunidad de San Cristóbal." } }
    ]
  },

  /* ---------------- CONSERVATION ---------------- */
  conservation: {
    title: { en: "We protect what we love", es: "Protegemos lo que amamos" },
    body: {
      en: "The Galápagos gave our family everything. We run small groups, use responsible boats, practice catch-and-release, and reinvest in local conservation so these islands stay wild for the next generation.",
      es: "Galápagos le dio todo a nuestra familia. Operamos en grupos pequeños, usamos botes responsables, practicamos captura y liberación, y reinvertimos en la conservación local para que estas islas sigan salvajes para la próxima generación."
    },
    /* Norma verificada: DPNG, Acuerdo Nº 117 (2013), Normas de manejo del Tour de Pesca Vivencial
       en la Reserva Marina de Galápagos: "Se permite la captura y liberación ... de las especies de
       picudo y pez espada. Se prohíbe la extracción para fines comerciales y consumo de dichas especies."
       Fuente: https://faolex.fao.org/docs/pdf/ecu197031.pdf (consultada 2026-10-26). */
    law: {
      en: "Marlin are no exception. Inside the Galápagos Marine Reserve, Galápagos National Park rules allow marlin, other billfish and swordfish to be caught only to be released: keeping them to eat or to sell is prohibited. Every one goes back to the water.",
      es: "Con el marlín no hay excepción. En la Reserva Marina de Galápagos, las normas del Parque Nacional Galápagos solo permiten pescar el marlín, los demás picudos y el pez espada en captura y liberación: está prohibido sacarlos para consumo o para venta. Cada uno vuelve al agua."
    },
    image: "assets/img/sealion-underwater.jpg",
    pillars: [
      { title: { en: "Small Groups", es: "Grupos Pequeños" }, text: { en: "Lower impact, richer encounters.", es: "Menor impacto, mejores encuentros." } },
      { title: { en: "Catch & Release", es: "Captura y Liberación" }, text: { en: "Every billfish goes back to the blue.", es: "Cada pez pico regresa al azul." } },
      { title: { en: "Plastic-Free Trips", es: "Viajes Sin Plástico" }, text: { en: "Refillable, reef-safe, single-use-free.", es: "Rellenable, seguro para arrecifes, sin un solo uso." } },
      { title: { en: "Local Reinvestment", es: "Reinversión Local" }, text: { en: "A share of every trip funds the islands.", es: "Parte de cada viaje financia las islas." } }
    ]
  },

  /* ---------------- DEPÓSITO DEL 30 % + PÁGINA /saldo ----------------
     Textos de checkout (opción de pago, aceptación, política) y de la página
     /saldo. Marcadores: {total} {deposit} {balance} {due} {refund} {amount}.
     El dueño los revisa junto con el texto legal antes de publicar. */
  deposit: {
    heading:    { en: "How would you like to pay?", es: "¿Cómo quieres pagar?" },
    full:       { en: "Pay 100% now — {total}", es: "Pagar el 100 % ahora — {total}" },
    deposit:    { en: "Pay a 30% deposit now — {deposit}", es: "Pagar un depósito del 30 % ahora — {deposit}" },
    depositSub: { en: "Balance of {balance} due by {due}.", es: "Saldo de {balance}, a pagar hasta el {due}." },
    dueToday:   { en: "Due today: {amount}", es: "Hoy pagas: {amount}" },
    notEligible:{ en: "You pay 100% now. The 30% deposit is only offered when your trip is more than 30 days away.", es: "Pagas el 100 % ahora. El depósito del 30 % solo se ofrece si faltan más de 30 días para tu viaje." },
    ack:        { en: "I understand that I pay {deposit} (30%) today and that the balance of {balance} is due by {due}. If I do not pay it on time, the booking is cancelled and the deposit is not refunded.", es: "Entiendo que hoy pago {deposit} (30 %) y que el saldo de {balance} vence el {due}. Si no lo pago a tiempo, la reserva se cancela y el depósito no se reembolsa." },
    ackRequired:{ en: "Please accept the deposit conditions.", es: "Debes aceptar las condiciones del depósito." },
    policyRefund:{ en: "The deposit is refundable if you cancel more than 30 days before your trip (until {refund}). After that date it is not refundable.", es: "El depósito se reembolsa si cancelas con más de 30 días de anticipación al viaje (hasta el {refund}). Después de esa fecha no es reembolsable." },
    policyBalance:{ en: "The balance is due by {due} (23:59, Galápagos time). We email a reminder 7 days before the trip and a last notice 6 days before. You can pay it early.", es: "El saldo vence el {due} (23:59, hora de Galápagos). Te enviamos un recordatorio 7 días antes del viaje y un último aviso 6 días antes. Puedes pagarlo antes." },
    policyCancel:{ en: "If the balance is not paid, the booking is cancelled automatically 5 days before the trip and the deposit is not refunded. Once the balance is paid, it follows the normal 15-day cancellation rule.", es: "Si el saldo no se paga, la reserva se cancela automáticamente 5 días antes del viaje y el depósito no se reembolsa. Una vez pagado el saldo, este sigue la regla normal de cancelación de 15 días." },
    policyBox:  { en: "Deposit: refundable if you cancel more than 30 days before your trip (until {refund}). Balance: once paid, it follows the 15-day rule.", es: "Depósito: reembolsable si cancelas con más de 30 días de anticipación (hasta el {refund}). Saldo: una vez pagado, sigue la regla de 15 días." },
    badgeDeposit:{ en: "Deposit refundable more than 30 days before", es: "Depósito reembolsable con más de 30 días de anticipación" },
    recapTotal: { en: "Total", es: "Total" },
    recapDeposit:{ en: "Deposit paid", es: "Depósito pagado" },
    recapBalance:{ en: "Balance to pay", es: "Saldo por pagar" },
    recapDue:   { en: "Pay balance by", es: "Paga el saldo antes del" },
    sucTitle:   { en: "Deposit received!", es: "¡Depósito recibido!" },
    sucMsg:     { en: "Your deposit is paid and your booking is confirmed. The remaining {balance} is due by {due}; we will email you the link to pay it.", es: "Tu depósito está pagado y tu reserva confirmada. El saldo restante de {balance} vence el {due}; te enviaremos por correo el enlace para pagarlo." },
    saldoTitle: { en: "Pay your balance", es: "Paga tu saldo" },
    saldoLead:  { en: "Complete your booking by paying the remaining balance.", es: "Completa tu reserva pagando el saldo restante." },
    saldoLoading:{ en: "Loading your booking…", es: "Cargando tu reserva…" },
    saldoBooking:{ en: "Booking", es: "Reserva" },
    saldoTour:  { en: "Experience", es: "Experiencia" },
    saldoDate:  { en: "Travel date", es: "Fecha de viaje" },
    saldoGuests:{ en: "Guests", es: "Viajeros" },
    saldoTotal: { en: "Total", es: "Total" },
    saldoDeposit:{ en: "Deposit paid", es: "Depósito pagado" },
    saldoBalance:{ en: "Balance to pay", es: "Saldo por pagar" },
    saldoDueBy: { en: "Pay by", es: "Paga antes del" },
    saldoPayTitle:{ en: "Payment", es: "Pago" },
    saldoCardName:{ en: "Cardholder name", es: "Nombre en la tarjeta" },
    saldoCardNumber:{ en: "Card number", es: "Número de tarjeta" },
    saldoCardExpiry:{ en: "Expiry", es: "Vencimiento" },
    saldoZip:   { en: "Billing ZIP / Postal code", es: "Código postal de facturación" },
    saldoPay:   { en: "Pay {amount}", es: "Pagar {amount}" },
    saldoPaying:{ en: "Processing payment…", es: "Procesando el pago…" },
    saldoSecure:{ en: "Secure checkout · powered by Stripe", es: "Pago seguro · procesado por Stripe" },
    saldoPaidTitle:{ en: "Your balance is already paid", es: "Tu saldo ya está pagado" },
    saldoPaidMsg:{ en: "There is nothing else to pay. See you in the Galápagos!", es: "No tienes nada más que pagar. ¡Nos vemos en Galápagos!" },
    saldoCancelledTitle:{ en: "This booking was cancelled", es: "Esta reserva fue cancelada" },
    saldoCancelledMsg:{ en: "The balance can no longer be paid online. Write to us if you think this is a mistake.", es: "Ya no se puede pagar el saldo en línea. Escríbenos si crees que es un error." },
    saldoInvalidTitle:{ en: "This link is not valid", es: "Este enlace no es válido" },
    saldoInvalidMsg:{ en: "The link is incorrect or has expired. Use the link from your most recent email, or contact us.", es: "El enlace es incorrecto o venció. Usa el enlace de tu correo más reciente o contáctanos." },
    saldoNotDueMsg:{ en: "The balance cannot be paid right now. Please contact us.", es: "El saldo no se puede pagar en este momento. Por favor contáctanos." },
    saldoErrorTitle:{ en: "Something went wrong", es: "Algo salió mal" },
    saldoErrorMsg:{ en: "We could not complete this. Check your connection and try again.", es: "No pudimos completar esto. Revisa tu conexión e inténtalo de nuevo." },
    saldoRetry: { en: "Try again", es: "Reintentar" },
    saldoAttemptCanceled:{ en: "That payment attempt was cancelled. Please try again.", es: "Ese intento de pago se canceló. Vuelve a intentarlo." },
    saldoAttemptUnavailable:{ en: "A payment for this balance is already in progress. Wait a moment and try again, or contact us.", es: "Ya hay un pago de este saldo en curso. Espera un momento e inténtalo de nuevo, o contáctanos." },
    saldoSuccessTitle:{ en: "Balance paid. Thank you!", es: "¡Saldo pagado! Gracias" },
    saldoSuccessMsg:{ en: "Your booking is now fully paid.", es: "Tu reserva ya está pagada por completo." },
    saldoProcessingTitle:{ en: "Payment processing", es: "Pago en procesamiento" },
    saldoProcessingMsg:{ en: "Your payment is being processed. Keep your booking code; we will confirm shortly.", es: "Tu pago se está procesando. Guarda tu código de reserva; lo confirmaremos en breve." }
  },

  /* ---------------- INSCRIPCIÓN A PROMOCIONES ----------------
     Páginas /inscripcion (confirmar correo) y /baja (darse de baja).
     Estados de página y textos del formulario de inscripción (signup.js). */
  signup: {
    confirmTitle:   { en: "Confirm your sign-up", es: "Confirma tu inscripción" },
    unsubTitle:     { en: "Unsubscribe", es: "Darse de baja" },
    loading:        { en: "One moment...", es: "Un momento..." },
    confirmDone:    { en: "Done! Your sign-up is confirmed.", es: "¡Listo! Tu inscripción está confirmada." },
    confirmAlready: { en: "Your sign-up was already confirmed.", es: "Tu inscripción ya estaba confirmada." },
    confirmUnsub:   { en: "This email was unsubscribed. If you want to receive promotions again, sign up again on our site.", es: "Este correo se dio de baja. Si quieres volver a recibir promociones, inscríbete de nuevo en nuestro sitio." },
    unsubDone:      { en: "Done, you will no longer receive our promotions.", es: "Listo, ya no recibirás nuestras promociones." },
    invalid:        { en: "This link is not valid.", es: "Este enlace no es válido." },
    error:          { en: "We could not complete this right now. Please try again.", es: "No pudimos completarlo en este momento. Inténtalo de nuevo." },
    retry:          { en: "Try again", es: "Reintentar" },
    confirmBtn:     { en: "Confirm my email", es: "Confirmar mi correo" },
    unsubBtn:       { en: "Unsubscribe me", es: "Darme de baja" },

    /* Formulario (pie, portada y popup). C1/C2/C3 son los textos aprobados; C1 trae el enlace entre [corchetes]. */
    formTitle: { en: "Get our promotions", es: "Recibe nuestras promociones" },
    formLead: { en: "Offers and news from Galápagos Hook Adventure, straight to your inbox.", es: "Ofertas y novedades de Galápagos Hook Adventure, directo a tu correo." },
    popTitle: { en: "Don't miss our offers", es: "No te pierdas nuestras ofertas" },
    fName: { en: "Name", es: "Nombre" },
    fEmail: { en: "Email", es: "Correo" },
    fCountry: { en: "Country", es: "País" },
    fCountryPick: { en: "Select your country", es: "Elige tu país" },
    fPhone: { en: "Phone / WhatsApp (optional)", es: "Teléfono / WhatsApp (opcional)" },
    fPhoneHint: { en: "Include your country code, e.g. +593…", es: "Con código de país, p. ej. +593…" },
    fInterests: { en: "I am interested in", es: "Me interesa" },
    int_packages: { en: "Packages", es: "Paquetes" },
    int_day_tours: { en: "Day tours", es: "Tours de día" },
    int_sport_fishing: { en: "Sport fishing", es: "Pesca deportiva" },
    int_fishing_expedition: { en: "Fishing expedition", es: "Expedición de pesca" },
    int_diving: { en: "Diving", es: "Buceo" },
    int_other: { en: "Other", es: "Otro" },
    c1: { en: "I want to receive promotions and news from Galápagos Hook Adventure by email. I can unsubscribe at any time. See the [Privacy Policy].", es: "Quiero recibir por correo promociones y novedades de Galápagos Hook Adventure. Puedo darme de baja cuando quiera. Ver la [Política de privacidad]." },
    checkoutOptin: { en: "Send me promotions by email (I can unsubscribe at any time).", es: "Quiero recibir promociones por correo (puedo darme de baja cuando quiera)." },
    c2: { en: "I am 18 or older.", es: "Tengo 18 años o más." },
    c3: { en: "I also agree to receive promotions by WhatsApp/SMS at this number, including messages sent with automated systems. This is not a condition of purchase.", es: "También acepto recibir promociones por WhatsApp/SMS en este número, incluso enviadas con sistemas automáticos. No es condición para comprar." },
    submit: { en: "Sign me up", es: "Inscribirme" },
    sending: { en: "Sending...", es: "Enviando..." },
    okMsg: { en: "Check your email to confirm", es: "Revisa tu correo para confirmar" },
    errName: { en: "Please enter your name.", es: "Escribe tu nombre." },
    errEmail: { en: "Please enter a valid email.", es: "Escribe un correo válido." },
    errCountry: { en: "Please select your country.", es: "Elige tu país." },
    errInterests: { en: "Select at least one interest.", es: "Elige al menos un interés." },
    errPhone: { en: "Check your phone number (include the country code).", es: "Revisa tu teléfono (con código de país)." },
    errConsent: { en: "Please tick the email box and confirm you are 18 or older.", es: "Marca la casilla del correo y confirma que tienes 18 años o más." },
    errRate: { en: "Too many attempts. Please try again in a few minutes.", es: "Demasiados intentos. Inténtalo de nuevo en unos minutos." },
    errGeneric: { en: "We could not sign you up right now. Please try again.", es: "No pudimos inscribirte en este momento. Inténtalo de nuevo." },
    popClose: { en: "Close", es: "Cerrar" },
    popLater: { en: "Not now", es: "Ahora no" }
  },

  /* ---------------- GALLERY ---------------- */
  gallery: [
    "assets/img/sealion-underwater.jpg","assets/img/kicker-sunrise.jpg","assets/img/school-fish.jpg",
    "assets/img/lagoon.jpg","assets/img/fishing-marlin.jpg","assets/img/sea-cave.jpg",
    "assets/img/highlands-hike.jpg","assets/img/sealion-beach.jpg","assets/img/hammerheads.jpg",
    "assets/img/kicker-day.jpg","assets/img/fishing-mahi.jpg","assets/img/sealion-blacksand.jpg",
    "assets/img/bartolome-pinnacle.jpg","assets/img/bartolome-sailboat.jpg","assets/img/bartolome-penguins.jpg","assets/img/bartolome-onboard.jpg"
  ],

  /* Mosaico "Síguenos": copias livianas (600 px de alto) en assets/img/mosaic.
     Van en el orden en que se reparten por columnas (1ª, 2ª, 3ª, 1ª…); la pesca manda. */
  mosaic: [
    "f05","sealion-underwater","f08","hammerheads-cine","fishing-marlin","f13","kicker-sunrise",
    "f06","fishing-c1","kicker-shark-cine","school-fish","f10","bartolome-pinnacle","f16",
    "fishing-mahi","f01","sealion-blacksand","f19","fishing-release","f09",
    "lagoon","f12","fishing-c2","f02","sea-cave","f14",
    "f17","bartolome-penguins","f03","f11","kicker-day","f15",
    "sealion-beach","f04","f20","bartolome-sailboat","f07","highlands-hike",
    "f18","bartolome-onboard","bartolome-landscape"
  ].map(n => "assets/img/mosaic/" + n + ".jpg"),

  /* ---------------- MAP SPOTS (San Cristóbal) ---------------- */
  mapSpots: [
    { id: "town", x: 60, y: 64, name: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }, desc: { en: "Our home port & meeting point.", es: "Nuestro puerto base y punto de encuentro." } },
    { id: "kicker", x: 30, y: 30, name: { en: "Kicker Rock (León Dormido)", es: "Kicker Rock (León Dormido)" }, desc: { en: "Snorkel & dive with sharks and turtles.", es: "Snorkel y buceo con tiburones y tortugas." } },
    { id: "lobos", x: 47, y: 49, name: { en: "Isla Lobos", es: "Isla Lobos" }, desc: { en: "Sea lion colony & gentle snorkeling.", es: "Colonia de lobos marinos y snorkel suave." } },
    { id: "junco", x: 72, y: 44, name: { en: "El Junco Lagoon", es: "Laguna El Junco" }, desc: { en: "Highland crater lake & giant tortoises.", es: "Laguna de cráter y tortugas gigantes." } },
    { id: "chino", x: 84, y: 70, name: { en: "Puerto Chino", es: "Puerto Chino" }, desc: { en: "White-sand beach in the highlands tour.", es: "Playa de arena blanca en el tour de tierras altas." } },
  ]
};
