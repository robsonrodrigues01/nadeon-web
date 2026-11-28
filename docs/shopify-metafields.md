# Metafields de produto na Shopify

Conteúdo dos produtos que vive na Shopify (decisão de 2026-11-26 em `.maestri/DECISIONS.md`).
Preço, variantes, estoque, planos de assinatura e fotos são campos nativos da Shopify;
o resto fica em metafields do produto, no namespace `nadeon`, com leitura pública na Storefront API.

| Chave              | Tipo                        | Conteúdo                                                          |
| ------------------ | --------------------------- | ----------------------------------------------------------------- |
| `technical_name`   | single_line_text_field      | Subtítulo, ex.: NMN 500 mg                                        |
| `line`             | single_line_text_field      | `human` ou `pet`                                                  |
| `species`          | single_line_text_field      | `dog`, `cat` ou `horse` (só Pet)                                  |
| `format`           | single_line_text_field      | Capsules, Soft chews, Oils...                                     |
| `color`            | color                       | Cor do rótulo usada no site                                       |
| `serving`          | single_line_text_field      | Quanto tomar por vez                                              |
| `servings_per_jar` | number_integer              | Doses por pote                                                    |
| `net_weight`       | single_line_text_field      | Conteúdo do pote                                                  |
| `how_to_use`       | multi_line_text_field       | Modo de usar                                                      |
| `benefits`         | list.single_line_text_field | Benefícios; todos são exibidos como alegação com aviso da FDA     |
| `claims`           | list.single_line_text_field | Alegações; todas são exibidas com aviso da FDA                    |
| `related`          | list.single_line_text_field | Handles de produtos relacionados                                  |
| `actives`          | json                        | Lista de `{name, amount}`                                         |
| `faq`              | json                        | Lista de `{question, answer}`                                     |
| `dosing_by_weight` | json                        | Lista de `{minWeightLbs, maxWeightLbs, dose, servingDescription}` |

## Script de cópia

`scripts/shopify-product-content.mjs` cria as definições que faltam e copia o conteúdo de
`data/products` para os produtos com o mesmo handle. Usa o login do Shopify CLI
(`shopify store auth` com `read_products,write_products`).

```
node --env-file=.env.local scripts/shopify-product-content.mjs          # dry-run, não grava
node --env-file=.env.local scripts/shopify-product-content.mjs --apply  # grava
```

Para não copiar tamanho e doses (`net_weight`, `servings_per_jar`, `serving`, `dosing_by_weight`)
de alguns produtos, use `--skip-size=handle1,handle2`.

Se o CLI não estiver no PATH, defina `SHOPIFY_CLI` com o caminho dele. Rodar de novo sobrescreve
os valores com o conteúdo atual de `data/products`; depois da migração, edite o conteúdo na Shopify.

## Metafield de pets do cliente

Os pets da conta (decisão de 2026-11-26) ficam em um único metafield do cliente, lido e gravado pelo site com a
sessão do cliente na Customer Account API (`customer { metafield }` e `metafieldsSet`, versão 2026-10).

| Dono     | Namespace e chave | Tipo | Conteúdo                                        |
| -------- | ----------------- | ---- | ----------------------------------------------- |
| CUSTOMER | `nadeon.pets`     | json | Lista de pets, cada um validado por `PetSchema` |

Formato: lista JSON de `{id, name, species, breed, birthDate?, weightLbs?, activityLevel?, concerns, photoUrl?}`.

- **Id:** pet novo recebe `crypto.randomUUID()`. Atualizar e remover usam o id; um id que o cliente não tem dá erro (`Pet not found`).
- **Limite:** 10 pets por cliente (`MAX_PETS`). Criar o 11º é recusado; editar e remover sempre funcionam. O valor serializado
  também não passa de 100.000 caracteres (o limite da Shopify para json é 2.000.000).
- **Leitura:** entrada inválida (JSON quebrado, não é lista, pet que não passa em `PetSchema`, id repetido) é descartada. Como a
  gravação reescreve a lista, uma entrada inválida some no próximo salvamento.
- **Gravação:** a lista inteira vai em um `metafieldsSet` com `compareDigest`. Se outra sessão alterou a lista no meio,
  a Shopify devolve `STALE_OBJECT` e o site pede para recarregar, em vez de apagar a alteração.
- **Sem sessão:** ler devolve lista vazia; gravar dá `Authentication required`. Erro 5xx e erro de GraphQL nunca viram lista vazia.

### Acesso da Customer Account API

Conferido na documentação 2026-10 (Customer Account API, `metafieldsSet`, `Customer.metafield`; Admin API,
`metafieldDefinitionCreate`, `MetafieldAccessInput`, permissões de metafields):

- Definição com `access.customerAccount` = `NONE` (padrão), `READ` ou `READ_WRITE`. Para o site ler e gravar é preciso `READ_WRITE`.
- Escrever metafield de CUSTOMER exige o mesmo acesso de alterar o cliente (`customer_write_customers`). O fluxo do site já pede o escopo
  `customer-account-api:full`.
- **Ressalva da própria Shopify:** o acesso da Customer Account API só pode ser ajustado por mutation do Admin API em metafields
  de app (namespace `$app`). Em metafield de lojista, como `nadeon`, só pelo admin da Shopify. Por isso o `--apply` pode ser recusado
  pela Shopify. A documentação não diz se ela recusa ou ignora o campo; só a loja real responde. Se recusar, o script falha com a mensagem
  e o passo manual abaixo resolve.

### Script de definição

`scripts/shopify-customer-metafields.mjs` cria a definição `nadeon.pets` (CUSTOMER, `json`, `access.customerAccount: READ_WRITE`).
Se a definição já existe, só confere o acesso e avisa quando não é `READ_WRITE`. Usa o mesmo executor do Shopify CLI do script de produtos.

```
node --env-file=.env.local scripts/shopify-customer-metafields.mjs          # dry-run, não grava
node --env-file=.env.local scripts/shopify-customer-metafields.mjs --apply  # cria a definição
```

Escopos do Shopify CLI para o `--apply`: a definição de metafield de cliente exige `write_customers` (e `read_customers` para listar as
definições existentes). O login atual só tem `read_products,write_products`, então antes é preciso refazer o login com todos:

```
shopify store auth --store <loja>.myshopify.com --scopes read_products,write_products,read_customers,write_customers
```

Passo manual se a Shopify recusar o acesso pela API: Admin, Configurações, Dados personalizados, Clientes, Adicionar definição
(namespace e chave `nadeon.pets`, tipo JSON) e, em Acesso, marcar a Customer account como Leitura e gravação.
