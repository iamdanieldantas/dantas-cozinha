# Ajustes de leitura e cobertura visual — 22/12/2026

## Alterações
- Numeração de etapa em linha, sem coluna reservada; conteúdo em uma coluna no preparo e margens menores em telas estreitas.
- Imagens sempre visíveis no modo de preparo aberto; ingredientes, modo de preparo e ponto/correções continuam recolhíveis.
- Atribuições de licença obrigatória concentradas no registro público acessível pelo rodapé, com receita, etapa, autoria, original e licença. Nenhum crédito obrigatório apagado das imagens de terceiros mantidas.
- Imagens demonstrativas geradas por IA são identificadas como tal. Não são evidência de teste independente, nem aferição de temperatura ou cocção.
- 36 imagens novas geradas, extraídas de quatro conjuntos de fotografias sintéticas e selecionadas por etapa, WebP e carregamento lazy. Cinco fotografias substituídas; 39 fotografias anteriores preservadas.
- Conteúdo culinário, medidas, etapas e fontes das receitas permanecem intactos.

## Auditoria de cobertura (exclui capa)
| Receita | Fotos reais | Imagens geradas | Total |
| --- | ---: | ---: | ---: |
| Gnocchi de mandioquinha com cogumelos no vinho branco, creme de parmesão e avelã tostada | 1 | 1 | 2 |
| Tiramisù na taça | 3 | 0 | 3 |
| Gnocchi clássico com pomodoro, burrata e manjericão | 4 | 0 | 4 |
| Bruschetta de tomate | 1 | 1 | 2 |
| Salada caprese clássica | 0 | 2 | 2 |
| Guacamole | 1 | 1 | 2 |
| Salada de grão-de-bico com frango no pote | 1 | 1 | 2 |
| Lasanha à bolonhesa | 3 | 0 | 3 |
| Estrogonofe de frango | 1 | 1 | 2 |
| Risoto de funghi | 3 | 0 | 3 |
| Escondidinho de mandioca com carne-seca | 0 | 2 | 2 |
| Torta de frango clássica | 5 | 1 | 6 |
| Panqueca de carne com molho branco | 3 | 0 | 3 |
| Bolo de cenoura com cobertura de chocolate | 1 | 1 | 2 |
| Brownie de chocolate | 4 | 1 | 5 |
| Brigadeiro tradicional | 0 | 2 | 2 |
| Pudim de leite com furinhos | 0 | 2 | 2 |
| Bolo clássico de chocolate | 1 | 1 | 2 |
| Cookie com gotas de chocolate | 3 | 2 | 5 |
| Cookie-brownie | 2 | 0 | 2 |
| Pão de queijo clássico | 1 | 1 | 2 |
| Mac & cheese gratinado | 2 | 0 | 2 |
| Macarrão com tomate na pressão | 0 | 2 | 2 |
| Brownie de chocolate e queijo | 3 | 0 | 3 |
| Bolo de fubá de liquidificador | 0 | 2 | 2 |
| Mini Burger — dois blends e molho da casa | 1 | 1 | 2 |
| Prime Rib com salada de batatas e cebola assada | 1 | 1 | 2 |
| Cookie Skillet com caramelo salgado e sorvete | 3 | 0 | 3 |
| Brownie de chocolate — adaptação para forma 20 × 30 cm | 1 | 1 | 2 |
| Empanadas argentinas de carne | 5 | 0 | 5 |
| Focaccia sem sova | 0 | 3 | 3 |
| Risoto de cogumelos com salsinha | 4 | 0 | 4 |
| Bolo de cenoura com especiarias (carrot cake) | 1 | 1 | 2 |
| Torta Basca Cremosa | 0 | 2 | 2 |
| Torta de Limão com Merengue | 5 | 5 | 10 |

**35 receitas, 75 arquivos distintos, 102 imagens exibidas no preparo (incluindo reutilizações pertinentes).** Mínimo de duas por receita validado automaticamente.

## QA local
- content-contract: OK (0.15s).
- dataset-sources-sync: OK (0.28s).
- asset-budget: OK (0.16s).
- dataset-contract: OK (0.13s).
- unit-tests: OK (1.05s).
- python-agents-syntax: OK (0.10s).
- javascript-app: OK (0.26s).
- javascript-data: OK (0.17s).
- angular-domain-unit: OK (2.76s).
- angular-build: OK (24.82s).
- browser-smoke: bloqueado: Chromium não instalado no ambiente local (1.31s).
- angular-browser-smoke: bloqueado: Chromium não instalado no ambiente local (1.82s).
- angular-interactions: bloqueado: Chromium não instalado no ambiente local (1.99s).

Orçamentos Angular (gzip): shell 88.734/92.000 bytes; lazy 26.612/28.000; dados 44.174/45.000. Máximo de imagens por receita: 196.288/500.000 bytes. Dimensões declaradas dos 75 arquivos WebP verificadas localmente.

Os testes de navegador não foram executados com sucesso: o Playwright não encontrou Chromium; a tentativa de instalar recebeu HTTP 403. O PR deve permanecer em rascunho e depender de CI verde e revisão humana, inclusive conferência visual em celular e avaliação editorial de imagens.
