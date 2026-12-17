/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — tour & package detail content
   Bilingual (en/es). Read by app.js to build the "View details" modal.
   Keyed by the tour / package id used in content.js.
   ========================================================= */
window.GHA_DETAILS = {

  /* ===================== DAY TOURS ===================== */
  tours: {

    kicker: {
      gallery: ["assets/img/kicker-sunrise.jpg","assets/img/hammerheads.jpg","assets/img/school-fish.jpg"],
      intro: {
        en: "The signature snorkel of San Cristóbal. Two sheer tuff cones rise 150 m straight out of the open ocean, split by a narrow channel where the big pelagics cruise through — this is the wall dive everyone comes to the island for.",
        es: "El snorkel insignia de San Cristóbal. Dos conos de toba se elevan 150 m desde el mar abierto, separados por un canal angosto por donde cruzan los grandes pelágicos — la pared que todos vienen a la isla a ver."
      },
      highlights: [
        { en: "2 hours of snorkeling at León Dormido, between the two monoliths", es: "2 horas de snorkel en León Dormido, entre los dos monolitos" },
        { en: "Hammerheads, Galápagos sharks, sea turtles & rays", es: "Tiburones martillo, tiburones de Galápagos, tortugas y rayas" },
        { en: "Schools of fish along a dramatic vertical wall", es: "Cardúmenes a lo largo de una espectacular pared vertical" },
        { en: "Beach stop at Playa Manglesito or Playa Puerto Grande", es: "Parada en Playa Manglesito o Playa Puerto Grande" }
      ],
      agenda: [
        { title: { en: "8:30 AM · Depart Puerto Baquerizo Moreno", es: "8:30 AM · Salida de Puerto Baquerizo Moreno" }, body: { en: "Pickup at the pier and boat ride out to León Dormido with your local guide and crew.", es: "Recogida en el muelle y paseo en bote hasta León Dormido con tu guía y tripulación local." } },
        { title: { en: "2 hours of snorkeling at León Dormido", es: "2 horas de snorkel en León Dormido" }, body: { en: "About 2 hours of guided snorkeling in the channel and around the rock — wetsuits and snorkel gear included. Keep your eyes on the blue for hammerhead silhouettes.", es: "Unas 2 horas de snorkel guiado en el canal y alrededor de la roca — trajes y equipo de snorkel incluidos. Mantén la vista en el azul para ver siluetas de martillos." } },
        { title: { en: "Lunch on board", es: "Almuerzo a bordo" }, body: { en: "A fresh lunch is served on the boat while we reposition for the beach.", es: "Se sirve un almuerzo fresco en el bote mientras nos movemos hacia la playa." } },
        { title: { en: "Beach stop · 2:30 PM back in port", es: "Parada en playa · 2:30 PM regreso al puerto" }, body: { en: "Swim and unwind at Playa Manglesito or Playa Puerto Grande, depending on the day's itinerary. Back in port at 2:30 PM.", es: "Nada y relájate en Playa Manglesito o Playa Puerto Grande, según el itinerario del día. Regreso al puerto a las 2:30 PM." } }
      ],
      included: [
        { en: "Local certified guide & boat crew", es: "Guía local certificado y tripulación" },
        { en: "Wetsuit & snorkel equipment", es: "Traje de neopreno y equipo de snorkel" },
        { en: "Fresh lunch & water on board", es: "Almuerzo fresco y agua a bordo" },
        { en: "Round-trip pier transfers", es: "Traslados de ida y vuelta al muelle" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Hotel pickup outside town centre", es: "Recogida fuera del centro del pueblo" },
        { en: "Gratuities for guide & crew", es: "Propinas para guía y tripulación" }
      ],
      facts: {
        duration: { en: "6 hours · 8:30 am – 2:30 pm", es: "6 horas · 8:30 am – 2:30 pm" },
        group: { en: "Max 16 · small groups", es: "Máx 16 · grupos pequeños" },
        level: { en: "Moderate — open-water swimming", es: "Moderado — nado en mar abierto" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    },

    t360: {
      gallery: ["assets/img/highlands-hike.jpg","assets/img/kicker-day.jpg","assets/img/sea-cave.jpg"],
      intro: {
        en: "Circle the whole island in a single day. The 360° tour strings together the wild coastline of San Cristóbal — hidden bays, snorkeling spots, towering cliffs and seabird colonies most visitors never reach.",
        es: "Rodea toda la isla en un solo día. El tour 360° une la costa salvaje de San Cristóbal — bahías escondidas, sitios de snorkel, acantilados imponentes y colonias de aves que la mayoría nunca alcanza."
      },
      highlights: [
        { en: "Full circumnavigation of San Cristóbal by boat", es: "Vuelta completa a San Cristóbal en bote" },
        { en: "Snorkel at two of the island's best bays", es: "Snorkel en dos de las mejores bahías de la isla" },
        { en: "Dramatic cliffs, sea caves & blue-footed boobies", es: "Acantilados, cuevas marinas y piqueros de patas azules" },
        { en: "Remote beaches you can only reach by boat", es: "Playas remotas a las que solo se llega por mar" }
      ],
      agenda: [
        { title: { en: "8:00 AM · Set sail", es: "8:00 AM · Zarpamos" }, body: { en: "Depart the main pier and follow the island's wild coastline.", es: "Salimos del muelle principal y seguimos la costa salvaje de la isla." } },
        { title: { en: "Snorkel stops", es: "Paradas de snorkel" }, body: { en: "Two guided snorkel stops in sheltered bays — turtles, rays and reef fish in calm, clear water.", es: "Dos paradas de snorkel guiadas en bahías protegidas — tortugas, rayas y peces de arrecife en agua calma y clara." } },
        { title: { en: "Lunch & coastline", es: "Almuerzo y costa" }, body: { en: "Lunch on board as we round the island past sea caves, cliffs and seabird colonies.", es: "Almuerzo a bordo mientras rodeamos la isla entre cuevas marinas, acantilados y colonias de aves." } },
        { title: { en: "Beach & return", es: "Playa y regreso" }, body: { en: "Final swim at a remote beach, returning to town in the late afternoon.", es: "Último baño en una playa remota, regresando al pueblo en la tarde." } }
      ],
      included: [
        { en: "Local certified guide & boat crew", es: "Guía local certificado y tripulación" },
        { en: "Snorkel equipment & wetsuit", es: "Equipo de snorkel y traje" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" },
        { en: "Pier transfers", es: "Traslados al muelle" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities for guide & crew", es: "Propinas para guía y tripulación" }
      ],
      facts: {
        duration: { en: "8 hours · full day", es: "8 horas · día completo" },
        group: { en: "Max 16 · small groups", es: "Máx 16 · grupos pequeños" },
        level: { en: "Easy to moderate", es: "Fácil a moderado" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    },

    diving: {
      gallery: ["assets/img/school-fish.jpg","assets/img/hammerheads.jpg","assets/img/kicker-island.jpg"],
      intro: {
        en: "For certified divers only. Descend the open-water wall of León Dormido into one of the most electric dive sites on the planet — schooling fish, sharks cruising the blue, and the chance of a hammerhead wall.",
        es: "Solo para buzos certificados. Desciende la pared de mar abierto de León Dormido a uno de los sitios de buceo más eléctricos del planeta — cardúmenes, tiburones cruzando el azul y la posibilidad de una pared de martillos."
      },
      highlights: [
        { en: "Two-tank dive at iconic Kicker Rock", es: "Buceo de dos tanques en el icónico Kicker Rock" },
        { en: "Hammerhead & Galápagos shark encounters", es: "Encuentros con martillos y tiburones de Galápagos" },
        { en: "Sea turtles, eagle rays & vast fish schools", es: "Tortugas, rayas águila y enormes cardúmenes" },
        { en: "Open-water wall diving in the blue", es: "Buceo de pared en mar abierto" }
      ],
      agenda: [
        { title: { en: "Morning briefing & departure", es: "Briefing matinal y salida" }, body: { en: "Gear check and dive briefing at the shop, then the boat ride out to León Dormido.", es: "Revisión de equipo y briefing en la tienda, luego el viaje en bote a León Dormido." } },
        { title: { en: "Dive 1 — the channel", es: "Inmersión 1 — el canal" }, body: { en: "Drift the wall and channel watching for sharks and pelagics in the current.", es: "Deriva por la pared y el canal observando tiburones y pelágicos en la corriente." } },
        { title: { en: "Surface interval & lunch", es: "Intervalo de superficie y almuerzo" }, body: { en: "Rest, snacks and lunch on board between dives.", es: "Descanso, snacks y almuerzo a bordo entre inmersiones." } },
        { title: { en: "Dive 2 & return", es: "Inmersión 2 y regreso" }, body: { en: "Second dive on the opposite wall, then back to port by late afternoon.", es: "Segunda inmersión en la pared opuesta, luego de vuelta al puerto en la tarde." } }
      ],
      included: [
        { en: "2 dives with full tank & weights", es: "2 inmersiones con tanque y plomos" },
        { en: "Certified dive guide & boat crew", es: "Divemaster certificado y tripulación" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Full equipment rental (on request)", es: "Alquiler de equipo completo (a pedido)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "6–7 hours · 2 tanks", es: "6–7 horas · 2 tanques" },
        group: { en: "Small dive groups", es: "Grupos pequeños de buceo" },
        level: { en: "Certified divers (Open Water+)", es: "Buzos certificados (Open Water+)" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    },

    lobos: {
      gallery: ["assets/img/sealion-underwater.jpg","assets/img/sealion-beach.jpg","assets/img/sealion-blacksand.jpg"],
      intro: {
        en: "The gentlest, most joyful day on the island — and the one families love most. Pass Tijeretas bay, walk the 850 m wildlife trail on Isla Lobos among nesting frigatebirds and blue-footed boobies, snorkel with playful sea lions, then unwind on the white sand of Playa Ochoa.",
        es: "El día más suave y alegre de la isla — y el favorito de las familias. Pasa por la bahía de Tijeretas, recorre el sendero de 850 m en Isla Lobos entre fragatas y piqueros de patas azules anidando, haz snorkel con lobos marinos juguetones y relájate en la arena blanca de Playa Ochoa."
      },
      highlights: [
        { en: "Snorkel with curious, playful sea lion pups", es: "Snorkel con curiosas crías de lobo marino" },
        { en: "850 m wildlife trail on Isla Lobos", es: "Sendero de fauna de 850 m en Isla Lobos" },
        { en: "Nesting frigatebirds & blue-footed boobies", es: "Fragatas y piqueros de patas azules anidando" },
        { en: "Marine iguanas, manta rays & sea turtles", es: "Iguanas marinas, mantarrayas y tortugas" },
        { en: "Tijeretas bay & hill on the way out", es: "Bahía y cerro Tijeretas en el trayecto" },
        { en: "Free time & lunch on Playa Ochoa", es: "Tiempo libre y almuerzo en Playa Ochoa" }
      ],
      agenda: [
        { title: { en: "8:00 AM · Board at Muelle Acuario", es: "8:00 AM · Abordaje en Muelle Acuario" }, body: { en: "Meet at the Acuario passenger pier and board the Speed Pacific I for a scenic coastal cruise.", es: "Encuentro en el muelle de pasajeros Acuario y abordaje en la Speed Pacific I para una navegación costera." } },
        { title: { en: "Tijeretas bay & hill", es: "Bahía y cerro Tijeretas" }, body: { en: "Coastal navigation past Tijeretas with an informative talk from your naturalist guide on its history and wildlife.", es: "Navegación costera por Tijeretas con una charla informativa del guía naturalista sobre su historia y fauna." } },
        { title: { en: "Isla Lobos trail (850 m)", es: "Sendero Isla Lobos (850 m)" }, body: { en: "Dinghy ashore for a guided ~1h45 walk through sandy, arid and volcanic terrain past nesting frigatebirds and boobies — a photographer's dream.", es: "Desembarco en dinghy para una caminata guiada de ~1h45 por terreno arenoso, árido y volcánico entre fragatas y piqueros anidando — un sueño para fotógrafos." } },
        { title: { en: "Snorkel the channel", es: "Snorkel en el canal" }, body: { en: "About 45 minutes snorkeling the natural pool — sea lions, marine iguanas, manta rays, turtles and a spectacular variety of fish.", es: "Unos 45 minutos de snorkel en la piscina natural — lobos marinos, iguanas marinas, mantarrayas, tortugas y una espectacular variedad de peces." } },
        { title: { en: "Playa Ochoa & return", es: "Playa Ochoa y regreso" }, body: { en: "Free time and lunch served on board at Playa Ochoa, arriving back in port around 12:50.", es: "Tiempo libre y almuerzo servido a bordo en Playa Ochoa, regresando al puerto cerca de las 12:50." } }
      ],
      included: [
        { en: "Marine transport (Speed Pacific I)", es: "Transporte marítimo (Speed Pacific I)" },
        { en: "Bilingual naturalist guide (EN/ES)", es: "Guía naturalista bilingüe (EN/ES)" },
        { en: "Lunch on board & seasonal fruit", es: "Almuerzo a bordo y fruta de temporada" },
        { en: "Snorkel equipment (mask, snorkel, fins)", es: "Equipo de snorkel (máscara, tubo, aletas)" },
        { en: "Water, juice & soda + snacks & towels", es: "Agua, jugo y cola + snacks y toallas" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit rental", es: "Alquiler de wetsuit" },
        { en: "Gratuities", es: "Propinas" },
        { en: "Loss or damage to snorkel equipment", es: "Pérdida o daño del equipo de snorkel" }
      ],
      facts: {
        duration: { en: "Half day · 08:00–12:50", es: "Medio día · 08:00–12:50" },
        group: { en: "Max 12 · shared tour", es: "Máx 12 · tour compartido" },
        level: { en: "Easy — great for beginners", es: "Fácil — ideal para principiantes" },
        start: { en: "Muelle Acuario, San Cristóbal", es: "Muelle Acuario, San Cristóbal" }
      }
    },

    highlands: {
      gallery: ["assets/img/lagoon.jpg","assets/img/highlands-hike.jpg","assets/img/sealion-beach.jpg"],
      intro: {
        en: "Trade the coast for the green heart of San Cristóbal. Climb to the El Junco crater lake, meet giant tortoises roaming free at the breeding centre, and finish on the white sand of Puerto Chino.",
        es: "Cambia la costa por el corazón verde de San Cristóbal. Sube a la laguna del cráter El Junco, conoce tortugas gigantes en libertad en el centro de crianza y termina en la arena blanca de Puerto Chino."
      },
      highlights: [
        { en: "El Junco — a freshwater crater lake in the clouds", es: "El Junco — laguna de cráter de agua dulce entre las nubes" },
        { en: "Giant tortoises at the breeding centre", es: "Tortugas gigantes en el centro de crianza" },
        { en: "White-sand Puerto Chino beach", es: "Playa de arena blanca Puerto Chino" },
        { en: "Highland flora, ferns & misty forest", es: "Flora de altura, helechos y bosque nublado" }
      ],
      agenda: [
        { title: { en: "Climb to El Junco", es: "Subida a El Junco" }, body: { en: "Drive up to the highlands and walk the rim of the crater lake — frigatebirds bathe in the fresh water here.", es: "Subimos a las tierras altas y caminamos el borde de la laguna — las fragatas se bañan en el agua dulce." } },
        { title: { en: "Tortoise breeding centre", es: "Centro de crianza de tortugas" }, body: { en: "Meet giant tortoises of all ages and learn how the island protects them.", es: "Conoce tortugas gigantes de todas las edades y cómo la isla las protege." } },
        { title: { en: "Puerto Chino beach", es: "Playa Puerto Chino" }, body: { en: "Short trail down to a pristine white-sand beach to swim and relax before returning.", es: "Sendero corto hasta una playa prístina de arena blanca para nadar y relajarse antes de volver." } }
      ],
      included: [
        { en: "Local certified guide & transport", es: "Guía local certificado y transporte" },
        { en: "Light lunch", es: "Almuerzo ligero" },
        { en: "Water on the trail", es: "Agua en el recorrido" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Half day · 4–5 hours", es: "Medio día · 4–5 horas" },
        group: { en: "Max 16 · family friendly", es: "Máx 16 · apto para familias" },
        level: { en: "Easy — light walking", es: "Fácil — caminata ligera" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    },

    espanola: {
      gallery: ["assets/img/sealion-beach.jpg","assets/img/sealion-blacksand.jpg","assets/img/lagoon.jpg"],
      intro: {
        en: "A full-day voyage to the oldest island in the archipelago. Española is ringed by sheer cliffs and powder-white beaches, and from April to December it hosts the only waved albatross colony on Earth.",
        es: "Un viaje de día completo a la isla más antigua del archipiélago. Española está rodeada de acantilados y playas de arena blanca, y de abril a diciembre alberga la única colonia de albatros ondulados del planeta."
      },
      highlights: [
        { en: "Gardner Bay's powder-white beach", es: "La playa de arena blanca de Gardner Bay" },
        { en: "Waved albatross colony (Apr–Dec)", es: "Colonia de albatros ondulados (abr–dic)" },
        { en: "Curious sea lions & marine iguanas", es: "Lobos marinos curiosos e iguanas marinas" },
        { en: "Snorkeling in crystal-clear water", es: "Snorkel en agua cristalina" }
      ],
      agenda: [
        { title: { en: "Early crossing", es: "Travesía temprana" }, body: { en: "About 2 hours by boat to Española — keep watch for dolphins riding the bow.", es: "Unas 2 horas en bote hasta Española — atento a los delfines en la proa." } },
        { title: { en: "Snorkel & beach", es: "Snorkel y playa" }, body: { en: "Snorkel and relax at Gardner Bay among sea lions and tropical fish.", es: "Snorkel y descanso en Gardner Bay entre lobos marinos y peces tropicales." } },
        { title: { en: "Guided walk & return", es: "Caminata guiada y regreso" }, body: { en: "Light hike to see albatross, boobies and iguanas before the voyage home.", es: "Caminata ligera para ver albatros, piqueros e iguanas antes del regreso." } }
      ],
      included: [
        { en: "Local certified guide & boat crew", es: "Guía local certificado y tripulación" },
        { en: "Snorkel equipment & wetsuit", es: "Equipo de snorkel y traje" },
        { en: "Lunch & water on board", es: "Almuerzo y agua a bordo" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day", es: "Día completo" },
        group: { en: "Max 16 · small groups", es: "Máx 16 · grupos pequeños" },
        level: { en: "Moderate — longer crossing", es: "Moderado — travesía más larga" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    },

    bartolome: {
      gallery: ["assets/img/tours/bartolome.jpg","assets/img/bartolome-penguins.jpg","assets/img/bartolome-landscape.jpg"],
      intro: {
        en: "One of the most photographed landscapes in the Galápagos. Climb the 795 m boardwalk of La Escalinata to the iconic Pinnacle Rock viewpoint, then cool off at Sullivan Bay, where Galápagos penguins, sea turtles and reef sharks glide over submarine lava flows.",
        es: "Uno de los paisajes más fotografiados de Galápagos. Sube por la escalinata de madera de 795 m hasta el icónico mirador de Roca Pináculo, y luego refréscate en Bahía Sullivan, donde pingüinos de Galápagos, tortugas marinas y tiburones de arrecife se deslizan sobre flujos de lava submarinos."
      },
      highlights: [
        { en: "La Escalinata's 795 m boardwalk to Pinnacle Rock viewpoint", es: "Escalinata de madera de 795 m hasta el mirador de Roca Pináculo" },
        { en: "Snorkeling with Galápagos penguins at Sullivan Bay", es: "Snorkel con pingüinos de Galápagos en Bahía Sullivan" },
        { en: "Sea turtles, reef sharks & endemic wildlife", es: "Tortugas marinas, tiburones de arrecife y fauna endémica" },
        { en: "Guided geological tour of a volcanic landscape", es: "Interpretación geológica guiada de un paisaje volcánico" }
      ],
      agenda: [
        { title: { en: "Transfer to Itabaca", es: "Traslado al Canal de Itabaca" }, body: { en: "Your naturalist guide meets you in Puerto Ayora for a private 35-minute drive to the Itabaca Channel, where the boat is waiting.", es: "Tu guía naturalista te recibe en Puerto Ayora para un traslado privado de 35 minutos hasta el Canal de Itabaca, donde espera la embarcación." } },
        { title: { en: "Crossing & La Escalinata", es: "Travesía y La Escalinata" }, body: { en: "About 2 hours by boat to Bartolomé, then a 795 m boardwalk hike with panoramic stops over Pinnacle Rock and the lava fields of Santiago Island.", es: "Unas 2 horas en bote hasta Bartolomé, seguidas de una caminata por la escalinata de madera de 795 m con paradas panorámicas sobre Roca Pináculo y los campos de lava de Isla Santiago." } },
        { title: { en: "Snorkel at Sullivan Bay", es: "Snorkel en Bahía Sullivan" }, body: { en: "Swim over submarine lava flows at Sullivan Bay — keep an eye out for Galápagos penguins, sea turtles and reef sharks — then a hot lunch on board before the return.", es: "Nada sobre flujos de lava submarinos en Bahía Sullivan — atento a los pingüinos de Galápagos, tortugas marinas y tiburones de arrecife — y luego almuerzo caliente a bordo antes del regreso." } }
      ],
      included: [
        { en: "Round-trip land transfer to Itabaca Channel", es: "Transporte terrestre ida y vuelta al Canal de Itabaca" },
        { en: "Boat crossing in an authorized tour vessel", es: "Navegación en embarcación turística autorizada" },
        { en: "Certified bilingual naturalist guide", es: "Guía naturalista certificado (bilingüe)" },
        { en: "Hot lunch, snack, coffee & tea on board", es: "Almuerzo caliente, snack, café y té a bordo" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Alcoholic drinks & sodas", es: "Bebidas alcohólicas y gaseosas" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · 06:00–17:30", es: "Día completo · 06:00–17:30" },
        group: { en: "Max 16 · small groups", es: "Máx 16 · grupos pequeños" },
        level: { en: "Moderate — 795 m boardwalk hike", es: "Moderado — caminata de 795 m por escalinata" },
        start: { en: "Puerto Ayora (Itabaca Channel)", es: "Puerto Ayora (Canal de Itabaca)" }
      }
    },

    /* ---------- Santa Cruz e Isabela (2026-12-17) ----------
       Paradas y duraciones comparadas con varios operadores y fuentes de
       conservación; son aproximadas (el Parque asigna la ruta de cada día). */
    seymour: {
      gallery: ["assets/img/tours/seymour.jpg","assets/img/tours/seymour-iguana.jpg","assets/img/tours/seymour-iguana-2.jpg"],
      intro: {
        en: "The island of the birds. North Seymour is small, flat and full of life: it holds the largest magnificent frigatebird colony in the Galápagos, and blue-footed boobies nest and dance right beside the trail. Your guide walks you through it, and the day ends with a swim.",
        es: "La isla de las aves. Seymour Norte es pequeña, plana y llena de vida: tiene la colonia más grande de fragatas reales de Galápagos, y los piqueros de patas azules anidan y bailan al lado del sendero. La recorres con tu guía y el día termina en el agua."
      },
      highlights: [
        { en: "Male frigatebirds with their red chest puffed out", es: "Fragatas macho con el pecho rojo inflado" },
        { en: "Blue-footed boobies and their courtship dance", es: "Piqueros de patas azules y su baile de cortejo" },
        { en: "Yellow land iguanas, brought from Baltra in the 1930s to save them", es: "Iguanas terrestres amarillas, traídas de Baltra en los años 30 para salvarlas" },
        { en: "Sea lions and swallow-tailed gulls on the shore", es: "Lobos marinos y gaviotas de cola bifurcada en la orilla" },
        { en: "Snorkeling stop at the end of the trail", es: "Parada de snorkel al final del recorrido" }
      ],
      agenda: [
        { title: { en: "Transfer to the Itabaca Channel", es: "Traslado al Canal de Itabaca" }, body: { en: "About 40 minutes by road across Santa Cruz, from the dry coast to the green highlands and down to the north pier.", es: "Unos 40 minutos por carretera cruzando Santa Cruz, de la costa seca a la parte alta verde y de ahí al muelle del norte." } },
        { title: { en: "Crossing to North Seymour", es: "Navegación a Seymour Norte" }, body: { en: "About 45 minutes by boat through the turquoise water between Baltra and Seymour.", es: "Unos 45 minutos en bote por el agua turquesa entre Baltra y Seymour." } },
        { title: { en: "Guided walk among the colonies", es: "Caminata guiada entre las colonias" }, body: { en: "About an hour and a half on a flat, rocky trail. Frigatebirds, boobies and land iguanas are often just a few meters away.", es: "Alrededor de una hora y media por un sendero plano y rocoso. Fragatas, piqueros e iguanas terrestres suelen estar a pocos metros." } },
        { title: { en: "Lunch & snorkeling", es: "Almuerzo y snorkel" }, body: { en: "Lunch, then time in the water. Depending on the day's route, the stop can be Las Bachas beach or Mosquera islet, with sea turtles, colorful fish and sometimes flamingos at Las Bachas.", es: "Almuerzo y luego al agua. Según la ruta del día, la parada puede ser la playa Las Bachas o el islote Mosquera, con tortugas marinas, peces de colores y a veces flamencos en Las Bachas." } },
        { title: { en: "Return to Puerto Ayora", es: "Regreso a Puerto Ayora" }, body: { en: "Back to the Itabaca Channel and by road to town in the afternoon.", es: "Regreso al Canal de Itabaca y por carretera al pueblo en la tarde." } }
      ],
      included: [
        { en: "Land transfer to the Itabaca Channel and back", es: "Traslado terrestre ida y vuelta al Canal de Itabaca" },
        { en: "Boat crossing", es: "Navegación en bote" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 7–8 hours", es: "Día completo · 7–8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Easy to moderate — flat, rocky trail", es: "Fácil a moderado — sendero plano y rocoso" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    plazas: {
      gallery: ["assets/img/tours/plazas.jpg","assets/img/tours/plazas-gaviotas.jpg"],
      intro: {
        en: "One of the smallest islands you can visit, and one of the most colorful. South Plaza has yellow land iguanas resting under giant prickly pear cacti, a busy sea lion colony and a ground cover that turns bright red in the dry season.",
        es: "Una de las islas más pequeñas que se pueden visitar, y una de las más coloridas. Plaza Sur tiene iguanas terrestres amarillas bajo cactus gigantes, una colonia de lobos marinos muy activa y una alfombra de plantas que se pone roja en la época seca."
      },
      highlights: [
        { en: "Yellow land iguanas under the Opuntia cacti", es: "Iguanas terrestres amarillas bajo los cactus Opuntia" },
        { en: "The only place where land and marine iguanas cross: with luck, you may spot a hybrid", es: "El único lugar donde se cruzan iguanas terrestres y marinas: con suerte verás una híbrida" },
        { en: "A 25 m sea cliff with swallow-tailed gulls, tropicbirds and boobies", es: "Acantilado de 25 m con gaviotas de cola bifurcada, aves tropicales y piqueros" },
        { en: "Sea lion colony at the landing", es: "Colonia de lobos marinos en el desembarque" },
        { en: "Snorkeling at Punta Carrión", es: "Snorkel en Punta Carrión" }
      ],
      agenda: [
        { title: { en: "Transfer to the Itabaca Channel", es: "Traslado al Canal de Itabaca" }, body: { en: "About 40 minutes by road from Puerto Ayora to the north pier, where the boat is waiting.", es: "Unos 40 minutos por carretera desde Puerto Ayora hasta el muelle del norte, donde espera el bote." } },
        { title: { en: "Crossing to South Plaza", es: "Navegación a Plaza Sur" }, body: { en: "Between an hour and an hour and a half along the east coast of Santa Cruz. Sea lions are usually the ones to greet you.", es: "Entre una hora y hora y media por la costa este de Santa Cruz. Los lobos marinos suelen darte la bienvenida." } },
        { title: { en: "Guided walk to the cliff", es: "Caminata guiada al acantilado" }, body: { en: "A circular trail through cacti and iguanas up to the cliff on the south side, where seabirds ride the wind at eye level.", es: "Sendero circular entre cactus e iguanas hasta el acantilado del lado sur, donde las aves marinas vuelan a la altura de tus ojos." } },
        { title: { en: "Lunch & snorkeling at Punta Carrión", es: "Almuerzo y snorkel en Punta Carrión" }, body: { en: "A calm bay on the way back: colorful fish, rays, sea turtles and often white-tip reef sharks.", es: "Una bahía tranquila en el camino de regreso: peces de colores, rayas, tortugas marinas y muchas veces tiburones de punta blanca." } },
        { title: { en: "Return to Puerto Ayora", es: "Regreso a Puerto Ayora" }, body: { en: "Boat to the Itabaca Channel and road transfer to town in the afternoon.", es: "Bote al Canal de Itabaca y traslado por carretera al pueblo en la tarde." } }
      ],
      included: [
        { en: "Land transfer to the Itabaca Channel and back", es: "Traslado terrestre ida y vuelta al Canal de Itabaca" },
        { en: "Boat crossing", es: "Navegación en bote" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 7–8 hours", es: "Día completo · 7–8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Easy to moderate — uneven rocky trail", es: "Fácil a moderado — sendero rocoso e irregular" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    t180: {
      gallery: ["assets/img/tours/tour-180.jpg","assets/img/tours/daphne.jpg"],
      intro: {
        en: "Half a lap around Santa Cruz in one day, almost all of it in the water. The boat links the best snorkeling near the island — Pinzón and the rocks by Daphne — with a quiet beach in between. Made for people who want to snorkel more than walk.",
        es: "Media vuelta a Santa Cruz en un día, casi todo en el agua. El bote une el mejor snorkel cerca de la isla — Pinzón y las rocas junto a Daphne — con una playa tranquila en el medio. Ideal para quien prefiere hacer snorkel antes que caminar."
      },
      highlights: [
        { en: "Two snorkeling stops with turtles, sea lions and rays", es: "Dos paradas de snorkel con tortugas, lobos marinos y rayas" },
        { en: "White-tip reef sharks resting on the bottom", es: "Tiburones de punta blanca descansando en el fondo" },
        { en: "Boat ride around Daphne, a volcanic cone full of seabirds", es: "Paseo en bote alrededor de Daphne, un cono volcánico lleno de aves marinas" },
        { en: "Free time on a quiet beach on the west coast", es: "Tiempo libre en una playa tranquila de la costa oeste" }
      ],
      agenda: [
        { title: { en: "Departure from Puerto Ayora", es: "Salida de Puerto Ayora" }, body: { en: "We board at the pier and sail about an hour to the first stop.", es: "Abordamos en el muelle y navegamos cerca de una hora hasta la primera parada." } },
        { title: { en: "Snorkeling at Pinzón", es: "Snorkel en Pinzón" }, body: { en: "Clear water with sea turtles, sea lions, reef sharks and starfish. With luck, penguins too.", es: "Agua clara con tortugas marinas, lobos marinos, tiburones de arrecife y estrellas de mar. Con suerte, también pingüinos." } },
        { title: { en: "Beach & lunch", es: "Playa y almuerzo" }, body: { en: "Time to swim and rest at El Edén, Borrero or Las Palmitas beach, depending on the day's route, and lunch on board.", es: "Tiempo para nadar y descansar en la playa El Edén, Borrero o Las Palmitas, según la ruta del día, y almuerzo a bordo." } },
        { title: { en: "Daphne & second snorkel", es: "Daphne y segundo snorkel" }, body: { en: "We sail around Daphne looking for boobies, frigatebirds and tropicbirds, and get back in the water nearby. Manta rays pass through mostly from August to November.", es: "Rodeamos Daphne buscando piqueros, fragatas y aves tropicales, y volvemos al agua cerca de ahí. Las mantarrayas pasan sobre todo de agosto a noviembre." } },
        { title: { en: "Return by road", es: "Regreso por carretera" }, body: { en: "The boat finishes at the Itabaca Channel and a vehicle takes you back to Puerto Ayora.", es: "El bote termina en el Canal de Itabaca y un vehículo te lleva de vuelta a Puerto Ayora." } }
      ],
      included: [
        { en: "Boat circuit and return road transfer", es: "Recorrido en bote y regreso por carretera" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 7–8 hours", es: "Día completo · 7–8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Moderate — open-water swimming", es: "Moderado — nado en mar abierto" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    santafe: {
      gallery: ["assets/img/tours/santa-fe.jpg"], leadPos: "center 18%",
      intro: {
        en: "One of the oldest islands in the Galápagos, with a sheltered turquoise bay full of sea lions. On land, a forest of giant cacti and a pale land iguana that lives here and nowhere else on Earth.",
        es: "Una de las islas más antiguas de Galápagos, con una bahía turquesa y protegida llena de lobos marinos. En tierra, un bosque de cactus gigantes y una iguana terrestre pálida que no vive en ningún otro lugar del mundo."
      },
      highlights: [
        { en: "Snorkeling with sea lions in a calm bay", es: "Snorkel con lobos marinos en una bahía tranquila" },
        { en: "The Santa Fe land iguana, found only on this island", es: "La iguana terrestre de Santa Fe, única de esta isla" },
        { en: "Forest of giant Opuntia cacti", es: "Bosque de cactus Opuntia gigantes" },
        { en: "Sea turtles, eagle rays and white-tip reef sharks", es: "Tortugas marinas, rayas águila y tiburones de punta blanca" },
        { en: "Galápagos hawks, often seen along the trail", es: "Gavilanes de Galápagos, frecuentes en el sendero" }
      ],
      agenda: [
        { title: { en: "Crossing to Santa Fe", es: "Navegación a Santa Fe" }, body: { en: "Between one and two hours by boat southeast from Santa Cruz, depending on the sea.", es: "Entre una y dos horas en bote hacia el sureste de Santa Cruz, según el mar." } },
        { title: { en: "Landing & guided walk", es: "Desembarque y caminata guiada" }, body: { en: "We land on a beach that usually belongs to the sea lions, then walk among the giant cacti looking for the island's iguana.", es: "Desembarcamos en una playa que suele ser de los lobos marinos y caminamos entre los cactus gigantes buscando la iguana de la isla." } },
        { title: { en: "Snorkeling in the bay", es: "Snorkel en la bahía" }, body: { en: "Calm, clear water. Young sea lions often come to play while turtles and rays pass below.", es: "Agua calma y clara. Los lobos marinos jóvenes suelen acercarse a jugar mientras pasan tortugas y rayas por debajo." } },
        { title: { en: "Lunch & return", es: "Almuerzo y regreso" }, body: { en: "Lunch on board and back to port in the afternoon.", es: "Almuerzo a bordo y regreso al puerto en la tarde." } }
      ],
      included: [
        { en: "Boat crossing", es: "Navegación en bote" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 7–8 hours", es: "Día completo · 7–8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Moderate — boat crossing and snorkeling", es: "Moderado — navegación y snorkel" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    "floreana-land": {
      gallery: ["assets/img/tours/floreana-tierra.jpg"],
      intro: {
        en: "The island with the best stories in the Galápagos: pirates, whalers and the first families who came to live here in the 1930s. Only about a hundred people live on Floreana today. We go up to the highlands to see where it all began.",
        es: "La isla con las mejores historias de Galápagos: piratas, balleneros y las primeras familias que llegaron a vivir aquí en los años 30. Hoy viven en Floreana unas cien personas. Subimos a la parte alta para ver dónde empezó todo."
      },
      highlights: [
        { en: "The pirate caves, also home to the Wittmer family in 1932", es: "Las cuevas de los piratas, también hogar de la familia Wittmer en 1932" },
        { en: "Asilo de la Paz and its freshwater spring, the island's main source of water", es: "Asilo de la Paz y su vertiente de agua dulce, la principal fuente de agua de la isla" },
        { en: "Giant tortoises in the highlands", es: "Tortugas gigantes en la parte alta" },
        { en: "Flamingo lagoon", es: "Laguna de flamencos" },
        { en: "Ride in a chiva, the island's open-sided truck", es: "Paseo en chiva, el camión abierto de la isla" }
      ],
      agenda: [
        { title: { en: "Crossing to Floreana", es: "Navegación a Floreana" }, body: { en: "About 2 hours by boat from Puerto Ayora. If you get seasick, take your tablet half an hour before boarding.", es: "Unas 2 horas en bote desde Puerto Ayora. Si te mareas, toma tu pastilla media hora antes de abordar." } },
        { title: { en: "Arrival at Puerto Velasco Ibarra", es: "Llegada a Puerto Velasco Ibarra" }, body: { en: "Sea lions and red-and-green marine iguanas on the pier. From here a chiva takes us up, about 30 minutes.", es: "Lobos marinos e iguanas marinas rojas y verdes en el muelle. De aquí una chiva nos sube en unos 30 minutos." } },
        { title: { en: "Asilo de la Paz & the pirate caves", es: "Asilo de la Paz y las cuevas de los piratas" }, body: { en: "Easy guided walk among green vegetation: giant tortoises, the spring, the caves and the face carved in stone.", es: "Caminata guiada y fácil entre vegetación verde: tortugas gigantes, la vertiente, las cuevas y el rostro tallado en piedra." } },
        { title: { en: "Lunch & flamingo lagoon", es: "Almuerzo y laguna de flamencos" }, body: { en: "Lunch, then the lagoon where flamingos filter the brackish water for shrimp. The order of the stops depends on the day's route.", es: "Almuerzo y luego la laguna donde los flamencos filtran el agua salobre buscando camarones. El orden de las paradas depende de la ruta del día." } },
        { title: { en: "Return to Puerto Ayora", es: "Regreso a Puerto Ayora" }, body: { en: "About 2 hours by boat, arriving in the afternoon.", es: "Unas 2 horas en bote, con llegada en la tarde." } }
      ],
      included: [
        { en: "Round-trip boat crossing", es: "Navegación ida y vuelta" },
        { en: "Land transport on Floreana", es: "Transporte terrestre en Floreana" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 8 hours", es: "Día completo · 8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Easy — light walking, 2-hour crossing", es: "Fácil — caminata ligera, 2 horas de navegación" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    "floreana-snorkel": {
      gallery: ["assets/img/tours/floreana-snorkel.jpg"],
      intro: {
        en: "Floreana from the water. The islets and bays on the north side of the island have some of the best snorkeling you can reach from Santa Cruz: turtles, rays, sea lions and walls full of fish.",
        es: "Floreana desde el agua. Los islotes y bahías del norte de la isla tienen de lo mejor del snorkel al que se llega desde Santa Cruz: tortugas, rayas, lobos marinos y paredes llenas de peces."
      },
      highlights: [
        { en: "Two snorkeling stops in clear water", es: "Dos paradas de snorkel en agua clara" },
        { en: "Green sea turtles, eagle rays and playful sea lions", es: "Tortugas verdes, rayas águila y lobos marinos juguetones" },
        { en: "White-tip reef sharks and starfish", es: "Tiburones de punta blanca y estrellas de mar" },
        { en: "Punta Cormorant's olivine beach, with its greenish sand", es: "La playa de olivino de Punta Cormorant, de arena verdosa" }
      ],
      agenda: [
        { title: { en: "Crossing to Floreana", es: "Navegación a Floreana" }, body: { en: "About 2 hours by boat from Puerto Ayora, with a chance of seeing dolphins on the way.", es: "Unas 2 horas en bote desde Puerto Ayora, con posibilidad de ver delfines en el camino." } },
        { title: { en: "First snorkel: Enderby islet", es: "Primer snorkel: islote Enderby" }, body: { en: "Guided snorkeling along the wall of the islet among sea lions, turtles, rays and schools of fish.", es: "Snorkel guiado junto a la pared del islote entre lobos marinos, tortugas, rayas y cardúmenes." } },
        { title: { en: "Second snorkel: Punta Cormorant", es: "Segundo snorkel: Punta Cormorant" }, body: { en: "Calmer water off the beach, where turtles feed and white-tip sharks rest. Time to walk on the sand and see the marine iguanas.", es: "Agua más tranquila frente a la playa, donde comen las tortugas y descansan los tiburones de punta blanca. Tiempo para caminar en la arena y ver las iguanas marinas." } },
        { title: { en: "Lunch & return", es: "Almuerzo y regreso" }, body: { en: "Lunch on board and back to Puerto Ayora in the afternoon. The stops can change with the sea conditions.", es: "Almuerzo a bordo y regreso a Puerto Ayora en la tarde. Las paradas pueden cambiar según el mar." } }
      ],
      included: [
        { en: "Round-trip boat crossing", es: "Navegación ida y vuelta" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Full day · about 7–8 hours", es: "Día completo · 7–8 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Moderate — open-water swimming", es: "Moderado — nado en mar abierto" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    kayak: {
      gallery: ["assets/img/tours/kayak.jpg"],
      intro: {
        en: "Puerto Ayora's bay at your own pace and without an engine. You paddle over clear water along lava cliffs and mangroves, close enough to see the birds fish and the turtles come up to breathe.",
        es: "La bahía de Puerto Ayora a tu ritmo y sin motor. Remas sobre agua clara junto a paredes de lava y manglares, tan cerca que ves pescar a las aves y salir a respirar a las tortugas."
      },
      highlights: [
        { en: "Calm, clear water inside the bay", es: "Agua calma y clara dentro de la bahía" },
        { en: "Blue-footed boobies, frigatebirds and herons on the cliffs", es: "Piqueros de patas azules, fragatas y garzas en las paredes de lava" },
        { en: "Mangroves and narrow lava channels", es: "Manglares y canales angostos de lava" },
        { en: "Sea turtles, rays and sea lions around the kayak", es: "Tortugas, rayas y lobos marinos alrededor del kayak" }
      ],
      agenda: [
        { title: { en: "Meeting & safety briefing", es: "Encuentro y charla de seguridad" }, body: { en: "We meet in Puerto Ayora. Your guide fits your life jacket and shows you how to paddle; no experience needed.", es: "Nos vemos en Puerto Ayora. Tu guía te ajusta el chaleco y te enseña a remar; no necesitas experiencia." } },
        { title: { en: "Paddling along the bay", es: "Remo por la bahía" }, body: { en: "We follow the coast past lava cliffs and mangroves, with the town and the green highlands behind.", es: "Seguimos la costa entre paredes de lava y manglares, con el pueblo y la parte alta verde de fondo." } },
        { title: { en: "Wildlife stops", es: "Paradas para ver fauna" }, body: { en: "We stop in the sheltered corners to look for turtles, rays, marine iguanas and birds. If the sea allows, there is time for a swim.", es: "Paramos en los rincones protegidos para buscar tortugas, rayas, iguanas marinas y aves. Si el mar lo permite, hay tiempo para nadar." } },
        { title: { en: "Return to the pier", es: "Regreso al muelle" }, body: { en: "We paddle back to Puerto Ayora and end the tour at the pier.", es: "Remamos de vuelta a Puerto Ayora y terminamos en el muelle." } }
      ],
      included: [
        { en: "Kayak, paddle & life jacket", es: "Kayak, remo y chaleco salvavidas" },
        { en: "Local guide", es: "Guía local" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Half day · about 3–4 hours", es: "Medio día · 3–4 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Easy — no experience needed", es: "Fácil — sin experiencia previa" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    "bay-tour": {
      gallery: ["assets/img/tours/bahia.jpg","assets/img/tours/las-grietas-sendero.jpg","assets/img/tours/las-grietas-laguna.jpg"],
      intro: {
        en: "The best of Puerto Ayora in half a day. Short boat hops between sharks, sea lions and marine iguanas, a white-sand beach, and a swim in Las Grietas, the deep crack in the lava where fresh and salt water meet.",
        es: "Lo mejor de Puerto Ayora en medio día. Trayectos cortos en bote entre tiburones, lobos marinos e iguanas marinas, una playa de arena blanca y un baño en Las Grietas, la grieta profunda en la lava donde se juntan el agua dulce y la salada."
      },
      highlights: [
        { en: "Snorkeling in the bay with sea lions and colorful fish", es: "Snorkel en la bahía con lobos marinos y peces de colores" },
        { en: "Las Grietas: crystal-clear water between two rock walls", es: "Las Grietas: agua cristalina entre dos paredes de roca" },
        { en: "White-tip sharks seen from above, resting in their channel", es: "Tiburones de punta blanca vistos desde arriba, descansando en su canal" },
        { en: "Germans Beach (Playa de los Alemanes)", es: "Playa de los Alemanes" },
        { en: "Marine iguanas, boobies and lava herons", es: "Iguanas marinas, piqueros y garzas de lava" }
      ],
      agenda: [
        { title: { en: "Boat from the Puerto Ayora pier", es: "Bote desde el muelle de Puerto Ayora" }, body: { en: "We cross the bay along the cliffs, looking for blue-footed boobies and herons.", es: "Cruzamos la bahía junto a los acantilados buscando piqueros de patas azules y garzas." } },
        { title: { en: "Snorkeling in the bay", es: "Snorkel en la bahía" }, body: { en: "About 10 minutes from the port: sea lions, turtles and reef fish in shallow water.", es: "A unos 10 minutos del puerto: lobos marinos, tortugas y peces de arrecife en agua poco profunda." } },
        { title: { en: "Shark channel & lava trail", es: "Canal de los tiburones y sendero de lava" }, body: { en: "Short walk to the viewpoint over the channel where white-tip sharks rest, among marine iguanas and red crabs.", es: "Caminata corta al mirador del canal donde descansan los tiburones de punta blanca, entre iguanas marinas y cangrejos rojos." } },
        { title: { en: "Germans Beach & Las Grietas", es: "Playa de los Alemanes y Las Grietas" }, body: { en: "A calm beach and an easy trail to Las Grietas, to swim and snorkel between the rock walls.", es: "Una playa tranquila y un sendero fácil hasta Las Grietas, para nadar y hacer snorkel entre las paredes de roca." } },
        { title: { en: "Return to the pier", es: "Regreso al muelle" }, body: { en: "A few minutes by boat back to town. The order of the stops depends on the tide.", es: "Pocos minutos en bote de vuelta al pueblo. El orden de las paradas depende de la marea." } }
      ],
      included: [
        { en: "Boat tour of the bay", es: "Recorrido en bote por la bahía" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Half day · about 3–4 hours", es: "Medio día · 3–4 horas aprox." },
        group: { en: "Small groups · family friendly", es: "Grupos pequeños · apto para familias" },
        level: { en: "Easy — short walks and calm water", es: "Fácil — caminatas cortas y agua calma" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    "sz-highlands": {
      gallery: ["assets/img/tours/parte-alta-santa-cruz.jpg"],
      intro: {
        en: "The green side of Santa Cruz. Twenty minutes from the coast the weather cools down and giant tortoises walk free among ponds and grass. You will also go underground, through a tunnel made by a river of lava.",
        es: "El lado verde de Santa Cruz. A veinte minutos de la costa el clima refresca y las tortugas gigantes caminan libres entre lagunas y pasto. También bajas a un túnel que dejó un río de lava."
      },
      highlights: [
        { en: "Giant tortoises in the wild, up to 250 kg", es: "Tortugas gigantes en libertad, de hasta 250 kg" },
        { en: "Walk inside a lava tunnel tall enough to stand in", es: "Caminata dentro de un túnel de lava donde entras de pie" },
        { en: "Los Gemelos, two huge craters formed when the ground collapsed", es: "Los Gemelos, dos cráteres enormes que se formaron al hundirse el suelo" },
        { en: "Scalesia forest, home to Darwin's finches", es: "Bosque de Scalesia, hogar de los pinzones de Darwin" }
      ],
      agenda: [
        { title: { en: "Up to the highlands", es: "Subida a la parte alta" }, body: { en: "About 20–30 minutes by road from Puerto Ayora, watching the landscape go from dry to green.", es: "Unos 20–30 minutos por carretera desde Puerto Ayora, viendo cómo el paisaje pasa de seco a verde." } },
        { title: { en: "Giant tortoises at El Chato", es: "Tortugas gigantes en El Chato" }, body: { en: "Guided walk through the reserve. The tortoises eat, rest and cool off in the ponds; we keep 2 meters away and use no flash.", es: "Caminata guiada por la reserva. Las tortugas comen, descansan y se refrescan en las lagunas; guardamos 2 metros de distancia y no usamos flash." } },
        { title: { en: "Lava tunnels", es: "Túneles de lava" }, body: { en: "We go down into a lit tunnel. The floor can be damp, so closed shoes are best.", es: "Bajamos a un túnel iluminado. El piso puede estar húmedo: mejor zapatos cerrados." } },
        { title: { en: "Los Gemelos & return", es: "Los Gemelos y regreso" }, body: { en: "Short trail around the rim of the twin craters through the Scalesia forest, then back to Puerto Ayora.", es: "Sendero corto por el borde de los cráteres gemelos entre el bosque de Scalesia, y regreso a Puerto Ayora." } }
      ],
      included: [
        { en: "Round-trip land transport", es: "Transporte terrestre ida y vuelta" },
        { en: "Local guide", es: "Guía local" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Half day · about 3–4 hours", es: "Medio día · 3–4 horas aprox." },
        group: { en: "Small groups · family friendly", es: "Grupos pequeños · apto para familias" },
        level: { en: "Easy — light walking", es: "Fácil — caminata ligera" },
        start: { en: "Puerto Ayora, Santa Cruz", es: "Puerto Ayora, Santa Cruz" }
      }
    },

    "sierra-negra": {
      gallery: ["assets/img/tours/sierra-negra.jpg"],
      intro: {
        en: "Walk along the rim of an active volcano. Sierra Negra last erupted in 2018, and its caldera — a black lava plain around 10 km across — is the largest in the Galápagos. The trail continues to Volcán Chico, with fumaroles and lava in red, yellow and black.",
        es: "Camina por el borde de un volcán activo. El Sierra Negra hizo erupción por última vez en 2018, y su caldera — una planicie de lava negra de unos 10 km — es la más grande de Galápagos. El sendero sigue hasta Volcán Chico, con fumarolas y lava roja, amarilla y negra."
      },
      highlights: [
        { en: "Viewpoint over the giant Sierra Negra caldera", es: "Mirador sobre la caldera gigante del Sierra Negra" },
        { en: "Volcán Chico: lava fields, colors and fumaroles", es: "Volcán Chico: campos de lava, colores y fumarolas" },
        { en: "On a clear day, views of Fernandina and northern Isabela", es: "En día despejado, vista a Fernandina y al norte de Isabela" },
        { en: "Finches and highland plants along the way", es: "Pinzones y plantas de altura en el camino" }
      ],
      agenda: [
        { title: { en: "Early start from Puerto Villamil", es: "Salida temprano de Puerto Villamil" }, body: { en: "Between 30 and 45 minutes by road to the start of the trail. Wear closed shoes and bring a rain jacket, sunscreen and plenty of water.", es: "Entre 30 y 45 minutos por carretera hasta el inicio del sendero. Lleva zapatos cerrados, chompa de lluvia, protector solar y bastante agua." } },
        { title: { en: "Walk to the caldera", es: "Caminata a la caldera" }, body: { en: "Gentle climb, often through mist, up to the rim. The view opens over a crater you cannot see the end of.", es: "Subida suave, muchas veces entre neblina, hasta el borde. La vista se abre sobre un cráter que parece no tener fin." } },
        { title: { en: "Volcán Chico", es: "Volcán Chico" }, body: { en: "The green disappears and you walk on lava, past small cones and warm steam vents. Lunch on the trail with the view.", es: "El verde desaparece y caminas sobre lava, entre conos pequeños y salidas de vapor caliente. Almuerzo en el sendero con la vista." } },
        { title: { en: "Return", es: "Regreso" }, body: { en: "Back along the same trail and by road to Puerto Villamil in the early afternoon.", es: "Volvemos por el mismo sendero y por carretera a Puerto Villamil al inicio de la tarde." } }
      ],
      included: [
        { en: "Round-trip land transport", es: "Transporte terrestre ida y vuelta" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Box lunch, snacks & water", es: "Almuerzo para llevar, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "About 5–7 hours", es: "5–7 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Moderate to demanding — about 16 km round trip", es: "Moderado a exigente — unos 16 km ida y vuelta" },
        start: { en: "Puerto Villamil, Isabela", es: "Puerto Villamil, Isabela" }
      }
    },

    tuneles: {
      gallery: ["assets/img/tours/tuneles.jpg"],
      intro: {
        en: "A maze of lava arches and bridges above and below the water. It formed when lava reached the sea and collapsed, leaving calm, clear pools where turtles, sharks and seahorses hide. It is the snorkel everyone talks about in Isabela.",
        es: "Un laberinto de arcos y puentes de lava, por encima y por debajo del agua. Se formó cuando la lava llegó al mar y se hundió, dejando piscinas calmas y claras donde se esconden tortugas, tiburones y caballitos de mar. Es el snorkel del que todos hablan en Isabela."
      },
      highlights: [
        { en: "Seahorses holding on to the mangrove roots", es: "Caballitos de mar agarrados a las raíces del mangle" },
        { en: "White-tip reef sharks resting under the lava ledges", es: "Tiburones de punta blanca descansando bajo las cornisas de lava" },
        { en: "Big sea turtles, rays and, with luck, penguins", es: "Tortugas grandes, rayas y, con suerte, pingüinos" },
        { en: "Walk over the lava bridges beside blue-footed boobies", es: "Caminata sobre los puentes de lava junto a piqueros de patas azules" }
      ],
      agenda: [
        { title: { en: "Crossing to Cabo Rosa", es: "Navegación a Cabo Rosa" }, body: { en: "About 45 minutes to an hour by boat along Isabela's south coast. The ride can be bumpy; if you get seasick, take your tablet beforehand.", es: "De 45 minutos a una hora en bote por la costa sur de Isabela. El trayecto puede moverse; si te mareas, toma tu pastilla antes." } },
        { title: { en: "Snorkeling at El Finado", es: "Snorkel en El Finado" }, body: { en: "Shallow, sheltered water to look for seahorses, turtles, rays and reef sharks with your guide.", es: "Agua poco profunda y protegida para buscar caballitos de mar, tortugas, rayas y tiburones de arrecife con tu guía." } },
        { title: { en: "The lava tunnels", es: "Los túneles de lava" }, body: { en: "The boat weaves between the arches and we walk on the bridges, with boobies nesting next to the path.", es: "El bote pasa entre los arcos y caminamos sobre los puentes, con piqueros anidando junto al paso." } },
        { title: { en: "Lunch & return", es: "Almuerzo y regreso" }, body: { en: "Lunch on board and back to Puerto Villamil. The entrance depends on the waves, so the captain decides the order of the stops.", es: "Almuerzo a bordo y regreso a Puerto Villamil. La entrada depende de las olas, así que el capitán decide el orden de las paradas." } }
      ],
      included: [
        { en: "Boat crossing", es: "Navegación en bote" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Lunch, snacks & water on board", es: "Almuerzo, snacks y agua a bordo" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "About 5–6 hours", es: "5–6 horas aprox." },
        group: { en: "Small groups", es: "Grupos pequeños" },
        level: { en: "Moderate — boat ride and snorkeling", es: "Moderado — navegación y snorkel" },
        start: { en: "Puerto Villamil, Isabela", es: "Puerto Villamil, Isabela" }
      }
    },

    tintoreras: {
      gallery: ["assets/img/tours/tintoreras.jpg","assets/img/days/puerto-villamil.jpg"],
      intro: {
        en: "A group of small lava islets ten minutes from Puerto Villamil, named after the white-tip sharks — tintoreras — that rest in their channels. In a short time you see penguins, marine iguanas, sea lions and sharks, and then get in the water with them.",
        es: "Un grupo de islotes de lava a diez minutos de Puerto Villamil, con el nombre de los tiburones de punta blanca — tintoreras — que descansan en sus canales. En poco tiempo ves pingüinos, iguanas marinas, lobos marinos y tiburones, y luego entras al agua con ellos."
      },
      highlights: [
        { en: "Lava channel where white-tip sharks rest", es: "Canal de lava donde descansan los tiburones de punta blanca" },
        { en: "One of Isabela's main marine iguana nesting areas", es: "Zona de anidación de iguanas marinas de Isabela" },
        { en: "Galápagos penguins and blue-footed boobies from the boat", es: "Pingüinos de Galápagos y piqueros de patas azules desde el bote" },
        { en: "Snorkeling with turtles, rays and sea lions", es: "Snorkel con tortugas, rayas y lobos marinos" },
        { en: "Can be combined with the wetlands and the Wall of Tears", es: "Se combina con los humedales y el Muro de las Lágrimas" }
      ],
      agenda: [
        { title: { en: "Boat ride around the bay", es: "Paseo en bote por la bahía" }, body: { en: "About 10 minutes from the Puerto Villamil pier, going slowly along the rocks to look for penguins, boobies and pelicans.", es: "A unos 10 minutos del muelle de Puerto Villamil, despacio junto a las rocas para buscar pingüinos, piqueros y pelícanos." } },
        { title: { en: "Guided walk on the islet", es: "Caminata guiada en el islote" }, body: { en: "Between 35 minutes and an hour on an easy trail over lava and sand, up to the viewpoint over the shark channel.", es: "Entre 35 minutos y una hora por un sendero fácil de lava y arena, hasta el mirador del canal de los tiburones." } },
        { title: { en: "Snorkeling", es: "Snorkel" }, body: { en: "Calm, turquoise water between the islets, with turtles, rays, colorful fish and sometimes a penguin passing by.", es: "Agua calma y turquesa entre los islotes, con tortugas, rayas, peces de colores y a veces un pingüino que pasa." } },
        { title: { en: "Wetlands & Wall of Tears", es: "Humedales y Muro de las Lágrimas" }, body: { en: "The visit pairs well with the flamingo lagoons and the Wall of Tears, the lava-stone wall built by prisoners of the old penal colony. Tell us when you book and we will organize it.", es: "La visita se combina muy bien con las lagunas de flamencos y el Muro de las Lágrimas, la pared de piedra de lava que construyeron los presos de la antigua colonia penal. Dinos al reservar y lo organizamos." } }
      ],
      included: [
        { en: "Boat ride to the islets", es: "Bote a los islotes" },
        { en: "Certified naturalist guide", es: "Guía naturalista certificado" },
        { en: "Snorkel equipment (mask, snorkel & fins)", es: "Equipo de snorkel (máscara, tubo y aletas)" },
        { en: "Lunch, snacks & water", es: "Almuerzo, snacks y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Wetsuit (optional rental)", es: "Traje de neopreno (alquiler opcional)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Half day · about 3–4 hours", es: "Medio día · 3–4 horas aprox." },
        group: { en: "Small groups · family friendly", es: "Grupos pequeños · apto para familias" },
        level: { en: "Easy — short walk and calm water", es: "Fácil — caminata corta y agua calma" },
        start: { en: "Puerto Villamil, Isabela", es: "Puerto Villamil, Isabela" }
      }
    },

    private: {
      gallery: ["assets/img/kicker-day.jpg","assets/img/sea-cave.jpg","assets/img/fishing-c1.jpg"],
      intro: {
        en: "Your own boat, crew and itinerary — built entirely around you. Perfect for families, couples and groups who want the islands at their own pace, with the flexibility to chase the day's best conditions.",
        es: "Tu propio bote, tripulación e itinerario — armado completamente a tu medida. Perfecto para familias, parejas y grupos que quieren las islas a su ritmo, con la flexibilidad de buscar las mejores condiciones del día."
      },
      highlights: [
        { en: "Private boat & crew, just for your group", es: "Bote y tripulación privados, solo para tu grupo" },
        { en: "Fully custom route & departure time", es: "Ruta y hora de salida totalmente personalizadas" },
        { en: "Mix snorkeling, beaches, wildlife & fishing", es: "Combina snorkel, playas, fauna y pesca" },
        { en: "Ideal for families & special occasions", es: "Ideal para familias y ocasiones especiales" }
      ],
      agenda: [
        { title: { en: "We plan it together", es: "Lo planeamos juntos" }, body: { en: "Tell us who's coming and what you'd love to see — we design the perfect day around your group.", es: "Cuéntanos quiénes vienen y qué te encantaría ver — diseñamos el día perfecto para tu grupo." } },
        { title: { en: "Your day, your pace", es: "Tu día, tu ritmo" }, body: { en: "Snorkel spots, hidden beaches, wildlife and optional fishing — as relaxed or packed as you like.", es: "Sitios de snorkel, playas escondidas, fauna y pesca opcional — tan relajado o lleno como quieras." } }
      ],
      included: [
        { en: "Private boat, captain & crew", es: "Bote, capitán y tripulación privados" },
        { en: "Local certified guide", es: "Guía local certificado" },
        { en: "Snorkel equipment, lunch & water", es: "Equipo de snorkel, almuerzo y agua" }
      ],
      notIncluded: [
        { en: "$200 pp National Park entry fee (cash)", es: "Entrada al Parque Nacional $200 pp (efectivo)" },
        { en: "Gratuities", es: "Propinas" }
      ],
      facts: {
        duration: { en: "Custom · half or full day", es: "Personalizado · medio o día completo" },
        group: { en: "Private — your group only", es: "Privado — solo tu grupo" },
        level: { en: "Any — tailored to you", es: "Cualquiera — a tu medida" },
        start: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" }
      }
    }
  },

  /* ===================== PACKAGES ===================== */
  /* Paquetes (correcciones del owner, 2026-12-17). Cada día puede traer
     "img" (foto real del lugar; solo cuando la foto corresponde a ese
     lugar). "hotels" separa LUX y MEDIA por isla: solo fotos de cuartos y
     entradas, sin nombres ni precios de hotel. */
  packages: {

    p4: {
      gallery: ["assets/img/fishing/01.jpg","assets/img/highlands-hike.jpg","assets/img/school-fish.jpg"],
      intro: {
        en: "Our most-loved trip, the balance of ocean and land that keeps people coming back. Six days on San Cristóbal mixing the island's best snorkeling, a half day of sport fishing, the green highlands and a free day to enjoy the island your way, all hosted by our own family.",
        es: "Nuestro viaje más querido, el equilibrio de mar y tierra que hace volver a la gente. Seis días en San Cristóbal mezclando el mejor snorkel de la isla, medio día de pesca deportiva, las tierras altas y un día libre para disfrutar la isla a tu manera, todo atendido por nuestra familia."
      },
      highlights: [
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "5-hour small-game & bottom fishing, your catch is yours", es: "Pesca chica y profunda de 5 horas, lo que pesques es tuyo" },
        { en: "El Junco crater lake & giant tortoises", es: "Laguna El Junco y tortugas gigantes" },
        { en: "1 free day & 1 dinner on Hook", es: "1 día libre y 1 cena por cuenta de Hook" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, img: "assets/img/days/malecon.jpg", body: { en: "Airport welcome and transfer to your hotel, then the Interpretation Centre, the perfect introduction to the islands' history and nature. Evening stroll on the malecón with the resident sea lions.", es: "Bienvenida en el aeropuerto, traslado a tu hotel y visita al Centro de Interpretación, la introducción perfecta a la historia y la naturaleza de las islas. Paseo al atardecer por el malecón con los lobos marinos del pueblo." } },
        { title: { en: "Day 2 · Kicker Rock or San Cristóbal 360°, your choice", es: "Día 2 · Kicker Rock o Tour 360, tú eliges" }, img: "assets/img/kicker-day.jpg", body: { en: "Full-day snorkel at León Dormido, or the full 360° circuit of the island by boat: hidden bays, cliffs, seabird colonies and a remote beach.", es: "Snorkel de día completo en León Dormido, o el circuito completo 360° de la isla en bote: bahías escondidas, acantilados, colonias de aves y una playa remota." } },
        { title: { en: "Day 3 · Highlands & El Junco", es: "Día 3 · Tierras altas y El Junco" }, img: "assets/img/days/el-junco.jpg", body: { en: "Crater lake walk, giant tortoise breeding centre and Puerto Chino beach. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Caminata por la laguna del cráter, centro de crianza de tortugas gigantes y playa Puerto Chino. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 4 · Sport fishing, small-game & bottom (5 hours)", es: "Día 4 · Pesca deportiva, chica y profunda (5 horas)" }, img: "assets/img/fishing/04.jpg", body: { en: "Head out with a local captain for Mahi Mahi, Wahoo and Tuna. Your catch is yours to keep. No Marlin on the 5-hour trips: Marlin is only on the 8-hour full day, always catch & release. Pilsener beers included (18–24 depending on group size).", es: "Sal con un capitán local por Mahi Mahi, Wahoo y Atún. Lo que pesques es tuyo. En las salidas de 5 horas no hay Marlín: el Marlín es solo en el día completo de 8 horas, siempre con captura y liberación. Cervezas Pilsener incluidas (18 a 24 según el número de personas)." } },
        { title: { en: "Day 5 · Free day in San Cristóbal", es: "Día 5 · Día libre en San Cristóbal" }, img: "assets/img/days/loberia.jpg", body: { en: "A day at your own pace: walk into town, swim at La Lobería beach with the sea lions, rest at Playa Mann, whatever you feel like.", es: "Un día a tu ritmo: recorrido por el centro, baño en la playa La Lobería con los lobos marinos, descanso en Playa Mann, lo que desees." } },
        { title: { en: "Day 6 · Departure", es: "Día 6 · Salida" }, body: { en: "Breakfast and a free morning before your transfer to the airport. Flights leave early, so the last day carries no boat tour.", es: "Desayuno y mañana libre antes del traslado al aeropuerto. Los vuelos salen temprano, por eso el último día no lleva tour en bote." } }
      ],
      included: [
        { en: "5 nights in a LUX or MID-RANGE hotel", es: "5 noches en hotel LUX o MEDIA" },
        { en: "Breakfast every day, and lunch on the tours", es: "Desayuno todos los días, y almuerzo en los tours" },
        { en: "1 dinner on Hook (food & regular drinks, no alcohol)", es: "1 cena por cuenta de Hook (comida y bebidas regulares, sin alcohol)" },
        { en: "Interpretation Centre, Kicker Rock or 360°, and highlands tours", es: "Tours Centro de Interpretación, Kicker Rock o 360°, y tierras altas" },
        { en: "5-hour fishing trip (small-game & bottom), with Pilsener beers", es: "Salida de pesca de 5 horas (chica y profunda), con cervezas Pilsener" },
        { en: "Local certified naturalist guide", es: "Guía naturalista local certificado" },
        { en: "All transfers & airport pickup", es: "Todos los traslados y recogida en aeropuerto" }
      ],
      notIncluded: [
        { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
        { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
        { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
        { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" },
        { en: "International flights, travel insurance & gratuities", es: "Vuelos internacionales, seguro de viaje y propinas" }
      ],
      hotels: {
        lux: [ { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-02.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-05.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-06.jpg"] } ],
        media: [ { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/media/san-cristobal-media-02.jpg"] } ]
      },
      facts: {
        length: { en: "6 days / 5 nights", es: "6 días / 5 noches" },
        group: { en: "Min 2 guests · small groups", es: "Mín 2 viajeros · grupos pequeños" },
        base: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" },
        style: { en: "Ocean & land · most popular", es: "Mar y tierra · el más popular" }
      }
    },

    p7: {
      gallery: ["assets/img/sea-cave.jpg","assets/img/sealion-underwater.jpg","assets/img/fishing-release.jpg"],
      intro: {
        en: "The full enchanted-isles immersion. Eight days to go deep into San Cristóbal: Kicker Rock or the 360°, diving or fishing, Isla Lobos, the highlands, a full day of Marlin fishing and a free day at your own pace, all handled by our crew end to end.",
        es: "La inmersión completa en las islas encantadas. Ocho días para adentrarte en San Cristóbal: Kicker Rock o el 360°, buceo o pesca, Isla Lobos, las tierras altas, un día completo de pesca de Marlín y un día libre a tu ritmo, todo a cargo de nuestra tripulación."
      },
      highlights: [
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "Diving or half-day fishing", es: "Buceo o medio día de pesca" },
        { en: "Isla Lobos & beach", es: "Isla Lobos y playa" },
        { en: "Full-day (8 hrs) Marlin fishing · catch & release", es: "Pesca de Marlín, día completo (8 h) · captura y liberación" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, img: "assets/img/days/malecon.jpg", body: { en: "Airport welcome, transfer to your hotel and the Interpretation Centre, the perfect introduction to the islands. Easy first evening in town.", es: "Bienvenida en el aeropuerto, traslado al hotel y Centro de Interpretación, la introducción perfecta a las islas. Primera noche tranquila en el pueblo." } },
        { title: { en: "Day 2 · Kicker Rock or San Cristóbal 360°, your choice", es: "Día 2 · Kicker Rock o Tour 360, tú eliges" }, img: "assets/img/kicker-sunrise.jpg", body: { en: "Full-day snorkel at León Dormido with a beach stop, or the full 360° circuit of the island by boat.", es: "Snorkel de día completo en León Dormido con parada en playa, o el circuito completo 360° de la isla en bote." } },
        { title: { en: "Day 3 · Diving or half-day fishing, your choice", es: "Día 3 · Buceo o medio día de pesca, tú eliges" }, img: "assets/img/fishing/06.jpg", body: { en: "Dive the island's reefs, or head out for a half day of small-game and bottom fishing (no Marlin on the short trip; what you catch is yours). Pilsener beers included on fishing days.", es: "Bucea en los arrecifes de la isla o sal a medio día de pesca chica y profunda (sin Marlín en la salida corta; lo que pesques es tuyo). Cervezas Pilsener incluidas en días de pesca." } },
        { title: { en: "Day 4 · Highlands & El Junco", es: "Día 4 · Tierras altas y El Junco" }, img: "assets/img/days/el-junco.jpg", body: { en: "Crater lake, giant tortoises and Puerto Chino beach. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Laguna del cráter, tortugas gigantes y playa Puerto Chino. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 5 · Isla Lobos & beach", es: "Día 5 · Isla Lobos y playa" }, img: "assets/img/days/isla-lobos.jpg", body: { en: "A short boat ride to Isla Lobos: walk among sea lion colonies and frigatebirds, snorkel with sea lions and turtles, and finish on the beach.", es: "Bote corto a Isla Lobos: camina entre colonias de lobos marinos y fragatas, haz snorkel con lobos marinos y tortugas, y cierra el día en la playa." } },
        { title: { en: "Day 6 · Full-day Marlin fishing (8 hours)", es: "Día 6 · Pesca de Marlín, día completo (8 horas)" }, img: "assets/img/fishing-marlin.jpg", body: { en: "A full 8-hour day offshore with a local captain going for Marlin (black, blue and striped), always catch & release, with small-game fishing between runs: Mahi Mahi, Wahoo and Tuna. Marlin season November–June. Pilsener beers included (18–24 depending on group size).", es: "Un día completo de 8 horas mar adentro con capitán local en busca de Marlín (negro, azul y rayado), siempre con captura y liberación, con pesca chica entre corrida y corrida: Mahi Mahi, Wahoo y Atún. Temporada de Marlín noviembre–junio. Cervezas Pilsener incluidas (18 a 24 según el número de personas)." } },
        { title: { en: "Day 7 · Free day in San Cristóbal", es: "Día 7 · Día libre en San Cristóbal" }, img: "assets/img/days/loberia.jpg", body: { en: "A day at your own pace: walk into town, swim at La Lobería, rest at Playa Mann, whatever you feel like.", es: "Un día a tu ritmo: recorrido por el centro, baño en La Lobería, descanso en Playa Mann, lo que desees." } },
        { title: { en: "Day 8 · Departure", es: "Día 8 · Salida" }, body: { en: "Breakfast and a free morning before your transfer to the airport. Flights leave early, so the last day carries no boat tour.", es: "Desayuno y mañana libre antes del traslado al aeropuerto. Los vuelos salen temprano, por eso el último día no lleva tour en bote." } }
      ],
      included: [
        { en: "7 nights in a LUX or MID-RANGE hotel", es: "7 noches en hotel LUX o MEDIA" },
        { en: "Breakfast every day, and lunch on the tours", es: "Desayuno todos los días, y almuerzo en los tours" },
        { en: "1 dinner on Hook (food & regular drinks, no alcohol)", es: "1 cena por cuenta de Hook (comida y bebidas regulares, sin alcohol)" },
        { en: "Interpretation Centre, Kicker Rock or 360°, Isla Lobos and highlands tours", es: "Tours Centro de Interpretación, Kicker Rock o 360°, Isla Lobos y tierras altas" },
        { en: "Diving or half-day fishing", es: "Buceo o medio día de pesca" },
        { en: "Full day (8 hrs) of Marlin fishing, with Pilsener beers", es: "Pesca de Marlín de día completo (8 h), con cervezas Pilsener" },
        { en: "Local certified naturalist guide", es: "Guía naturalista local certificado" },
        { en: "All transfers & airport pickup", es: "Todos los traslados y recogida en aeropuerto" }
      ],
      notIncluded: [
        { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
        { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
        { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
        { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" },
        { en: "International flights, travel insurance & gratuities", es: "Vuelos internacionales, seguro de viaje y propinas" }
      ],
      hotels: {
        lux: [ { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-03.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-04.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-08.jpg"] } ],
        media: [ { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/media/san-cristobal-media-03.jpg"] } ]
      },
      facts: {
        length: { en: "8 days / 7 nights", es: "8 días / 7 noches" },
        group: { en: "Min 2 guests · small groups", es: "Mín 2 viajeros · grupos pequeños" },
        base: { en: "Puerto Baquerizo Moreno", es: "Puerto Baquerizo Moreno" },
        style: { en: "Full immersion · adventurous", es: "Inmersión completa · aventurero" }
      }
    },

    p8sc: {
      gallery: ["assets/img/sealion-beach.jpg","assets/img/bartolome-onboard.jpg","assets/img/lagoon.jpg"],
      intro: {
        en: "Two of the archipelago's most iconic islands in one journey. Start in Santa Cruz, with Tortuga Bay, the Charles Darwin Station and a boat day to Bartolomé or North Seymour, then ferry to San Cristóbal for Isla Lobos, Kicker Rock or the 360° tour, and the El Junco highlands. Two dinners on Hook, one on each island.",
        es: "Dos de las islas más icónicas del archipiélago en un solo viaje. Empieza en Santa Cruz, con Tortuga Bay, la Estación Charles Darwin y un día de bote a Bartolomé o Seymour Norte, y luego cruza en ferry a San Cristóbal para Isla Lobos, Kicker Rock o el Tour 360, y las tierras altas de El Junco. Dos cenas por cuenta de Hook, una en cada isla."
      },
      highlights: [
        { en: "Tortuga Bay & Charles Darwin Research Station", es: "Tortuga Bay y Estación Científica Charles Darwin" },
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o Seymour Norte" },
        { en: "Isla Lobos, and Kicker Rock or the 360° tour", es: "Isla Lobos, y Kicker Rock o Tour 360" },
        { en: "El Junco crater lake & giant tortoises", es: "Laguna El Junco y tortugas gigantes" },
        { en: "2 dinners on Hook, one on each island", es: "2 cenas por cuenta de Hook, una en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · Baltra → Santa Cruz", es: "Día 1 · Baltra → Santa Cruz" }, img: "assets/img/tours/parte-alta-santa-cruz.jpg", body: { en: "Arrive at Baltra, transfer to Puerto Ayora with a stop in the highlands to see wild giant tortoises. Lunch at a tortoise ranch.", es: "Llegada a Baltra, traslado a Puerto Ayora con parada en las tierras altas para ver tortugas gigantes en libertad. Almuerzo en un rancho de tortugas." } },
        { title: { en: "Day 2 · Tortuga Bay & Charles Darwin Station", es: "Día 2 · Tortuga Bay y Estación Charles Darwin" }, img: "assets/img/days/tortuga-bay.jpg", body: { en: "Light hike to Tortuga Bay, one of the most beautiful beaches on Earth, and the Charles Darwin Research Station. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Caminata ligera a Tortuga Bay, una de las playas más bellas del mundo, y la Estación Científica Charles Darwin. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 3 · Bartolomé or North Seymour", es: "Día 3 · Bartolomé o Seymour Norte" }, img: "assets/img/bartolome-pinnacle.jpg", body: { en: "Full boat day: Bartolomé's volcanic viewpoint and snorkeling (turtles, penguins, reef sharks), or North Seymour's land iguanas, frigatebirds and blue-footed boobies.", es: "Día completo de bote: el mirador volcánico de Bartolomé y snorkel (tortugas, pingüinos, tiburones de arrecife), o las iguanas terrestres, fragatas y piqueros de patas azules de Seymour Norte." } },
        { title: { en: "Day 4 · Santa Cruz → San Cristóbal", es: "Día 4 · Santa Cruz → San Cristóbal" }, img: "assets/img/days/malecon.jpg", body: { en: "Morning ferry to Puerto Baquerizo Moreno, the capital of happiness. On arrival, the Interpretation Centre, the perfect introduction to the island.", es: "Ferry matinal a Puerto Baquerizo Moreno, la capital de la felicidad. Al llegar, el Centro de Interpretación, la introducción perfecta a la isla." } },
        { title: { en: "Day 5 · Isla Lobos & beach", es: "Día 5 · Isla Lobos y playa" }, img: "assets/img/days/isla-lobos.jpg", body: { en: "A short boat ride to Isla Lobos, walking among sea lion colonies and frigatebirds, snorkeling with sea lions and turtles, and beach time.", es: "Bote corto a Isla Lobos, caminata entre colonias de lobos marinos y fragatas, snorkel con lobos marinos y tortugas, y tiempo de playa." } },
        { title: { en: "Day 6 · Kicker Rock or San Cristóbal 360°, your choice", es: "Día 6 · Kicker Rock o Tour 360, tú eliges" }, img: "assets/img/mosaic/kicker-shark-cine.jpg", body: { en: "Snorkel the legendary channel between two towering monoliths, with hammerheads, sharks, turtles and rays, or take the full 360° circuit of the island.", es: "Snorkel en el legendario canal entre dos monolitos gigantes, con tiburones martillo, tortugas y rayas, o el circuito completo 360° de la isla." } },
        { title: { en: "Day 7 · Highlands & El Junco", es: "Día 7 · Tierras altas y El Junco" }, img: "assets/img/days/el-junco.jpg", body: { en: "El Junco crater lake, the giant tortoise breeding centre and a swim at a white-sand beach. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Laguna del cráter El Junco, el centro de crianza de tortugas gigantes y un baño en una playa de arena blanca. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 8 · Free day in San Cristóbal", es: "Día 8 · Día libre en San Cristóbal" }, img: "assets/img/days/loberia.jpg", body: { en: "A day at your own pace: walk into town, swim at La Lobería, rest at Playa Mann, whatever you feel like.", es: "Un día a tu ritmo: recorrido por el centro, baño en La Lobería, descanso en Playa Mann, lo que desees." } },
        { title: { en: "Day 9 · Departure", es: "Día 9 · Salida" }, body: { en: "A last free morning in Puerto Baquerizo Moreno before your transfer to the airport. Flights leave early, so the last day carries no boat tour.", es: "Una última mañana libre en Puerto Baquerizo Moreno antes de tu traslado al aeropuerto. Los vuelos salen temprano, por eso el último día no lleva tour en bote." } }
      ],
      included: [
        { en: "8 nights in LUX or MID-RANGE hotels", es: "8 noches en hoteles LUX o MEDIA" },
        { en: "Breakfast every day, and lunch on the tours", es: "Desayuno todos los días, y almuerzo en los tours" },
        { en: "2 dinners on Hook, one on each island (no alcohol)", es: "2 cenas por cuenta de Hook, una en cada isla (sin alcohol)" },
        { en: "All excursions in the itinerary", es: "Todas las excursiones del itinerario" },
        { en: "Galápagos National Park naturalist guide", es: "Guía naturalista del Parque Nacional Galápagos" },
        { en: "Inter-island ferry (Santa Cruz ↔ San Cristóbal)", es: "Ferry inter-islas (Santa Cruz ↔ San Cristóbal)" },
        { en: "Baltra & San Cristóbal airport transfers", es: "Traslados a aeropuertos de Baltra y San Cristóbal" }
      ],
      notIncluded: [
        { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
        { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
        { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
        { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" },
        { en: "International flights, travel insurance & gratuities", es: "Vuelos internacionales, seguro de viaje y propinas" },
        { en: "Flights between islands (optional: local airline for an additional fee)", es: "Vuelos entre islas (opcional: aerolínea local con tarifa adicional)" }
      ],
      hotels: {
        lux: [
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/lux/santa-cruz-lux-01.jpg","assets/img/hoteles/santa-cruz/lux/santa-cruz-lux-02.jpg"] },
          { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-07.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-10.jpg"] }
        ],
        media: [
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/media/santa-cruz-media-01.jpg"] },
          { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/media/san-cristobal-media-02.jpg"] }
        ]
      },
      facts: {
        length: { en: "9 days / 8 nights", es: "9 días / 8 noches" },
        group: { en: "Min 2 guests · small groups", es: "Mín 2 viajeros · grupos pequeños" },
        base: { en: "Santa Cruz & San Cristóbal", es: "Santa Cruz y San Cristóbal" },
        style: { en: "Island hopper · land-based", es: "Island hopper · en tierra" }
      }
    },

    p8is: {
      gallery: ["assets/img/bartolome-penguins.jpg","assets/img/sealion-blacksand.jpg","assets/img/hammerheads.jpg"],
      intro: {
        en: "The two most rewarding islands for landscapes and wildlife. Begin in Santa Cruz with Tortuga Bay and the Charles Darwin Station, then ferry to Isabela, the wild volcanic giant of the archipelago, to climb Sierra Negra and snorkel the islets of Las Tintoreras. Two dinners on Hook, one on each island.",
        es: "Las dos islas más gratificantes por sus paisajes y fauna. Empieza en Santa Cruz con Tortuga Bay y la Estación Charles Darwin, luego cruza en ferry a Isabela, el gigante volcánico y salvaje del archipiélago, para subir el Sierra Negra y hacer snorkel en los islotes de Las Tintoreras. Dos cenas por cuenta de Hook, una en cada isla."
      },
      highlights: [
        { en: "Tortuga Bay & Charles Darwin Station", es: "Tortuga Bay y Estación Charles Darwin" },
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o Seymour Norte" },
        { en: "Sierra Negra, the 2nd-largest crater on Earth", es: "Sierra Negra, el 2º cráter más grande del planeta" },
        { en: "Snorkel Las Tintoreras with sharks & penguins", es: "Snorkel en Las Tintoreras con tiburones y pingüinos" },
        { en: "2 dinners on Hook, one on each island", es: "2 cenas por cuenta de Hook, una en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · Baltra → Santa Cruz", es: "Día 1 · Baltra → Santa Cruz" }, img: "assets/img/tours/parte-alta-santa-cruz.jpg", body: { en: "Arrive at Baltra, transfer to Puerto Ayora with a highlands stop for wild giant tortoises. Lunch at a tortoise ranch.", es: "Llegada a Baltra, traslado a Puerto Ayora con parada en las tierras altas para ver tortugas gigantes. Almuerzo en un rancho de tortugas." } },
        { title: { en: "Day 2 · Tortuga Bay & Charles Darwin Station", es: "Día 2 · Tortuga Bay y Estación Charles Darwin" }, img: "assets/img/days/tortuga-bay.jpg", body: { en: "Light hike to Tortuga Bay and a visit to the Charles Darwin Research Station. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Caminata ligera a Tortuga Bay y visita a la Estación Científica Charles Darwin. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 3 · Bartolomé or North Seymour", es: "Día 3 · Bartolomé o Seymour Norte" }, img: "assets/img/bartolome-landscape.jpg", body: { en: "Full boat day to Bartolomé's volcanic viewpoint and snorkeling, or North Seymour's iguanas, frigatebirds and boobies.", es: "Día completo de bote al mirador volcánico de Bartolomé y snorkel, o las iguanas, fragatas y piqueros de Seymour Norte." } },
        { title: { en: "Day 4 · Santa Cruz → Isabela", es: "Día 4 · Santa Cruz → Isabela" }, body: { en: "Morning ferry to Puerto Villamil. Afternoon: the tortoise centre or a bike ride to El Muro de las Lágrimas (the Wall of Tears).", es: "Ferry matinal a Puerto Villamil. Tarde: el centro de tortugas o una ruta en bici a El Muro de las Lágrimas." } },
        { title: { en: "Day 5 · Isabela: lava landscapes & snorkel", es: "Día 5 · Isabela: paisajes de lava y snorkel" }, img: "assets/img/sealion-underwater.jpg", body: { en: "Light hike through dramatic volcanic rock formations and snorkeling with sharks, sea lions and turtles.", es: "Caminata ligera por espectaculares formaciones de roca volcánica y snorkel con tiburones, lobos marinos y tortugas." } },
        { title: { en: "Day 6 · Sierra Negra volcano", es: "Día 6 · Volcán Sierra Negra" }, img: "assets/img/tours/sierra-negra.jpg", body: { en: "Hike (or horseback ride) up Sierra Negra, at 1,124 m with a 10 km crater, the second-largest volcanic crater in the world.", es: "Caminata (o cabalgata) al Sierra Negra, a 1.124 m y con un cráter de 10 km, el segundo cráter volcánico más grande del mundo." } },
        { title: { en: "Day 7 · Las Tintoreras", es: "Día 7 · Las Tintoreras" }, img: "assets/img/tours/tintoreras.jpg", body: { en: "Explore the Las Tintoreras islets: sea lion and penguin colonies, and snorkeling with white-tip reef sharks and turtles. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Explora los islotes de Las Tintoreras: colonias de lobos marinos y pingüinos, y snorkel con tiburones de punta blanca y tortugas. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 8 · Free day in Isabela", es: "Día 8 · Día libre en Isabela" }, img: "assets/img/days/puerto-villamil.jpg", body: { en: "A day at your own pace in Puerto Villamil: the beach, the flamingo lagoon, the wetlands boardwalk, whatever you feel like.", es: "Un día a tu ritmo en Puerto Villamil: la playa, la laguna de flamencos, el sendero de los humedales, lo que desees." } },
        { title: { en: "Day 9 · Isabela → Baltra, departure", es: "Día 9 · Isabela → Baltra, salida" }, body: { en: "Early transfer back across Santa Cruz to Baltra airport for your onward flight.", es: "Traslado temprano de regreso por Santa Cruz hasta el aeropuerto de Baltra para tu vuelo de salida." } }
      ],
      included: [
        { en: "8 nights in LUX or MID-RANGE hotels", es: "8 noches en hoteles LUX o MEDIA" },
        { en: "Breakfast every day, and lunch on the tours", es: "Desayuno todos los días, y almuerzo en los tours" },
        { en: "2 dinners on Hook, one on each island (no alcohol)", es: "2 cenas por cuenta de Hook, una en cada isla (sin alcohol)" },
        { en: "All excursions in the itinerary", es: "Todas las excursiones del itinerario" },
        { en: "Galápagos National Park naturalist guide", es: "Guía naturalista del Parque Nacional Galápagos" },
        { en: "2 inter-island ferries (Santa Cruz ↔ Isabela)", es: "2 ferries inter-islas (Santa Cruz ↔ Isabela)" },
        { en: "Baltra airport & all land transfers", es: "Aeropuerto de Baltra y todos los traslados" }
      ],
      notIncluded: [
        { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
        { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
        { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
        { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" },
        { en: "International flights, travel insurance & gratuities", es: "Vuelos internacionales, seguro de viaje y propinas" },
        { en: "Flights between islands (optional: local airline for an additional fee)", es: "Vuelos entre islas (opcional: aerolínea local con tarifa adicional)" }
      ],
      hotels: {
        lux: [
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/lux/santa-cruz-lux-03.jpg","assets/img/hoteles/santa-cruz/lux/santa-cruz-lux-04.jpg"] },
          { island: "is", imgs: ["assets/img/hoteles/isabela/lux/isabela-lux-01.jpg","assets/img/hoteles/isabela/lux/isabela-lux-03.jpg"] }
        ],
        media: [
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/media/santa-cruz-media-02.jpg"] },
          { island: "is", imgs: ["assets/img/hoteles/isabela/media/isabela-media-01.jpg"] }
        ]
      },
      facts: {
        length: { en: "9 days / 8 nights", es: "9 días / 8 noches" },
        group: { en: "Min 2 guests · small groups", es: "Mín 2 viajeros · grupos pequeños" },
        base: { en: "Santa Cruz & Isabela", es: "Santa Cruz e Isabela" },
        style: { en: "Island hopper · land-based", es: "Island hopper · en tierra" }
      }
    },

    /* Island Hopping 10 días: itinerario completo del flyer del owner (2026-12-17). */
    p10: {
      gallery: ["assets/img/bartolome-sailboat.jpg","assets/img/fishing-c2.jpg","assets/img/kicker-island.jpg"],
      intro: {
        en: "The full three-island route in ten days: arrive in San Cristóbal, cross to Santa Cruz, finish in Isabela and fly home from Baltra. Kicker Rock, a fishing outing, giant tortoises, Tortuga Bay, Los Túneles and the Sierra Negra volcano, with a dinner on Hook on every island.",
        es: "La ruta completa de tres islas en diez días: llegas a San Cristóbal, cruzas a Santa Cruz, terminas en Isabela y sales por Baltra. Kicker Rock, una salida de pesca, tortugas gigantes, Tortuga Bay, Los Túneles y el volcán Sierra Negra, con una cena por cuenta de Hook en cada isla."
      },
      highlights: [
        { en: "Full 360° Tour of San Cristóbal with lunch on board", es: "Tour 360 completo en San Cristóbal con almuerzo a bordo" },
        { en: "Kicker Rock or the highlands, your choice", es: "Kicker Rock o tierras altas, tú eliges" },
        { en: "Fishing outing, your catch is yours", es: "Salida de pesca, lo que pesques es tuyo" },
        { en: "Giant tortoises, lava tunnels & Tortuga Bay in Santa Cruz", es: "Tortugas gigantes, túneles de lava y Tortuga Bay en Santa Cruz" },
        { en: "Los Túneles, Las Tintoreras & Sierra Negra in Isabela", es: "Los Túneles, Las Tintoreras y Sierra Negra en Isabela" },
        { en: "3 dinners on Hook, one on each island", es: "3 cenas por cuenta de Hook, una en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · San Cristóbal: arrival", es: "Día 1 · San Cristóbal: llegada" }, img: "assets/img/days/malecon.jpg", body: { en: "Airport welcome, hotel and the Interpretation Centre. Afternoon at Playa Mann.", es: "Recepción en el aeropuerto, hotel y Centro de Interpretación. Tarde en Playa Mann." } },
        { title: { en: "Day 2 · San Cristóbal: full 360° Tour", es: "Día 2 · San Cristóbal: Tour 360 completo" }, img: "assets/img/kicker-day.jpg", body: { en: "The full circuit with lunch on board: Kicker Rock, Sardina Bay and Rosa Blanca Bay, sailing past Punta Pitt (no landing, Park regulations).", es: "El circuito completo con almuerzo a bordo: León Dormido, Bahía Sardina y Bahía Rosa Blanca, pasando frente a Punta Pitt (sin desembarco, por regulación del Parque)." } },
        { title: { en: "Day 3 · San Cristóbal: Kicker Rock or the highlands, your choice", es: "Día 3 · San Cristóbal: Kicker Rock o tierras altas, tú eliges" }, img: "assets/img/mosaic/hammerheads-cine.jpg", body: { en: "A full day snorkeling (or diving) at Kicker Rock, or the highlands route: El Junco, the Galapaguera tortoise centre and Puerto Chino beach. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Día completo de snorkel (o buceo) en Kicker Rock, o la ruta de la parte alta: El Junco, la Galapaguera y la playa Puerto Chino. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 4 · Fishing outing + ferry to Santa Cruz", es: "Día 4 · Salida de pesca + ferry a Santa Cruz" }, img: "assets/img/fishing/06.jpg", body: { en: "A morning of small-game and bottom fishing; your catch travels with you or we serve it to you. Pilsener beers included. Ferry to Puerto Ayora and transfer to your hotel.", es: "Mañana de pesca chica y profunda; lo que pesques viaja contigo o te lo servimos. Cervezas Pilsener incluidas. Ferry a Puerto Ayora y traslado a tu hotel." } },
        { title: { en: "Day 5 · Santa Cruz: highlands", es: "Día 5 · Santa Cruz: parte alta" }, img: "assets/img/tours/parte-alta-santa-cruz.jpg", body: { en: "Giant tortoises roaming free at El Chato, lava tunnels and the Los Gemelos craters.", es: "Tortugas gigantes en libertad en El Chato, túneles de lava y los cráteres de Los Gemelos." } },
        { title: { en: "Day 6 · Santa Cruz: Tortuga Bay & Charles Darwin Station", es: "Día 6 · Santa Cruz: Tortuga Bay y Estación Charles Darwin" }, img: "assets/img/days/tortuga-bay.jpg", body: { en: "One of the most beautiful beaches in the archipelago and the centre where giant tortoises are bred. Tonight, dinner is on Hook: food and regular drinks included, no alcohol.", es: "Una de las playas más lindas del archipiélago y el centro donde se crían las tortugas gigantes. Esta noche la cena va por cuenta de Hook: comida y bebidas regulares incluidas, sin alcohol." } },
        { title: { en: "Day 7 · Ferry to Isabela + Las Tintoreras", es: "Día 7 · Ferry a Isabela + Las Tintoreras" }, img: "assets/img/tours/tintoreras.jpg", body: { en: "Arrival in Puerto Villamil, afternoon snorkel at Las Tintoreras (white-tip sharks, penguins, iguanas) and the Concha de Perla lagoon.", es: "Llegada a Puerto Villamil, tarde de snorkel en Las Tintoreras (tiburones de punta blanca, pingüinos, iguanas) y laguna Concha de Perla." } },
        { title: { en: "Day 8 · Isabela: Los Túneles", es: "Día 8 · Isabela: Los Túneles" }, img: "assets/img/tours/tuneles.jpg", body: { en: "The island's most famous snorkel: lava arches underwater, seahorses, turtles and penguins.", es: "El snorkel más famoso de la isla: arcos de lava bajo el agua, caballitos de mar, tortugas y pingüinos." } },
        { title: { en: "Day 9 · Isabela: Sierra Negra volcano or fishing", es: "Día 9 · Isabela: volcán Sierra Negra o pesca" }, img: "assets/img/tours/sierra-negra.jpg", body: { en: "Sierra Negra volcano and the flamingo wetlands, or a fishing day off Isabela. Dinner is on Hook tonight; if you fished, it is your fresh catch, served by us.", es: "Volcán Sierra Negra y humedales de flamencos, o día de pesca frente a Isabela. Esta noche la cena va por cuenta de Hook; si pescaste, es tu pescado fresco, servido por nosotros." } },
        { title: { en: "Day 10 · Free morning & departure", es: "Día 10 · Mañana libre y salida" }, body: { en: "A free morning in Puerto Villamil, ferry back to Santa Cruz and transfer to Baltra airport for your departure flight.", es: "Mañana libre en Puerto Villamil, ferry de vuelta a Santa Cruz y traslado al aeropuerto de Baltra para tu vuelo de salida." } }
      ],
      included: [
        { en: "9 nights in LUX or MID-RANGE hotels", es: "9 noches en hoteles LUX o MEDIA" },
        { en: "Breakfast every day, and lunch on the tours", es: "Desayuno todos los días, y almuerzo en los tours" },
        { en: "3 dinners on Hook, one on each island (no alcohol)", es: "3 cenas por cuenta de Hook, una en cada isla (sin alcohol)" },
        { en: "All excursions in the itinerary", es: "Todas las excursiones del itinerario" },
        { en: "Fishing outing with Pilsener beers", es: "Salida de pesca con cervezas Pilsener" },
        { en: "Galápagos National Park naturalist guide", es: "Guía naturalista del Parque Nacional Galápagos" },
        { en: "Inter-island ferries by boat (San Cristóbal → Santa Cruz → Isabela → Santa Cruz)", es: "Ferries entre islas en lancha (San Cristóbal → Santa Cruz → Isabela → Santa Cruz)" },
        { en: "San Cristóbal & Baltra airport transfers", es: "Traslados a los aeropuertos de San Cristóbal y Baltra" }
      ],
      notIncluded: [
        { en: "$200 pp Galápagos National Park entry fee", es: "Entrada al Parque Nacional Galápagos $200 por persona" },
        { en: "$20 pp Transit Control Card", es: "Tarjeta de tránsito $20 por persona" },
        { en: "Flights to the islands: Quito (UIO) or Guayaquil (GYE) ↔ Galápagos", es: "Pasajes aéreos a las islas: vuelo Quito (UIO) o Guayaquil (GYE) ↔ Galápagos" },
        { en: "Alcoholic beverages (only exception: Pilsener beer on fishing days)", es: "Bebidas alcohólicas (única excepción: cerveza Pilsener en días de pesca)" },
        { en: "International flights, travel insurance & gratuities", es: "Vuelos internacionales, seguro de viaje y propinas" }
      ],
      hotels: {
        lux: [
          { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-01.jpg","assets/img/hoteles/san-cristobal/lux/san-cristobal-lux-09.jpg"] },
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/lux/santa-cruz-lux-05.jpg"] },
          { island: "is", imgs: ["assets/img/hoteles/isabela/lux/isabela-lux-04.jpg","assets/img/hoteles/isabela/lux/isabela-lux-05.jpg"] }
        ],
        media: [
          { island: "sc", imgs: ["assets/img/hoteles/san-cristobal/media/san-cristobal-media-03.jpg"] },
          { island: "sz", imgs: ["assets/img/hoteles/santa-cruz/media/santa-cruz-media-01.jpg"] },
          { island: "is", imgs: ["assets/img/hoteles/isabela/media/isabela-media-02.jpg"] }
        ]
      },
      facts: {
        length: { en: "10 days / 9 nights", es: "10 días / 9 noches" },
        group: { en: "Min 2 guests · small groups", es: "Mín 2 viajeros · grupos pequeños" },
        base: { en: "San Cristóbal, Santa Cruz & Isabela", es: "San Cristóbal, Santa Cruz e Isabela" },
        style: { en: "Island hopping", es: "Island hopping" }
      }
    }
  }
};
