(function () {
  'use strict';
  var doc = document;
  var $ = function (s) { return doc.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); };
  var temObservador = 'IntersectionObserver' in window;

  /* revelar elementos */
  if (temObservador) {
    var revelador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); revelador.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.revelar').forEach(function (el) { revelador.observe(el); });
  } else {
    $$('.revelar').forEach(function (el) { el.classList.add('visivel'); });
  }

  /* cabeçalho */
  var topo = $('#topo');
  window.addEventListener('scroll', function () {
    topo.classList.toggle('rolado', window.scrollY > 10);
  }, { passive: true });

  /* pausar animações fora do ecrã e gerir o botão fixo */
  if (temObservador) {
    var cena = $('.hero-cena');
    new IntersectionObserver(function (e) {
      cena.classList.toggle('fora-de-vista', !e[0].isIntersecting);
    }).observe(cena);

    var flutuante = $('#flutuante');
    var visiveis = new Set();
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { visiveis[e.isIntersecting ? 'add' : 'delete'](e.target); });
      flutuante.classList.toggle('escondido', visiveis.size > 0);
    }, { threshold: 0.05 });
    [$('.hero-texto .acoes'), $('#orcamento'), $('.rodape'), $('#demo')].forEach(function (el) { vigia.observe(el); });
  }

  /* vídeo: capítulos */
  var video = $('#demo');
  var capitulos = $$('.capitulos button');
  capitulos.forEach(function (botao) {
    botao.addEventListener('click', function () {
      var t = parseFloat(botao.getAttribute('data-t'));
      var saltar = function () { video.currentTime = t; };
      if (video.readyState >= 1) saltar();
      else video.addEventListener('loadedmetadata', saltar, { once: true });
      var p = video.play(); // dentro do toque, exigido pelo iOS
      if (p && p.catch) p.catch(function () {});
      var r = video.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) video.scrollIntoView({ block: 'center' });
    });
  });
  video.addEventListener('timeupdate', function () {
    var atual = -1;
    capitulos.forEach(function (b, i) {
      if (video.currentTime >= parseFloat(b.getAttribute('data-t')) - 0.2 && video.currentTime < 21.5) atual = i;
    });
    capitulos.forEach(function (b, i) { b.setAttribute('aria-current', i === atual ? 'true' : 'false'); });
  });
  if (temObservador) {
    new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting && !video.paused) video.pause();
    }).observe(video);
  }

  /* pedido de orçamento */
  var NUMERO = '351931313608';
  var form = $('#pedido');
  var local = $('#local');
  var outra = $('#outra');
  var notas = $('#notas');
  var enviar = $('#enviar');
  var previa = $('#previa');

  function servicos() {
    return $$('input[name="servico"]:checked').map(function (i) { return i.value; });
  }
  function localidade() {
    return local.value === 'outra' ? outra.value.trim() : local.value;
  }
  function atualizar() {
    $('#campo-outra').hidden = local.value !== 'outra';
    var s = servicos(), l = localidade(), n = notas.value.trim();
    var linhas = ['Olá, Limpcerto! Gostaria de pedir um orçamento gratuito.'];
    if (s.length) linhas.push('Serviço: ' + s.join(', '));
    if (l) linhas.push('Localidade: ' + l);
    if (n) linhas.push('Detalhes: ' + n);
    var texto = linhas.join('\n');
    previa.textContent = texto;
    enviar.href = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(texto);
    if (s.length) $('#erro-servico').hidden = true;
    if (l) $('#erro-local').hidden = true;
  }
  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', function (e) { e.preventDefault(); enviar.click(); });

  enviar.addEventListener('click', function (e) {
    atualizar();
    var semServico = !servicos().length, semLocal = !localidade();
    $('#erro-servico').hidden = !semServico;
    $('#erro-local').hidden = !semLocal;
    if (semServico || semLocal) {
      e.preventDefault();
      var alvo = semServico ? $('input[name="servico"]') : (local.value === 'outra' ? outra : local);
      alvo.focus({ preventScroll: true });
      (semServico ? $('#campo-servico') : alvo).scrollIntoView({ block: 'center' });
    }
  });

  /* atalhos que preenchem o formulário */
  $$('[data-servico]').forEach(function (a) {
    a.addEventListener('click', function () {
      $$('input[name="servico"]').forEach(function (i) {
        if (i.value === a.getAttribute('data-servico')) i.checked = true;
      });
      atualizar();
    });
  });
  $$('[data-local]').forEach(function (a) {
    a.addEventListener('click', function () { local.value = a.getAttribute('data-local'); atualizar(); });
  });

  atualizar(); // o Safari pode repor valores ao voltar atrás
  window.addEventListener('pageshow', atualizar);
})();
