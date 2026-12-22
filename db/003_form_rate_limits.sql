-- 003: contador de envios de formulário (VIS-48).
--
-- Como aplicar: igual ao 001, uma única vez em cada banco. Não depende do 002.
-- As consultas do site ficam em lib/forms/store.ts.

create table form_rate_limits (
  -- HMAC de formulário + IP ou e-mail (lib/forms/guard.ts). Nunca o valor puro.
  key text primary key,
  -- Hora de cada envio aceito dentro da janela, do mais antigo ao mais novo.
  hits timestamptz[] not null,
  -- Fim da janela do último envio. A limpeza apaga depois disso, e sempre
  -- que o envio mais antigo passa de 47 horas.
  expires_at timestamptz not null
);
