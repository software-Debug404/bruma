(() => {
  const loja = document.querySelector('#loja');
  const lotes = {
    mantiqueira: {
      nome: 'Mantiqueira', preco: 5800, perfil: 'Chocolate ao leite, caramelo e laranja',
      variedade: 'Catuaí Amarelo', altitude: '1.250 m', torra: 'Média'
    },
    caparao: {
      nome: 'Caparaó', preco: 7200, perfil: 'Morango, mel e jasmim',
      variedade: 'Catucaí', altitude: '1.400 m', torra: 'Clara'
    },
    cerrado: {
      nome: 'Cerrado', preco: 5400, perfil: 'Cacau, castanha e rapadura',
      variedade: 'Mundo Novo', altitude: '1.100 m', torra: 'Média-escura'
    }
  };
  const moagens = {
    graos: 'Em grãos', coado: 'Coado', espresso: 'Espresso', prensa: 'Prensa francesa'
  };
  const real = new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' });
  const valor = centavos => real.format(centavos / 100);
  const chave = 'bruma.complete.sacola.v1';
  const opcoes = Object.keys(lotes).flatMap(id =>
    Object.keys(moagens).map(moagem => ({ id, moagem, codigo: id + '/' + moagem }))
  );

  // O navegador guarda só as quantidades por lote e moagem. Valores sempre em centavos.
  const quantidades = {};
  try {
    const salvas = JSON.parse(localStorage.getItem(chave) || '{}');
    for (const { codigo, id } of opcoes) {
      const n = salvas?.[codigo];
      if (n > 0 && Number.isSafeInteger(n) && Number.isSafeInteger(n * lotes[id].preco * opcoes.length)) {
        quantidades[codigo] = n;
      }
    }
  } catch { /* A sacola também funciona em memória. */ }

  const itens = () => opcoes.filter(item => quantidades[item.codigo]);
  const total = () => itens().reduce((soma, { codigo, id }) => soma + quantidades[codigo] * lotes[id].preco, 0);
  function atualizarContagem() {
    const n = Object.values(quantidades).reduce((soma, qtd) => soma + qtd, 0);
    document.querySelectorAll('[data-contagem]').forEach(el => el.textContent = n);
  }
  function salvar() {
    atualizarContagem();
    try {
      if (itens().length) localStorage.setItem(chave, JSON.stringify(quantidades));
      else localStorage.removeItem(chave);
    } catch { /* Armazenamento indisponível. */ }
  }

  const pacote = id => `<div class="pacote"><img data-grao="${id}" alt=""></div>`;
  const titulo = texto => `<h2 id="loja-titulo" tabindex="-1" autofocus>${texto}</h2>`;
  const botao = (acao, texto, estilo = 'principal') =>
    `<button type="button" class="loja-${estilo}" data-loja="${acao}">${texto}</button>`;
  const soma = () => `<p class="loja-total">Total <strong aria-live="polite" data-total>${valor(total())}</strong></p>`;
  const controle = (nome, qtd, codigo = '') => `
    <div class="loja-quantidade" data-codigo="${codigo}">
      <button type="button" data-delta="-1" aria-label="Diminuir quantidade de ${nome}" ${qtd === 1 ? 'disabled' : ''}>−</button>
      <output aria-label="Quantidade de ${nome}">${qtd}</output>
      <button type="button" data-delta="1" aria-label="Aumentar quantidade de ${nome}">+</button>
    </div>`;

  function mostrar(etapa, conteudo) {
    loja.dataset.etapa = etapa;
    loja.innerHTML = `
      <button type="button" class="loja-fechar" data-loja="fechar" aria-label="Fechar">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
      </button>
      <div class="loja-conteudo">${conteudo}</div>`;
    loja.querySelectorAll('img[data-grao]').forEach(img => {
      img.src = document.querySelector(`#cafes img[data-grao="${img.dataset.grao}"]`).src;
    });
    if (!loja.open) loja.showModal();
    loja.querySelector('h2').focus({ preventScroll: true });
  }

  function abrirLote(id) {
    if (!Object.hasOwn(lotes, id)) return;
    const cafe = lotes[id];
    const radios = Object.entries(moagens).map(([chave, nome]) =>
      `<label><input type="radio" name="moagem" value="${chave}" ${chave === 'graos' ? 'checked' : ''}>${nome}</label>`
    ).join('');
    mostrar('lote', `
      <div class="loja-foto">${pacote(id)}</div>
      <form class="loja-ficha" data-lote="${id}">
        <p class="loja-legenda">250 g &nbsp; · &nbsp; ${valor(cafe.preco)}</p>
        ${titulo(cafe.nome)}
        <p class="loja-notas">${cafe.perfil}</p>
        <dl>
          <div><dt>Variedade</dt><dd>${cafe.variedade}</dd></div>
          <div><dt>Altitude</dt><dd>${cafe.altitude}</dd></div>
          <div><dt>Torra</dt><dd>${cafe.torra}</dd></div>
        </dl>
        <fieldset><legend>Moagem</legend>${radios}</fieldset>
        <div class="loja-acoes">
          ${controle(cafe.nome, 1)}
          <button class="loja-principal" type="submit">Adicionar à sacola <span data-total>${valor(cafe.preco)}</span></button>
        </div>
      </form>`);
  }

  function linha({ id, codigo, moagem }, revisao) {
    const cafe = lotes[id];
    const qtd = quantidades[codigo];
    const descricao = cafe.nome + ', ' + moagens[moagem];
    return `
      <li class="loja-item">
        ${pacote(id)}
        <div class="loja-detalhes">
          <h3>${cafe.nome}</h3>
          <p>${moagens[moagem]} · ${revisao ? qtd + ' × ' : ''}250&nbsp;g</p>
        </div>
        <strong data-parcial>${valor(qtd * cafe.preco)}</strong>
        ${revisao ? '' : `
          <div class="loja-editar">
            ${controle(descricao, qtd, codigo)}
            <button type="button" data-remover="${codigo}" class="loja-link" aria-label="Remover ${descricao}">Remover</button>
          </div>`}
      </li>`;
  }

  function abrirSacola(revisao = false) {
    const lista = itens();
    if (!lista.length) {
      mostrar('vazia', `${titulo('Sua sacola está vazia')}
        <p>Conheça os cafés de Minas e escolha o seu.</p>
        ${botao('cafes', 'Ver cafés')}`);
      return;
    }
    mostrar(revisao ? 'resumo' : 'sacola', `
      ${titulo(revisao ? 'Resumo do pedido' : 'Sua sacola')}
      <ul class="loja-lista">${lista.map(item => linha(item, revisao)).join('')}</ul>
      ${soma()}
      ${revisao ? `
        <p class="loja-aviso">Esta compra é uma simulação. Não haverá cobrança nem envio.</p>
        ${botao('concluir', 'Concluir simulação')}
        ${botao('voltar', 'Voltar à sacola', 'link')}` : `
        ${botao('revisar', 'Revisar pedido')}
        ${botao('cafes', 'Escolher mais cafés', 'link')}`}
    `);
  }

  function ajustar(botao) {
    const grupo = botao.closest('[data-codigo]');
    const { codigo } = grupo.dataset;
    const campo = grupo.querySelector('output');
    const qtd = Number(campo.value) + Number(botao.dataset.delta);
    if (qtd < 1) return;
    campo.value = qtd;
    const menos = grupo.querySelector('[data-delta="-1"]');
    if (qtd === 1 && menos === document.activeElement) grupo.querySelector('[data-delta="1"]').focus();
    menos.disabled = qtd === 1;
    const preco = loja.querySelector('[data-total]');
    if (!codigo) {
      preco.textContent = valor(qtd * lotes[grupo.closest('form').dataset.lote].preco);
      return;
    }
    quantidades[codigo] = qtd;
    salvar();
    const { id } = opcoes.find(item => item.codigo === codigo);
    grupo.closest('li').querySelector('[data-parcial]').textContent = valor(qtd * lotes[id].preco);
    preco.textContent = valor(total());
  }

  loja.setAttribute('aria-labelledby', 'loja-titulo');
  loja.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const codigo = form.dataset.lote + '/' + form.elements.moagem.value;
    quantidades[codigo] = (quantidades[codigo] || 0) + Number(form.querySelector('output').value);
    salvar();
    abrirSacola();
  });
  loja.addEventListener('click', event => {
    if (event.target === loja) return loja.close();
    const alvo = event.target.closest('button');
    if (!alvo) return;
    if (alvo.dataset.delta) return ajustar(alvo);
    if (alvo.dataset.remover) {
      delete quantidades[alvo.dataset.remover];
      salvar();
      abrirSacola();
      return;
    }
    switch (alvo.dataset.loja) {
      case 'fechar': loja.close(); break;
      case 'voltar': abrirSacola(); break;
      case 'revisar': abrirSacola(true); break;
      case 'cafes':
        loja.close();
        document.querySelector('#cafes').focus({ preventScroll: true });
        document.querySelector('#cafes').scrollIntoView();
        break;
      case 'concluir':
        Object.keys(quantidades).forEach(codigo => delete quantidades[codigo]);
        salvar();
        mostrar('concluida', `${titulo('Simulação concluída')}
          <p>Nenhum pedido foi enviado e nenhuma cobrança foi feita.</p>
          ${botao('cafes', 'Voltar aos cafés')}`);
    }
  });
  document.addEventListener('click', event => {
    const origem = event.target.closest('[data-comprar], [data-sacola]');
    if (!origem || loja.open) return;
    event.preventDefault();
    origem.closest('dialog[open]')?.close();
    if (origem.hasAttribute('data-sacola')) abrirSacola();
    else abrirLote(origem.dataset.comprar);
  });
  atualizarContagem();
})();
