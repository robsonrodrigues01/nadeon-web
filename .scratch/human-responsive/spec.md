# Home Human com zoom e telas largas

Status: ready-for-agent

## Problem Statement

Ao diminuir o zoom, vejo o banner de “Find your formula” ocupar toda a largura, mas perco a tampa do Full Charge e a base dos frascos. O texto fica longe dos produtos. Abaixo, “Build your daily routine” se concentra numa faixa mais estreita que “Shop by age”. Ao ampliar a página, preciso conseguir ler e operar os controles sem perder conteúdo.

## Solution

Preservar as fotos aprovadas e os produtos inteiros. Alinhar o conteúdo da home em uma grade comum, com fundos de ponta a ponta. Usar a largura disponível para mostrar mais fórmulas, mantendo os cards compactos. Deixar que a ampliação do navegador aumente o texto e reorganize a página.

## User Stories

1. Como visitante, quero ver todos os produtos do quiz da tampa à base para reconhecer as quatro fórmulas.
2. Como visitante, quero ver BioHack, Full Charge e Day Shift sem distorção para identificar cada embalagem.
3. Como visitante, quero o texto próximo dos produtos para associar cada chamada à sua foto.
4. Como visitante, quero trocar os banners sem deslocar o conteúdo abaixo para continuar lendo.
5. Como visitante em monitor largo, quero títulos e controles alinhados para acompanhar a passagem entre seções.
6. Como visitante em 4K, quero ver mais opções por vez para comparar fórmulas sem esperar o giro completo.
7. Como comprador, quero cards compactos com preço e ação visíveis para comparar e comprar.
8. Como comprador, quero filtrar por formato para localizar uma fórmula sem percorrer a lista inteira.
9. Como comprador, quero manter o filtro ao mudar o zoom para continuar de onde estava.
10. Como visitante, quero pausar o movimento para ler os detalhes de uma fórmula.
11. Como visitante, quero navegar manualmente pelo catálogo para alcançar inclusive o último produto.
12. Como visitante no celular, quero deslizar os cards sem arrastar a página lateralmente para manter a leitura.
13. Como visitante no tablet, quero mudar a orientação sem perder títulos, fotos ou botões para continuar navegando.
14. Como visitante com baixa visão, quero ampliar a tipografia para ler descrições e avisos.
15. Como visitante que usa teclado, quero alcançar controles com foco visível para navegar sem mouse.
16. Como visitante sensível a movimento, quero que minha preferência por movimento reduzido seja respeitada para navegar com conforto.
17. Como visitante, quero consultar ingredientes, quantidades e laudos com zoom alto para verificar cada informação.
18. Como assinante, quero ler as condições e acessar a assinatura em qualquer tela para escolher a frequência.

## Implementation Decisions

- Aplicar a grade à home Human inteira, incluindo carrossel, faixas etárias, ciência, ingredientes, comparação, rotina, assinatura, laudos e blocos finais. Usar margens fluidas comuns nos blocos equivalentes. Limitar a largura de leitura dos parágrafos dentro da grade. Preservar fundos panorâmicos e a composição própria das fotos.
- No Hero, separar a área segura de produto e texto do fundo que pode sangrar. Preservar a proporção intrínseca das artes, próxima de 2,45 para 1 no desktop. Em telas extremas, acomodar a composição inteira e prolongar apenas o fundo quando necessário. Não esticar a foto nem repetir o produto. Usar as artes móveis aprovadas em telas estreitas. Evitar que texto, indicadores ou pausa cubram embalagens.
- Dimensionar os slides pelo mesmo espaço disponível. O limite atual de 800 px na altura mínima combinada com preenchimento e recorte explica a perda vertical acima de aproximadamente 1960 px de largura útil. Remover a dependência desse recorte. Manter texto e ações na mesma composição do produto em todos os slides.
- Na rotina, substituir a faixa limitada a 66 rem pela grade comum. Manter uma fileira e quatro cards completos na posição inicial em desktop de 1280 px. Mostrar pelo menos cinco a 1920 px e seis a 2560 px com catálogo suficiente. Medir com movimento pausado antes do primeiro avanço. Se todos couberem, parar o avanço e dispensar controles de deslocamento. Não duplicar itens para ocupar espaço.
- Preservar o avanço lento da direita para a esquerda, pausa, toque, setas, filtros e compra. Recalcular limites ao redimensionar sem perder a categoria ativa. Manter “Build your daily routine” em uma linha quando couber. Priorizar leitura e quebra natural sob ampliação.
- Usar tokens existentes e tipografia relativa que cresça com zoom. Preservar contraste AA, ordem de foco e alvos de pelo menos 44 × 44 px. Manter textos do site em inglês, dados e preços dos providers e contratos atuais.

## Testing Decisions

- Usar a home Human renderizada como ponto principal de teste. Avaliar o que a pessoa vê e consegue fazer. Não aprovar por nomes de classes, tamanho do arquivo ou retângulo da imagem, que pode estar inteiro mesmo com o produto cortado.
- Reaproveitar testes da rota Human, de semântica das homes e do Hero para navegação, toque, pausa, movimento, filtros, teclado e carrinho. Complementar com inspeção visual no navegador. Playwright, axe e Lighthouse somente no CI.
- Registrar antes e depois em 375, 768 e 1280 px. Conferir também 320, 1024, 1440, 1920, 2560, 3440 × 1440 e 3840 × 2160 em pixels CSS. Testar ambos os lados das mudanças de layout, inclusive 1023 e 1024 px.
- Em janela desktop de 1440 × 900 a 100%, variar o zoom real entre 25%, 50%, 75%, 100%, 125%, 150%, 200% e 400% onde suportado. Registrar navegador, zoom e largura CSS observada. Voltar a 100% sem recarregar. Testar separadamente o redimensionamento e a rotação móvel.
- Pausar cada slide e comparar com a arte original. Conferir tampa, base, proporção, texto e controles. Reproduzir o caso crítico do quiz com largura útil próxima de 5800 px. A troca de slide não deve deslocar o início da próxima seção em condições iguais.
- Conferir alinhamento das bordas de conteúdo equivalentes, ausência de rolagem horizontal na página e leitura das tabelas, avisos e ações. A 200%, o texto deve aumentar de forma perceptível. A 320 px, todo conteúdo deve permanecer acessível.
- Com catálogo completo e depois categoria curta, verificar contagem inicial, alcance do último card, pausa, retomada, movimento reduzido, foco visível, toque e adição ao carrinho. Mudar zoom com filtro ativo e repetir. Registrar capturas e falhas por cenário.

## Out of Scope

Redesenho de embalagens, campanhas novas, alteração de preços, descontos, conteúdo comercial, checkout, páginas de produto, linha Pet e mudanças globais em outras rotas.

## Further Notes

A referência é a captura enviada com o slide do quiz e o carrossel juntos. Os mínimos de cards e a matriz de telas são critérios propostos para tornar a aprovação reproduzível. Esta entrega documenta o trabalho futuro.
