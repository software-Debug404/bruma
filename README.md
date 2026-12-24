# Bruma Cafés Especiais

**Uma torrefação fictícia de Minas Gerais, três versões da mesma loja e um comparador interativo.**

Na primeira Bruma, a capa convida a conhecer a origem do café. Na segunda, o contorno das serras conduz a passagem de uma cena para outra. Na terceira, a própria embalagem guia a escolha do lote, da paisagem ao catálogo.

[**Comparar as três versões online**](https://cowboydev.com.br/bruma/) · [**Baixar o projeto completo em ZIP**](https://github.com/software-Debug404/bruma/archive/refs/heads/main.zip) · [Vídeo da comparação em MP4](docs/bruma-tres-versoes.mp4) · [Comparador das três versões](bruma-cafes-complete/comparar.html)

![Comparador em tela larga. Original e Motion exibem a serra ao amanhecer. Complete coloca a embalagem sobre uma paisagem ilustrada.](docs/bruma-tres-versoes.jpg)

## Como experimentar

1. Abra [cowboydev.com.br/bruma](https://cowboydev.com.br/bruma/) ou, para usar offline, extraia o ZIP e abra o **`index.html` da raiz** no navegador. Ambos levam ao comparador.
2. Clique em **Ver sequência**. Em 20 segundos, as três lojas percorrem a abertura, os destaques, o catálogo, a torrefação e o guia de preparo. Pressione **Esc** para interromper.
3. Alterne entre **Computador** e **Celular**. Use **Ampliar** para explorar uma versão ou os controles inferiores para repetir a mesma ação nas três.

Para visitar cada loja em tela cheia, abra [Original](https://cowboydev.com.br/bruma/bruma-cafes/), [Motion Design](https://cowboydev.com.br/bruma/bruma-cafes-motion/) ou [Complete Experience](https://cowboydev.com.br/bruma/bruma-cafes-complete/).

Para levar apenas o comparador, baixe [`bruma-cafes-complete/comparar.html`](bruma-cafes-complete/comparar.html) pelo botão **Download raw file** do GitHub. Esse arquivo contém as três lojas, inclusive imagens, fontes e scripts. Abra-o localmente com JavaScript habilitado. A experiência funciona offline, sem instalar dependências.

## As três versões e as skills do Pensar

O Pensar reúne as orientações de design e desenvolvimento usadas neste estudo. As skills definem como o assistente trabalha em cada etapa. Para navegar nas lojas, basta um navegador.

| Versão | Abordagem | O que observar |
| --- | --- | --- |
| [01 · Original](bruma-cafes/) | Pensar · Frontend Design | A foto da serra reserva espaço para o texto. No celular, o enquadramento muda para manter a leitura e o produto em destaque. |
| [02 · Motion Design](bruma-cafes-motion/) | `$pensar-motion` | A composição original permanece. A troca de cena, a entrada dos lotes e a inclusão de um café na sacola ganham continuidade visual. |
| [03 · Complete Experience](bruma-cafes-complete/) | `$pensar-complete` | A escolha do lote muda a paisagem, a cor e o preço. Em telas largas, o pacote acompanha a rolagem até sua posição no catálogo. |

### 01 · Como a marca se apresenta

A primeira versão nasceu com o Pensar, antes da divisão em três skills. Hoje, **`$pensar-frontend`** reúne esse trabalho de direção de arte, tipografia, hierarquia, responsividade e implementação. A Bruma original usa a luz da manhã para separar o texto da embalagem e leva a curva da encosta para o símbolo da marca. A loja já inclui transições básicas, seleção por sabor, sacola e guia de preparo.

### 02 · Como o movimento explica uma ação

**`$pensar-motion`** trabalhou sobre uma cópia da primeira loja. Experimente adicionar um lote à sacola. Quando a foto do pacote está visível, ela encolhe até ocupar o lugar da miniatura. Essa passagem explica onde o item foi parar. No preparo, o destaque nas medidas indica o que mudou ao ajustar as porções.

Para isolar essa diferença, abra o [comparador de Original e Motion](bruma-cafes-motion/comparar.html). O movimento da capa e da sacola está em [motion.js](bruma-cafes-motion/motion.js) e [motion.css](bruma-cafes-motion/motion.css).

### 03 · Como o gesto muda o layout

**`$pensar-complete`** coordenou Frontend Design e Motion Design desde o primeiro esboço. A terceira loja foi reescrita do zero e preserva as embalagens, as fontes e parte das fotos. O espaço entre o título do catálogo e a escolha por sabor permite que o pacote atravesse a tela sem encobrir os controles. Role de volta para acompanhar o caminho inverso.

No celular e com a preferência de movimento reduzido, a embalagem aparece em posições fixas. O lote, as notas, o preço e a compra continuam disponíveis. No guia de preparo, a ilustração troca o utensílio e o nível da bebida responde às porções.

![Em modo celular, o segundo destaque mostra a colheita na Original e na Motion. A Complete já apresenta o lote Caparaó.](docs/bruma-celular.jpg)

## Um teste rápido

- **Avance um destaque.** Nas duas primeiras versões, a história passa da serra para a colheita. Na terceira, a seleção muda de Mantiqueira para Caparaó.
- **Abra o catálogo.** Compare a entrada dos três lotes com a chegada da embalagem escolhida. Para observar todo o percurso, amplie a Complete em uma tela larga e role devagar.
- **Alterne o método de preparo.** Compare a mudança de foto, o indicador do método e o desenho da prensa. Ajuste as porções e confira as medidas.

As três lojas usam os mesmos lotes fictícios. As compras são simuladas, sem cobrança ou envio. No comparador, as sacolas ficam separadas em memória até recarregar ou fechar a página.

## Código e manutenção

As páginas usam HTML, CSS, SVG e JavaScript nativos, com imagens WebP e fontes WOFF2 locais. Cada versão pode ser aberta pelo próprio `index.html`. Os READMEs de [Original](bruma-cafes/README.md), [Motion](bruma-cafes-motion/README.md) e [Complete](bruma-cafes-complete/README.md) detalham as decisões e os arquivos de cada projeto.

Os comparadores guardam cópias das páginas. Após editar uma loja, mantenha os nomes das três pastas e execute os geradores na raiz do repositório com Python 3.

```sh
python3 bruma-cafes-motion/comparacao/gerar.py
python3 bruma-cafes-complete/comparacao/gerar.py
```

No Windows, substitua `python3` por `py -3`. O primeiro comando atualiza a comparação entre duas lojas e o segundo atualiza a comparação entre as três.

### Publicação em `/bruma/`

Para hospedar a comparação, gere a versão web em uma pasta nova ou vazia, fora do repositório. Ela mostra o cabeçalho enquanto as três lojas carregam em arquivos separados. Imagens e fontes são compartilhadas. As miniaturas em AVIF atendem às prévias. Ao ampliar uma loja, o navegador escolhe a resolução adequada à tela. As imagens WebP continuam disponíveis para navegadores sem suporte a AVIF.

```sh
python3 bruma-cafes-complete/comparacao/gerar.py --publicar ../bruma-publico
python3 -m http.server 8080 --bind 127.0.0.1 --directory ../bruma-publico
```

1. Confira a [prévia local](http://127.0.0.1:8080/) e teste o catálogo, a troca de método, a sacola e a ampliação. A versão web requer HTTP para que as três lojas compartilhem a mesma origem. Para abrir pelo próprio arquivo, use um dos comparadores offline.
2. Faça uma cópia da versão publicada. Envie apenas a pasta `assets/` gerada e, por último, o `index.html` gerado para a pasta pública `bruma/`. Mantenha as licenças, os nomes e as subpastas intactos. Deixe fora da hospedagem o repositório, os geradores, os backups e a pasta `docs/`.
3. Verifique a página publicada em uma janela privada. Se usar nomes de arquivos sem versão, configure revalidação de HTML e cache curto para os demais recursos. A demonstração usa `noindex,nofollow` para ficar fora dos resultados de busca.

### Atualizar as imagens

Substitua a imagem WebP nas lojas desejadas e regenere os comparadores. Ao montar a publicação, o gerador compara cada WebP com o registro em [origens.json](bruma-cafes-complete/assets/avif/origens.json). Se a foto mudou ou faltar uma versão AVIF, a loja usa o WebP atualizado. A comparação offline mantém as imagens WebP incorporadas.

Para voltar a oferecer AVIF, converta o WebP em dois arquivos na pasta [avif](bruma-cafes-complete/assets/avif/), mantendo o enquadramento e a proporção. Use o nome da foto com extensão `.avif` na versão grande e o sufixo `-mini.avif` na pequena. Depois, atualize `mini` e `grande` no registro com as larguras em pixels e `sha256` com a soma SHA-256 do WebP usado na conversão. Gere novamente a publicação em outra pasta vazia.

## Créditos

As imagens foram geradas com IA para o projeto Bruma. O guia da Complete usa ilustrações vetoriais próprias. A pesquisa visual orientou a composição e as transições. Os templates e as mídias do acervo de referências permanecem fora do repositório.

As fontes DM Sans, Fraunces e Instrument Serif acompanham suas [licenças SIL Open Font License](bruma-cafes/assets/fontes/).
