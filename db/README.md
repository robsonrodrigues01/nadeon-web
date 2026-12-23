# Operação dos envios de formulário

Os dados ficam no banco D1 `nadeon-forms`, na conta da Cloudflare que tem o domínio `nadeonlabs.com`, a mesma do site, guardados nos Estados Unidos. Só o
Worker `nadeon-web` entra nele, pela ligação `FORMS_DB` do `wrangler.jsonc`: não há senha de banco. A prévia não tem banco.

Os comandos SQL deste arquivo rodam no painel da Cloudflare, em Storage & Databases > D1 > `nadeon-forms` > Console.
As horas são texto em UTC, sempre no formato `2026-12-23T18:00:00.000Z`. Escreva-as como nos comandos abaixo, porque o
site as compara como texto.

Os arquivos numerados desta pasta criam as tabelas. Depois de juntar um novo, aplique antes de publicar o código que usa:
`pnpm exec wrangler d1 migrations apply nadeon-forms --remote`.

O D1 permite voltar o banco a qualquer minuto dos últimos 7 dias (Time Travel): `pnpm exec wrangler d1 time-travel --help`.
O plano grátis aceita 100 mil linhas gravadas por dia. Acima disso, os formulários mostram erro até a meia-noite UTC.

Os envios de antes da mudança também estão no Neon (`nadeon_forms`, projeto `nadeon-labs`), que o site não usa mais.

## A rodada agendada

O site roda na Cloudflare (Worker `nadeon-web`), na conta do `account_id` do `wrangler.jsonc`. O horário fica em `triggers.crons` no `wrangler.jsonc` e o `worker.mjs`
chama `GET /api/cron/forms` a cada 30 minutos.
Cada rodada, nesta ordem:

1. apaga o que venceu, inclusive o contador de envios;
2. junta em um resumo até 50 pedidos suspeitos de privacidade e acessibilidade;
3. envia até 20 mensagens e até 20 inscrições da newsletter, da que espera há mais tempo para a mais recente;
4. manda um resumo das falhas definitivas para `support@`.

Mensagens e inscrições são duas filas separadas: as mensagens saem pelo Mailyte e as inscrições vão para a Shopify. Se uma
encontra limite ou falha temporária, só ela espera; a outra e o resumo de falhas seguem. O resumo de falhas sai
como mensagem, então espera junto com elas.

A rodada acontece sempre que existem o banco e `CRON_SECRET`, mesmo com os formulários desligados
(`PROVIDERS_LIVE` sem `forms`): o que já foi aceito ainda é entregue e os dados vencem no prazo.

- 204: normal. Também onde não há banco, como na prévia.
- 401: `CRON_SECRET` ausente ou errado.
- 500: banco fora do ar ou sem as tabelas.

Sem as chaves do Mailyte, ou sem `FORMS_TEST_RECIPIENT` fora de produção (`SITE_ENV` no `wrangler.jsonc`), a rodada só apaga o que venceu.

### Parar todos os envios

Desligar os formulários só impede envios novos. Para nada mais sair, nem o que está na fila:

1. apague o segredo `FORMS_FROM_EMAIL` do Worker: vale na hora, sem novo deploy;
2. tire `forms` de `PROVIDERS_LIVE` nos segredos do Worker e nas variáveis de build, e refaça o build.

A fila fica guardada e a exclusão por prazo continua. Ao devolver `FORMS_FROM_EMAIL`, tudo o que
esperava é enviado, mesmo com os formulários desligados. Os prazos de privacidade continuam correndo: atenda os pedidos
pela consulta abaixo. Não desligue o agendamento para isso, porque aí os dados também param de vencer.

`CRON_SECRET`: texto aleatório com 16 caracteres ou mais, sem espaço nem quebra de linha. Trocar também zera o
contador de envios.

Na prévia não há agendamento. Rodadas e falhas aparecem no painel da Cloudflare, no Worker, em Settings > Trigger Events.

## Chaves na Cloudflare

Tudo fica em segredos do Worker, porque o deploy apaga variáveis comuns que não estão no `wrangler.jsonc`:
`CRON_SECRET`, `MAILYTE_API_KEY`, `FORMS_FROM_EMAIL`, `TURNSTILE_SECRET_KEY`, `PROVIDERS_LIVE`,
`SHOPIFY_STORE_DOMAIN`, `SHOPIFY_SHOP_ID`, `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` e `SHOPIFY_GOOGLE_SIGN_IN`.

O build não vê esses segredos. Por isso `PROVIDERS_LIVE` e as quatro `SHOPIFY_...` ficam também em Settings > Build >
Build variables, com o mesmo valor, junto com `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, que só existe ali. Mudar uma delas pede
um novo build. Com `account` ligado e sem as `SHOPIFY_...`, o build falha.
A prévia de PR não recebe chave nenhuma: os formulários e a conta são simulados.

Enquanto o GitHub não estiver ligado a essa conta (Settings > Build), juntar na `main` não publica. Para publicar à mão,
na `main` e com essas variáveis de build no ambiente:
`pnpm exec opennextjs-cloudflare build && pnpm exec opennextjs-cloudflare deploy`.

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
set status = 'pending', next_attempt_at = strftime('%Y-%m-%dT%H:%M:%fZ'), failure_code = null, alerted_at = null
where id = 'web-...';
```

Encerrar, se você já respondeu por outro meio. O registro passa a vencer normalmente. Não use em `privacy`
nem em `suspicious_digest`, que carrega pedidos ainda abertos:

```sql
update form_submissions
set status = 'delivered', completed_at = strftime('%Y-%m-%dT%H:%M:%fZ'),
  delete_after = strftime('%Y-%m-%dT%H:%M:%fZ', created_at, '+90 days')
where id = 'web-...';
```

## Newsletter

Quem assina vira cliente na Shopify, com e-mail de marketing aceito, a etiqueta `newsletter-<origem>` (por exemplo
`newsletter-pet-popup`) e o campo `nadeon.newsletter_consent`, que guarda o texto aceito, a origem e a data. Esse campo é a
prova da inscrição: a cópia do site vence em 30 dias.

Só entra quem é novo ou nunca escolheu. Quem cancelou continua cancelado, porque qualquer pessoa pode digitar o e-mail de
outra. Se ela escrever ao `support@` pedindo para voltar, ligue o marketing na ficha dela na Shopify.

O acesso é de um app próprio da loja (`SHOPIFY_ADMIN_CLIENT_ID` e `SHOPIFY_ADMIN_CLIENT_SECRET`), com `read_customers`,
`write_customers` e o acesso a dados de cliente liberado. A Shopify só dá esse acesso do plano Grow para cima.
O app e a loja precisam estar na mesma organização. Se faltar uma chave, o site recusa a inscrição e registra
`shopify_not_configured` no log.

Códigos no alerta. Corrija a causa e reenvie com o comando acima; aqui não precisa esperar 24 horas:

- `shopify_access_denied`: o plano, a permissão ou o acesso a dados de cliente não está liberado.
- `shopify_token_400`, `shopify_token_401` ou `shopify_token_403`: chave errada, ou app fora da organização da loja.
- `shopify_401`: a Shopify recusou o acesso logo depois de concedê-lo. Reinstale o app.
- `shopify_402`: a loja está congelada por falta de pagamento.
- `shopify_refused`: a Shopify recusou algum campo. Veja a inscrição antes de reenviar.
- outro `shopify_...`: erro novo. Procure o código na documentação da Admin API.

A página `/account/email-preferences` usa o mesmo acesso (`email-preferences` em `PROVIDERS_LIVE`). Quem desliga uma das
linhas ganha a etiqueta `no-human-news` ou `no-pet-news`, que os grupos de envio deixam de fora (ver `emails/README.md`).

Endereço que a Shopify recusa não gera alerta: o registro fecha e vence em 30 dias.

## Pedidos de privacidade

`delivered` só diz que o e-mail chegou ao `support@`. O pedido continua aberto até você marcar a conclusão.
O prazo conta do envio do formulário: 10 dias para não venda, 30 para os outros.

Ver os pedidos abertos, do prazo mais curto ao mais longo:

```sql
select id, payload->>'requestType' as tipo, payload->>'email' as email, suspicious,
  -- Dez horas a menos: a data do Havaí, a mais atrasada dos Estados Unidos.
  date(created_at, '-10 hours', case when payload->>'requestType' in ('do_not_sell', 'opt_out')
    then '+10 days' else '+30 days' end) as prazo
from form_submissions
where kind = 'privacy' and completed_at is null
order by prazo;
```

### Marcar um pedido como concluído

Faça só depois de atender o pedido e responder à pessoa. Troque `web-...` pelo protocolo do assunto do e-mail:

```sql
update form_submissions
set status = 'delivered', completed_at = strftime('%Y-%m-%dT%H:%M:%fZ')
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
