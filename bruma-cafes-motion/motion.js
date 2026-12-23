// A loja decide o estado. Este módulo só desenha a passagem entre duas decisões.
(() => {
  'use strict';
  if (!Element.prototype.animate) return;
  const curta = matchMedia('(prefers-reduced-motion: reduce)');
  const pequeno = matchMedia('(max-width:760px)');
  const capa = document.querySelector('.capa');
  const cenas = [...capa.querySelectorAll('.cena')];
  const faixas = [...capa.querySelectorAll('.serra')];
  const nevoa = capa.querySelector('.nevoa');
  const estilos = getComputedStyle(document.documentElement);
  const gesto = estilos.getPropertyValue('--fluido').trim();
  const passagem = estilos.getPropertyValue('--passagem').trim();
  const trilhas = new Map();
  let troca;
  document.documentElement.classList.add('movimento');

  function tocar(alvo, quadros, tempo, atraso = 0, curva = gesto) {
    if (!alvo || curta.matches) return;
    trilhas.get(alvo)?.cancel();
    const anim = alvo.animate(quadros, {duration:tempo, delay:atraso, easing:curva, fill:'backwards'});
    trilhas.set(alvo, anim);
    const limpar = () => {
      if (trilhas.get(alvo) === anim) trilhas.delete(alvo);
    };
    anim.onfinish = anim.oncancel = limpar;
    return anim;
  }

  function texto(estreia, sentido = 1) {
    const linhas = capa.querySelectorAll('h1 > *:not(br)');
    const atraso = estreia ? 85 : 55;
    const altura = pequeno.matches ? 30 : 53;
    linhas.forEach((linha, indice) => tocar(linha, [
      {opacity:0, transform:'translateY(' + sentido * altura + '%) rotate(' + sentido * 2 + 'deg)',
       clipPath:sentido > 0 ? 'inset(-40% -25% 140%)' : 'inset(140% -25% -40%)'},
      {opacity:1, transform:'translateY(0) rotate(0deg)',clipPath:'inset(-40% -25% -40%)'}
    ], estreia ? 1050 : 840, atraso + indice * 105));
    [capa.querySelector('.indice'), capa.querySelector('.linha-fina'), capa.querySelector('.cta span')].forEach((el, i) => {
      tocar(el, [{opacity:.02, transform:'translateY('+ (i === 0 ? -8 : 14) +'px)'},{opacity:1,transform:'translateY(0)'}],
        estreia ? 790 : 570, i * 90);
    });
    tocar(capa.querySelector('#atual'), [
      {transform:'translateY(' + sentido * 80 + '%)',opacity:0}, {transform:'translateY(0)',opacity:1}
    ], 540);
    if (capa.dataset.cena === '0') {
      tocar(capa.querySelector('.atalho'), [{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}], 640, estreia?380:280);
    }
  }

  // Três silhuetas ligeiramente diferentes retomam as do rótulo. Os polígonos
  // compartilham vértices para que o navegador interpole sem trabalho JS por quadro.
  function recorte(camada, sentido, fim) {
    const pontos = [];
    const acima = sentido > 0 ? fim : !fim;
    const borda = sentido > 0 ? '100%' : '0%';
    const amplitude = pequeno.matches ? .52 : 1;
    for (let i = 0; i <= 56; i++) {
      const x = i / 56;
      const y = (acima ? -18 : 118) + amplitude * (
        7 * Math.sin(x * 5.9 + .36 * camada) + 3.5 * Math.sin(x * 12 - .72 * camada) +
        1.4 * Math.cos(x * 23 + camada) - 5 * x + .38 * Math.sin(76*x+camada)
      );
      pontos.push((100*x).toFixed(2) + '% ' + y.toFixed(2) + '%');
    }
    return 'polygon(0% ' + borda + ', ' + pontos.join(', ') + ', 100% ' + borda + ')';
  }

  function limparCena() {
    if (!troca) return;
    for (const anim of troca.animacoes) {
      anim.onfinish = null;
      anim.cancel();
    }
    cenas.forEach(c => c.classList.remove('fundo-anterior','fundo-novo'));
    faixas.forEach(el => el.style.removeProperty('visibility'));
    troca = null;
  }

  function cena({detail:{anterior, atual, direcao}}) {
    if (curta.matches) return;
    texto(false, direcao);
    trilhas.get(nevoa)?.cancel();

    // Quando a pessoa volta durante o corte, rebobine as mesmas camadas.
    if (troca && (atual === troca.base || atual === troca.frente)) {
      troca.animacoes.forEach(anim => anim.reverse());
      return;
    }
    limparCena();
    cenas[anterior].classList.add('fundo-anterior');
    cenas[atual].classList.add('fundo-novo');
    faixas.forEach(el => {el.style.visibility='visible'});
    const duracao = pequeno.matches ? 780 : 980;
    const animacoes = [...faixas, cenas[atual]].map((el, i) => {
      const intervalo = i * .048;
      const inicio = recorte(i,direcao,false);
      const fim = recorte(i,direcao,true);
      return el.animate([
        {clipPath:inicio,offset:0},
        {clipPath:inicio,offset:intervalo,easing:passagem},
        {clipPath:fim,offset:.90+intervalo},
        {clipPath:fim,offset:1}
      ], {duration:duracao, fill:'both'});
    });
    troca = {base:anterior, frente:atual, animacoes};
    animacoes[0].onfinish = () => {
      if (troca?.animacoes === animacoes) limparCena();
    };
    abrirFoto(atual, false);
  }

  function abrirFoto(atual, estreia) {
    const alvo = cenas[atual].querySelector('img');
    const escala = pequeno.matches ? 1.055 : (estreia ? 1.105 : 1.13);
    tocar(alvo,[{transform:'scale('+escala+')'},{transform:'scale(1)'}],
      estreia ? 2450 : 1620,0,'cubic-bezier(.18,.54,.21,1)');
    if (atual === 0) {
      tocar(nevoa,[
        {transform:'translate(-13%,8%)',opacity:.05},
        {transform:'translate(-6%,0)',opacity:.78,offset:.32},
        {transform:'translate(14%,-9%)',opacity:0}
      ],estreia ? 3650 : 2320, estreia ? 0 : 300,'ease-in-out');
    }
  }

  capa.addEventListener('bruma:cena',cena);
  if (!curta.matches && window.scrollY < 60 && (!location.hash || location.hash === '#inicio')) {
    abrirFoto(0,true);
    texto(true);
    tocar(capa.querySelector('.capa-base'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],810,295);
    tocar(capa.querySelector('.cta'),[{opacity:.15,transform:'translateY(14px)'},{opacity:1,transform:'none'}],750,230);
    tocar(document.querySelector('.cabecalho .marca svg'),[
      {clipPath:'inset(100% 0 0 0)',transform:'translateY(6px)'},
      {clipPath:'inset(0 0 0 0)',transform:'none'}
    ], 860);
  }
  const painel = document.getElementById('painel-compra');
  const contador = document.querySelector('[data-contagem]');
  painel.addEventListener('bruma:adicionado', ({detail:{id,moagem,fotoAnterior}}) => {
    if (curta.matches) return;
    const linha = [...painel.querySelectorAll('.item-sacola')].find(el =>
      el.dataset.cafe === id && el.dataset.moagem === moagem);
    if (!linha) return;
    const foto = linha.querySelector('img');
    const caixa = linha.parentElement.parentElement;
    const area = caixa.getBoundingClientRect();
    const valor = linha.getBoundingClientRect();
    if (valor.bottom > area.bottom) caixa.scrollTop += valor.bottom - area.bottom;
    const proxima = foto.getBoundingClientRect();
    // A miniatura continua o deslocamento da embalagem. Quando a foto já saiu
    // da área visível, o retorno acontece só na linha do item.
    const mover = fotoAnterior.bottom > area.top + 60 && proxima.width > 0 && fotoAnterior.width > 0;
    if (mover) {
      const dx = fotoAnterior.x - proxima.x;
      const escala = fotoAnterior.width / proxima.width;
      const dy = fotoAnterior.y - proxima.y - (proxima.height * escala - fotoAnterior.height) * .5;
      tocar(foto, [
        {transform:'translate('+dx+'px,'+dy+'px) scale('+escala+')',clipPath:'inset(10% 0)'},
        {transform:'translate(0,0) scale(1)',clipPath:'inset(0)'}
      ], 610, 0, 'cubic-bezier(.32,.12,.16,1)');
    }
    tocar(linha.querySelector('.item-dados'), [
      {transform:'translateX(30px)',opacity:0},{transform:'translateX(0)',opacity:1}
    ],330,mover ? 325 : 0);
    tocar(linha.querySelector('.item-valores'), [{color:'var(--terra)',opacity:.4},{color:'var(--cafe)',opacity:1}],575);
  });
  new MutationObserver(() => {
    tocar(contador, [{opacity:.15,transform:'translateY(.56em)'},{opacity:1,transform:'none'}],325);
    const total = painel.querySelector('.compra-total strong');
    tocar(total, [{opacity:.35,transform:'translateY(.4em)'},{opacity:1,transform:'none'}],340);
  }).observe(contador,{childList:true});
  painel.addEventListener('close', () => {
    trilhas.forEach((anim, alvo) => {if (painel.contains(alvo)) anim.cancel()});
    if (contador.textContent !== '0') tocar(document.querySelector('.btn-sacola .ico'),
      [{transform:'rotate(0)'},{transform:'rotate(-12deg)'},{transform:'rotate(7deg)'},{transform:'rotate(0)'}],550);
  });

  curta.addEventListener('change', () => {
    limparCena();
    trilhas.forEach(anim => anim.cancel());
    trilhas.clear();
  });
})();
