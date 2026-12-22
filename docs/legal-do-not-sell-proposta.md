# Proposta de Conteúdo Legal (/legal/do-not-sell)

> **Status:** Proposta de conteúdo e mapeamento de placeholders para validação e aprovação do Robson  
> **Rota coberta:** `/legal/do-not-sell` (Do Not Sell or Share My Personal Information)  
> **Origem dos layouts:** `design/boards/Sistema_Conteúdo2__70_Sistema_Do_not_sell_or_share_Desktop_copy.dc.html` e `Sistema_Conteúdo2__70_Sistema_Do_not_sell_or_share_Mobile_copy.dc.html`

---

## 1. Mapeamento de Placeholders para /legal/do-not-sell

| Local no Board                    | Texto no Board                                       | Exibição na Página                                                                                 | Proposta para Lançamento                                                         | Justificativa                                                                                                                           |
| --------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Hero Metadata                     | `Last updated: [date placeholder]`                   | `Last updated: To be confirmed`                                                                    | `Last updated: March 15, 2026`                                                   | Data prevista de lançamento público da loja.                                                                                            |
| Card Global Privacy Control (GPC) | `We honor GPC signals`                               | `We honor GPC signals (To be confirmed)`                                                           | `We honor GPC signals`                                                           | O site ainda não implementa detecção nem aplicação de GPC; identificado como To be confirmed para não alegar comportamento inexistente. |
| Card Global Privacy Control (GPC) | `...we treat it as a request to opt out...`          | `...we treat it as a request to opt out of sale and sharing for that browser (To be confirmed)...` | `...we treat it as a request to opt out of sale and sharing for that browser...` | Tratamento de opt-out via sinal GPC do navegador a ser homologado juridicamente e implementado.                                         |
| Card Global Privacy Control (GPC) | `...submit this form while signed in [placeholder].` | `...submit this form while signed in To be confirmed.`                                             | `...submit this form while signed in to your account.`                           | Instrução clara ao consumidor autenticado para vincular a preferência do navegador ao perfil da conta.                                  |
| Card Global Privacy Control (GPC) | `GPC detected in this browser (example state)`       | `GPC detected in this browser (To be confirmed)`                                                   | `GPC signal detected (Opt-out active)` / `No GPC signal detected`                | Indicador dinâmico real baseado no cabeçalho/API `navigator.globalPrivacyControl`; no board é exemplo.                                  |

---

## Textos do pedido, para revisão do advogado (VIS-50)

Já estão no código, mas são proposta. Os prazos vêm de levantamento próprio, não de parecer. Eles só aparecem
na página com os formulários ligados. Nada disso deve ser ligado antes da revisão e de haver quem cumpra os prazos.
Os números ficam em `lib/forms/privacy.ts`.

| Onde                      | Texto                                                                                                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lateral, passo 1          | `We confirm receipt within 5 business days.`                                                                                                                                                                         |
| Lateral, passo 2          | `We verify your identity if needed. Opt-out requests skip this step.`                                                                                                                                                |
| Lateral, passo 3          | `We complete opt-out requests within 10 days, and access, delete and correct requests within 30 days.`                                                                                                               |
| Lateral, outros meios     | Só o e-mail `support@nadeonlabs.com`. Telefone e endereço saíram até existirem.                                                                                                                                      |
| Formulário, verificação   | `How we verify you. We may email you to confirm it is you and ask for details that match our records, such as a recent order number. We only use this information to verify your request.` Não aparece em não venda. |
| Formulário, declaração    | `I confirm that I am the person named above, or I am authorized to act for them. The information I gave is accurate.` Texto antigo; agora não é pedido em não venda.                                                 |
| Formulário, prazo         | `We complete this request within 10 days.` ou `30 days`, conforme o pedido                                                                                                                                           |
| Confirmação, recebido     | `We received your request today. We confirm it by email within 5 business days.`                                                                                                                                     |
| Confirmação, verificação  | `We may email you to verify your identity.` Não aparece em não venda.                                                                                                                                                |
| Confirmação, fim          | `We complete your request within 10 days and email you the result.` ou `30 days`                                                                                                                                     |
| Confirmação, contato      | `Questions? Send your reference to support@nadeonlabs.com.`                                                                                                                                                          |
| E-mail à pessoa (inteiro) | Assunto, prazo, identidade e contato: função `confirmationMail` em `lib/forms/messages.ts`                                                                                                                           |

Perguntas para o advogado:

1. Os prazos de 10 dias, 30 dias e 5 dias úteis podem ser prometidos a todos os estados?
2. Não venda sem verificação e sem declaração serve também para Colorado e Nevada?
3. O e-mail precisa explicar melhor a verificação, citar o prazo de extensão ou o direito de recurso?
4. No pedido de exclusão, é preciso avisar que o registro do pedido fica guardado por 24 meses? Hoje não avisa.
5. O que pedir ao representante (`Proof of authorization will be requested.`)?
6. O cartão do Global Privacy Control e a data `Last updated` continuam como `To be confirmed`. Qual o texto final?

---

## 2. Conformidade com as Diretrizes da Onda 2

1. **Passo 8 do Briefing W2:** Todo placeholder do board (`[X]`, `[XX]`, `[placeholder]`, `[privacy email]`, `[date placeholder]`, etc.) foi substituído por `"To be confirmed"` no código de produção. Nenhum dado fictício foi incluído como texto estático.
2. **Integração com Contrato:** O formulário consome `formsProvider.sendPrivacyRequest` via Server Action conforme o contrato em `lib/contracts/forms.ts` (`PrivacyRequestTypeSchema` incluindo `do_not_sell`).
3. **Acessibilidade e Semântica:** Uso rigoroso de formulários semânticos (`<fieldset>`, `<legend>`, `<label>`, `<input>`, `<select>`, `<button>`), navegação com `next/link`, contraste testado e áreas de clique superiores a 44 × 44 px.
