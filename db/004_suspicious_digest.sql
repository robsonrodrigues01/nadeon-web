-- 004: resumo dos envios suspeitos (VIS-50).
--
-- Aplicar depois do 001, do mesmo jeito, uma única vez por banco e antes de ligar os formulários.

alter table form_submissions
  -- Resumo (outra linha desta tabela, kind = 'suspicious_digest') que levou este pedido
  -- suspeito de privacidade ou acessibilidade a support@. Vazio = ainda não entrou em nenhum.
  add column digest_id text;
