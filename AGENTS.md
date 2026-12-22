<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Regras do projeto Nadeon

Antes de qualquer tarefa, leia este arquivo e as seções 0 e 1.4 do plano v3 em
`/Users/robsoncoffy/Documents/Nadeon/Website/plano-v3-nadeon-web.md`.
Documentação interna em português do Brasil, sem travessão; código, rotas e textos
do site em inglês. Preserve o bloco gerado pelo Next acima.

### 1. Fluxo

O projeto não usa mais o Maestri: não há reserva, heartbeat, `BLOCKED`, `DONE` nem
estado em `.maestri/`. Trabalhe em um branch próprio, em worktree separado
(`/Users/robsoncoffy/Documents/Nadeon/Website/worktrees/<ID>`), e faça commit nele.
O merge no `main` exige autorização explícita do Robson: o hook `post-merge` do
checkout central envia o `main` ao GitHub, e isso publica o site em produção.
Se algo impedir a tarefa, pare e explique ao Robson o motivo e o que destrava.
Deploys de produção, domínio, DNS, credenciais, pagamentos reais e gastos
exigem aprovação explícita do Robson. Segredos ficam fora do Git.

Capacidade do Mac (16 GB, travou em 14/11): no seu worktree rode só os testes da
sua área (`pnpm vitest run <pasta>`), lint e typecheck. Comando pesado (`pnpm gate`,
`pnpm build`, `next build`, suíte completa do Vitest) só um por vez no Mac inteiro:
`until mkdir /tmp/nadeon-heavy.lock 2>/dev/null; do sleep 15; done`, rode o comando
e depois `rmdir /tmp/nadeon-heavy.lock`, mesmo se falhar. O gate completo roda uma
vez, antes do merge.

- Certo: entregar o commit no branch da tarefa e pedir autorização para o merge.
- Errado: fazer merge no `main` sem autorização ou dizer que está pronto com o gate falhando.

### 2. Escopo

Altere só o que a tarefa pede. `package.json`, lockfile,
configs, `lib/contracts/`, `styles/tokens.css` e layout raiz (`app/layout.tsx`)
são compartilhados e exigem autorização específica do Robson.

- Certo: alterar apenas a rota e os testes listados na tarefa.
- Errado: ajustar `package.json` para resolver uma tarefa que só autoriza uma página.

### 3. Bibliotecas

Use só bibliotecas presentes no `package.json`. Se precisar de outra, justifique
e aguarde a autorização do Robson.

- Certo: reutilizar uma biblioteca já declarada.
- Errado: instalar um pacote novo por conveniência, inclusive como dependência de desenvolvimento.

### 4. Visual

Use os tokens de `styles/tokens.css`, sem cores hex soltas. As referências são
as telas desktop e mobile de `design/boards/` da página em questão; confira ambas.

- Certo: `color: var(--fg)` seguindo as duas telas da tarefa.
- Errado: `color: #fff` ou implementar só a referência desktop.

### 5. HTML semântico

Ação usa `<button>`; navegação usa `<a>` via `next/link`. Campos usam `<input>`,
`<select>` ou `<textarea>` com `<label>` associado; grupos de opções usam
`<fieldset>` com `<legend>`. Botão só com ícone recebe `aria-label` e ícone decorativo
com `aria-hidden="true"`. O design usa div para tudo; o código não copia isso.

- Certo: `<button type="button">Add to cart</button>` e `<Link href="/cart">Cart</Link>`.
- Errado: `<div onClick={addToCart}>Add to cart</div>` ou campo sem label.

### 6. Dados

Consuma dados somente pelos contratos de `lib/contracts/`, usando seus providers.
Até a onda 4, use mocks aprovados; integrações reais entram na onda 4.
Exemplos do design (`[X]`, `$XX`, `(example)`) pertencem aos mocks, nunca a texto
fixo em componentes. Respeite as decisões fechadas da seção 0 do plano v3.

- Certo: renderizar o nome retornado pelo `AccountProvider` mock.
- Errado: fixar `Alex (example)` no JSX ou consultar a Shopify diretamente na página.

### 7. Preço

Preço vem sempre do `CatalogProvider`, com a moeda do mercado. Formate com
`Intl.NumberFormat`; nunca concatene `$` nem fixe USD para todos os mercados.

- Certo: `new Intl.NumberFormat(locale, { style: "currency", currency: price.currencyCode }).format(Number(price.amount))`, com `price` do catálogo no mercado selecionado.
- Errado: `"$" + price.amount` ou preço fixo copiado do design.

### 8. Conformidade

Alegação de benefício com asterisco usa `<Claim>`, que injeta o aviso da FDA.
Páginas Pet exibem `For animal use only`; onde houver produto de cavalo, inclua
também o aviso equino aprovado. Use apenas depoimentos, números, lotes e COAs reais.
No lançamento, reviews ficam em `No reviews yet`, sem botão; sem laudos, mostre
`first lots publishing soon` com busca desligada. Texto legal do design é rascunho
e exige revisão jurídica antes de abrir o domínio.

- Certo: `<Claim>{benefit.text}</Claim>` e os avisos Pet/equino aplicáveis.
- Errado: benefício com asterisco fora de `<Claim>` ou inventar nota, depoimento ou COA.

### 9. Acessibilidade

Garanta contraste AA nos dois temas, foco visível, navegação por teclado e alvos
interativos de pelo menos 44 × 44 px. Confira estados de foco e a ordem de navegação.

- Certo: botão de 44 × 44 px acessível por Tab e acionável pelo teclado, com foco visível.
- Errado: alvo de 20 px, foco removido ou ação disponível só ao passar o mouse.

### 10. Imagens

Use `next/image` com `width`, `height` e `alt`. O texto alternativo descreve a
imagem; use `alt=""` quando ela for puramente decorativa.

- Certo: `<Image src={image.src} width={image.width} height={image.height} alt={image.alt} />`.
- Errado: `<img src={image.src} />` sem dimensões nem texto alternativo.

### 11. Skills

Confira as skills instaladas no seu CLI e leia as aplicáveis: `ponytail` para
simplicidade; `tdd` quando houver implementação ou correção testável;
`diagnosing-bugs` ao investigar falhas. Não presuma instalação nem invente uso;
se alguma faltar, registre a ausência e siga as regras do projeto.

- Certo: ler `tdd`, se instalada e aplicável, e provar falha antes da correção.
- Errado: afirmar que usou uma skill sem verificar sua existência e ler suas instruções.

### 12. Pronto

Exija `pnpm verify` verde no worktree, diff dentro do escopo e revisão do diff
(`git diff main...<branch>`) antes de pedir o merge. Na entrega, informe o SHA, o
resultado da verificação, um resumo e os riscos.
Para interface, confira a tela em 375, 768 e 1280 px. Playwright, Lighthouse e axe
rodam no CI; se não rodaram, diga isso sem afirmar que foram executados.
Documentação exige só o diff como evidência.

- Certo: verify verde, diff revisado, telas conferidas e merge só depois da autorização.
- Errado: declarar verify verde sem executar ou usar mocks como prova de integração real.

### 13. Providers no cliente

Componente cliente (`"use client"`) só importa de `lib/providers/client`. Nunca importe de `lib/providers` em componente cliente. Formulários (newsletter, contato, e-mail do quiz) usam Server Actions. O carrinho é exceção: ele vive no navegador, então adicionar, alterar e remover itens usa `cartProvider` de `lib/providers/client` direto no cliente, no mesmo padrão do ProductCard.

### 14. Preço e moeda

Todo preço exibido passa por `formatMoneyWithMarket` ou `formatMarketPrice` de `lib/market/formatter.ts`, com a moeda do mercado. Proibido `Intl.NumberFormat("en-US")` fixo, helper de preço local e qualquer valor de preço, frete ou desconto escrito no código: tudo vem dos dados ou do mercado.

- Certo: `import { cartProvider } from "@/lib/providers/client"` em componente cliente e server action para formulários.
- Errado: `import { formsProvider } from "@/lib/providers"` dentro de arquivo com `"use client"`.
