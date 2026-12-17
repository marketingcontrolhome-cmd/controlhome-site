/* Control Home — comportamento comum a todas as páginas (PT e EN). Os imóveis vêm de imoveis.js. */
(function () {
  'use strict';
  var IM = window.IMOVEIS || [];
  var CFG = window.CONTROLHOME || {};
  var EN = /^en/i.test(document.documentElement.lang);
  var BASE = EN ? '../' : '';
  var T = function (pt, en) { return EN ? en : pt; };
  /* Endereço da folha de leads (Google Apps Script, termina em /exec). Cada pedido dos formulários
     fica numa linha da folha "Leads Control Home" e é enviado por email. */
  var LEADS_URL = 'https://script.google.com/macros/s/AKfycbxlY7T4YXmmRaZx_PeUB-PRTWhrOrhtHvj9pBurSrGsqK9zolIDIumyvaJvtPLIz-Ec/exec';

  /* Origem da visita (de onde veio a pessoa): guardada na primeira página da visita e enviada com os formulários. */
  function origemVisita() {
    var q = new URLSearchParams(location.search), o = '';
    if (q.get('utm_source')) {
      o = q.get('utm_source') + (q.get('utm_medium') ? ' / ' + q.get('utm_medium') : '') + (q.get('utm_campaign') ? ' / campanha: ' + q.get('utm_campaign') : '');
    } else if (q.get('gclid')) { o = 'Google Ads';
    } else if (q.get('fbclid')) { o = 'Facebook/Instagram';
    } else if (document.referrer) {
      var h = '';
      try { h = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
      if (h && h !== location.hostname.replace(/^www\./, '')) {
        o = /google\./.test(h) ? 'Google (pesquisa)' : /instagram/.test(h) ? 'Instagram' : /facebook|fb\.me/.test(h) ? 'Facebook'
          : /bing\./.test(h) ? 'Bing (pesquisa)' : /linkedin|lnkd/.test(h) ? 'LinkedIn' : /idealista/.test(h) ? 'Idealista'
          : /imovirtual/.test(h) ? 'Imovirtual' : /whatsapp|wa\.me/.test(h) ? 'WhatsApp' : h;
      }
    }
    return o;
  }
  var ORIGEM = '';
  try {
    ORIGEM = sessionStorage.getItem('ch-origem') || '';
    if (!ORIGEM) { ORIGEM = origemVisita() || 'Direto (escreveu o endereço, favorito ou link sem origem)'; sessionStorage.setItem('ch-origem', ORIGEM); }
  } catch (e) { ORIGEM = origemVisita() || 'Direto'; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var TIPOS = { Apartamento: 'Apartment', Moradia: 'House', Terreno: 'Land', Comercial: 'Commercial' };
  function tipo(i) { return EN ? (TIPOS[i.tipo] || i.tipo) : i.tipo; }
  function titulo(i) { return tipo(i) + ' ' + i.tipologia; }
  function descricao(i) { return (EN && i.descricao_en) || i.descricao || ''; }
  function caracteristicas(i) { return (EN && i.caracteristicas_en) || i.caracteristicas || []; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function euro(n) { return EN ? '€' + Number(n).toLocaleString('en-GB') : '€ ' + Number(n).toLocaleString('pt-PT').replace(/\s/g, '.'); }
  function preco(i) { return euro(i.preco) + (i.negocio === 'arrendamento' ? T(' / mês', ' / month') : ''); }
  function fechado(i) { return i.estado === 'vendido' || i.estado === 'arrendado'; }
  function selo(i) {
    if (i.estado === 'vendido') return T('VENDIDO', 'SOLD');
    if (i.estado === 'arrendado') return T('ARRENDADO', 'LET');
    return i.negocio === 'venda' ? T('VENDA', 'FOR SALE') : T('ARRENDAMENTO', 'TO RENT');
  }
  function classeSelo(i) { return 'selo' + (fechado(i) ? ' vendido' : i.negocio === 'arrendamento' ? ' arrendamento' : ''); }
  function fracao(i) { return i.fracao ? T('Fração ', 'Unit ') + i.fracao : ''; }
  function andar(i) { return i.piso == null ? '' : EN ? i.piso + ({ 1: 'st', 2: 'nd', 3: 'rd' }[i.piso] || 'th') + ' floor' : i.piso + '.º piso'; }
  function specs(i) {
    var q = i.quartos === 0 ? T('Estúdio', 'Studio') : i.quartos + (i.quartos === 1 ? T(' quarto', ' bed') : T(' quartos', ' beds'));
    return [q, i.wc + T(' wc', ' bath'), i.area + ' m²'].join(' · ');
  }
  /* Disponíveis primeiro; vendidos/arrendados no fim (mantém a ordem do ficheiro dentro de cada grupo) */
  function porEstado(l) { return l.filter(function (i) { return !fechado(i); }).concat(l.filter(fechado)); }
  var SETA = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CORACAO = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var L_GUARDAR = T('Guardar imóvel', 'Save property'), L_REMOVER = T('Remover dos guardados', 'Remove from saved');

  function cartao(i) {
    var link = 'imovel.html#' + encodeURIComponent(i.ref);
    return '<article class="cartao">' +
      '<a class="cartao-foto" href="' + link + '" tabindex="-1" aria-hidden="true"><img src="' + BASE + 'img/' + esc(i.fotos[0]) + '" alt="" loading="lazy"></a>' +
      '<span class="' + classeSelo(i) + '">' + selo(i) + '</span>' +
      '<button type="button" class="guardar" aria-pressed="false" aria-label="' + L_GUARDAR + '">' + CORACAO + '</button>' +
      '<div class="cartao-corpo">' +
        '<div><h3><a href="' + link + '"><b>' + esc(tipo(i)) + '</b> ' + esc(i.tipologia) + (i.fracao ? ' <span class="fracao">· ' + esc(fracao(i)) + '</span>' : '') + '</a></h3><span class="local">' + esc(i.cidade) + ', ' + esc(i.zona) + '</span></div>' +
        '<span class="specs">' + esc(specs(i)) + '</span>' +
        (i.parceria ? '<span class="parceria-mini">' + T('Em parceria com ', 'In partnership with ') + esc(i.parceria) + '</span>' : '') +
        '<div class="cartao-pe"><span class="preco' + (fechado(i) ? ' preco-fechado' : '') + '">' + preco(i) + '</span><a class="ver" href="' + link + '" aria-label="' + T('Ver ', 'View ') + esc(titulo(i) + ', ' + i.zona) + '">' + SETA + '</a></div>' +
      '</div></article>';
  }

  /* Imóveis guardados (só neste navegador) */
  var GUARD = 'ch-guardados';
  function lerGuardados() { try { return JSON.parse(localStorage.getItem(GUARD)) || []; } catch (e) { return []; } }
  function gravarGuardados(l) { try { localStorage.setItem(GUARD, JSON.stringify(l)); } catch (e) {} }
  function ligarGuardar(raiz) {
    var g = lerGuardados();
    $$('.cartao', raiz).forEach(function (c) {
      var b = $('.guardar', c), ref = decodeURIComponent(($('a', c).getAttribute('href') || '').split('#')[1] || '');
      var marca = function (on) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? L_REMOVER : L_GUARDAR); };
      marca(g.indexOf(ref) > -1);
      b.addEventListener('click', function () {
        var l = lerGuardados(), k = l.indexOf(ref);
        if (k > -1) l.splice(k, 1); else l.push(ref);
        gravarGuardados(l); marca(k === -1);
      });
    });
  }

  /* Modo noturno: o botão alterna entre claro e escuro; a escolha fica guardada */
  var raiz = document.documentElement;
  /* O site abre sempre em claro; o escuro só fica ativo se a pessoa o escolher no botão */
  function temaAtual() { return raiz.getAttribute('data-ch-tema') === 'dark' ? 'dark' : 'light'; }
  function rotularTema() {
    $$('.tema-btn').forEach(function (b) {
      b.setAttribute('aria-label', temaAtual() === 'dark' ? b.getAttribute('data-l-claro') : b.getAttribute('data-l-escuro'));
    });
  }
  $$('.tema-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var novo = temaAtual() === 'dark' ? 'light' : 'dark';
      raiz.setAttribute('data-ch-tema', novo);
      try { localStorage.setItem('ch-tema-v2', novo); } catch (e) {}
      rotularTema();
    });
  });
  rotularTema();

  /* Seletor de língua: mantém a referência do imóvel ou o filtro */
  $$('.lingua').forEach(function (a) {
    a.addEventListener('click', function () { if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash; });
  });

  /* Menu no telemóvel */
  var mb = $('.menu-btn'), mn = $('#menu');
  if (mb && mn) {
    mb.addEventListener('click', function () {
      var a = mn.classList.toggle('aberto');
      mb.setAttribute('aria-expanded', String(a)); mb.setAttribute('aria-label', a ? T('Fechar menu', 'Close menu') : T('Abrir menu', 'Open menu'));
    });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) { mn.classList.remove('aberto'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  /* WhatsApp: botão flutuante com a mesma mensagem em todo o site */
  var MSG_WA = T('Olá, vim pelo site da Control Home. Gostava de ajuda para comprar, vender ou arrendar um imóvel.',
                 'Hello, I found Control Home through your website. I would like help buying, selling or renting a property.');
  function linkWA(texto) { return 'https://wa.me/' + (CFG.whatsapp || '') + '?text=' + encodeURIComponent(texto); }
  $$('[data-whatsapp]').forEach(function (a) {
    a.href = linkWA(MSG_WA);
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* Página inicial: destaques e pesquisa */
  var dest = $('#destaques');
  if (dest) { dest.innerHTML = IM.filter(function (i) { return i.destaque && !fechado(i); }).slice(0, 3).map(cartao).join(''); ligarGuardar(dest); }
  var pesq = $('#pesquisa');
  if (pesq) {
    var neg = 'venda';
    $$('.seg', pesq).forEach(function (t) {
      t.addEventListener('click', function () {
        neg = t.getAttribute('data-v');
        $$('.seg', pesq).forEach(function (o) { o.setAttribute('aria-pressed', String(o === t)); });
      });
    });
    pesq.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = { n: neg === 'venda' ? 'comprar' : 'arrendar', l: $('#p-local').value, t: $('#p-tipo').value };
      try { sessionStorage.setItem('ch-pesquisa', JSON.stringify(q)); } catch (er) {}
      location.href = 'imoveis.html#' + q.n;
    });
  }

  /* Listagem */
  var lista = $('#lista');
  if (lista) {
    var est = { neg: 'todos', q: 0 };
    var negDoHash = function () {
      var h = location.hash.slice(1);
      return h === 'comprar' ? 'venda' : h === 'arrendar' ? 'arrendamento' : null;
    };
    if (negDoHash()) est.neg = negDoHash();
    var cidades = [];
    IM.forEach(function (i) { if (cidades.indexOf(i.cidade) < 0) cidades.push(i.cidade); });
    $('#f-local').innerHTML = '<option value="">' + T('Todas', 'All') + '</option>' + cidades.sort().map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
    try {
      var sp = JSON.parse(sessionStorage.getItem('ch-pesquisa') || 'null');
      if (sp) {
        if (sp.l) $('#f-local').value = sp.l;
        if (sp.t) $$('#f-tipo input').forEach(function (i) { i.checked = i.value === sp.t; });
        sessionStorage.removeItem('ch-pesquisa');
      }
    } catch (er) {}
    var marcar = function (g, v) { $$('#' + g + ' button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); };
    /* Barra de preço: a escala muda com o negócio (venda em milhares, arrendamento por mês) */
    var escalaNeg = null;
    var arred = function (v, st) { return Math.max(st, Math.ceil(v / st) * st); };
    var escala = function () {
      var arr = est.neg === 'arrendamento';
      var ps = IM.filter(function (i) { return arr ? i.negocio === 'arrendamento' : i.negocio === 'venda' || est.neg === 'todos'; }).map(function (i) { return i.preco; });
      var st = arr ? 50 : 10000;
      return { st: st, max: arred(Math.max.apply(null, ps.concat([0])), arr ? 250 : 50000), mes: arr };
    };
    var ajustarEscala = function (forcar) {
      if (!forcar && escalaNeg === est.neg) return;
      escalaNeg = est.neg;
      var e = escala(), a = $('#f-min'), b = $('#f-max');
      [a, b].forEach(function (x) { x.min = 0; x.max = e.max; x.step = e.st; });
      a.value = 0; b.value = e.max;
      $('#f-preco-b').textContent = euroCurto(e.max);
      $('#f-preco-a').textContent = euroCurto(0);
    };
    var euroCurto = function (n) {
      var g = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.');
      return EN ? '€' + g : g + ' €';
    };
    var precoAtual = function () {
      var a = $('#f-min'), b = $('#f-max'), mn = Number(a.value), mx = Number(b.value), topo = mx >= Number(b.max);
      var mes = escala().mes ? T(' /mês', ' /month') : '';
      var txt = mn === 0 && topo ? T('Qualquer preço', 'Any price') :
        mn === 0 ? T('Até ', 'Up to ') + euroCurto(mx) + mes :
        topo ? T('Desde ', 'From ') + euroCurto(mn) + mes : euroCurto(mn) + ' – ' + euroCurto(mx) + mes;
      $('#f-preco-txt').textContent = txt;
      var t = Number(b.max) || 1;
      var cheia = $('#f-preco-cheia'); cheia.style.left = (mn / t * 100) + '%'; cheia.style.right = (100 - mx / t * 100) + '%';
      return { min: mn, max: topo ? null : mx };
    };
    var render = function () {
      ajustarEscala();
      var local = $('#f-local').value;
      var tipos = $$('#f-tipo input:checked').map(function (i) { return i.value; });
      var pr = precoAtual();
      var ordem = $('#ordem').value;
      var r = IM.filter(function (i) {
        return (est.neg === 'todos' || i.negocio === est.neg) && i.quartos >= est.q &&
          (!local || i.cidade === local) && tipos.indexOf(i.tipo) > -1 && i.preco >= pr.min && (pr.max === null || i.preco <= pr.max);
      });
      r = porEstado(r);
      if (ordem === 'asc') r.sort(function (a, b) { return a.preco - b.preco; });
      if (ordem === 'desc') r.sort(function (a, b) { return b.preco - a.preco; });
      if (ordem !== 'recentes') r = porEstado(r);
      lista.innerHTML = r.map(cartao).join('');
      ligarGuardar(lista);
      $('#total').textContent = r.length;
      $('#total-label').textContent = r.length === 1 ? T('imóvel', 'property') : T('imóveis', 'properties');
      $('#vazio').hidden = r.length > 0;
      marcar('negocio', est.neg); marcar('quartos', est.q);
    };
    $('#negocio').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { est.neg = b.getAttribute('data-v'); render(); } });
    $('#quartos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { est.q = Number(b.getAttribute('data-v')); render(); } });
    ['f-local', 'ordem'].forEach(function (id) { $('#' + id).addEventListener('change', render); });
    $('#f-tipo').addEventListener('change', render);
    ['f-min', 'f-max'].forEach(function (id) {
      $('#' + id).addEventListener('input', function () {
        var a = $('#f-min'), b = $('#f-max'), st = Number(a.step);
        if (Number(a.value) > Number(b.value) - st) { if (id === 'f-min') a.value = Number(b.value) - st; else b.value = Number(a.value) + st; }
        render();
      });
    });
    $('#limpar').addEventListener('click', function () {
      est.neg = 'todos'; est.q = 0; $('#f-local').value = ''; escalaNeg = null; $('#ordem').value = 'recentes';
      $$('#f-tipo input').forEach(function (i) { i.checked = true; }); render();
    });
    var bf = $('#btn-filtros'), fl = $('#filtros');
    if (bf) bf.addEventListener('click', function () {
      var a = fl.classList.toggle('aberto'); bf.setAttribute('aria-expanded', String(a));
      $('#btn-filtros-txt').textContent = bf.getAttribute(a ? 'data-l-esconder' : 'data-l-mostrar');
    });
    /* Links para a própria página (Comprar / Arrendar no rodapé) só mudam o #: reaplicar o filtro */
    var aplicar = function () { var n = negDoHash(); if (!n) return; est.neg = n; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    window.addEventListener('hashchange', aplicar);
    $$('a[href="imoveis.html#comprar"], a[href="imoveis.html#arrendar"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (location.hash === '#' + a.getAttribute('href').split('#')[1]) { e.preventDefault(); aplicar(); }
      });
    });
    render();
  }

  /* Ficha de imóvel: a referência vem depois do # no link */
  var ficha = $('#ficha');
  if (ficha) {
    var mostrar = function () {
      var ref = decodeURIComponent(location.hash.slice(1));
      var i = IM.filter(function (x) { return x.ref === ref; })[0] || IM[0];
      if (!i) return;
      var tt = titulo(i) + (i.fracao ? ' · ' + fracao(i) : '');
      document.title = tt + ', ' + i.zona + ' · Control Home';
      $('[data-f="migalha"]').textContent = tt + ', ' + i.zona;
      $('[data-f="ref"]').textContent = 'Ref. ' + i.ref;
      $('[data-f="titulo"]').textContent = tt;
      $('[data-f="local"]').textContent = i.cidade + ', ' + i.zona;
      $('[data-f="preco"]').textContent = preco(i);
      $$('[data-f="preco-barra"]').forEach(function (e) { e.textContent = preco(i); });
      $('[data-f="titulo-barra"]').textContent = tt + ' · ' + i.zona;
      var s = $('[data-f="selo"]');
      s.textContent = selo(i); s.className = classeSelo(i);
      var dados = [];
      if (i.fracao) dados.push([T('Fração', 'Unit'), i.fracao]);
      dados.push(i.quartos === 0 ? [T('Tipologia', 'Type'), i.tipologia] : [T('Quartos', 'Bedrooms'), i.quartos]);
      if (i.piso != null) dados.push([T('Piso', 'Floor'), EN ? andar(i).replace(' floor', '') : i.piso + '.º']);
      dados.push([T('Casas de banho', 'Bathrooms'), i.wc]);
      dados.push([i.area_tipo === 'bruta' ? T('Área bruta', 'Gross area') : T('Área útil', 'Floor area'), i.area + ' m²']);
      if (i.garagem != null) dados.push([T('Garagem', 'Parking'), i.garagem ? i.garagem + (i.garagem === 1 ? T(' lugar', ' space') : T(' lugares', ' spaces')) : '—']);
      if (i.certificado) dados.push([T('Certificado energético', 'Energy rating'), i.certificado]);
      if (i.ano) dados.push([T('Ano de construção', 'Year built'), i.ano]);
      if (fechado(i) || i.estado) dados.push([T('Estado', 'Status'), i.estado === 'vendido' ? T('Vendido', 'Sold') : T('Arrendado', 'Let')]);
      else if (dados.length % 3) dados.push([T('Estado', 'Status'), T('Disponível', 'Available')]);
      $('[data-f="dados"]').innerHTML = dados.map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('');
      $('[data-f="descricao"]').innerHTML = descricao(i).split(/\n\n/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      var CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      $('[data-f="carac"]').innerHTML = caracteristicas(i).map(function (c) { return '<li>' + CHECK + esc(c) + '</li>'; }).join('');
      $('[data-f="mapa"]').href = 'https://www.google.com/maps/search/' + encodeURIComponent(i.zona + ', ' + i.cidade);
      $('[data-f="mapa-txt"]').textContent = i.zona + ', ' + i.cidade;
      var foto = $('#foto'), mini = $('#miniaturas');
      foto.src = BASE + 'img/' + i.fotos[0]; foto.alt = tt;
      $('#contador').textContent = '1 / ' + i.fotos.length;
      mini.classList.toggle('muitas', i.fotos.length > 4);
      mini.innerHTML = i.fotos.map(function (f, k) {
        return '<button type="button" aria-pressed="' + (k === 0) + '" aria-label="' + T('Ver foto ', 'View photo ') + (k + 1) + '" data-src="' + BASE + 'img/' + esc(f) + '"><img src="' + BASE + 'img/' + esc(f) + '" alt=""></button>';
      }).join('');
      $$('button', mini).forEach(function (b, k) {
        b.addEventListener('click', function () {
          foto.src = b.getAttribute('data-src');
          $$('button', mini).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
          $('#contador').textContent = (k + 1) + ' / ' + i.fotos.length;
          try { b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } catch (e) {}
        });
      });
      /* Deslizar o dedo na foto principal muda de foto (telemóvel) */
      var fp = $('.foto-principal');
      if (fp && !fp.getAttribute('data-swipe')) {
        fp.setAttribute('data-swipe', '1');
        var x0 = null, y0 = null;
        fp.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        fp.addEventListener('touchend', function (e) {
          if (x0 === null) return;
          var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          var bs = $$('#miniaturas button'), atual = bs.findIndex(function (o) { return o.getAttribute('aria-pressed') === 'true'; });
          if (!bs.length) return;
          var prox = (Math.max(atual, 0) + (dx < 0 ? 1 : -1) + bs.length) % bs.length;
          bs[prox].click();
        }, { passive: true });
      }
      var desc = i.ref + ' (' + tt + ', ' + i.zona + ')';
      var msg = $('#c-msg'); if (msg) msg.value = T('Olá, gostaria de agendar uma visita ao imóvel ', 'Hello, I would like to book a viewing of property ') + desc + '.';
      var refInput = $('#c-ref'); if (refInput) refInput.value = i.ref + ' · ' + tt + ' · ' + preco(i) + (fechado(i) ? ' (' + selo(i).toLowerCase() + ')' : '');
      var fVisita = $('form[name="pedido-visita"]');
      if (fVisita) { fVisita.setAttribute('data-tipo', i.tipo || ''); fVisita.setAttribute('data-tipologia', i.tipologia || ''); fVisita.setAttribute('data-area', i.area || ''); fVisita.setAttribute('data-local', [i.zona, i.cidade].filter(Boolean).join(', ')); }
      var descWA = i.ref + ' – ' + tt + ', ' + i.zona;
      var msgImovel = fechado(i)
        ? T('Olá, vi no site o imóvel ', 'Hello, I saw property ') + descWA + T(', que já foi vendido. Têm imóveis semelhantes disponíveis?', ' on your website, which has already been sold. Do you have similar properties available?')
        : T('Olá, tenho interesse no imóvel ', 'Hello, I am interested in property ') + descWA + ' (' + preco(i) + T('). Gostava de saber mais e, se possível, marcar uma visita.', '). I would like to know more and, if possible, book a viewing.');
      $$('[data-whatsapp-ficha]').forEach(function (a) { a.href = linkWA(msgImovel); });
      /* Planta, documentos, parceria e estado (vendido) */
      var extra = $('#ficha-extra');
      if (!extra) {
        extra = document.createElement('div'); extra.id = 'ficha-extra'; extra.className = 'ficha-extra';
        var loc = $('[data-f="mapa"]').closest('section'); loc.parentNode.insertBefore(extra, loc);
      }
      var DOC = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      extra.innerHTML =
        (i.planta ? '<section><h2>' + T('Planta', 'Floor plan') + '</h2><a class="planta" href="' + BASE + 'img/' + esc(i.planta) + '" target="_blank" rel="noopener"><img src="' + BASE + 'img/' + esc(i.planta) + '" alt="' + esc(T('Planta da ', 'Floor plan of ') + (fracao(i) || tt)) + '" loading="lazy"><span>' + T('Abrir planta em tamanho grande', 'Open full-size floor plan') + '</span></a>' +
          (i.fracao ? '<p class="nota">' + T('A fração está assinalada a vermelho. A planta pode sofrer ajustes de pormenor em obra.', 'The unit is outlined in red. The plan may be subject to minor adjustments during construction.') + '</p>' : '') + '</section>' : '') +
        (i.documento ? '<section><h2>' + T('Documentos', 'Documents') + '</h2><a class="btn-contorno-claro doc" href="' + BASE + 'docs/' + esc(i.documento) + '" target="_blank" rel="noopener" download>' + DOC + '<span>' + T('Caderno de acabamentos (PDF)', 'Finishes specification (PDF, in Portuguese)') + '</span></a></section>' : '');
      var par = $('#ficha-parceria');
      if (!par) { par = document.createElement('span'); par.id = 'ficha-parceria'; par.className = 'parceria'; $('[data-f="local"]').parentNode.appendChild(par); }
      par.hidden = !i.parceria; par.textContent = i.parceria ? T('Em parceria com ', 'In partnership with ') + i.parceria : '';
      var nota = $('#nota-fotos');
      if (!nota) { nota = document.createElement('span'); nota.id = 'nota-fotos'; nota.className = 'nota-fotos'; $('.foto-principal').appendChild(nota); }
      nota.hidden = !i.ilustrativas; nota.textContent = T('Imagens ilustrativas', 'Illustrative images');
      $('[data-f="preco"]').classList.toggle('preco-fechado', fechado(i));
      var form = $('form[name="pedido-visita"]'), aviso = $('#aviso-fechado'), cont = $('#contacto');
      if (!aviso) {
        aviso = document.createElement('div'); aviso.id = 'aviso-fechado'; aviso.className = 'aviso-fechado';
        cont.insertBefore(aviso, cont.firstChild.nextSibling);
      }
      aviso.hidden = !fechado(i);
      if (fechado(i)) {
        aviso.innerHTML = '<b>' + (i.estado === 'vendido' ? T('Este imóvel já foi vendido', 'This property has been sold') : T('Este imóvel já foi arrendado', 'This property has been let')) + '</b>' +
          '<span>' + T('Fale connosco para saber que imóveis semelhantes temos disponíveis.', 'Get in touch to find out which similar properties are available.') + '</span>' +
          '<a class="btn btn-cobalto" href="imoveis.html#' + (i.negocio === 'venda' ? 'comprar' : 'arrendar') + '">' + T('Ver imóveis disponíveis', 'See available properties') + '</a>';
      }
      if (form) form.hidden = fechado(i) || !$('#conf-visita').hidden;
      var bv = $('.barra-visita .btn');
      if (bv) {
        if (!bv.getAttribute('data-txt')) bv.setAttribute('data-txt', bv.textContent);
        bv.textContent = fechado(i) ? T('Ver outros', 'See others') : bv.getAttribute('data-txt');
        bv.setAttribute('href', fechado(i) ? 'imoveis.html#' + (i.negocio === 'venda' ? 'comprar' : 'arrendar') : '#contacto');
      }
      var sem = $('#semelhantes'), semelhantes = porEstado(IM.filter(function (x) { return x.ref !== i.ref && x.negocio === i.negocio; })).slice(0, 3);
      if (sem) { sem.innerHTML = semelhantes.map(cartao).join(''); ligarGuardar(sem); $('#semelhantes-sec').hidden = semelhantes.length === 0; }
      window.scrollTo(0, 0);
    };
    mostrar();
    window.addEventListener('hashchange', mostrar);
  }


  function emailValido(v) { return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(String(v).trim()); }
  /* Emails descartáveis/temporários e domínios de exemplo: recusados (a mesma lista está no Apps Script) */
  var EMAIL_DESCARTAVEIS = ['mailinator.com','yopmail.com','yopmail.fr','yopmail.net','10minutemail.com','10minutemail.net','guerrillamail.com','guerrillamail.net','guerrillamail.org','guerrillamailblock.com','sharklasers.com','grr.la','temp-mail.org','temp-mail.io','tempmail.com','tempmailo.com','tempmail.net','tmpmail.org','tempail.com','tempr.email','trashmail.com','trashmail.de','getnada.com','nada.email','dispostable.com','maildrop.cc','mintemail.com','mohmal.com','throwawaymail.com','fakeinbox.com','emailondeck.com','mailnesia.com','mytemp.email','burnermail.io','spamgourmet.com','moakt.com','mail.tm','emailfake.com','crazymailing.com','inboxkitten.com','mailcatch.com','mailpoof.com','getairmail.com','discard.email','1secmail.com','1secmail.net','spam4.me','example.com','example.org','example.net','example.pt','teste.pt','teste.com','test.com'];
  /* Fornecedores de email mais usados: servem para sugerir correções de escrita (gmial.com → gmail.com) */
  var EMAIL_COMUNS = ['gmail.com','hotmail.com','outlook.com','outlook.pt','live.com','live.com.pt','msn.com','sapo.pt','yahoo.com','yahoo.com.br','icloud.com','me.com','mac.com','gmx.com','gmx.net','protonmail.com','proton.me','aol.com','mail.com','netcabo.pt','clix.pt','iol.pt','aeiou.pt','mail.telepac.pt','vodafone.pt','meo.pt','nos.pt','hotmail.fr','hotmail.co.uk','googlemail.com'];
  function distancia(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (j = 0; j <= b.length; j++) { m[0][j] = j; }
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function dominioDe(v) { return String(v).trim().toLowerCase().split('@').pop(); }
  function emailDescartavel(v) { return EMAIL_DESCARTAVEIS.indexOf(dominioDe(v)) !== -1; }
  /* Devolve o email corrigido se o domínio parecer um erro de escrita de um fornecedor conhecido */
  function sugestaoEmail(v) {
    var t = String(v).trim(), dom = dominioDe(t), local = t.slice(0, t.lastIndexOf('@'));
    if (!dom || EMAIL_COMUNS.indexOf(dom) !== -1) return '';
    var melhor = '', menor = 99;
    EMAIL_COMUNS.forEach(function (c) { var d = distancia(dom, c); if (d < menor) { menor = d; melhor = c; } });
    if (menor <= (dom.length > 6 ? 2 : 1)) return local + '@' + melhor;
    var base = dom.split('.')[0];               /* gmail.pt, gmail.co → gmail.com */
    if (base === 'gmail' || base === 'googlemail' || base === 'icloud') return local + '@' + base + '.com';
    return '';
  }
  function telefoneValido(v) {
    var d = String(v).replace(/[\s().\-\/]/g, '');
    if (/^(\+351|00351)?[239]\d{8}$/.test(d)) return !/^(\+351|00351)?(\d)\2{8}$/.test(d);   /* PT, recusa 999999999 */
    return /^(\+|00)(?!351)[1-9]\d{7,14}$/.test(d);                                              /* internacional */
  }
  /* Formulários: com LEADS_URL preenchido, os pedidos vão para a folha de leads no Google.
     Na pré-visualização mostram só a confirmação. */
  $$('form[data-netlify]').forEach(function (f) {
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var erro = $('.erro', f), ok = true, motivo = '';
      if (erro && !erro.getAttribute('data-txt')) erro.setAttribute('data-txt', erro.textContent);
      $$('[required]', f).forEach(function (c) {
        var v = c.type === 'checkbox' ? c.checked : String(c.value).trim() !== '';
        c.setAttribute('aria-invalid', String(!v));
        if (!v) ok = false;
      });
      /* Email: formato nome@dominio.pt */
      var em = $('input[type="email"]', f);
      var sugestao = '';
      if (em && em.value.trim() && !emailValido(em.value)) {
        ok = false; em.setAttribute('aria-invalid', 'true');
        motivo = motivo || T('Indique um email válido (por exemplo, nome@exemplo.pt).', 'Please enter a valid email (e.g. name@example.com).');
      } else if (em && em.value.trim() && emailDescartavel(em.value)) {
        ok = false; em.setAttribute('aria-invalid', 'true');
        motivo = motivo || T('Não aceitamos emails temporários ou de exemplo. Indique o seu email habitual.', 'Temporary or example email addresses are not accepted. Please use your usual email.');
      } else if (em && em.value.trim() && f._emailConfirmado !== em.value.trim()) {
        /* Possível erro de escrita (ex.: gmial.com): pergunta uma vez; se a pessoa enviar de novo igual, aceita */
        sugestao = sugestaoEmail(em.value);
        if (sugestao) {
          ok = false; em.setAttribute('aria-invalid', 'true'); f._emailConfirmado = em.value.trim();
          motivo = motivo || T('Queria dizer ' + sugestao + '?', 'Did you mean ' + sugestao + '?');
        }
      }
      /* Telefone: 9 dígitos portugueses (começados por 2, 3 ou 9) ou número internacional com indicativo */
      var tel = $('input[type="tel"]', f);
      if (tel && tel.value.trim() && !telefoneValido(tel.value)) {
        ok = false; tel.setAttribute('aria-invalid', 'true');
        motivo = motivo || T('Indique um telefone válido: 9 dígitos (ex.: 912 345 678) ou com indicativo (ex.: +44 20 1234 5678).', 'Please enter a valid phone number: 9 digits (e.g. 912 345 678) or with country code (e.g. +44 20 1234 5678).');
      }
      if (erro) {
        erro.textContent = motivo || erro.getAttribute('data-txt'); erro.hidden = ok;
        if (sugestao && motivo.indexOf(sugestao) !== -1) {
          var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'sugestao-email';
          b1.textContent = T('Sim, corrigir', 'Yes, fix it');
          b1.addEventListener('click', function () { em.value = sugestao; em.setAttribute('aria-invalid', 'false'); erro.hidden = true; em.focus(); });
          var nota = document.createElement('span'); nota.className = 'sugestao-nota';
          nota.textContent = T(' Se o seu email está correto, carregue de novo em enviar.', ' If your email is correct, press send again.');
          erro.appendChild(document.createTextNode(' ')); erro.appendChild(b1); erro.appendChild(nota);
        }
      }
      if (!ok) { var inv = $('[aria-invalid="true"]', f); if (inv) inv.focus(); return; }
      var conf = document.getElementById(f.getAttribute('data-confirmacao'));
      var fim = function (txt) { f.hidden = true; if (conf) { conf.hidden = false; if (txt) $('span', conf).textContent = txt; conf.focus(); } };
      var preview = /claude\.(ai|com)$|claudeusercontent/.test(location.hostname) || location.protocol === 'file:';
      if (preview) { fim(T('Pré-visualização: no site publicado, este pedido chega por email à Control Home.', 'Preview: on the live site, this request is emailed to Control Home.')); return; }
      var btn = $('button[type="submit"]', f); if (btn) { if (!btn.getAttribute('data-txt')) btn.setAttribute('data-txt', btn.textContent); btn.disabled = true; btn.textContent = T('A enviar…', 'Sending…'); }
      var envio;
      if (LEADS_URL) {
        var fd = new FormData(f), dados = { formulario: f.getAttribute('name'), origem: ORIGEM, pagina: document.title.replace(/ · Control Home$/, '') + ' (' + location.pathname + (location.hash || '') + ')' };
        fd.forEach(function (v, k) { if (k !== 'form-name') dados[k] = v; });
        /* Pedido de visita: junta os dados do imóvel (tipo, tipologia, área, localização) */
        ['tipo', 'tipologia', 'area'].forEach(function (k) { var v = f.getAttribute('data-' + k); if (v && !dados[k]) dados[k] = v; });
        if (f.getAttribute('data-local') && !dados.localizacao) dados.localizacao = f.getAttribute('data-local');
        /* text/plain evita o pedido de autorização prévia (CORS) do Google Apps Script */
        envio = fetch(LEADS_URL, { method: 'POST', body: JSON.stringify(dados) })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (!j.ok) { var x = new Error(j.erro || 'erro'); x.codigo = j.erro; throw x; } });
      } else {
        envio = fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
          .then(function (r) { if (!r.ok) throw new Error(r.status); });
      }
      envio.then(function () { fim(); })
        .catch(function (x) {
          if (btn) { btn.disabled = false; btn.textContent = btn.getAttribute('data-txt') || T('Tentar novamente', 'Try again'); }
          if (!erro) return;
          erro.hidden = false;
          if (x && (x.codigo === 'email' || x.codigo === 'email-descartavel')) {
            /* Verificação no servidor: o domínio do email não existe ou não recebe emails */
            if (em) { em.setAttribute('aria-invalid', 'true'); em.focus(); }
            erro.textContent = x.codigo === 'email'
              ? T('Este email não parece existir: o domínio (a parte depois do @) não recebe emails. Confirme se está bem escrito.', 'This email does not seem to exist: the domain (the part after the @) does not receive email. Please check it.')
              : T('Não aceitamos emails temporários ou de exemplo. Indique o seu email habitual.', 'Temporary or example email addresses are not accepted. Please use your usual email.');
          } else {
            erro.textContent = T('Não foi possível enviar. Verifique a ligação e tente novamente, ou contacte-nos por telefone.', 'We could not send your message. Check your connection and try again, or call us.');
          }
        });
    });
  });

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* ===== Cookies =====
     Escolha guardada em localStorage ('ch-cookies'). Para ligar mais tarde o Meta Pixel ou o Google Analytics,
     carregue esses scripts só quando window.chCookies.estatistica / .marketing forem true
     (ou ouça o evento 'ch-cookies' em window). */
  (function () {
    var CHAVE = 'ch-cookies', VERSAO = 1;
    function ler() { try { var c = JSON.parse(localStorage.getItem(CHAVE)); return c && c.v === VERSAO ? c : null; } catch (e) { return null; } }
    function gravar(est, mkt) {
      var c = { v: VERSAO, estatistica: !!est, marketing: !!mkt, data: new Date().toISOString().slice(0, 10) };
      try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch (e) {}
      window.chCookies = c;
      try { window.dispatchEvent(new CustomEvent('ch-cookies', { detail: c })); } catch (e) {}
      fechar();
    }
    window.chCookies = ler() || { estatistica: false, marketing: false };
    var caixa;
    function opcao(id, titulo, texto, fixo, ligado) {
      return '<label class="ck-op"><span class="ck-op-txt"><b>' + titulo + '</b><span>' + texto + '</span></span>' +
        '<span class="ck-sw"><input type="checkbox" id="' + id + '"' + (ligado ? ' checked' : '') + (fixo ? ' disabled' : '') + '><span></span></span></label>';
    }
    function abrir(detalhe) {
      fechar();
      var c = ler() || { estatistica: false, marketing: false };
      caixa = document.createElement('div');
      caixa.className = 'ck'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', T('Cookies', 'Cookies'));
      caixa.innerHTML =
        '<b class="ck-tit">' + T('Este site usa cookies', 'This site uses cookies') + '</b>' +
        '<p>' + T('Usamos cookies necessários para o site funcionar (como o tema e os imóveis guardados). Com a sua autorização, podemos usar também cookies de estatística e de marketing. Saiba mais na ', 'We use necessary cookies to make the site work (such as your theme and saved properties). With your permission, we may also use statistics and marketing cookies. Find out more in our ') +
        '<a href="' + BASE + (EN ? 'en/' : '') + 'privacidade.html#cookies">' + T('política de privacidade', 'privacy policy') + '</a>.</p>' +
        '<div class="ck-ops"' + (detalhe ? '' : ' hidden') + '>' +
          opcao('ck-nec', T('Necessários', 'Necessary'), T('Sempre ativos. Guardam as suas preferências no site.', 'Always on. They store your preferences on the site.'), true, true) +
          opcao('ck-est', T('Estatística', 'Statistics'), T('Ajudam-nos a perceber como o site é usado.', 'Help us understand how the site is used.'), false, c.estatistica) +
          opcao('ck-mkt', T('Marketing', 'Marketing'), T('Permitem mostrar anúncios relevantes noutras plataformas.', 'Allow us to show relevant ads on other platforms.'), false, c.marketing) +
        '</div>' +
        '<div class="ck-btns">' +
          '<button type="button" class="ck-b ck-sec" data-ck="rejeitar">' + T('Rejeitar', 'Reject') + '</button>' +
          '<button type="button" class="ck-b ck-sec" data-ck="' + (detalhe ? 'guardar' : 'personalizar') + '">' + (detalhe ? T('Guardar escolhas', 'Save choices') : T('Personalizar', 'Customise')) + '</button>' +
          '<button type="button" class="ck-b ck-pri" data-ck="aceitar">' + T('Aceitar todos', 'Accept all') + '</button>' +
        '</div>';
      document.body.appendChild(caixa);
      caixa.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ck]'); if (!b) return;
        var a = b.getAttribute('data-ck');
        if (a === 'aceitar') gravar(true, true);
        else if (a === 'rejeitar') gravar(false, false);
        else if (a === 'personalizar') abrir(true);
        else if (a === 'guardar') gravar($('#ck-est').checked, $('#ck-mkt').checked);
      });
    }
    function fechar() { if (caixa) { caixa.remove(); caixa = null; } }
    document.addEventListener('click', function (e) {
      var l = e.target.closest('[data-cookies]'); if (!l) return;
      e.preventDefault(); abrir(true);
    });
    if (!ler()) abrir(false);
  })();
})();
