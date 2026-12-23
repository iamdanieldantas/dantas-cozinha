# Remoção de créditos visíveis de imagens — 22/12/2026

Escopo aprovado: fotos e preparo sempre abertos; retirar fontes, autores, créditos e licenças das imagens da interface. Não alterar as fontes culinárias das receitas.

- 33 arquivos de preparo com atribuição obrigatória deixam o catálogo e o artefato publicado. 24 referências substitutas foram selecionadas no Pexels; nove imagens redundantes foram retiradas sem diminuir a cobertura mínima. Três capas CC BY/CC BY-SA foram substituídas por fotos do mesmo prato no Pexels.
- O catálogo mantém 35 receitas, 66 imagens de preparo distintas, 92 ocorrências e mínimo de duas imagens por receita, sem contar a capa. As 36 imagens demonstrativas geradas por IA anteriores permanecem identificadas.
- Licença Pexels: https://www.pexels.com/license/ (atribuição facultativa). Autoria, página de origem, licença e ID de cada seleção estão apenas no manifesto editorial. Para capas já existentes do Unsplash/Pexels, os termos gerais dispensam atribuição; não se inventou autoria ausente.
- O rodapé e as páginas estáticas não apresentam página ou link de licenças. O JSON público Angular não inclui os metadados de origem das imagens. O legado de testes não renderiza créditos das capas.
- Antes de testar/compilar, `python scripts/prepare_stock_photos.py` materializa as novas fotos em WebP local; o processo rejeita formato/dimensão/tamanho inválidos e falha se o CDN não responder. Os arquivos de cache não são versionados; o site de produção entrega as fotos de preparo pelo próprio Pages, sem CDN no navegador.
- Bloqueios: o ambiente de execução local não tem checkout funcional nem acesso aos arquivos binários do CDN. Seleções conferidas por descrição e autoria na página de origem, mas a inspeção visual das novas fotos e a execução integral do harness ainda precisam ser realizadas no CI e na revisão humana. PR em rascunho; nenhuma publicação automática.
