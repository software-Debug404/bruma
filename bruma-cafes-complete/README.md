# Bruma Cafés · Complete Experience

A terceira versão da Bruma foi desenhada para que a escolha de um café conduza a visita. O mesmo pacote atravessa a paisagem de Minas e encontra seu lugar no catálogo.

## Abrir e comparar

Abra [index.html](index.html) para visitar a nova loja ou [comparar.html](comparar.html) para ver Original, Motion Design e Complete Experience juntas. Os dois funcionam localmente, sem servidor, instalação ou conexão. Se recebeu o ZIP, descompacte a pasta primeiro.

No comparador, pressione **Ver sequência** para percorrer as três lojas em 20 segundos. Use **Esc** para interromper. Os atalhos inferiores levam todas as versões à mesma seção. Alterne entre **Computador** e **Celular** para avaliar o recorte. Use **Ampliar** para navegar em uma loja.

## Um percurso pela loja

1. **Escolha o lote.** Use os botões da capa, deslize no celular ou use as setas do teclado com foco nos controles da capa. Cada lote muda o relevo, a paleta, a embalagem, o preço e as notas.
2. **Role até o catálogo.** Em telas largas, o centro entre o título e o guia de sabores fica livre para a passagem do pacote. A posição acompanha a rolagem nos dois sentidos. Em telas menores e com redução de movimento, capa e catálogo mostram o produto em posições fixas.
3. **Experimente a sacola.** Escolha pelo sabor ou entre pela embalagem. Altere moagem e quantidade para conferir os totais. A compra é uma simulação, sem envio de dados, cobrança ou entrega. A loja tenta guardar a seleção no navegador. No comparador, cada sacola vive apenas na memória da página.
4. **Visite a torrefação.** Em **A Bruma**, abra os capítulos da serra, da colheita e da torra para trocar a fotografia.
5. **Prepare o café.** Alterne entre coado e prensa francesa, ajuste de uma a seis porções de 150 ml e acompanhe as medidas e o nível do café na ilustração. O cronômetro permite pausar e retomar. A troca de método reinicia a contagem.

## Construção

A implementação usa HTML, CSS, SVG e JavaScript nativos. O movimento se adapta à preferência de redução de movimento do sistema. Sem JavaScript permanecem disponíveis os lotes, os capítulos escritos e a receita de coado.

| Arquivos | Conteúdo |
| --- | --- |
| `index.html`, `bruma.css` e `bruma.js` | Capa, navegação, passagem para o catálogo e história |
| `loja.css` e `loja.js` | Ficha do café, sacola e revisão simulada |
| `preparo.css` e `preparo.js` | Ilustração interativa, medidas e cronômetro |
| `assets/` | Embalagens, gravuras, fotos, ícone, fontes locais e licenças |
| `comparacao/` | Modelo e gerador do comparador portátil |

A direção de arte e o movimento foram definidos juntos com a skill `pensar-complete`. O contraste de escala observado em FLICK e SABLE inspirou a marca em primeiro plano. A continuidade de enquadramento da demonstração HYDRA EDGE orientou o percurso da embalagem. Na Bruma, quem escolhe o lote determina o destino do movimento.

O código desta loja foi escrito do zero. As embalagens, as fotos da fazenda e da colheita e as fontes vieram da Bruma original. As paisagens e a cena de torra foram geradas para esta versão. O guia de preparo usa desenho vetorial próprio. Os materiais privados de referência ficam fora da distribuição.

## Atualizar o comparador

O arquivo `comparar.html` já contém as três experiências e os recursos necessários. Para recriá-lo depois de editar uma loja, coloque as pastas `bruma-cafes`, `bruma-cafes-motion` e `bruma-cafes-complete` lado a lado. Na pasta da Complete, execute com Python 3.

```sh
python3 comparacao/gerar.py
```

No Windows, use `py -3 comparacao/gerar.py`. O gerador lê os arquivos das três pastas e atualiza apenas o comparador. Para incluir somente a loja nova em outro projeto, leve `index.html`, `assets/` e os três pares de CSS e JavaScript.
