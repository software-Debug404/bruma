(() => {
  const guia = document.querySelector('#guia');
  if (!guia) return;
  const pegar = seletor => guia.querySelector(seletor);
  const iniciar = pegar('#cronometro');
  const mostrador = pegar('time');
  const reiniciar = pegar('#zerar');
  const aviso = pegar('#aviso-tempo');
  const metodos = guia.querySelectorAll('[data-metodo]');
  const coado = pegar('.instrucao').cloneNode(true);
  const prensa = 'Coloque o café na prensa e despeje toda a água quente. Mexa de leve, tampe e deixe em infusão por quatro minutos. Abaixe o êmbolo devagar e sirva.';
  const receitas = {
    coado: { gramas: 10, moagem: 'Média', duracao: 180000 },
    prensa: { gramas: 12, moagem: 'Grossa', duracao: 240000 }
  };
  let dose = 2;
  let receita = receitas.coado;
  let faltam = receita.duracao;
  let prazo;
  let agendado;

  function escreverTempo() {
    const segundos = Math.ceil(faltam / 1000);
    const dois = n => String(n).padStart(2, '0');
    mostrador.dateTime = 'PT' + segundos + 'S';
    mostrador.textContent = dois(Math.floor(segundos / 60)) + ':' + dois(segundos % 60);
  }

  function suspender(texto) {
    clearTimeout(agendado);
    prazo = undefined;
    guia.classList.remove('guia-preparando');
    pegar('#cronometro span').textContent = texto;
  }

  function restaurar() {
    suspender('Iniciar preparo');
    faltam = receita.duracao;
    escreverTempo();
    reiniciar.hidden = true;
    aviso.textContent = '';
  }

  function contar(pausar = false) {
    faltam = Math.max(0, prazo - Date.now());
    escreverTempo();
    if (faltam === 0) {
      suspender('Preparar de novo');
      aviso.textContent = 'Tempo de preparo concluído.';
      return;
    }
    if (pausar) {
      suspender('Retomar');
      return;
    }
    // Recalcular a partir do prazo mantém a contagem após uma aba inativa.
    agendado = setTimeout(contar, faltam % 1000 || 1000);
  }

  iniciar.addEventListener('click', () => {
    if (prazo !== undefined) {
      contar(true);
      return;
    }
    if (!faltam) restaurar();
    prazo = Date.now() + faltam;
    pegar('#cronometro span').textContent = 'Pausar';
    guia.classList.add('guia-preparando');
    reiniciar.hidden = false;
    contar();
  });
  reiniciar.addEventListener('click', () => {
    restaurar();
    iniciar.focus({preventScroll: true});
  });

  function ajustar(quantidade) {
    dose = Math.max(1, Math.min(quantidade, 6));
    guia.style.setProperty('--porcoes', dose);
    pegar('#numero').textContent = dose;
    pegar('#menos').disabled = dose === 1;
    pegar('#mais').disabled = dose === 6;
    pegar('#gramas').textContent = dose * receita.gramas + ' g';
    pegar('#agua').textContent = dose * 150 + ' ml';
    if (receita === receitas.coado) pegar('.instrucao span').textContent = dose * 30 + ' ml';
  }

  pegar('#mais').addEventListener('click', () => ajustar(dose + 1));
  pegar('#menos').addEventListener('click', () => ajustar(dose - 1));
  metodos.forEach(botao => botao.addEventListener('click', () => {
    const metodo = botao.dataset.metodo;
    if (guia.dataset.receita === metodo) return;
    receita = receitas[metodo];
    guia.dataset.receita = metodo;
    metodos.forEach(opcao => opcao.setAttribute('aria-pressed', String(opcao === botao)));
    pegar('#textura').textContent = receita.moagem;
    if (metodo === 'coado') pegar('.instrucao').replaceWith(coado.cloneNode(true));
    else pegar('.instrucao').textContent = prensa;
    ajustar(dose);
    restaurar();
  }));

  if ('IntersectionObserver' in window) {
    const observar = new IntersectionObserver(([entrada]) => {
      guia.classList.toggle('guia-visivel', entrada.isIntersecting);
    });
    observar.observe(pegar('.guia-estampa'));
  }
  guia.classList.add('guia-ativa');
})();
