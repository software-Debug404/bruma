(() => {
  'use strict';

  const painel = document.getElementById('painel-compra');
  const chave = 'bruma.sacola.v1';
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const preco = centavos => moeda.format(centavos / 100);
  const cafes = {
    mantiqueira: {
      nome: 'Mantiqueira', valor: 5800, notas: 'Chocolate ao leite, caramelo e laranja',
      ficha: ['Torra média', '1.250 m', 'Catuaí Amarelo']
    },
    caparao: {
      nome: 'Caparaó', valor: 7200, notas: 'Morango, mel e jasmim',
      ficha: ['Torra clara', '1.400 m', 'Catucaí']
    },
    cerrado: {
      nome: 'Cerrado', valor: 5400, notas: 'Cacau, castanha e rapadura',
      ficha: ['Torra média-escura', '1.100 m', 'Mundo Novo']
    }
  };
  const moagens = {
    graos: 'Em grãos',
    coado: 'Moído para coado',
    prensa: 'Moído para prensa francesa',
    espresso: 'Moído para espresso'
  };

  // Apenas as escolhas locais são persistidas. Os preços vêm sempre do catálogo.
  function recuperar() {
    try {
      const dados = JSON.parse(localStorage.getItem(chave));
      if (!Array.isArray(dados)) return [];
      const validos = [];
      for (const item of dados) {
        if (!item || typeof item.id !== 'string' || typeof item.moagem !== 'string') continue;
        const { id, moagem, qtd } = item;
        if (!Object.hasOwn(cafes, id) || !Object.hasOwn(moagens, moagem)) continue;
        if (!Number.isSafeInteger(qtd) || qtd < 1 || !Number.isSafeInteger(qtd * cafes[id].valor)) continue;
        if (!validos.some(i => i.id === id && i.moagem === moagem)) validos.push({ id, moagem, qtd });
      }
      return validos;
    } catch {
      return [];
    }
  }

  let itens = recuperar();
  let origem;
  let irAosCafes = false;

  function contar() {
    const numero = itens.reduce((soma, item) => soma + item.qtd, 0);
    document.querySelectorAll('[data-contagem]').forEach(el => { el.textContent = String(numero); });
  }

  function guardar() {
    contar();
    try {
      if (itens.length) localStorage.setItem(chave, JSON.stringify(itens));
      else localStorage.removeItem(chave);
    } catch {
      // Alguns navegadores bloqueiam o armazenamento em file://. A sacola segue em memória.
    }
  }

  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function icone(nome) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const uso = document.createElementNS(ns, 'use');
    svg.setAttribute('aria-hidden', 'true');
    uso.setAttribute('href', '#i-' + nome);
    svg.append(uso);
    return svg;
  }

  function botao(classe, acao) {
    const el = criar('button', classe);
    el.type = 'button';
    el.addEventListener('click', acao);
    return el;
  }

  function controle(forma, nome, acao) {
    const el = botao('icone-compra', acao);
    el.setAttribute('aria-label', nome);
    el.append(icone(forma));
    return el;
  }

  function acaoPrincipal(texto, acao, forma) {
    const el = botao('compra-acao', acao);
    el.append(criar('span', '', texto));
    if (forma) el.append(icone(forma));
    return el;
  }

  function foto(id, classe) {
    const img = criar('img', classe);
    img.src = 'assets/imagens/' + id + '.webp';
    img.alt = '';
    return img;
  }

  function exibir(tela, nome, corpo, rodape) {
    const topo = criar('header', 'compra-topo');
    const titulo = criar('h2', '', nome);
    titulo.id = 'titulo-compra';
    titulo.tabIndex = -1;
    titulo.setAttribute('autofocus', '');
    if (tela === 'resumo') topo.append(controle('voltar', 'Voltar à sacola', abrir));
    topo.append(titulo, controle('fechar', 'Fechar', () => painel.close()));

    painel.dataset.tela = tela;
    if (tela !== 'produto') delete painel.dataset.cafe;
    painel.replaceChildren(topo, corpo, rodape);
    if (!painel.open) {
      origem = document.activeElement;
      irAosCafes = false;
      painel.showModal();
    }
    painel.scrollTop = 0;
    titulo.focus({ preventScroll: true });
  }

  function quantidade(inicial, nome, atualizar) {
    let qtd = inicial;
    const grupo = criar('div', 'quantidade');
    const valor = criar('span', '', String(qtd));
    valor.setAttribute('aria-live', 'polite');
    const menos = controle('menos', 'Diminuir quantidade de ' + nome, () => alterar(-1));
    const mais = controle('mais', 'Aumentar quantidade de ' + nome, () => alterar(1));
    menos.disabled = qtd === 1;

    function alterar(delta) {
      qtd += delta;
      valor.textContent = String(qtd);
      if (qtd === 1 && document.activeElement === menos) mais.focus();
      menos.disabled = qtd === 1;
      atualizar(qtd);
    }

    grupo.append(menos, valor, mais);
    return grupo;
  }

  function escolher(id) {
    if (typeof id !== 'string' || !Object.hasOwn(cafes, id)) return;
    const cafe = cafes[id];
    let qtd = 1;
    const corpo = criar('div', 'compra-corpo');
    const dados = criar('div', 'produto-dados');
    const ficha = criar('ul', 'produto-ficha');
    cafe.ficha.forEach(texto => ficha.append(criar('li', '', texto)));
    dados.append(
      criar('p', 'produto-preco', preco(cafe.valor) + ' · 250 g'),
      criar('p', 'produto-notas', cafe.notas),
      ficha
    );

    const moagem = criar('div', 'moagem');
    const rotulo = criar('label', '', 'Moagem');
    const opcoes = criar('select');
    opcoes.id = rotulo.htmlFor = 'moagem-compra';
    for (const [codigo, nome] of Object.entries(moagens)) {
      const opcao = criar('option', '', nome);
      opcao.value = codigo;
      opcoes.append(opcao);
    }
    moagem.append(rotulo, opcoes);

    const rodape = criar('footer', 'compra-rodape');
    const total = criar('strong', '', preco(cafe.valor));
    const adicionar = acaoPrincipal('Adicionar à sacola', () => {
      const moagem = opcoes.value;
      const fotoAnterior = corpo.querySelector('.produto-foto').getBoundingClientRect();
      const item = itens.find(i => i.id === id && i.moagem === moagem);
      if (item) item.qtd += qtd;
      else itens.push({ id, moagem, qtd });
      guardar();
      abrir();
      painel.dispatchEvent(new CustomEvent('bruma:adicionado', {detail:{id, moagem, fotoAnterior}}));
    });
    adicionar.append(total);
    rodape.append(adicionar);

    const linha = criar('div', 'quantidade-produto');
    linha.append(criar('span', '', 'Quantidade'), quantidade(qtd, cafe.nome, numero => {
      qtd = numero;
      total.textContent = preco(cafe.valor * qtd);
    }));
    corpo.append(foto(id, 'produto-foto'), dados, moagem, linha);
    painel.dataset.cafe = id;
    exibir('produto', cafe.nome, corpo, rodape);
  }

  function mensagem(forma, titulo, texto) {
    const bloco = criar('div', 'compra-mensagem');
    bloco.append(icone(forma), criar('h3', '', titulo), criar('p', '', texto));
    return bloco;
  }

  function continuar() {
    irAosCafes = itens.length === 0;
    painel.close();
  }

  function abrir() {
    listar(false);
  }

  function listar(resumo) {
    const corpo = criar('div', 'compra-corpo');
    const rodape = criar('footer', 'compra-rodape');
    if (!itens.length) {
      corpo.append(mensagem('sacola', 'Sua sacola está vazia', 'Escolha um café e a moagem para o seu preparo.'));
      rodape.append(acaoPrincipal('Continuar vendo cafés', continuar, 'seta'));
      exibir('sacola', 'Sacola', corpo, rodape);
      return;
    }

    const lista = criar('ul', 'itens-sacola');
    const total = criar('strong');
    total.setAttribute('aria-live', 'polite');
    function somar() {
      total.textContent = preco(itens.reduce((soma, item) => soma + cafes[item.id].valor * item.qtd, 0));
    }

    for (const item of itens) {
      const cafe = cafes[item.id];
      const moagem = moagens[item.moagem];
      const nome = cafe.nome + ', ' + moagem.toLowerCase();
      const linha = criar('li', 'item-sacola');
      linha.dataset.cafe = item.id;
      linha.dataset.moagem = item.moagem;
      const dados = criar('div', 'item-dados');
      dados.append(criar('h3', '', cafe.nome), criar('p', '', moagem + ' · 250 g'));
      const valores = criar('div', 'item-valores');
      const valor = criar('strong', '', preco(cafe.valor * item.qtd));
      valores.append(valor);

      if (resumo) {
        dados.append(criar('p', '', item.qtd + ' × ' + preco(cafe.valor)));
      } else {
        dados.append(quantidade(item.qtd, nome, numero => {
          item.qtd = numero;
          valor.textContent = preco(cafe.valor * numero);
          guardar();
          somar();
        }));
        const remover = controle('lixeira', 'Remover ' + nome + ' da sacola', () => {
          const vizinha = linha.nextElementSibling || linha.previousElementSibling;
          itens = itens.filter(i => i !== item);
          guardar();
          if (!itens.length) return abrir();
          linha.remove();
          somar();
          vizinha.querySelector('.remover').focus();
        });
        remover.classList.add('remover');
        valores.append(remover);
      }
      linha.append(foto(item.id), dados, valores);
      lista.append(linha);
    }

    somar();
    corpo.append(lista);
    const soma = criar('div', 'compra-total');
    soma.append(criar('span', '', resumo ? 'Total da simulação' : 'Subtotal'), total);
    rodape.append(soma);
    if (resumo) {
      rodape.append(
        criar('p', 'compra-aviso', 'Esta loja é uma demonstração. Nenhum dado será enviado e não haverá cobrança.'),
        acaoPrincipal('Concluir simulação', concluir, 'check')
      );
    } else {
      const voltar = botao('compra-continuar', continuar);
      voltar.textContent = 'Continuar vendo cafés';
      rodape.append(acaoPrincipal('Ver resumo', () => listar(true), 'seta'), voltar);
    }
    exibir(resumo ? 'resumo' : 'sacola', resumo ? 'Resumo do pedido' : 'Sua sacola', corpo, rodape);
  }

  function concluir() {
    itens = [];
    guardar();
    const corpo = criar('div', 'compra-corpo');
    const rodape = criar('footer', 'compra-rodape');
    corpo.append(mensagem('check', 'Sem cobrança ou envio de dados', 'A sacola foi esvaziada. Como esta loja é demonstrativa, nenhum pedido será enviado.'));
    rodape.append(acaoPrincipal('Continuar vendo cafés', continuar, 'seta'));
    exibir('fim', 'Simulação concluída', corpo, rodape);
  }

  // Escape é tratado nativamente por <dialog>. Só feche pelo fundo se o gesto começou e terminou fora.
  function noFundo(evento) {
    if (evento.target !== painel) return false;
    const r = painel.getBoundingClientRect();
    return evento.clientX < r.left || evento.clientX > r.right || evento.clientY < r.top || evento.clientY > r.bottom;
  }

  let pressionouFundo = false;
  painel.addEventListener('pointerdown', evento => { pressionouFundo = noFundo(evento); });
  painel.addEventListener('click', evento => {
    if (pressionouFundo && noFundo(evento)) painel.close();
    pressionouFundo = false;
  });
  painel.addEventListener('close', () => {
    if (painel.open) return;
    if (irAosCafes) {
      const cafes = document.getElementById('cafes');
      if (location.hash !== '#cafes') location.hash = 'cafes';
      else cafes?.scrollIntoView();
      cafes?.focus({ preventScroll: true });
    } else if (origem?.isConnected) {
      origem.focus({ preventScroll: true });
    }
    origem = null;
    irAosCafes = false;
  });

  contar();
  window.brumaSacola = { escolher, abrir };
})();
