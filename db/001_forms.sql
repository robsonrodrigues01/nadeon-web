-- 001: envios de formulário e contador de envios, no banco D1 `nadeon-forms`.
--
-- Como aplicar: `pnpm exec wrangler d1 migrations apply nadeon-forms --remote`. Só roda o que falta.
-- Mudança futura entra em um arquivo novo (002_...sql); não edite este depois de aplicado.
--
-- Toda hora é texto em UTC, sempre no formato 2026-12-23T18:00:00.000Z: o código compara as horas como texto.
-- No SQL manual, a hora de agora é strftime('%Y-%m-%dT%H:%M:%fZ').
-- As consultas do site ficam em lib/forms/store.ts.

create table form_submissions (
  -- '<app>-<ULID>'. Também é a Idempotency-Key do Mailyte em toda tentativa.
  id text primary key not null,
  -- Tipos em lib/forms/store.ts: contact, accessibility.
  kind text not null,
  -- Conteúdo do formulário. Contém dados pessoais: nunca registrar em log.
  payload text not null check (json_valid(payload)),
  status text not null default 'pending'
    check (status in ('pending', 'delivered', 'failed')),
  suspicious integer not null default 0 check (suspicious in (0, 1)),
  attempts integer not null default 0,
  -- Só sai a partir desta hora. Reservar um envio empurra a hora 10 minutos: é isso
  -- que impede dois envios ao mesmo tempo e devolve à fila uma entrega interrompida.
  next_attempt_at text not null,
  created_at text not null,
  completed_at text,
  -- Vazio significa que não vence (pendente, com falha ou sem conclusão marcada).
  delete_after text,
  -- Código da falha definitiva (ex.: mailyte_422). Nunca contém dados pessoais.
  failure_code text,
  -- Quando a falha entrou no resumo enviado a support@. Vazio = ainda não avisada.
  alerted_at text,
  -- Resumo (outra linha desta tabela, kind = 'suspicious_digest') que levou este pedido
  -- suspeito de privacidade ou acessibilidade a support@. Vazio = ainda não entrou em nenhum.
  digest_id text
);

create table form_rate_limits (
  -- HMAC de formulário + IP ou e-mail (lib/forms/guard.ts). Nunca o valor puro.
  key text primary key not null,
  -- Lista JSON com a hora de cada envio aceito dentro da janela, do mais antigo ao mais novo.
  hits text not null,
  -- Fim da janela do último envio. A limpeza apaga depois disso, e sempre
  -- que o envio mais antigo passa de 47 horas.
  expires_at text not null
);
