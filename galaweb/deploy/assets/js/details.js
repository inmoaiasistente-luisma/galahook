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
        en: "Our most-loved trip, the balance of ocean and land that keeps people coming back. Six days on San Cristóbal mixing the island's best snorkeling, a day of fishing with Kicker Rock and Bahía Sardina, and the green highlands, all hosted by our own family.",
        es: "Nuestro viaje más querido, el equilibrio de mar y tierra que hace volver a la gente. Seis días en San Cristóbal mezclando el mejor snorkel de la isla, un día de pesca con Kicker Rock y Bahía Sardina, y las tierras altas, todo atendido por nuestra familia."
      },
      highlights: [
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "Small-game & bottom fishing + Kicker Rock + Bahía Sardina beach", es: "Pesca chica y profunda + Kicker Rock + playa Bahía Sardina" },
        { en: "El Junco crater lake & giant tortoises", es: "Laguna El Junco y tortugas gigantes" },
        { en: "1 dinner on Hook, can be your own catch", es: "1 cena por cuenta de Hook, puede ser con lo que pescaron" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, body: { en: "Airport welcome, transfer to your hotel and a visit to the Interpretation Centre to understand the islands' history and nature.", es: "Bienvenida en el aeropuerto, traslado al hotel y visita al Centro de Interpretación para conocer la historia y la naturaleza de las islas." } },
        { title: { en: "Day 2 · Kicker Rock or San Cristóbal 360°", es: "Día 2 · Kicker Rock o Tour 360" }, img: "assets/img/kicker-day.jpg", body: { en: "Snorkel the legendary channel of León Dormido, or circle the island by boat on the 360° tour.", es: "Snorkel en el legendario canal de León Dormido, o vuelta a la isla en bote con el Tour 360." } },
        { title: { en: "Day 3 · Highlands & El Junco", es: "Día 3 · Tierras altas y El Junco" }, body: { en: "Crater lake walk, giant tortoise breeding centre and Puerto Chino beach.", es: "Caminata por la laguna, centro de crianza de tortugas y playa Puerto Chino." } },
        { title: { en: "Day 4 · Fishing + Kicker Rock + Bahía Sardina", es: "Día 4 · Pesca + Kicker Rock + Bahía Sardina" }, img: "assets/img/fishing/04.jpg", body: { en: "Small-game and bottom fishing with a local captain, snorkel at Kicker Rock and a rest at Bahía Sardina beach. No Marlin on this trip; what you catch is yours, and your dinner on Hook can be your fresh catch. Pilsener beers included (18–24 depending on group size).", es: "Pesca chica y profunda con un capitán local, snorkel en Kicker Rock y descanso en la playa Bahía Sardina. Sin Marlín en este recorrido; lo pescado es tuyo y la cena por cuenta de Hook puede ser con tu pesca fresca. Cervezas Pilsener incluidas (de 18 a 24 según el número de personas)." } },
        { title: { en: "Day 5 · San Cristóbal 360°", es: "Día 5 · Tour San Cristóbal 360°" }, body: { en: "Circle the island by boat: hidden bays, snorkeling, cliffs and seabird colonies.", es: "Vuelta a la isla en bote: bahías escondidas, snorkel, acantilados y colonias de aves." } },
        { title: { en: "Day 6 · Free day & departure", es: "Día 6 · Día libre y salida" }, body: { en: "Flights leave early, so no tour today: a walk around town, La Lobería or whatever you prefer, depending on your flight time.", es: "Los vuelos salen temprano, por eso hoy no hay tour: recorrido por el centro, La Lobería o lo que prefieran, según la hora del vuelo." } }
      ],
      included: [
        { en: "5 nights in a LUX or MEDIA hotel", es: "5 noches en hotel LUX o MEDIA" },
        { en: "Breakfasts & lunches", es: "Desayunos y almuerzos" },
        { en: "1 dinner on Hook (food & regular drinks, no alcohol)", es: "1 cena por cuenta de Hook (comida y bebidas regulares, sin alcohol)" },
        { en: "Interpretation Centre, Kicker Rock or 360°, highlands & 360° tours", es: "Centro de Interpretación, Kicker Rock o 360°, tierras altas y Tour 360" },
        { en: "Fishing + Kicker Rock + Bahía Sardina day, with Pilsener beers", es: "Día de pesca + Kicker Rock + Bahía Sardina, con cervezas Pilsener" },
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
        en: "The full enchanted-isles immersion. Eight days to go deep into San Cristóbal: Kicker Rock or the 360°, diving or fishing, Isla Lobos, the highlands and a full day of Marlin fishing, all handled by our crew end to end.",
        es: "La inmersión completa en las islas encantadas. Ocho días para adentrarte en San Cristóbal: Kicker Rock o el 360°, buceo o pesca, Isla Lobos, las tierras altas y un día completo de pesca de Marlín, todo a cargo de nuestra tripulación."
      },
      highlights: [
        { en: "Interpretation Centre on arrival day", es: "Centro de Interpretación el día de llegada" },
        { en: "Kicker Rock or San Cristóbal 360°", es: "Kicker Rock o Tour 360" },
        { en: "Diving or half-day fishing", es: "Buceo o medio día de pesca" },
        { en: "Isla Lobos & beach", es: "Isla Lobos y playa" },
        { en: "Full-day (8 hrs) Marlin fishing · catch & release", es: "Pesca all day (8 h) de Marlín · catch & release" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, body: { en: "Airport welcome, transfer to your hotel and a visit to the Interpretation Centre.", es: "Bienvenida en el aeropuerto, traslado al hotel y visita al Centro de Interpretación." } },
        { title: { en: "Day 2 · Kicker Rock or San Cristóbal 360°", es: "Día 2 · Kicker Rock o Tour 360" }, img: "assets/img/kicker-sunrise.jpg", body: { en: "Snorkel León Dormido, or circle the island by boat on the 360° tour.", es: "Snorkel en León Dormido, o vuelta a la isla en bote con el Tour 360." } },
        { title: { en: "Day 3 · Diving or half-day fishing", es: "Día 3 · Buceo o medio día de pesca" }, img: "assets/img/fishing/06.jpg", body: { en: "Your choice: a guided dive, or small-game and bottom fishing (no Marlin on the short trip; what you catch is yours). Pilsener beers included on fishing days.", es: "A elección: buceo guiado, o pesca chica y profunda (sin Marlín en la pesca corta; lo pescado es tuyo). Cervezas Pilsener incluidas en días de pesca." } },
        { title: { en: "Day 4 · Highlands & El Junco", es: "Día 4 · Tierras altas y El Junco" }, body: { en: "Crater lake, giant tortoises and Puerto Chino beach.", es: "Laguna, tortugas gigantes y playa Puerto Chino." } },
        { title: { en: "Day 5 · Isla Lobos & beach", es: "Día 5 · Isla Lobos y playa" }, body: { en: "Wildlife trail among frigatebirds and blue-footed boobies, snorkel with sea lions, then beach time.", es: "Sendero entre fragatas y piqueros de patas azules, snorkel con lobos marinos y luego tiempo de playa." } },
        { title: { en: "Day 6 · Full-day Marlin fishing (8 hrs)", es: "Día 6 · Pesca all day (8 h) de Marlín" }, img: "assets/img/fishing-Marlin.jpg", body: { en: "A full day offshore with a local captain. Marlin only on the 8-hour day, always catch & release; small game too: Mahi Mahi, Wahoo and Tuna. Marlin season November–June. Pilsener beers included (18–24 depending on group size).", es: "Un día completo mar adentro con un capitán local. Marlín solo en la pesca de 8 horas, siempre catch & release; también pesca chica: Mahi Mahi, Wahoo y Atún. Temporada de Marlín de noviembre a junio. Cervezas Pilsener incluidas (de 18 a 24 según el número de personas)." } },
        { title: { en: "Day 7 · San Cristóbal 360°", es: "Día 7 · Tour San Cristóbal 360°" }, body: { en: "Circle the island by boat: hidden bays, snorkeling, cliffs and seabird colonies.", es: "Vuelta a la isla en bote: bahías escondidas, snorkel, acantilados y colonias de aves." } },
        { title: { en: "Day 8 · Free day & departure", es: "Día 8 · Día libre y salida" }, body: { en: "Flights leave early, so no tour today: a walk around town, La Lobería or whatever you prefer, depending on your flight time.", es: "Los vuelos salen temprano, por eso hoy no hay tour: recorrido por el centro, La Lobería o lo que prefieran, según la hora del vuelo." } }
      ],
      included: [
        { en: "7 nights in a LUX or MEDIA hotel", es: "7 noches en hotel LUX o MEDIA" },
        { en: "Breakfasts & lunches", es: "Desayunos y almuerzos" },
        { en: "1 dinner on Hook (food & regular drinks, no alcohol)", es: "1 cena por cuenta de Hook (comida y bebidas regulares, sin alcohol)" },
        { en: "Kicker Rock or 360°, Isla Lobos, highlands & 360° tours", es: "Tours Kicker Rock o 360°, Isla Lobos, tierras altas y 360°" },
        { en: "Diving or half-day fishing", es: "Buceo o medio día de pesca" },
        { en: "Full day (8 hrs) of Marlin fishing, with Pilsener beers", es: "Pesca all day (8 h) de Marlín, con cervezas Pilsener" },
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
        en: "Two of the archipelago's most iconic islands in one journey. Start in Santa Cruz, with Tortuga Bay, the Charles Darwin Station and a boat day to Bartolomé or North Seymour, then ferry to San Cristóbal for Isla Lobos, Kicker Rock and the El Junco highlands. Two dinners on Hook, one on each island.",
        es: "Dos de las islas más icónicas del archipiélago en un solo viaje. Empieza en Santa Cruz, con Tortuga Bay, la Estación Charles Darwin y un día de bote a Bartolomé o North Seymour, y luego cruza en ferry a San Cristóbal para Isla Lobos, Kicker Rock y las tierras altas de El Junco. Dos cenas por cuenta de Hook, una en cada isla."
      },
      highlights: [
        { en: "Tortuga Bay & Charles Darwin Research Station", es: "Tortuga Bay y Estación Científica Charles Darwin" },
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o North Seymour" },
        { en: "Isla Lobos & Kicker Rock (León Dormido)", es: "Isla Lobos y Kicker Rock (León Dormido)" },
        { en: "El Junco crater lake & giant tortoises", es: "Laguna El Junco y tortugas gigantes" },
        { en: "2 dinners on Hook, one on each island", es: "2 cenas por cuenta de Hook, una en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, body: { en: "Arrive at Baltra, transfer to Puerto Ayora with a stop in the highlands to see wild giant tortoises, and a visit to the Interpretation Centre.", es: "Llegada a Baltra, traslado a Puerto Ayora con parada en las tierras altas para ver tortugas gigantes en libertad, y visita al Centro de Interpretación." } },
        { title: { en: "Day 2 · Santa Cruz", es: "Día 2 · Santa Cruz" }, body: { en: "Light hike to Tortuga Bay and the Charles Darwin Research Station.", es: "Caminata ligera a Tortuga Bay y la Estación Científica Charles Darwin." } },
        { title: { en: "Day 3 · Bartolomé or North Seymour", es: "Día 3 · Bartolomé o North Seymour" }, img: "assets/img/bartolome-pinnacle.jpg", body: { en: "Full boat day: Bartolomé's volcanic viewpoint and snorkeling, or North Seymour's land iguanas, frigatebirds and blue-footed boobies.", es: "Día completo de bote: el mirador volcánico de Bartolomé y snorkel, o las iguanas terrestres, fragatas y piqueros de patas azules de North Seymour." } },
        { title: { en: "Day 4 · Santa Cruz → San Cristóbal", es: "Día 4 · Santa Cruz → San Cristóbal" }, body: { en: "Morning ferry to Puerto Baquerizo Moreno. Free afternoon to settle in.", es: "Ferry matinal a Puerto Baquerizo Moreno. Tarde libre para instalarte." } },
        { title: { en: "Day 5 · Isla Lobos", es: "Día 5 · Isla Lobos" }, body: { en: "Wildlife trail among frigatebirds and blue-footed boobies and snorkeling with playful sea lions.", es: "Sendero entre fragatas y piqueros de patas azules y snorkel con lobos marinos juguetones." } },
        { title: { en: "Day 6 · Kicker Rock (León Dormido)", es: "Día 6 · Kicker Rock (León Dormido)" }, img: "assets/img/mosaic/kicker-shark-cine.jpg", body: { en: "Snorkel the legendary channel between two towering monoliths. Beach stop on the way back.", es: "Snorkel en el legendario canal entre dos monolitos. Parada en playa al regreso." } },
        { title: { en: "Day 7 · Highlands & El Junco", es: "Día 7 · Tierras altas y El Junco" }, body: { en: "El Junco crater lake, the giant tortoise breeding centre and a swim at a white-sand beach.", es: "Laguna del cráter El Junco, el centro de crianza de tortugas gigantes y un baño en una playa de arena blanca." } },
        { title: { en: "Day 8 · Kicker Rock or San Cristóbal 360°", es: "Día 8 · Kicker Rock o Tour 360" }, body: { en: "Your choice of a second Kicker Rock outing or the 360° boat tour around the island.", es: "A elección: otra salida a Kicker Rock o el Tour 360 en bote alrededor de la isla." } },
        { title: { en: "Day 9 · Free day & departure", es: "Día 9 · Día libre y salida" }, body: { en: "Flights leave early, so no tour today: a walk around town, La Lobería or whatever you prefer, depending on your flight time.", es: "Los vuelos salen temprano, por eso hoy no hay tour: recorrido por el centro, La Lobería o lo que prefieran, según la hora del vuelo." } }
      ],
      included: [
        { en: "8 nights in LUX or MEDIA hotels", es: "8 noches en hoteles LUX o MEDIA" },
        { en: "Breakfasts & lunches", es: "Desayunos y almuerzos" },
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
        { en: "Bartolomé or North Seymour boat day", es: "Día de bote a Bartolomé o North Seymour" },
        { en: "Sierra Negra, the 2nd-largest crater on Earth", es: "Sierra Negra, el 2º cráter más grande del planeta" },
        { en: "Snorkel Las Tintoreras with sharks & penguins", es: "Snorkel en Las Tintoreras con tiburones y pingüinos" },
        { en: "2 dinners on Hook, one on each island", es: "2 cenas por cuenta de Hook, una en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, body: { en: "Arrive at Baltra, transfer to Puerto Ayora with a highlands stop for wild giant tortoises, and a visit to the Interpretation Centre.", es: "Llegada a Baltra, traslado a Puerto Ayora con parada en las tierras altas para ver tortugas gigantes, y visita al Centro de Interpretación." } },
        { title: { en: "Day 2 · Santa Cruz", es: "Día 2 · Santa Cruz" }, body: { en: "Light hike to Tortuga Bay and a visit to the Charles Darwin Research Station.", es: "Caminata ligera a Tortuga Bay y visita a la Estación Científica Charles Darwin." } },
        { title: { en: "Day 3 · Bartolomé or North Seymour", es: "Día 3 · Bartolomé o North Seymour" }, img: "assets/img/bartolome-landscape.jpg", body: { en: "Full boat day to Bartolomé's volcanic viewpoint and snorkeling, or North Seymour's iguanas, frigatebirds and boobies.", es: "Día completo de bote al mirador volcánico de Bartolomé y snorkel, o las iguanas, fragatas y piqueros de North Seymour." } },
        { title: { en: "Day 4 · Santa Cruz → Isabela", es: "Día 4 · Santa Cruz → Isabela" }, body: { en: "Morning ferry to Puerto Villamil. Afternoon: the tortoise centre or a bike ride to El Muro de las Lágrimas.", es: "Ferry matinal a Puerto Villamil. Tarde: el centro de tortugas o una ruta en bici a El Muro de las Lágrimas." } },
        { title: { en: "Day 5 · Isabela", es: "Día 5 · Isabela" }, body: { en: "Light hike through volcanic rock formations and snorkeling with sharks, sea lions and turtles.", es: "Caminata ligera por formaciones de roca volcánica y snorkel con tiburones, lobos marinos y tortugas." } },
        { title: { en: "Day 6 · Sierra Negra volcano", es: "Día 6 · Volcán Sierra Negra" }, img: "assets/img/tours/sierra-negra.jpg", body: { en: "Hike (or horseback ride) up Sierra Negra, at 1,124 m with a 10 km crater, the second-largest volcanic crater in the world.", es: "Caminata (o cabalgata) al Sierra Negra, a 1.124 m y con un cráter de 10 km, el segundo cráter volcánico más grande del mundo." } },
        { title: { en: "Day 7 · Las Tintoreras", es: "Día 7 · Las Tintoreras" }, img: "assets/img/tours/tintoreras.jpg", body: { en: "Explore the Las Tintoreras islets: sea lion and penguin colonies, and snorkeling with white-tip reef sharks and turtles.", es: "Explora los islotes de Las Tintoreras: colonias de lobos marinos y pingüinos, y snorkel con tiburones de arrecife y tortugas." } },
        { title: { en: "Day 8 · Isabela → Santa Cruz", es: "Día 8 · Isabela → Santa Cruz" }, body: { en: "Ferry back to Puerto Ayora, so your early flight from Baltra is easy. Free afternoon in town.", es: "Ferry de regreso a Puerto Ayora, para que el vuelo temprano desde Baltra sea cómodo. Tarde libre en el pueblo." } },
        { title: { en: "Day 9 · Free day & departure", es: "Día 9 · Día libre y salida" }, body: { en: "Flights leave early, so no tour today: a walk around town or whatever you prefer before your transfer to Baltra airport.", es: "Los vuelos salen temprano, por eso hoy no hay tour: recorrido por el pueblo o lo que prefieran antes del traslado al aeropuerto de Baltra." } }
      ],
      included: [
        { en: "8 nights in LUX or MEDIA hotels", es: "8 noches en hoteles LUX o MEDIA" },
        { en: "Breakfasts & lunches", es: "Desayunos y almuerzos" },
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

    /* Island Hopping 10 días: el documento solo fija el día 1, el día 3 en
       San Cristóbal y el último día. Los demás días quedan pendientes de
       Luisma; no se inventan. */
    p10: {
      gallery: ["assets/img/bartolome-sailboat.jpg","assets/img/fishing-c2.jpg","assets/img/kicker-island.jpg"],
      intro: {
        en: "Three islands in one trip, ten days. Dinner on Hook one night on each island. Ask us for the full day-by-day plan.",
        es: "Tres islas en un solo viaje, diez días. Cena por cuenta de Hook una noche en cada isla. Escríbenos para el itinerario completo día a día."
      },
      highlights: [
        { en: "Three islands in one trip", es: "Tres islas en un solo viaje" },
        { en: "Kicker Rock or Highlands on San Cristóbal", es: "Kicker Rock o Highlands en San Cristóbal" },
        { en: "1 dinner on Hook on each island", es: "1 cena por cuenta de Hook en cada isla" }
      ],
      agenda: [
        { title: { en: "Day 1 · Arrival + Interpretation Centre", es: "Día 1 · Llegada + Centro de Interpretación" }, body: { en: "Airport welcome, transfer to your hotel and a visit to the Interpretation Centre.", es: "Bienvenida en el aeropuerto, traslado al hotel y visita al Centro de Interpretación." } },
        { title: { en: "Day 3 · Kicker Rock or Highlands (San Cristóbal)", es: "Día 3 · Kicker Rock o Highlands (San Cristóbal)" }, img: "assets/img/mosaic/hammerheads-cine.jpg", body: { en: "Snorkel León Dormido, or head up to the highlands and El Junco.", es: "Snorkel en León Dormido, o subida a las tierras altas y El Junco." } },
        { title: { en: "Day 10 · Free day & departure", es: "Día 10 · Día libre y salida" }, body: { en: "Flights leave early, so no tour today: a walk around town, La Lobería or whatever you prefer, depending on your flight time.", es: "Los vuelos salen temprano, por eso hoy no hay tour: recorrido por el centro, La Lobería o lo que prefieran, según la hora del vuelo." } }
      ],
      included: [
        { en: "9 nights in LUX or MEDIA hotels", es: "9 noches en hoteles LUX o MEDIA" },
        { en: "Breakfasts & lunches", es: "Desayunos y almuerzos" },
        { en: "1 dinner on Hook on each island (no alcohol)", es: "1 cena por cuenta de Hook en cada isla (sin alcohol)" }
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
        base: { en: "Three islands", es: "Tres islas" },
        style: { en: "Island hopping", es: "Island hopping" }
      }
    }
  }
};
