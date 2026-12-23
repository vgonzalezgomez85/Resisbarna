/* Página "Metal y créditos". Los datos salen de assets/data/metal-creditos-<slug>.json,
   que exporta PitWall Control (Créditos → Exportar → «Metal y créditos · JSON (web)»).
   Formato: {"campeonato","anio","generado","pilotos":[{"n","metal","creditos"}]}.
   El campeonato se elige con ?c=<slug>; por defecto resisbarna-2027. */
(function(){
  var METALES = [
    {k:'PLATINO', t:'Platino', c:'var(--platino)'},
    {k:'ORO',     t:'Oro',     c:'var(--oro)'},
    {k:'PLATA',   t:'Plata',   c:'var(--plata)'},
    {k:'BRONCE',  t:'Bronce',  c:'var(--bronce)'}
  ];
  var RANGO = {}; METALES.forEach(function(m,i){ RANGO[m.k] = i; });
  function metal(k){ return METALES[RANGO[k]] || {k:k, t:k, c:'var(--muted)'}; }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function norm(s){ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
  function porDefecto(a,b){
    return ((RANGO[a.metal]==null?9:RANGO[a.metal]) - (RANGO[b.metal]==null?9:RANGO[b.metal])) || a.n.localeCompare(b.n,'es');
  }

  var slug = (new URLSearchParams(location.search).get('c') || 'resisbarna-2027').replace(/[^a-z0-9-]/g,'');
  var lista = document.getElementById('lista'), filtros = document.getElementById('filtros'),
      busca = document.getElementById('busca'), pie = document.getElementById('pie');
  var pilotos = [], filtro = 'all', orden = null, dir = 1;

  function pintarFiltros(){
    var cuenta = {}; pilotos.forEach(function(p){ cuenta[p.metal] = (cuenta[p.metal]||0) + 1; });
    var html = '<button type="button" data-f="all" class="'+(filtro==='all'?'on':'')+'">Todos<span class="n">'+pilotos.length+'</span></button>';
    METALES.forEach(function(m){
      if(!cuenta[m.k]) return;
      html += '<button type="button" data-f="'+m.k+'" data-m style="--m:'+m.c+'" class="'+(filtro===m.k?'on':'')+'">'+m.t+'<span class="n">'+cuenta[m.k]+'</span></button>';
    });
    filtros.innerHTML = html;
  }

  function pintar(){
    var q = norm(busca.value.trim());
    var filas = pilotos.filter(function(p){ return (filtro==='all' || p.metal===filtro) && (!q || norm(p.n).indexOf(q) !== -1); });
    if(orden === 'n') filas.sort(function(a,b){ return a.n.localeCompare(b.n,'es')*dir; });
    else if(orden === 'creditos') filas.sort(function(a,b){ return ((a.creditos-b.creditos)*dir) || porDefecto(a,b); });
    else if(orden === 'metal') filas.sort(function(a,b){ return porDefecto(a,b)*dir; });
    else filas.sort(porDefecto);
    if(!filas.length){ lista.innerHTML = '<div class="rb-empty">Ningún piloto coincide con la búsqueda.</div>'; return; }
    function th(k, txt, cls){ var a = orden===k ? (dir>0?' ↑':' ↓') : ''; return '<th data-o="'+k+'"'+(cls?' class="'+cls+'"':'')+'>'+txt+a+'</th>'; }
    lista.innerHTML = '<div class="mc-wrap" style="overflow-x:auto"><table class="mc"><thead><tr><th class="pos">#</th>' +
      th('n','Piloto') + th('metal','Metal') + th('creditos','Créditos iniciales','num') +
      '</tr></thead><tbody>' + filas.map(function(p,i){
        var m = metal(p.metal);
        return '<tr><td class="pos">'+(i+1)+'</td><td>'+esc(p.n)+'</td>' +
          '<td><span class="mc-metal" style="--m:'+m.c+'"><i></i>'+esc(m.t)+'</span></td>' +
          '<td class="num cr">'+esc(p.creditos)+'</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  filtros.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    filtro = b.dataset.f; pintarFiltros(); pintar();
  });
  lista.addEventListener('click', function(e){
    var th = e.target.closest('th[data-o]'); if(!th) return;
    if(orden === th.dataset.o) dir *= -1; else { orden = th.dataset.o; dir = orden==='creditos' ? -1 : 1; }
    pintar();
  });
  busca.addEventListener('input', pintar);

  fetch('assets/data/metal-creditos-'+slug+'.json', {cache:'no-cache'})
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(d){
      pilotos = (d.pilotos||[]).filter(function(p){ return p && p.n; });
      document.getElementById('titulo').textContent = 'Metal y créditos' + (d.anio ? ' ' + d.anio : '');
      document.title = 'Metal y créditos · ' + (d.campeonato || slug) + ' · Resisbarna';
      if(d.generado){
        var f = new Date(d.generado + 'T12:00:00');
        pie.textContent = 'Datos actualizados el ' + f.toLocaleDateString('es-ES', {day:'numeric', month:'long', year:'numeric'}) + '.';
      }
      pintarFiltros(); pintar();
    })
    .catch(function(){
      lista.innerHTML = '<div class="rb-empty">Todavía no hay lista de pilotos publicada para este campeonato.</div>';
    });
})();
