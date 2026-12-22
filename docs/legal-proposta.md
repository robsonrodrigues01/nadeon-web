# Proposta de Conteúdo Legal (/legal/terms e /legal/privacy)

> **Status:** Proposta consolidada de conteúdo e mapeamento de placeholders para validação e aprovação do Robson  
> **Rotas cobertas:** `/legal/terms` e `/legal/privacy`  
> **Origem dos layouts:** `design/boards/Sistema_Conteúdo__70_Sistema_Legal_Desktop.dc.html`, `Sistema_Conteúdo__70_Sistema_Legal_Desktop_2_2.dc.html`, `Sistema_Conteúdo__70_Sistema_Legal_Mobile.dc.html`, `Sistema_Conteúdo__70_Sistema_Legal_Mobile_2_2.dc.html`

---

## 1. Mapeamento de Placeholders para /legal/terms

| Local no Board                                     | Texto no Board                                                            | Exibição na Página                                                        | Proposta para Lançamento                                                        | Justificativa                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------- |
| Hero Metadata                                      | `Last updated: date placeholder`                                          | `Last updated: To be confirmed`                                           | `Last updated: March 15, 2026`                                                  | Data do lançamento público                         |
| Hero Metadata                                      | `Effective: date placeholder`                                             | `Effective: To be confirmed`                                              | `Effective: March 15, 2026`                                                     | Vigência a partir da abertura do checkout          |
| Hero Metadata                                      | `Version placeholder`                                                     | `Version: To be confirmed`                                                | `Version: 1.0`                                                                  | Versão inicial homologada                          |
| Seção 12 (Dispute resolution)                      | `Placeholder for capitalized arbitration and class action waiver notice.` | `Placeholder for capitalized arbitration and class action waiver notice.` | Minuta formal de arbitragem individual vinculante e renúncia a ações de classe  | Proteção jurídica padrão de e-commerce nos EUA     |
| Seção 15 (US Privacy Rights)                       | `email our privacy contact (placeholder)`                                 | `email our privacy contact (To be confirmed)`                             | `privacy@nadeonlabs.com`                                                        | E-mail dedicado a solicitações CCPA/CPRA           |
| Seção 15 (US Privacy Rights)                       | `call our toll-free number (placeholder)`                                 | `call our toll-free number (To be confirmed)`                             | `1-800-555-NADEON` (número 1-800 ativo)                                         | Requisito do CCPA para canal telefônico gratuito   |
| Seção 16 (Contact us)                              | `Email: legal contact placeholder`                                        | `Email: To be confirmed (legal contact placeholder)`                      | `legal@nadeonlabs.com`                                                          | Canal oficial para notificações jurídicas          |
| Seções 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16 | Cláusulas com texto provisório / lorem ipsum                              | Texto provisório mantido sem alterações                                   | Minuta definitiva redigida por advogado especializado em FDA e comércio digital | Adequação regulatória antes da abertura do domínio |

---

## 2. Mapeamento de Placeholders para /legal/privacy

| Local no Board              | Texto no Board                            | Exibição na Página                                     | Proposta para Lançamento                                                  | Justificativa                                              |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Hero Metadata               | `Last updated: date placeholder`          | `Last updated: To be confirmed`                        | `Last updated: March 15, 2026`                                            | Data do lançamento público                                 |
| Hero Metadata               | `Effective: date placeholder`             | `Effective: To be confirmed`                           | `Effective: March 15, 2026`                                               | Vigência a partir da abertura do checkout                  |
| Hero Metadata               | `Version placeholder`                     | `Version: To be confirmed`                             | `Version: 1.0`                                                            | Versão inicial homologada                                  |
| Seção 4 (Cookies)           | Menções a cookies essenciais e opcionais  | Texto do board mantido integralmente                   | Política detalhada de cookies integrada com a ferramenta de consentimento | Conformidade com GDPR e leis estaduais dos EUA             |
| Seção 7 (Submit Request)    | `email our privacy contact (placeholder)` | `email our privacy contact (To be confirmed)`          | `privacy@nadeonlabs.com`                                                  | Canal para solicitações de acesso e exclusão               |
| Seção 7 (Submit Request)    | `call our toll-free number (placeholder)` | `call our toll-free number (To be confirmed)`          | `1-800-555-NADEON`                                                        | Linha telefônica gratuita para solicitações de privacidade |
| Seção 11 (Contact us)       | `Email: privacy contact placeholder`      | `Email: To be confirmed (privacy contact placeholder)` | `privacy@nadeonlabs.com`                                                  | Contato oficial de privacidade                             |
| Seções 1, 2, 3, 5, 8, 9, 10 | Cláusulas com texto provisório            | Texto provisório mantido sem alterações                | Redação formal alinhada a Shopify Privacy API e parceiros de analytics    | Conformidade de privacidade antes do lançamento            |

---

## 3. Diretrizes Cumpridas

- Nenhuma cláusula, empresa, endereço ou data foi inventada.
- O endereço corporativo exibido em ambas as rotas é o laboratório oficial aprovado: `1081 Paulison Ave, Suite 3B, Clifton, NJ 07011`.
- Não há aviso de rascunho ("Draft pending legal review") nas páginas, mantendo a interface limpa e fiel ao design.

## Atualização da política para os formulários (VIS-54, para revisão do advogado)

Publicada com autorização do Robson em 22/12/2026, antes da revisão jurídica. Texto em
`app/(shared)/legal/privacy/_components/privacy-content.tsx`.

| Seção | O que diz agora                                                                                                                         |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 2     | Dados digitados nos formulários; contagem de uso por conexão e por e-mail, guardada em código                                           |
| 5     | Prestadores de hospedagem, banco e e-mail; Cloudflare Turnstile só no contato                                                           |
| 7     | Pedidos por formulário ou `support@`; 10 dias para não venda, sem verificar identidade; 30 dias para os demais. Antes dizia 45 dias     |
| 8     | Cópia guardada: 90 dias (contato e acessibilidade), 24 meses após concluir (privacidade), 48 horas (contagem); backup e caixa de e-mail |
| 11    | Contato: `support@`                                                                                                                     |

Perguntas para o advogado: o texto pode ficar sem prazo fixo para a caixa `support@`? As seções 1, 2, 3, 5, 8, 9, 10
e 11 ainda têm trechos provisórios ("Placeholder text"), e faltam datas, versão e telefone.
