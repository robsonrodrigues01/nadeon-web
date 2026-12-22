# E-mails da Nadeon

Cada arquivo `.liquid` tem no topo o assunto, a prévia, a família e os avisos. O resto é o miolo. Topo, rodapé, estilos e botão vêm de `scripts/build-emails.mjs`.

- `node scripts/build-emails.mjs` gera em `build/emails/` o arquivo pronto para colar na Shopify, mais `manifest.json` com assunto e prévia.
- `ruby scripts/preview-emails.rb` preenche os modelos com os dados de `emails/samples.json` e monta a galeria em `build/emails/preview/`. É essa pasta que vai para o artifact "E-mails da Nadeon" no Claude. Precisa da gem `liquid` (`gem install liquid`), que não entra no projeto.

Famílias: `order` (pedido, assinatura e conta, sem propaganda nem cancelamento) e `marketing` (com cancelamento e preferências).
Avisos: `fda`, `pet`, `pet-line` (e-mail com as duas linhas) e `equine`.
As imagens ficam em `public/email/` e só abrem no e-mail depois de publicadas no site.

Partes repetidas (itens, totais, rastreio) ficam em `emails/partials/` e entram com `[[> nome]]`.
O e-mail 22 (privacidade) é enviado pelo próprio site: o comando de build também atualiza `lib/forms/privacy-mail.ts`, que vai no commit.

A newsletter fica em `emails/newsletter/`, um arquivo por edição (`2027-01-19-human.liquid`). O ano inteiro está em `docs/emails/calendario-2027.md`, que também vira uma página da galeria. Assunto e prévia têm que ser iguais nos dois lugares, e um teste confere.
A `00-welcome-before-opening` substitui a `01-welcome-1` até a loja abrir, porque o cupom ainda não pode ser usado.

## Quem recebe

O site grava a inscrição na Shopify com a etiqueta `newsletter-<origem>`. Em "Preferências de e-mail", a pessoa pode desligar uma das linhas. Crie estes dois grupos (Customers > Segments) e use sempre um deles na newsletter:

- Human: `email_subscription_status = 'SUBSCRIBED' AND customer_tags NOT CONTAINS 'no-human-news'`
- Pet: `email_subscription_status = 'SUBSCRIBED' AND customer_tags NOT CONTAINS 'no-pet-news'`

Promoção para tudo (4 de julho e Black Friday) vai para quem está inscrito, sem olhar as etiquetas.

## Conferir no painel da Shopify antes de ligar

- Pedido (01 a 10): copiar do modelo padrão da Shopify os casos que faltam aqui: descontos, impostos por região, retirada, envio parcial e vale-presente.
- 05: `checkout_payment_collection_url` não está documentado para notificações. Sem ele, o botão abre o pedido.
- 13: `return.decline.note` não está documentado. Sem ele, aparece a frase padrão.
- 14 (código de acesso) não tem modelo aqui: o painel só deve permitir logo e cores.
- 15: as variáveis `gift_card.*` não estão na lista oficial de notificações.
- 17 a 21: confirmar quais modelos existem. A lista pública não diz se há um para pausa e cancelamento feitos pelo cliente.
- Jornadas: confirmar se a automação aceita e-mail com código próprio e se a variável de abertura é `open_tracking_block` ou `open_tracking` (a documentação usa os dois nomes).
- `10-review` só liga quando o formulário de avaliação abrir. `13-inactive-1` leva à página de preferências, que abre junto com a newsletter (`NEWSLETTER_ENABLED`).
