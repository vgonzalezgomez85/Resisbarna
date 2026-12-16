(function(){
  var rb = document.querySelector('.rb'); if(!rb) return;
  var btns = rb.querySelectorAll('.rb-filters button');
  var cal = rb.querySelector('.rb-cal');
  var hoyISO = new Date().toISOString().slice(0, 10);

  var CHAMP = {
    'GT': { f: 'gt', c: 'var(--gt)' },
    'Grupo C': { f: 'gc', c: 'var(--gc)' },
    'Le Mans Series': { f: 'lms', c: 'var(--lms)' }
  };
  var MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Una carrera se considera pasada por su fecha, salvo que esté marcada
  // como aplazada: esa fecha ya no vale y todavía está por disputarse.
  function esPasada(r){
    if(r.getAttribute('data-aplazada') === 'true') return false;
    var f = r.getAttribute('data-fecha');
    return f ? f < hoyISO : false;
  }

  var currentFilter = 'all';
  function aplicarFiltro(){
    var visibles = 0;
    rb.querySelectorAll('.rb-race').forEach(function(r){
      var coincide = currentFilter === 'all' || r.getAttribute('data-champ') === currentFilter;
      var ver = coincide && !esPasada(r);
      r.style.display = ver ? '' : 'none';
      if(ver) visibles++;
    });
    var vacio = cal && cal.querySelector('.rb-empty');
    if(vacio) vacio.style.display = visibles ? 'none' : '';
  }

  btns.forEach(function(b){
    b.addEventListener('click', function(){
      btns.forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      currentFilter = b.getAttribute('data-f');
      aplicarFiltro();
    });
  });

  function raceHtml(r){
    var ch = CHAMP[r.campeonato] || { f: '', c: 'var(--red)' };
    var d = r.fecha ? r.fecha.split('-') : null;
    var href = 'inscripcion.html?' + new URLSearchParams({ camp: r.campeonato, sede: r.sede, fecha: r.fecha }).toString();
    return '<div class="rb-race" data-champ="' + ch.f + '" data-fecha="' + esc(r.fecha || '') + '"' +
        (r.aplazada ? ' data-aplazada="true"' : '') + ' style="--c:' + ch.c + '">' +
      '<div class="rb-date"><div class="d">' + (d ? d[2] : '--') + '</div><div class="m">' + (d ? MESES[parseInt(d[1], 10) - 1] : '') + '</div></div>' +
      '<div class="rb-meta"><div class="venue">' + esc(r.sede) + '</div><span class="chip">' + esc(r.campeonato) + '</span></div>' +
      '<a class="rb-cta go" href="' + esc(href) + '">Inscríbete →</a>' +
    '</div>';
  }

  // El calendario sale del JSON de la temporada (data-temporada en .rb-cal),
  // el mismo que usan inscripción, resultados y el panel admin.
  var src = cal && cal.getAttribute('data-temporada');
  if(!src){ aplicarFiltro(); return; }
  fetch(src).then(function(res){ return res.json(); }).then(function(data){
    var races = (data.races || []).slice().sort(function(a, b){
      return (a.fecha || '9999') < (b.fecha || '9999') ? -1 : 1;
    });
    cal.innerHTML = races.map(raceHtml).join('') +
      '<div class="rb-empty" style="display:none">No quedan carreras por disputar en este filtro.</div>';
    aplicarFiltro();
  }).catch(function(){
    cal.innerHTML = '<div class="rb-empty">No se ha podido cargar el calendario. <a href="inscripcion.html">Ver todas las pruebas →</a></div>';
  });
})();
