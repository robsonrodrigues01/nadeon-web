# Banners da home Human em telas menores

Status: ready-for-agent

## Problem Statement

Na home Human, o celular mostra os mesmos produtos do desktop em cenas diferentes. Na primeira visita em 390 × 844, o aviso de cookies cobre o pote do BioHack. Em 844 × 390, a foto começa em 389 px. Em algumas visitas, o navegador baixa duas versões do primeiro banner. A assinatura e a chamada final transferem imagens maiores no celular que no desktop.

## Solution

Adaptar as quatro campanhas aprovadas para telas menores, com produtos visíveis mais cedo, controles acessíveis e imagens adequadas à densidade da tela. Preservar o desktop a partir de 1024 px. Otimizar as três faixas secundárias identificadas na auditoria.

## User Stories

1. Como visitante, quero reconhecer a campanha ao trocar de dispositivo para continuar de onde parei.
2. Como visitante, quero ver a água e os reflexos do BioHack para reconhecer a primeira campanha.
3. Como visitante, quero ver o Full Charge na cozinha iluminada para associá-lo à rotina matinal.
4. Como visitante, quero ver a mulher usando Day Shift e o frasco para entender o uso.
5. Como visitante, quero ver os quatro produtos do quiz na bancada clara para comparar as opções.
6. Como comprador, quero reconhecer embalagens e nomes sem cortes para escolher com segurança.
7. Como visitante novo, quero identificar o produto antes do aviso de cookies para entender a proposta antes de rolar.
8. Como visitante, quero manter acesso às opções de cookies para exercer minha escolha.
9. Como usuário de tela pequena, quero ler as chamadas sem sobreposições para escolher uma ação.
10. Como usuário em paisagem, quero ver produto e chamada juntos para aproveitar a largura.
11. Como usuário de tablet, quero uma composição proporcional para evitar margens excessivas.
12. Como usuário de tela de alta densidade, quero detalhes nítidos para reconhecer os produtos.
13. Como usuário de rede limitada, quero baixar só a versão aplicável de cada slide para economizar dados.
14. Como usuário de toque, quero deslizar e selecionar campanhas para navegar pelos quatro destaques.
15. Como usuário de teclado, quero foco visível e pausa para controlar a rotação.
16. Como usuário de leitor de tela, quero descrições coerentes com a imagem para entender a oferta.
17. Como usuário com movimento reduzido, quero manter minha preferência para ler no meu ritmo.
18. Como usuário com zoom, quero acessar o conteúdo sem rolagem lateral para ler e navegar.
19. Como visitante, quero que a próxima seção fique estável quando o slide mudar para não perder a posição.
20. Como assinante, quero ver a caixa com todos os produtos sem transferir uma foto maior que o necessário.
21. Como tutor, quero ver o cão inteiro e a chamada Pet para conhecer a outra linha.
22. Como comprador, quero ver os quatro potes ao final e conseguir usar os dois botões.
23. Como visitante do desktop, quero manter as fotografias, proporções, textos e controles aprovados.

## Implementation Decisions

- Preservar a aparência do desktop a partir de 1024 px, inclusive as imagens, o alinhamento e o comportamento. Manter a ordem, os destinos, os dados do catálogo e a lógica de ofertas.
- Usar as fotos horizontais como referências de cena e de embalagem. Produzir versões verticais com textura natural e iluminação coerente. Buscar largura útil de 1320 px nos originais, sem ampliar arquivos pequenos para simular nitidez. Revisar rótulos e anatomia.
- Fazer a seleção responsiva antes do download. Priorizar apenas o slide inicial aplicável. Ajustar a largura solicitada à área real de exibição e à densidade do dispositivo.
- Reduzir os vazios e antecipar a imagem. No celular em retrato, usar uma fotografia contínua de ponta a ponta, com texto e botões sobre a área livre do cenário e produtos abaixo deles. Abaixo de 1024 px, exibir o aviso compacto de cookies somente após rolar, sem alterar as preferências de consentimento. Buscar controles na primeira tela sem aviso. Em telas curtas, permitir rolagem vertical para preservar leitura e alvos de toque. Usar composição lateral em paisagem quando houver espaço.
- Otimizar as fotos móveis de assinatura e encerramento e criar recorte quadrado do cão. Preservar as cenas de What to expect e da FAQ.

## Testing Decisions

- Usar a home Human renderizada como ponto principal de teste. Verificar o que o visitante vê, aciona e baixa. Evitar testes acoplados a classes ou à estrutura interna.
- Ampliar os testes responsivos existentes de encaixe das embalagens, estabilidade ao mudar de slide, zoom, teclado e controles de 44 px. Conservar os testes de imagens e de consentimento.
- Comparar os quatro slides com e sem aviso, em 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 844 × 390. Conferir a transição 1023/1024, 1280 e 1440 px, zoom de 400% e telas largas. Usar a mesma campanha pausada e o mesmo estado de consentimento ao comparar com o desktop anterior.
- Confirmar rótulos, enquadramento, contraste AA, foco, gestos, pausa, movimento reduzido, destinos e ausência de deslocamento da próxima seção. Em 844 × 390 o produto deve aparecer antes da rolagem.
- Conferir requisições com cache frio em 1×, 2× e 3×. Verificar que nenhuma versão oculta do primeiro banner é baixada. Comparar a transferência em 390 px com assinatura de 259 kB, encerramento de 208 kB e cão de 111 kB. Registrar qualidade e bytes, sem inferir desempenho de campo.

## Out of Scope

Redesenhar o desktop, alterar regras de consentimento, políticas, preços, catálogo, copy, outras páginas ou publicar em produção.

## Further Notes

Auditoria de 22/12/2026 no Chrome emulado. A versão de referência é 829af8d. O carrossel começa a mostrar a imagem em 419 px no celular de 390 × 844 e termina em 906 px. A referência de desktop em 1440 px transferiu 81 kB extras do primeiro retrato. Validar resultados com a mesma metodologia.
