# Operação dos envios de formulário

Os comandos rodam no SQL Editor do Neon, no banco certo: `nadeon_forms_preview` (prévia) ou
`nadeon_forms` (produção), no projeto `nadeon-labs`. O `neondb` é de outro app: não mexa nele.
Os arquivos numerados desta pasta criam a tabela e são aplicados em ordem, uma vez por banco.

O site entra com um usuário limitado por banco: `nadeon_forms_app` (produção) e `nadeon_forms_preview_app`
(prévia). Eles só leem, gravam e apagam linhas dessas tabelas. Se um arquivo novo criar outra tabela, dê o acesso:
`grant select, insert, update, delete on <tabela> to <usuário>;`.

## A rodada agendada

O `vercel.json` chama `GET /api/cron/forms` a cada 30 minutos (Vercel Schedules, em Beta).
Cada rodada, nesta ordem:

1. apaga o que venceu, inclusive o contador de envios;
2. junta em um resumo até 50 pedidos suspeitos de privacidade e acessibilidade;
3. envia até 20 mensagens e até 20 inscrições da newsletter, da que espera há mais tempo para a mais recente;
4. manda um resumo das falhas definitivas para `support@`.

Mensagens e inscrições são duas filas separadas, porque o formulário do Mailyte tem limites próprios. Se uma
encontra limite ou falha temporária, só ela espera; a outra e o resumo de falhas seguem. O resumo de falhas sai
como mensagem, então espera junto com elas.

A rodada acontece sempre que existem `DATABASE_URL` e `CRON_SECRET`, mesmo com os formulários desligados
(`PROVIDERS_LIVE` sem `forms`): o que já foi aceito ainda é entregue e os dados vencem no prazo.

- 204: normal. Também sem `DATABASE_URL`, ou com os formulários desligados e a tabela ainda não criada.
- 401: `CRON_SECRET` ausente ou errado.
- 500: banco fora do ar, ou formulários ligados sem a tabela criada.

Sem as chaves do Mailyte, ou sem `FORMS_TEST_RECIPIENT` fora de produção, a rodada só apaga o que venceu.

### Parar todos os envios

Desligar os formulários só impede envios novos. Para nada mais sair, nem o que está na fila:

1. tire `forms` de `PROVIDERS_LIVE` e apague `FORMS_FROM_EMAIL` na Vercel;
2. faça um novo deploy: sem ele, nada muda.

A fila fica guardada e a exclusão por prazo continua. Ao devolver `FORMS_FROM_EMAIL` e publicar de novo, tudo o que
esperava é enviado, mesmo com os formulários desligados. Os prazos de privacidade continuam correndo: atenda os pedidos
pela consulta abaixo. Não apague `MAILYTE_API_KEY` para isso, porque outras partes do site usam a mesma chave, nem
desligue o agendamento, porque aí os dados também param de vencer.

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
| `privacy_confirmation`      | junto com o pedido que confirma                 |
| `suspicious_digest`         | 90 dias após a criação, se entregue             |
| qualquer um, pendente/falho | não vence                                       |

## Resolver uma falha definitiva

Ver o conteúdo (tem dados pessoais, não copie para outro lugar):

```sql
select * from form_submissions where status = 'failed' order by created_at;
```

Reenviar, depois de corrigir a causa. Espere 24 horas desde a falha: o Mailyte guarda a resposta de
cada mensagem por esse tempo e pode repetir a recusa.

`mailyte_422` em mensagem costuma ser o remetente: o endereço de `FORMS_FROM_EMAIL` precisa estar em
Sending > Senders do Mailyte, verificado.

```sql
update form_submissions
set status = 'pending', next_attempt_at = now(), failure_code = null, alerted_at = null
where id = 'web-...';
```

Encerrar, se você já respondeu por outro meio. O registro passa a vencer normalmente. Não use em `privacy`
nem em `suspicious_digest`, que carrega pedidos ainda abertos:

```sql
update form_submissions
set status = 'delivered', completed_at = now(), delete_after = created_at + interval '90 days'
where id = 'web-...';
```

## Newsletter

Quem assina entra pela rota de formulário do Mailyte (`MAILYTE_NEWSLETTER_FORM_ID`), que não reativa quem cancelou.
Nunca cadastre à mão, pela rota de contatos, um endereço que falhou aqui. Códigos próprios no alerta:

- `held_limit`: o plano do Mailyte chegou ao limite de contatos. O Mailyte guardou a inscrição. Não reenvie:
  aumente o plano, libere as inscrições retidas no formulário e encerre os registros com o comando acima,
  trocando 90 por 30 dias.
- `form_not_live` ou `mailyte_410`: o formulário está em rascunho ou fechado. Publique e reenvie depois de 24 horas.
- `mailyte_403`: falta o acesso `forms:submit` na chave.
- `mailyte_404`: o id do formulário está errado.
- `mailyte_422`: o formulário exige algum campo que o site não manda. O site manda só e-mail, consentimento e origem.
- `unknown_outcome`: resposta nova do Mailyte. Veja a inscrição no painel antes de reenviar.

Endereço que o Mailyte recusa (inválido, inexistente ou descartável) não gera alerta: o registro fecha e vence em 30 dias.
Se `MAILYTE_NEWSLETTER_FORM_ID` faltar, o site recusa a inscrição e registra `missing_form_id` no log.

## Pedidos de privacidade

`delivered` só diz que o e-mail chegou ao `support@`. O pedido continua aberto até você marcar a conclusão.
O prazo conta do envio do formulário: 10 dias para não venda, 30 para os outros.

Ver os pedidos abertos, do prazo mais curto ao mais longo:

```sql
select id, payload->>'requestType' as tipo, payload->>'email' as email, suspicious,
  (created_at at time zone 'Pacific/Honolulu')::date
    + case when payload->>'requestType' in ('do_not_sell', 'opt_out') then 10 else 30 end as prazo
from form_submissions
where kind = 'privacy' and completed_at is null
order by prazo;
```

### Marcar um pedido como concluído

Faça só depois de atender o pedido e responder à pessoa. Troque `web-...` pelo protocolo do assunto do e-mail:

```sql
update form_submissions
set status = 'delivered', completed_at = now()
where id = 'web-...' and kind = 'privacy' and completed_at is null
returning id, completed_at;
```

Tem de voltar uma linha. Nenhuma linha quer dizer protocolo errado ou pedido já concluído.
A partir daí contam os 24 meses de guarda. Se marcou por engano, desfaça:

```sql
update form_submissions set completed_at = null
where id = 'web-...' and kind = 'privacy'
returning id;
```

O banco não guarda o que foi respondido. Mantenha a resposta no `support@` pelos mesmos 24 meses.

## Suspeitos

Isca preenchida ou muitos envios seguidos só marcam o envio como suspeito.

- Privacidade e acessibilidade: chegam em um resumo por rodada, com protocolo e prazo. A pessoa **não** recebe
  e-mail automático. Escreva a quem for real em até 5 dias úteis.
- Contato: chega na hora, sozinho, com `[Suspicious]` no assunto.

Se um resumo falhar de vez, o alerta mostra o protocolo dele, com o tipo `suspicious_digest`. Os pedidos ficam guardados. Para ver:

```sql
select * from form_submissions where digest_id = 'web-...' order by created_at;
```

Reenvie o resumo com o comando da seção de falhas. Um alerta com `privacy_confirmation` quer dizer que a pessoa
não recebeu a confirmação: em geral, o endereço está errado.
