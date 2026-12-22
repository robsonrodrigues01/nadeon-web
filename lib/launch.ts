// Newsletter e cupom de 10%: sem lista nem cupom reais, nada aparece no site e a action recusa.
// Troque para true só com a Shopify pronta: plano Grow, app, cupom e email-preferences em PROVIDERS_LIVE (decisão de 2026-12-22).
// Também abre /account/email-preferences.
export const NEWSLETTER_ENABLED: boolean = false;
// Kits e vale-presente ficam escondidos no lançamento. Voltam trocando para true (decisão de 2026-11-26).
export const KITS_ENABLED: boolean = false;
export const GIFT_CARD_ENABLED: boolean = false;
// Formulários de profissionais, afiliados, atacado e cursos: fechados até haver
// alguém para responder (VIS-51). Vale para as páginas e para as actions.
export const APPLICATION_FORMS_ENABLED: boolean = false;
// Ingredients, Offers, Pet Benefit e Pet Concern ainda mostram "To be confirmed".
// Ficam fora do ar (404, sem links) até ter conteúdo real (decisão de 2026-12-19).
export const PENDING_CONTENT_PAGES_ENABLED: boolean = false;
