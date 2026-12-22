# E-mails da Nadeon

Cada arquivo `.liquid` tem no topo o assunto, a prévia, a família e os avisos. O resto é o miolo. Topo, rodapé, estilos e botão vêm de `scripts/build-emails.mjs`.

- `node scripts/build-emails.mjs` gera em `build/emails/` o arquivo pronto para colar na Shopify, mais `manifest.json` com assunto e prévia.
- `ruby scripts/preview-emails.rb` preenche os modelos com os dados de `emails/samples.json` e monta a galeria em `build/emails/preview/`. É essa pasta que vai para o artifact "E-mails da Nadeon" no Claude. Precisa da gem `liquid` (`gem install liquid`), que não entra no projeto.

Famílias: `order` (pedido, assinatura e conta, sem propaganda nem cancelamento) e `marketing` (com cancelamento e preferências).
Avisos: `fda`, `pet`, `pet-line` (e-mail com as duas linhas) e `equine`.
As imagens ficam em `public/email/` e só abrem no e-mail depois de publicadas no site.
