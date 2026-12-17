# Como contribuir

[English](../CONTRIBUTING.md) · [Voltar ao README](README.pt-BR.md)

Para relatar um problema, [abra uma issue](https://github.com/obolseiro/GDPR/issues/new). Inclua navegador, sistema, passos para reproduzir, resultado esperado e resultado observado. Se o problema estiver na imagem, informe também a paleta, os ajustes e o tamanho exportado.

## Da ideia ao pull request

1. Faça um [fork do projeto](https://github.com/obolseiro/GDPR/fork). Nos comandos abaixo, substitua SEU-USUARIO pelo seu login.
2. Prepare a cópia local com Node.js 22.12 ou superior.

```sh
git clone https://github.com/SEU-USUARIO/GDPR.git
cd GDPR
git remote add upstream https://github.com/obolseiro/GDPR.git
git switch -c feat/minha-melhoria
npm ci
npm run dev
```

3. Em `palettes.ts`, cada linha contém a coleção, os nomes em português e inglês cinco cores hexadecimais e a cor de fundo das cápsulas. Preserve a ordem dos modelos e atualize as contagens em `editor.spec.ts`.
4. Confira os dois idiomas, o uso pelo teclado, a tela de celular e a exportação. Adicione um cenário em `editor.spec.ts` ou `studio.spec.ts`. Atualize os dois READMEs e os guias de recursos em [português](FEATURES.pt-BR.md) e [inglês](../FEATURES.md).
5. Em outro terminal, execute as verificações na raiz do projeto.

```sh
npx playwright install chromium
npm run build
npm test
```

Os testes usam a porta 5173. Se ela já estiver ativa, confirme que pertence a este projeto. Para atualizar as quatro capturas do editor no macOS ou Linux, execute `SCREENSHOTS=1 npm test` e confira os arquivos em `docs/`.

6. Revise os arquivos antes de enviar. Inclua arquivos novos com `git add caminho/do/arquivo`.

```sh
git add -p
git diff --cached
git commit -m "Descreva a mudança"
git push -u origin HEAD
```

7. Abra um pull request do seu fork para `obolseiro/GDPR` na branch `main`. Explique o problema, a solução e como testar. Para mudanças de interface, inclua capturas de antes e depois e vincule a issue relacionada.

## Galeria

Envie uma proposta por pull request em `Gallery.tsx` com identificador único, título, crédito e uma cena validada de um projeto v1. Remova dados pessoais. Inclua uma prévia e declare que criou a arte e autoriza sua redistribuição e remix sob CC0. A equipe revisa autoria, permissão e funcionamento antes da inclusão. Para denunciar ou solicitar remoção, abra uma issue com o código da obra. Evite expor dados pessoais.
