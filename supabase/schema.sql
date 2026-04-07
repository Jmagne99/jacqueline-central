-- Ejecutar en Supabase → SQL Editor si aún no tenés la tabla.
-- Debe coincidir con lo que ves en Table Editor (`eventos`).

create table if not exists public.eventos (
  id serial primary key,
  nombre varchar not null,
  descripcion text not null default '',
  hora time,
  fecha varchar,
  telefono numeric,
  estado text not null default 'confirmado'
);

create index if not exists eventos_estado_idx on public.eventos (estado);

-- Valores de estado usados por el tablero: confirmado | preparacion | terminado
-- (n8n puede enviar "confirmado" como en tus filas de ejemplo.)
