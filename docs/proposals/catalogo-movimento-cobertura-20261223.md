# Catálogo, movimento e cobertura visual — 23/12/2026

## Escopo

- Três linhas principais (Entrada, Prato principal, Sobremesa), com famílias de pratos em ordem alfabética e pesquisa insensível a acentos.
- Catálogo existente classificado sem alterar receitas, medidas, preparo, autoria ou fontes. Subcategorias adicionais opcionais permitem navegar por famílias relacionadas sem duplicar cards. Categorias vazias não aparecem; Celebrações fica fora da taxonomia (futura coleção).
- Dropdown integrado à lista, seleção clara, busca interna, teclado, foco, Escape e conteúdo recolhido inerte. Tempo e dificuldade continuam combináveis; ingredientes e técnicas não reaparecem como filtros separados.
- Movimento CSS de 150–280 ms: entrada das páginas/cards, expansão dos dropdowns, menu móvel, feedback de favoritos e zoom discreto das fotos de capa no hover. Barra de progresso e skeleton apenas durante navegação pendente; nenhum atraso artificial de carregamento. Respeita `prefers-reduced-motion`. Estilos do catálogo carregados sob demanda para preservar o orçamento inicial do Angular.
- Fotos do preparo permanecem permanentemente visíveis, sob demanda e sem créditos na interface. As novas demonstrações são identificadas como geradas por IA, não como fotos de um preparo executado.

## Auditoria editorial

| Indicador | Antes | Depois |
| --- | ---: | ---: |
| Receitas publicadas | 35 | 35 |
| Receitas com menos de 4 imagens | 21 | 0 |
| Receitas com imagem na etapa final | 30 | 35 |
| Ocorrências de imagens de preparo | 125 | 154 |
| Imagens demonstrativas novas | — | 31 |
| Referências genéricas substituídas | — | 2 |

As 27 primeiras novas demonstrações preenchem as lacunas; quatro adicionais representam resultados mais específicos dos dois nhoques, panquecas de carne e carrot cake. Duas referências genéricas dos nhoques foram substituídas para representar burrata, avelãs e demais elementos da receita. As outras imagens existentes foram preservadas.

Distribuição final: 28 receitas com 4 imagens, 4 com 5, 1 com 6, 1 com 7 e 1 com 9. A capa não entra na contagem. O manifesto canônico armazena origem, dimensões, legenda, associação à etapa e direitos; o JSON público não divulga metadados privados. Os arquivos novos são WebP e foram conferidos visualmente quanto ao conteúdo indicado. A revisão humana de correspondência e qualidade editorial permanece necessária.

O validador e os testes impedem regressão: quatro caminhos de imagem distintos e ao menos uma imagem na última etapa para toda receita, sem lista de exceções. O teste de interação deriva as contagens do manifesto, preserva os requisitos de lazy loading, acessibilidade e navegação e verifica comportamento com movimento reduzido.

## Validação

Base: `74028b50664ad14c8de8bcb1b661df3047e4fcd3` (PR #51 integrado).

Execução local de `python -m harness.runner --mode review --browser` sobre a árvore de implementação; 14/14 etapas aprovadas. O Chromium padrão não estava instalado e o download do Playwright foi bloqueado; foi utilizado Chromium 158 obtido via pacote npm temporário, sem modificar as dependências do projeto. A CI usa o Chromium/Playwright fixado pelo workflow.

| Etapa | Resultado | Duração |
| --- | --- | ---: |
| prepare-stock-photos | OK | 0.12 s |
| content-contract | OK | 0.06 s |
| dataset-sources-sync | OK | 0.06 s |
| asset-budget | OK | 0.08 s |
| dataset-contract | OK | 0.05 s |
| unit-tests | OK | 0.52 s |
| python-agents-syntax | OK | 0.06 s |
| javascript-app | OK | 0.14 s |
| javascript-data | OK | 0.13 s |
| angular-domain-unit | OK | 0.76 s |
| angular-build | OK | 8.71 s |
| browser-smoke | OK | 57.76 s |
| angular-browser-smoke | OK | 58.16 s |
| angular-interactions | OK | 19.92 s |

65 testes Python executados (64 passaram e 1 pulou conforme condição editorial existente); 5 testes de domínio Angular passaram. Build Angular, orçamento de transferência, smoke desktop/mobile e interações passaram. Capturas locais de menu, dropdown e resultado final do Cookie Skillet foram conferidas. Sem execução de release, deploy ou merge.
