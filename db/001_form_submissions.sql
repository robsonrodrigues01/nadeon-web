-- 001: cópia guardada dos envios de formulário (VIS-46).
--
-- Como aplicar: no painel do Neon, abra o SQL Editor do banco certo (prévia ou
-- produção, um de cada vez), cole este arquivo inteiro e execute uma única vez.
-- Rodar de novo falha com "already exists" e não altera nada.
-- Mudança futura entra em um arquivo novo (002_...sql); não edite este depois de aplicado.
--
-- As consultas do site ficam em lib/forms/store.ts.

create table form_submissions (
  -- '<app>-<ULID>'. Também é a Idempotency-Key do Mailyte em toda tentativa.
  id text primary key,
  -- Tipos em lib/forms/store.ts: contact, accessibility.
  kind text not null,
  -- Conteúdo do formulário. Contém dados pessoais: nunca registrar em log.
  payload jsonb not null,
  status text not null default 'pending'
    check (status in ('pending', 'delivered', 'failed')),
  suspicious boolean not null default false,
  attempts integer not null default 0,
  -- Só sai a partir desta hora. Reservar um envio empurra a hora 10 minutos: é isso
  -- que impede dois envios ao mesmo tempo e devolve à fila uma entrega interrompida.
  next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  -- Vazio significa que não vence (pendente, com falha ou sem conclusão marcada).
  delete_after timestamptz
);
