(() => {
  'use strict';
  const um = (seletor, pai = document) => pai.querySelector(seletor);
  const todos = seletor => Array.from(document.querySelectorAll(seletor));
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const cabecalho = um('.cabecalho');
  const capa = um('.capa');
  const menu = um('#menu');
  const abrirMenu = um('.menu-btn');
  const sabores = um('#sabores');
  const sacola = window.brumaSacola;
  const cenas = todos('.cena');
  const chamada = um('.abertura');
  const ancora = um('.cta', chamada);
  const destaques = [
    {selo:'Torrefação artesanal', inicio:'Café de', fim:'altitude.',
     texto:'Cafés especiais das montanhas de Minas Gerais, torrados em pequenos lotes.',
     destino:'#cafes', botao:'Explorar cafés'},
    {selo:'Nossa origem', inicio:'Fruto da', fim:'terra.',
     texto:'Do vermelho da cereja ao ponto da torra, cada escolha deixa um sabor na xícara.',
     destino:'#origem', botao:'Conhecer a Bruma'},
    {selo:'Guia de preparo', inicio:'Pausa para', fim:'um café.',
     texto:'Escolha o método e o número de xícaras. A gente calcula a medida de café e água.',
     destino:'#guia', botao:'Preparar meu café'}
  ];
  let atual = 0;

  // Os destaques só mudam por ação da pessoa. O link mantém o foco na transição.
  function mudar(direcao) {
    atual = (atual + direcao + cenas.length) % cenas.length;
    const dados = destaques[atual];
    cenas.forEach((cena, i) => cena.classList.toggle('ativa', i === atual));
    capa.dataset.cena = atual;
    um('#atual').textContent = String(atual + 1).padStart(2, '0');
    um('.indice', chamada).textContent = dados.selo;
    const enfase = document.createElement('em');
    enfase.textContent = dados.fim;
    um('h1', chamada).replaceChildren(dados.inicio, document.createElement('br'), enfase);
    um('.linha-fina', chamada).textContent = dados.texto;
    um('span', ancora).textContent = dados.botao;
    ancora.href = dados.destino;
    if (!movimentoReduzido.matches && chamada.animate) {
      chamada.getAnimations().forEach(animacao => animacao.cancel());
      chamada.animate([{opacity:.25, transform:'translateY(14px)'}, {opacity:1, transform:'translateY(0)'}],
        {duration:590, easing:'cubic-bezier(.2,.7,.21,1)'});
    }
  }
  um('[data-anterior]').addEventListener('click', () => mudar(-1));
  um('[data-proximo]').addEventListener('click', () => mudar(1));
  capa.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      mudar(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let toque;
  capa.addEventListener('touchstart', e => {
    toque = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  capa.addEventListener('touchend', e => {
    if (!toque || e.touches.length) return;
    const dx = toque.clientX - e.changedTouches[0].clientX;
    const dy = toque.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.6) mudar(Math.sign(dx));
    toque = null;
  }, {passive:true});

  const compactar = () => cabecalho.classList.toggle('compacta', window.scrollY > 60);
  compactar();
  window.addEventListener('scroll', compactar, {passive:true});
  if ('IntersectionObserver' in window && !movimentoReduzido.matches) {
    const entradas = new IntersectionObserver(lista => {
      lista.forEach(entrada => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('vista');
          entradas.unobserve(entrada.target);
        }
      });
    }, {rootMargin:'0px 0px 24px 0px'});
    todos('.entrar').forEach(el => entradas.observe(el));
  }
  abrirMenu.addEventListener('click', () => {
    abrirMenu.setAttribute('aria-expanded', 'true');
    menu.showModal();
  });
  menu.addEventListener('close', () => abrirMenu.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) menu.close();
  });
  um('#procurar').addEventListener('click', () => sabores.showModal());
  todos('[data-fechar]').forEach(btn => btn.addEventListener('click', () => btn.closest('dialog').close()));
  [menu, sabores].forEach(dialogo => dialogo.addEventListener('click', e => {
    if (e.target !== dialogo) return;
    const {left, top, right, bottom} = dialogo.getBoundingClientRect();
    if (e.clientX < left || e.clientY < top || e.clientX > right || e.clientY > bottom) dialogo.close();
  }));
  um('[data-sacola]').addEventListener('click', sacola.abrir);
  todos('[data-produto]').forEach(btn => btn.addEventListener('click', () => {
    if (sabores.open) sabores.close();
    sacola.escolher(btn.dataset.produto);
  }));

  // Receitas da casa. O cronômetro usa o instante final para compensar abas inativas.
  const receitas = {
    coado: {dose:10, textura:'Média', segundos:180},
    prensa: {dose:12, textura:'Grossa', segundos:240}
  };
  let metodo = 'coado';
  let porcoes = 2;
  let restante = receitas[metodo].segundos;
  let fim = 0;
  let intervalo;
  const iniciar = um('#cronometro');
  const reiniciar = um('#zerar');
  const aviso = um('#aviso-tempo');
  const formato = n => String(n).padStart(2, '0');
  function mostrarTempo() {
    const min = Math.floor(restante / 60);
    um('time', iniciar).textContent = formato(min) + ':' + formato(restante % 60);
  }
  function parar(rotulo) {
    clearInterval(intervalo);
    intervalo = undefined;
    um('span', iniciar).textContent = rotulo;
  }
  function zerar() {
    parar('Iniciar preparo');
    aviso.textContent = '';
    aviso.classList.add('sr');
    restante = receitas[metodo].segundos;
    reiniciar.hidden = true;
    mostrarTempo();
  }
  function tick() {
    restante = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
    mostrarTempo();
    if (restante === 0) {
      parar('Preparar de novo');
      aviso.textContent = 'Tempo de preparo concluído.';
      aviso.classList.remove('sr');
    }
  }
  iniciar.addEventListener('click', () => {
    if (intervalo !== undefined) {
      parar('Retomar');
      return;
    }
    if (restante <= 0) zerar();
    fim = Date.now() + restante * 1000;
    um('span', iniciar).textContent = 'Pausar';
    reiniciar.hidden = false;
    intervalo = setInterval(tick, 250);
  });
  reiniciar.addEventListener('click', () => {zerar(); iniciar.focus()});
  function receita() {
    const {dose, textura} = receitas[metodo];
    const gramas = porcoes * dose;
    um('#numero').textContent = porcoes;
    um('#menos').disabled = porcoes === 1;
    um('#mais').disabled = porcoes === 6;
    um('#agua').textContent = (porcoes * 150) + ' ml';
    um('#gramas').textContent = gramas + ' g';
    um('#textura').textContent = textura;
    um('.instrucao').textContent = metodo === 'coado'
      ? 'Molhe o filtro de papel e descarte a água. Coloque o café, umedeça todo o pó com ' + (gramas * 3) + ' ml de água quente e espere 30 segundos. Despeje o restante em círculos, aos poucos.'
      : 'Coloque o café na prensa e despeje toda a água quente. Mexa de leve, tampe e deixe em infusão por quatro minutos. Abaixe o êmbolo devagar e sirva.';
    todos('[data-foto]').forEach(foto => foto.setAttribute('aria-hidden', foto.dataset.foto !== metodo));
    todos('[data-metodo]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.metodo === metodo));
  }
  um('#menos').addEventListener('click', () => { porcoes = Math.max(1, porcoes - 1); receita() });
  um('#mais').addEventListener('click', () => { porcoes = Math.min(6, porcoes + 1); receita() });
  todos('[data-metodo]').forEach(botao => botao.addEventListener('click', () => {
    if (metodo === botao.dataset.metodo) return;
    metodo = botao.dataset.metodo;
    zerar();
    receita();
  }));
  document.documentElement.classList.add('interativo');
})();
