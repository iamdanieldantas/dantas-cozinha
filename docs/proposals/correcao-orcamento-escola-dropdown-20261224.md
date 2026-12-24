# Correção do CI da Escola — 24/12/2026

O PR #54 foi integrado à main, mas o PR #53 ainda não foi integrado. O log mostra 11/14 etapas aprovadas; falharam asset-budget, unit-tests (mesmo orçamento) e angular-interactions (contagem imediata de dropdowns).

- Serialização compacta do dataset gerado, sem alteração semântica, sem retirar conteúdo ou imagens. Redução de 233454 para 179608 caracteres (53846 caracteres de formatação). O limite gzip continua em 45000 bytes. A medição gzip efetiva deverá ser feita no CI.
- Reaplica integralmente o teste de sincronização do PR #53, cujo arquivo base é idêntico ao da main atual. A exigência de um único dropdown aberto e o teste de troca direta permanecem.
- Teste de regressão para garantir que a geração do dataset seja compacta e permaneça sincronizada.

Validação: equivalência semântica conferida no conector; 21 lições, 57 ocorrências de imagem e 35 receitas preservadas. Acesso local a github.com falhou por DNS; harness completo não executado nesta revisão. CI e aprovação humana obrigatórios. Não elevar limites, não ignorar testes, não fazer merge automático. O PR #53 torna-se redundante se esta correção conjunta for integrada.
