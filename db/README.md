# Operação dos envios de formulário

Os comandos rodam no SQL Editor do Neon, no banco certo: `nadeon_forms_preview` (prévia) ou
`nadeon_forms` (produção), no projeto `nadeon-labs`. O `neondb` é de outro app: não mexa nele.
Os arquivos numerados desta pasta criam a tabela e são aplicados em ordem, uma vez por banco.

## A rodada agendada

O `vercel.json` chama `GET /api/cron/forms` a cada 30 minutos (Vercel Schedules, em Beta).
Cada rodada, nesta ordem:

1. apaga o que venceu, inclusive o contador de envios;
2. reenvia até 20 pendências, da que espera há mais tempo para a mais recente;
3. manda um resumo das falhas definitivas para `support@`.

Resposta 204 é normal, inclusive com os formulários desligados ou sem `DATABASE_URL`.
Sem as chaves do Mailyte, ou sem `FORMS_TEST_RECIPIENT` fora de produção, a rodada só apaga o
que venceu. Com os formulários ligados, 401 indica `CRON_SECRET` ausente ou errado, e 500, banco
fora do ar. Com os formulários desligados (`PROVIDERS_LIVE` sem `forms`) nada roda, nem a exclusão.

`CRON_SECRET`: texto aleatório com 16 caracteres ou mais, sem espaço nem quebra de linha (o build
falha se houver). Uma troca só vale depois de um novo deploy.

Em prévia o agendamento nasce desligado. Para testar, use "Run Schedule" no painel, em Schedules.

## Plano B: Vercel Cron

Se o Schedules sair do ar ou mudar, troque o conteúdo do `vercel.json`. A rota e o segredo são os mesmos.
Nunca deixe `schedules` e `crons` juntos: a rota rodaria em dobro.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "crons": [{ "path": "/api/cron/forms", "schedule": "0 9 * * *" }]
}
```

No plano grátis o Cron roda só uma vez por dia; `*/30 * * * *` faz o deploy falhar. No Pro, pode usar `*/30 * * * *`.

## Prazos

| Tipo                        | Quando é apagado                                |
| --------------------------- | ----------------------------------------------- |
| `contact`, `accessibility`  | 90 dias após o envio do formulário, se entregue |
| `newsletter`                | 30 dias após o envio do formulário, se entregue |
| `privacy`                   | 24 meses após a conclusão marcada à mão         |
| qualquer um, pendente/falho | não vence                                       |

## Resolver uma falha definitiva

Ver o conteúdo (tem dados pessoais, não copie para outro lugar):

```sql
select * from form_submissions where status = 'failed' order by created_at;
```

Reenviar, depois de corrigir a causa. Espere 24 horas desde a falha: o Mailyte guarda a resposta de
cada mensagem por esse tempo e pode repetir a recusa.

```sql
update form_submissions
set status = 'pending', next_attempt_at = now(), failure_code = null, alerted_at = null
where id = 'web-...';
```

Encerrar, se você já respondeu por outro meio. O registro passa a vencer normalmente. Não use em `privacy`:

```sql
update form_submissions
set status = 'delivered', completed_at = now(), delete_after = created_at + interval '90 days'
where id = 'web-...';
```

## Marcar um pedido de privacidade como concluído

```sql
update form_submissions
set status = 'delivered', completed_at = now()
where id = 'web-...' and kind = 'privacy';
```
