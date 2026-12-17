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
