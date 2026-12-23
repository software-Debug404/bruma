// A receita e o cronômetro continuam sob controle de bruma.js.
(() => {
  'use strict';
  const guia = document.querySelector('#guia');
  if (!guia) return;
  const obter = seletor => guia.querySelector(seletor);
  const metodos = obter('.metodos');
  const instrucao = obter('.instrucao');
  const campos = [...guia.querySelectorAll('#numero, .medidas dd')];
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const curva = getComputedStyle(guia).getPropertyValue('--fluido').trim() || 'ease-out';
  const ativo = () => obter('[data-metodo][aria-pressed="true"]');
  let metodo = ativo();
  let valores = campos.map(el => el.textContent);
  let fimDestaque;
  const animacoes = new Map();

  function alinhar() {
    if (!metodo.offsetWidth) return;
    metodos.style.setProperty('--inicio', metodo.offsetLeft + 'px');
    metodos.style.setProperty('--largura', metodo.offsetWidth);
    metodos.classList.add('com-marcador');
  }
  // Reserve a largura dos rótulos em negrito para que só o marcador se desloque.
  const botoes = metodos.querySelectorAll('button');
  botoes.forEach(botao => { botao.dataset.rotulo = botao.textContent });
  alinhar();
  if ('ResizeObserver' in window) {
    const tamanho = new ResizeObserver(alinhar);
    botoes.forEach(botao => tamanho.observe(botao));
  } else {
    window.addEventListener('resize', alinhar);
    document.fonts?.ready.then(alinhar);
  }

  function revelar(el, distancia, duracao) {
    if (reduzir.matches || !el.animate) return;
    animacoes.get(el)?.cancel();
    const animacao = el.animate([
      {transform: 'translateY(' + distancia + 'px)', opacity: .48},
      {transform: 'translateY(0)', opacity: 1}
    ], {duration: duracao, easing: curva});
    animacoes.set(el, animacao);
    animacao.onfinish = () => animacoes.delete(el);
  }
  reduzir.addEventListener('change', () => {
    animacoes.forEach(a => a.cancel());
    animacoes.clear();
  });

  function limpar() {
    guia.querySelectorAll('.alterou').forEach(el => el.classList.remove('alterou'));
  }
  guia.addEventListener('click', evento => {
    if (!evento.target.closest('[data-metodo], #mais, #menos')) return;
    const troca = ativo() !== metodo;
    const novos = campos.map(el => el.textContent);
    const mudancas = campos.filter((el,i) => novos[i] !== valores[i]);
    if (!troca && !mudancas.length) return;

    clearTimeout(fimDestaque);
    limpar();
    const sentido = Number(novos[0]) < Number(valores[0]) ? -1 : 1;
    valores = novos;
    if (troca) {
      metodo = ativo();
      alinhar();
      revelar(instrucao, 13, 470);
      revelar(obter('#cronometro time'), 5, 330);
    } else {
      // Destaque também a água da pré-infusão, quando houver.
      const partes = instrucao.textContent.split(/(\d+ ml)/);
      if (partes.length === 3) {
        const volume = document.createElement('span');
        volume.textContent = partes[1];
        volume.className = 'alterou';
        instrucao.replaceChildren(partes[0], volume, partes[2]);
      }
    }
    for (const el of mudancas) {
      el.classList.add('alterou');
      revelar(el, sentido * (troca ? 12 : 7), troca ? 440 : 300);
    }
    fimDestaque = setTimeout(limpar, 670);
  });

  // Leia o tempo real da receita, inclusive ao pausar ou voltar de outra aba.
  const tempo = obter('.tempo');
  const visor = obter('#cronometro time');
  const reiniciar = obter('#zerar');
  function segundos() {
    const [min, seg] = visor.textContent.split(':').map(Number);
    return min * 60 + seg;
  }
  let total = segundos();
  function progresso() {
    const atual = segundos();
    if (reiniciar.hidden) total = atual;
    tempo.classList.toggle('contando', !reiniciar.hidden);
    tempo.style.setProperty('--restante', atual / (total || 1));
  }
  const relogio = new MutationObserver(progresso);
  relogio.observe(visor, {childList:true});
  relogio.observe(reiniciar, {attributes:true, attributeFilter:['hidden']});
})();
