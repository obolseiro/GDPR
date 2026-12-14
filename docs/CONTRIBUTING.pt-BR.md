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

3. Faça uma mudança por vez. Para alterar uma paleta, edite os cinco valores hexadecimais em `render.ts` e os nomes correspondentes em `ptNames` e `enNames` em `main.tsx`. A interface agrupa as cores em blocos de seis paletas. Se mudar essa quantidade, ajuste a navegação e os testes juntos.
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
