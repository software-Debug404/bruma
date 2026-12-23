(() => {
  'use strict';
  const q = (s, base=document) => base.querySelector(s);
  const lista = s => Array.from(document.querySelectorAll(s));
  const capa = q('#inicio');
  const ceu = lista('.mundo');
  const voo = q('.trajeto');
  const pecas = lista('.viajante .pacote');
  const rotulo = q('.rotulo');
  const cab = q('.topo');
  const reduzir = matchMedia('(prefers-reduced-motion:reduce)');
  const largo = matchMedia('(min-width:1000px) and (min-aspect-ratio:6/5) and (min-height:621px)');
  const curva = getComputedStyle(capa).getPropertyValue('--ease').trim();
  const animacoes = new Map();
  const limitar = n => Math.max(0,Math.min(1,n));
  const suave = n => n*n*(3-2*n);
  let ordem = 0;
  const cafes = lista('#cafes .lote').map((item,i) => {
    const [torra,altitude] = q('small',item).textContent.split('·').map(s=>s.trim());
    return {id:item.dataset.lote, nome:q('h3',item).textContent, torra, altitude,
            valor:q('b',item).textContent, notas:q('p',item).textContent, alvo:q('.pacote',item)};
  });

  function animar(el, quadros, tempo, atraso=0, easing=curva) {
    animacoes.get(el)?.cancel();
    if (reduzir.matches || !el.animate) return;
    const a = el.animate(quadros,{duration:tempo,delay:atraso,easing,fill:'backwards'});
    animacoes.set(el,a);
    a.onfinish = a.oncancel = () => {if(animacoes.get(el)===a)animacoes.delete(el)};
  }

  // Meça os dois lugares reais do pacote só quando o layout mudar.
  let inicio, destinos, largura, altura, pendente=0, foraDaCapa=false;
  function medir() {
    const area = q('.mostruario').getBoundingClientRect();
    function centro(el) {
      const r = el.getBoundingClientRect();
      return {x:r.left+r.width/2-area.left,y:r.top+r.height/2-area.top,w:r.width};
    }
    inicio = centro(q('#partida'));
    destinos = cafes.map(c => ({...centro(c.alvo.parentElement),w:c.alvo.offsetWidth}));
    altura = capa.offsetHeight;
    largura = inicio.w;
    voo.style.width = largura+'px';
    foraDaCapa=false;
    posicionar();
  }
  function posicionar() {
    pendente = 0;
    const y = Math.max(0,scrollY);
    if(foraDaCapa && y>=altura)return;
    foraDaCapa=y>=altura;
    cab.classList.toggle('fixa',y > 39);
    const alvo = destinos[ordem];
    const viaja = largo.matches && !reduzir.matches;
    const fim = Math.max(1,Math.min(altura-80,alvo.y - Math.min(innerHeight*.54,altura*.60)));
    const progresso = viaja ? limitar(y/fim) : 0;
    const p = suave(progresso);
    const dx = suave(limitar((progresso-.53)/.47));
    // Desça pelo espaço livre entre título e ação e só então abra para a coluna.
    const x = inicio.x + (alvo.x-inicio.x)*dx;
    const curvaVertical = suave(limitar((progresso-.44)/.32)) * (1-suave(limitar((progresso-.75)/.25)));
    const posY = inicio.y + progresso*fim + (alvo.y-inicio.y-fim)*p + curvaVertical*alvo.w*.49;
    const chegada = viaja ? suave(limitar((progresso-.68)/.28)) : 1;
    cafes.forEach((c,i)=>{
      const chegando = i!==ordem && chegada<1;
      c.alvo.style.translate = chegando ? '0 '+((1-chegada)*44)+'%' : '';
      c.alvo.style.opacity = chegando ? chegada : '';
    });
    const escala = 1+(alvo.w/largura-1)*suave(limitar(progresso*1.21));
    voo.style.transform = 'translate3d('+x+'px,'+posY+'px,0) scale('+escala+') translate(-50%,-50%)';
    q('.viajante').style.transform = 'rotate('+(-8*(1-p))+'deg)';
    voo.classList.toggle('pouso',progresso>=1);
    cafes.forEach((c,i)=>c.alvo.classList.toggle('aguarda',viaja && ordem===i && progresso<1));
    const leitura = limitar(y/altura);
    if(!reduzir.matches){
      q('.cenario').style.translate='0 '+(leitura * 10)+'%';
      q('.nome').style.translate='0 '+(-leitura*26)+'%';
      q('.navegar').style.opacity=1-limitar(leitura*3);
      q('.navegar').style.visibility = leitura>=1/3 ? 'hidden' : '';
      q('.descer').style.opacity=1-limitar(leitura*4);
      q('.descer').style.visibility = leitura>=.25 ? 'hidden' : '';
    }
  }
  function rolar(){if(!pendente)pendente=requestAnimationFrame(posicionar)}
  // Quando o gesto é invertido, retome a posição que já está na tela.
  function instante(el) {
    if(!animacoes.has(el) || reduzir.matches)return null;
    const {transform,opacity}=getComputedStyle(el);
    return {transform,opacity};
  }
  function mudar(passo) {
    const anterior=ordem;
    ordem=(ordem+passo+cafes.length)%cafes.length;
    const c=cafes[ordem];
    const atual=pecas[ordem], antiga=pecas[anterior];
    const entrada=instante(atual), saida=instante(antiga);
    foraDaCapa=false;
    capa.dataset.cena=ordem;
    const tintas=['#0a3328','#552236','#27391c'];
    document.documentElement.style.setProperty('--tinta',tintas[ordem]);
    ceu.forEach((img,i)=>img.classList.toggle('atual',ordem===i));
    pecas.forEach((el,i)=>{
      el.classList.toggle('atual',i===ordem);
      if(i!==ordem && i!==anterior)animacoes.get(el)?.cancel();
    });
    const sinal = passo < 0 ? -1 : 1;
    animar(antiga,[
      {visibility:'visible',opacity:1,transform:'none',...saida},
      {visibility:'visible',opacity:0,transform:'translate(' + (-sinal*52) + '%,17%) rotate('+(-sinal*19)+'deg) scale(.83)'}
    ],460,0,'cubic-bezier(.42,0,.33,1)');
    animar(atual,[
      entrada || {opacity:0,transform:'translate('+(sinal*62)+'%,-12%) rotate('+(sinal*18)+'deg) scale(.92)'},
      {opacity:1,transform:'none'}
    ],entrada ? 520 : 785,entrada ? 0 : 95);
    animar(ceu[ordem],[{transform:'scale(1.045) translateX('+(sinal*2)+'%)'},{transform:'none'}],1350);
    q('#lote').textContent='Lote 0'+(ordem+1);
    q('#altitude').textContent=c.altitude;
    q('#cafe').textContent=c.nome;
    q('#sabor').textContent=c.notas;
    q('#torra').replaceChildren(c.torra+' ',Object.assign(document.createElement('span'),{textContent:'·'}),' 250 g');
    q('#preco').textContent=c.valor;
    q('#escolher').dataset.comprar=c.id;
    Array.from(rotulo.querySelectorAll('.miudo,h2,#sabor,#torra,#preco')).forEach((el,i)=>{
      animar(el,[{transform:'translateY(18px)',opacity:.05},{transform:'none',opacity:1}],520,(i%3)*60);
    });
    posicionar();
  }
  q('[data-proximo]').onclick=()=>mudar(1);
  q('[data-anterior]').onclick=()=>mudar(-1);
  capa.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
    e.preventDefault();mudar(e.key==='ArrowLeft'?-1:1);
  });
  let toque=null;
  capa.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.button===0 && !e.target.closest('button,a')) {
      toque=[e.clientX,e.clientY];capa.setPointerCapture(e.pointerId);
    }
  });
  capa.addEventListener('pointerup',e=>{
    if(!toque || !e.isPrimary)return;
    const dx=e.clientX-toque[0],dy=e.clientY-toque[1];toque=null;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.6)mudar(dx<0?1:-1);
  });
  capa.addEventListener('pointercancel',()=>toque=null);
  const capitulos=lista('.passagem button');
  const fotos=lista('.portal img');
  function abrirCapitulo(ativo, comEfeito) {
    capitulos.forEach((botao,i)=>{
      const aberto=ativo===i;
      botao.setAttribute('aria-expanded',aberto);
      q('#'+botao.getAttribute('aria-controls')).setAttribute('aria-hidden',!aberto);
      if(ativo===-1) return;
      fotos[i].classList.toggle('visivel',aberto);
      fotos[i].setAttribute('aria-hidden',!aberto);
      if(!aberto)animacoes.get(fotos[i])?.cancel();
    });
    if(comEfeito && ativo>=0)animar(fotos[ativo],[
      {clipPath:'circle(0% at 50% 75%)',transform:'scale(1.1)'},
      {clipPath:'circle(112% at 50% 75%)',transform:'scale(1)'}
    ],830);
  }
  capitulos.forEach((botao,i)=>{
    botao.onclick=()=>abrirCapitulo(botao.getAttribute('aria-expanded')==='true'?-1:i,true);
  });
  abrirCapitulo(0,false);

  const menu = q('#navegacao');
  q('.nav-btn').onclick=e=>{e.currentTarget.setAttribute('aria-expanded',true);menu.showModal()};
  menu.onclose=()=>q('.nav-btn').setAttribute('aria-expanded',false);
  q('#perfil').onclick=()=>q('#perfis').showModal();
  [menu,q('#perfis')].forEach(painel=>{
    painel.onclick=e=>{
      if(e.target.closest('a,.fecha')) painel.close();
      if(e.target===painel){
        const r=painel.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)painel.close();
      }
    };
  });
  reduzir.addEventListener('change',()=>{
    animacoes.forEach(a=>a.cancel());
    for(const s of ['.cenario','.nome','.navegar','.descer'])q(s).removeAttribute('style');
    medir();
  });
  document.documentElement.classList.add('pronto');
  medir();
  if('ResizeObserver' in window){
    const ro=new ResizeObserver(medir);
    [capa,q('#partida'),q('#cafes')].forEach(el=>ro.observe(el));
  }
  document.fonts?.ready.then(medir);
  addEventListener('resize',medir);
  addEventListener('scroll',rolar,{passive:true});
  addEventListener('pageshow',medir);
  if(!location.hash && scrollY<1)animar(pecas[0],[
    {transform:'translateY(24%) rotate(11deg) scale(.81)',opacity:0},
    {transform:'none',opacity:1}
  ],1180,115);
})();
