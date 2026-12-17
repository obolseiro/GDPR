# GDPR · Roteiro de produto

[Recursos atuais](docs/FEATURES.pt-BR.md) · [Contribuir](docs/CONTRIBUTING.pt-BR.md) · [Editor publicado](https://obolseiro.github.io/GDPR/)

O objetivo é criar fundos estáticos e animados em uma tela. A primeira criação deve continuar possível sem conta, sem tutorial obrigatório e sem enviar fotos a um servidor. Cada linha descreve o resultado que permite considerar o recurso pronto.

**Legenda** · **Base** já existe no editor. **Editor** está incluído na versão do GitHub Pages. **Parcial** indica uma base existente com trabalho adicional descrito na linha. Opcional depende de um serviço configurado separadamente.

## 01 · Experimentar sem perder a composição

| Recurso | Estado | Como validar |
| --- | --- | --- |
| Magic Shuffle | Editor | À direita de Aleatório, selecionar paleta, composição, ruído e suavidade ou arredondamento. Sortear só o ruído, desfazer e recarregar. As preferências permanecem e as travas de cor são respeitadas. |
| Antes e depois | Editor | Após editar, segurar B para ver o passo anterior. Soltar ou tirar o foco da janela restaura a prévia. O histórico e a exportação permanecem intactos. |
| Guias inteligentes | Editor | Arrastar até o eixo central horizontal ou vertical. A guia indica o encaixe. Alt ou Option permite ajuste fino. Soltar remove as guias da tela. |
| Histórico visual | Base | A Biblioteca mostra miniaturas da sessão e favoritos. Voltar a uma etapa conserva a possibilidade de refazer até a próxima edição. |
| Restauração individual | Editor | Use o ícone de restaurar ao lado dos ajustes alterados ou o número de formas para voltar ao padrão. Os controles deslizantes também aceitam duplo clique. |
| Zoom e panorâmica | Editor | Ampliar a textura até 100% dos pixels, mover a área visível e retornar a Ajustar. Separar navegação de reposicionamento da arte. |
| Feedback de interação | Editor | Teste a confirmação ao copiar e a opção de vibração em dispositivo compatível. A preferência por movimento reduzido limita animações. Validação física de vibração pendente. |
| Modo Studio | Editor | Entre no modo Zen e pare o mouse por 2,4 segundos. A barra recolhe quando está sem foco. Mova o ponteiro ou use o teclado para recuperá-la. Esc sai. |
| Primeira visita | Editor | Abra Ferramentas pela primeira vez para conferir dicas dispensáveis. A ajuda mantém os atalhos disponíveis. |

## 02 · Direção de arte e cor

| Recurso | Estado | Como validar |
| --- | --- | --- |
| Mesh Editor | Editor | Tornar os pontos de Malha arrastáveis. Ajustar alcance, intensidade e cor por ponto. Ocultar os controles no arquivo final e restaurá-los ao reabrir o projeto. |
| Glass Effect | Editor | Regular desfoque, transparência e refração do vidro. Manter o aspecto em banners e telas verticais. |
| Aberração cromática | Editor | Separar os canais RGB com intensidade e direção. Em zero, conservar o original. |
| Dithering | Editor | Oferecer padrões ordenados, pixelados e monocromáticos com tamanho e níveis ajustáveis. |
| Light Leaks | Editor | Posicionar um vazamento de luz, editar temperatura, alcance e exposição. |
| Liquid Metal | Editor | Criar superfícies cromadas e iridescentes com controles de reflexo e relevo. |
| Camadas | Editor | Adicionar, duplicar, ocultar, ordenar e mesclar gradientes. Desfazer uma operação por vez. |
| Tipografia | Editor | Inserir texto, ajustar fonte, peso, espaçamento e alinhamento. Conferir acentos e quebras na exportação. |
| Harmonia generativa | Editor | Expandir as harmonias existentes com novas combinações reproduzíveis e preservar cores travadas. |
| Correção de cor | Editor | Ajustar temperatura, contraste, exposição e saturação sem modificar os tons de origem. |
| Seletor multiformato | Editor | Complementar HEX com RGB, HSL e OKLCH. Avisar quando uma cor ultrapassar a gama de saída. |
| Paleta flexível | Editor | Reordenar com arraste ou teclado, inserir e excluir cores. Migrar as composições antigas de cinco tons sem alterar sua aparência. |
| Paletas pessoais | Editor | Salvar, nomear, editar e reutilizar uma paleta independentemente da arte favoritada. |
| Claro e escuro | Editor | Em Correção de cor, compare as versões lado a lado. O ZIP usa a mesma exposição das prévias (+48 e −48). |
| Contraste de texto | Editor | Amostrar a área atrás do texto, informar o pior contraste e sugerir cor ou proteção de fundo. |
| Image to Gradient | Editor | Além da extração de cinco cores, reconstruir a posição e o alcance das regiões de uma foto como pontos de Malha editáveis. Processar localmente. |

## 03 · Movimento

**Cápsulas** · Escolha Reta ou Onda e clique em Animar. As cores sólidas circulam sem deslocar as formas. Em três cápsulas, confira 123 → 312 → 231 → 123. Abra Ciclo de cores para inverter ou ajustar a duração de 2 a 30 segundos.

| Recurso | Estado | Como validar |
| --- | --- | --- |
| Timeline | Editor | Controlar duração, reprodução e posição temporal com quadro inicial e final identificáveis. |
| Keyframes | Editor | Animar posição, cores e parâmetros com curvas editáveis. Reproduzir o mesmo quadro ao buscar e ao exportar. |
| Seamless Loop | Editor | Ampliar o loop atual para durações configuráveis sem salto de posição ou velocidade na emenda. |
| Motion Presets | Editor | Aplicar respiração, ondas, flutuação, pulsação e líquido com velocidade e amplitude editáveis. |
| Gradient Morph | Editor | Selecione outra composição do histórico na linha do tempo. Estilos iguais interpolam os parâmetros básicos. Estilos diferentes usam dissolução. Baixe o quadro intermediário em PNG. Os efeitos da composição atual permanecem ativos. |
| Mouse Reactive | Editor | Ative o acompanhamento do ponteiro com a animação pausada e ajuste a inércia. O efeito fica na prévia e respeita movimento reduzido. Em telas de toque, arrastar posiciona a composição. |
| Audio Reactive | Editor | Mapear graves, médios e agudos de um arquivo local a parâmetros. Permitir prévia, ajuste de sensibilidade e remoção do áudio. |
| Exportação animada | Editor | Evoluir a gravação disponível no navegador para MP4, WebM, GIF e sequência PNG com FPS selecionável e cancelamento. |

## 04 · Entrega para design e desenvolvimento

| Recurso | Estado | Como validar |
| --- | --- | --- |
| Copy CSS | Editor | Começar com Linear e Radial. Mostrar uma prévia do CSS gerado e explicar quais efeitos precisam de imagem. |
| Copy React | Editor | Exporte Gradient.jsx e use <Gradient /> em um contêiner responsivo. A suíte transforma o JSX e renderiza o componente isolado com React. |
| Copy Tailwind | Editor | Fornecer classes ou valores arbitrários para os estilos compatíveis com CSS. |
| SVG | Editor | Exportar geometria e gradientes vetoriais compatíveis. Identificar qualquer textura rasterizada. |
| GLSL | Editor | Copie a função gradient(uv) ou salve a opção WebGL como HTML e abra em um navegador com WebGL 2. |
| Design tokens | Editor | JSON inclui color-1, color-2 e demais tons na raiz e nos grupos light e dark. |
| Embed | Editor | O HTML adapta a largura, permite pausar o movimento e respeita a preferência por movimento reduzido. |
| 8K | Editor | Exporte um PNG 7680 × 4320. A partir de 16 MP o PNG simples usa faixas e compressão incremental. Texto, camadas, filtros de acabamento e transições exigem o canvas completo. Verifique a estimativa de memória no seletor de tamanho. |
| Transparência | Editor | Permitir fundo alfa em estilos compatíveis, com quadriculado apenas na prévia. |
| Lotes | Editor | Exportar múltiplas resoluções em pacote único com progresso, nomes distintos e cancelamento. |
| Compressão | Editor | Exibir tamanho estimado e comparação visual ao ajustar a qualidade de JPEG ou WebP. |
| Presets e áreas seguras | Editor | Modelos para redes sociais e dispositivos com margens horizontal e vertical independentes (0–45%). A margem inicial de 10% é uma referência visual e não garante o recorte de cada plataforma. |
| Pacote Light/Dark | Editor | Exportar as duas versões com nomes previsíveis e a mesma resolução. |
| Projeto .gdpr | Editor | Salve uma composição e reabra o projeto v1. Arquivos inválidos ou de outra versão são recusados sem substituir a arte. Links antigos continuam compatíveis. |

## 05 · Compartilhamento e comunidade

| Recurso | Estado | Como validar |
| --- | --- | --- |
| Gradient DNA | Opcional | [Configurar o serviço local](server/README.md), criar um código, abrir e apagar. Expira em sete dias. O editor estático continua usando links. |
| Wallpaper Engine | Editor | Em Pacotes e GIF, escolha Wallpaper completo. O ZIP contém PNG, projeto, HTML interativo e modo econômico. A reprodução depende de navegador ou host HTML. Compatibilidade nativa e consumo por dispositivo não foram medidos. |
| Community Gallery | Editor | Busque por autor, nome ou código, abra uma cópia e edite. Publicação por pull request, revisão manual e permissão CC0 conforme o guia. O link de denúncia e remoção abre uma issue. |

## Verificação local

Execute `npm run build -- --base=/GDPR/`, `npm test` e `node --test server/dna.test.mjs`. A suíte do editor usa Chromium ou Chrome com `USE_CHROME=1`. Os testes de movimento amostram pixels no início, no meio e no fim do ciclo e conferem a transição entre estilos.

## Critérios para cada entrega

- Conferir português e inglês, temas claro e escuro, teclado, toque, foco e redução de movimento.
- Verificar telas entre 320 e 1440 px. Evitar barras de rolagem horizontais e controles que encubram a arte.
- Para mudanças na arte, testar desfazer, refazer, favoritos, links antigos, recarga e exportação. Manter guias e interfaces fora do arquivo.
- Rodar o build e os testes aplicáveis. Atualizar os guias de recursos nos dois idiomas e registrar o estado real da entrega.
