# E-mails da Nadeon

Cada arquivo `.liquid` tem no topo o assunto, a prévia, a família e os avisos. O resto é o miolo. Topo, rodapé, estilos e botão vêm de `scripts/build-emails.mjs`.

- `node scripts/build-emails.mjs` gera em `build/emails/` o arquivo pronto para colar na Shopify, mais `manifest.json` com assunto e prévia.
- Os e-mails de marketing saem também como `*.section.html`, só com o miolo. É essa versão que vai na Shopify: no editor do Messaging, Adicionar seção > Liquid personalizado. Assunto e prévia vão nos campos do editor.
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
- Jornadas: o editor aceita o nosso código (conferido em 22/12/2026). Ele não deixa apagar o cabeçalho nem o rodapé da Shopify, então o nome da loja e o link de cancelar aparecem duas vezes: decidir como esconder ou combinar com o nosso marrom.
- A Shopify apaga todo `bgcolor` e junta cor e gradientes em uma regra `background` só. Com mais de um gradiente isso fica inválido e o fundo some. Por isso a cor do topo e do rodapé fica na linha (`tr`) e os gradientes na célula (`td`). O editor não mostra esse defeito: confira a prévia na página da automação, que só é refeita ao clicar em "Definir como ativo".
- Testado em 22/12/2026 com um cliente de teste criado pela API: o e-mail chegou na caixa de entrada do Gmail, com SPF, DKIM e DMARC aprovados e cancelamento em um clique. A página de cancelar abriu sem senha e a Shopify marcou o cliente como cancelado.
- O rodapé da Shopify usa o endereço da loja, que hoje aparece como "NY 07011". O certo é Clifton, NJ.
- Editar os passos de uma automação pede o app Shopify Flow, que não está instalado.
- A variável de abertura pode ser `open_tracking_block` ou `open_tracking`: a documentação usa os dois nomes.
- `10-review` só liga quando o formulário de avaliação abrir. `13-inactive-1` leva à página de preferências, que abre junto com a newsletter (`NEWSLETTER_ENABLED`).
