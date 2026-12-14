# GDPR

[Abrir o editor](https://obolseiro.github.io/GDPR/) · **Gradientes, Distorção, Paletas e Ruído** · [English](../README.md) · [Como contribuir](CONTRIBUTING.pt-BR.md)

Crie fundos granulados para banners, capas e wallpapers. Escolha uma das 18 paletas, ajuste cinco cores e baixe um PNG no tamanho que quiser. O navegador faz toda a renderização com Canvas 2D. Nenhuma imagem é enviada a um servidor.

![Editor em português com a paleta Damasco](editor-pt.jpg)

A luz no canto inferior esquerdo acompanha as cores da prévia. Experimente alternar entre **Damasco** e **Ametista** ou editar uma cor. O brilho muda suavemente e fica fora do PNG. Se você usa a preferência de movimento reduzido do sistema, a troca é imediata.

## Rode no seu computador

Use Git, Node.js 22.12 ou superior e npm.

```sh
git clone https://github.com/obolseiro/GDPR.git
cd GDPR
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite, normalmente [localhost:5173](http://localhost:5173). O editor começa em português. Clique em **English** no rodapé para mudar o idioma. O navegador guarda essa preferência. Baixe a imagem antes de recarregar a página, pois o desenho e o histórico ficam apenas na sessão do editor.

## Seu primeiro banner

1. Escolha **Suaves → Damasco** para reproduzir os tons de pêssego da imagem acima. Clique em qualquer uma das cinco amostras para editar uma cor.
2. Experimente **38% de ruído**, **64% de suavidade** e **55% de distorção**. Reduza o ruído a zero para comparar a versão lisa com a granulada.
3. Clique nas dimensões abaixo da prévia. Selecione **Banner**, confira a proporção 3:1 e clique em **Aplicar**.
4. Clique em **Baixar PNG** para salvar `gdpr-1500x500.png`.

<details>
<summary>Ver os formatos disponíveis e os campos de tamanho</summary>

![Janela de dimensões com o formato Banner selecionado](size.png)

Cada lado aceita um número inteiro de 1 a 6000 px. Use as setas entre os campos para inverter largura e altura. A prévia usa até 1700 px no lado maior para manter a edição leve. A exportação renderiza de novo nas dimensões escolhidas, por isso o grão pode parecer diferente em escala real. Imagens grandes exigem mais memória.

</details>

## O que muda a cada clique?

| Quero… | Ação |
| --- | --- |
| Manter o desenho e trocar os tons | **Sortear** percorre as seis paletas da coleção sem repetir até esgotá-las. |
| Usar as mesmas cores em outras posições | Clique nas setas ao lado de **Sortear**. |
| Explorar outra composição | **Aleatório** troca paleta, orientação e distorção. Mantém ruído e suavidade. |
| Ver o resultado sem os controles | Use o ícone de ampliar abaixo da prévia. Saia com Esc. |
| Voltar ao ponto de partida | Use a seta circular no topo. O tamanho escolhido é preservado. |

Para um fundo escuro, escolha **Noturnas → Ametista**. Abaixo está o mesmo editor em inglês.

![Paleta Ametista na interface em inglês](night.jpg)

| Atalho | Ação |
| --- | --- |
| Espaço | Gerar outra composição com o foco fora de campos e botões |
| ⌘ / Ctrl + Z | Desfazer |
| ⌘ / Ctrl + Shift + Z | Refazer |
| Esc | Fechar a janela de tamanho ou a prévia ampliada |

## Desenvolvimento

O projeto usa React, TypeScript e Vite. A interface e os textos ficam em [main.tsx](../main.tsx), a geração de cores e textura em [render.ts](../render.ts) e o layout em [style.css](../style.css).

- `npm run build` verifica os tipos e gera a versão estática em `dist/`.
- `npm run preview` serve o último build localmente.
- `npx playwright install chromium` instala o navegador de teste. Depois, rode `npm test`.

Quer corrigir um bug ou propor uma paleta? Consulte o [guia de contribuição](CONTRIBUTING.pt-BR.md) ou [abra uma issue](https://github.com/obolseiro/GDPR/issues/new).

Criado por [@obolseiro](https://github.com/obolseiro). Referências de cor · [Catppuccin](https://catppuccin.com/palette/) e [Nord](https://www.nordtheme.com/docs/colors-and-palettes/).
