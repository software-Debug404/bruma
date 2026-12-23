# Bruma Cafés Especiais · Motion Design

Abra [a comparação sincronizada](comparar.html) e clique em **Ver sequência** para assistir às duas versões em paralelo. Use **Parar sequência** ou pressione Esc para assumir o controle. Também dá para avançar um destaque, ir ao catálogo ou alternar entre os dois métodos nas duas janelas. **Ampliar** abre uma das versões dentro da comparação.

Para navegar apenas na versão com movimento, abra [index.html](index.html).

## O que observar

- **Capa.** O contorno das serras da embalagem acompanha a troca de foto. Durante a passagem, experimente acionar a seta oposta para inverter a direção. Os controles ficam no lugar.
- **Rolagem.** A distância entre a paisagem e o texto varia ao sair da capa. Os lotes entram em sequência e uma faixa de névoa passa pelo vale. A profundidade acompanha a rolagem nos navegadores que oferecem suporte a animações vinculadas à área visível.
- **Sacola.** Abra um lote e adicione o pacote. Quando a foto está visível, ela encolhe até ocupar o lugar da miniatura do item. A contagem e o subtotal indicam a mudança.
- **Guia.** Alterne entre coado e prensa. A foto e o indicador acompanham a escolha. Altere as porções para ver o destaque nas medidas que mudaram. Inicie e pause o cronômetro para conferir a barra de tempo restante.

O site respeita a preferência de redução de movimento do sistema. Ela vale também na comparação. O funcionamento é local e o catálogo permanece disponível para leitura sem JavaScript. O comparador requer JavaScript.

## Manutenção da cópia

Os arquivos [motion.css](motion.css) e [motion.js](motion.js) cuidam da capa, da rolagem, dos diálogos e da sacola. Os arquivos [preparo.css](preparo.css) e [preparo.js](preparo.js) tratam das mudanças de receita. A pesquisa com o Pensar usou o ponto fixo na aproximação da câmera de YUGEN e a continuidade dos controles de HYDRA EDGE. As mídias dessas referências ficaram no acervo privado.

`comparar.html` guarda uma fotografia do código das duas lojas com imagens, fontes e scripts incorporados. Pode ser aberto sozinho. O gerador transforma caminhos de recursos em dados locais e a sacola usa a imagem correspondente da vitrine. Se editar a loja, deixe o original `bruma-cafes` ao lado desta pasta e rode `python3 comparacao/gerar.py` a partir daqui, ou `py -3 comparacao/gerar.py` no Windows. O comando atualiza apenas o comparador. A [estrutura da página](comparacao/modelo.html) e o [gerador](comparacao/gerar.py) não são necessários para navegar.

## Sobre a loja

Loja conceitual de uma torrefação artesanal de Minas Gerais. A página acompanha o café da serra até o preparo na xícara. A marca, os lotes e os preços são fictícios.

## Abrir

Extraia a pasta completa e abra [index.html](index.html) em um navegador moderno. O site funciona offline em macOS, Windows e Linux com os arquivos juntos. As interações usam JavaScript. Não há instalação, servidor ou etapa de compilação.

## Experimentar

1. Mude o destaque da capa pelas setas, pelo teclado com o foco na capa ou deslizando a foto no celular.
2. Em **Nossos cafés**, use **Escolha pelo sabor** para encontrar um lote. Experimente adicionar o mesmo café em duas moagens diferentes. Cada moagem fica em uma linha própria na sacola.
3. Confira o subtotal, altere quantidades e conclua a simulação. A loja não coleta dados pessoais, envia pedidos ou cobra pagamentos. A sacola usa o armazenamento local do navegador, quando disponível.
4. No **Guia de preparo**, alterne entre coado e prensa francesa. Ajuste de uma a seis porções e inicie o cronômetro. Mudar o método reinicia o tempo.

## Direção de arte

O ponto de partida foi a névoa das primeiras horas do dia. O sol e a curva da encosta aparecem no símbolo e nas embalagens. Em telas largas, o título ocupa a área escura à esquerda da serra. No celular, uma composição vertical deixa céu livre para a leitura e aproxima o café da mão que navega.

A pesquisa pelo Pensar combinou a mudança de distância entre paisagem e produto de *Grecow Valley* com a hierarquia de escala de *UMBER*. A comparação com *FLICK* orientou a escolha de letras estreitas e leves, que deixam a embalagem em primeiro plano. As imagens foram geradas com IA para a Bruma. A biblioteca de referências permanece separada do projeto.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| [index.html](index.html) | Estrutura, textos, vitrine e ícones vetoriais |
| [bruma.css](bruma.css) | Tipografia, cores, composição responsiva, animações e movimento reduzido |
| [bruma.js](bruma.js) | Destaques, menu, guia de sabores, proporções e cronômetro |
| [sacola.js](sacola.js) | Fichas, preços em centavos, moagens, armazenamento e simulação |
| [assets/imagens](assets/imagens/) | Cenas, embalagens e utensílios em WebP |
| [assets/fontes](assets/fontes/) | Fontes locais em WOFF2 e respectivas licenças |

Ao alterar um produto, atualize também a vitrine estática de `index.html` e o registro correspondente em `sacola.js`. O catálogo e a receita inicial do coado continuam legíveis quando o JavaScript está desativado.

As famílias [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), [DM Sans](https://fonts.google.com/specimen/DM+Sans) e [Fraunces](https://fonts.google.com/specimen/Fraunces) são distribuídas sob a SIL Open Font License, incluída com cada família.
