-- =========================================================
-- 0029 — Formulario después de pagar sin vuelos (2026-12-02)
-- ---------------------------------------------------------
-- Hook Adventure ya no compra boletos aéreos. El formulario de paquete
-- pregunta, para recoger al cliente:
--   · si desea estadía en Quito o Guayaquil (opcional) y su vuelo de llegada
--     allá (la ciudad y la fecha/hora reusan preferred_connection_city y
--     ecuador_arrival_date / ecuador_arrival_time);
--   · su llegada a San Cristóbal (día, hora, aerolínea y vuelo).
-- Solo AGREGA columnas que aceptan nulo: no borra ni cambia nada existente.
-- La tabla sigue cerrada a anon/authenticated (0014): sin cambios de permisos.
-- =========================================================

alter table public.booking_passenger_forms
  add column if not exists mainland_stay_requested boolean,
  add column if not exists mainland_arrival_flight text,
  add column if not exists sc_arrival_date date,
  add column if not exists sc_arrival_time text,
  add column if not exists sc_arrival_flight text;

alter table public.booking_passenger_forms
  add constraint chk_bpf_mainland_flight_len check (mainland_arrival_flight is null or char_length(mainland_arrival_flight) <= 80),
  add constraint chk_bpf_sc_time_len check (sc_arrival_time is null or char_length(sc_arrival_time) <= 40),
  add constraint chk_bpf_sc_flight_len check (sc_arrival_flight is null or char_length(sc_arrival_flight) <= 80);
