-- 002: motivo da falha e aviso já enviado (VIS-47).
--
-- Aplicar depois do 001, do mesmo jeito, uma única vez por banco e antes de ligar os formulários.

alter table form_submissions
  -- Código da falha definitiva (ex.: mailyte_422). Nunca contém dados pessoais.
  add column failure_code text,
  -- Quando a falha entrou no resumo enviado a support@. Vazio = ainda não avisada.
  add column alerted_at timestamptz;
