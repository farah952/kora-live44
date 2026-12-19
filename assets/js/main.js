(function(){
  var grid=document.getElementById('grid'),q=document.getElementById('q'),lg=document.getElementById('league');
  var all=[];
  var LABEL={live:'مباشر',upcoming:'لم تبدأ',finished:'انتهت'};
  function esc(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
  function fmt(iso){return new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false})}
  function crest(t){
    var init=(t.name||'').trim().split(/\s+/).map(function(w){return w[0]}).join('').slice(0,2);
    if(!t.logo)return '<div class="crest">'+esc(init)+'</div>';
    return '<div class="crest"><img src="'+esc(t.logo)+'" alt="'+esc(t.name)+'" loading="lazy" onerror="this.remove();this.parentNode&&0"></div>';
  }
  function card(m){
    var mid=m.status==='upcoming'?fmt(m.kickoff):(m.score?m.score.home+' - '+m.score.away:'0 - 0');
    var badge=m.status==='live'?'<span class="badge"><span class="dot"></span>مباشر</span>':'<span class="badge">'+LABEL[m.status]+'</span>';
    return '<a class="card '+m.status+'" href="'+esc(m.watchUrl||'#')+'">'+
      '<div class="bar"><span>⚽ '+esc(m.league)+'</span>'+badge+'</div>'+
      '<div class="teams"><div class="team">'+crest(m.home)+esc(m.home.name)+'</div>'+
      '<div class="mid"><div class="big">'+mid+'</div><span class="pill">'+LABEL[m.status]+'</span></div>'+
      '<div class="team">'+crest(m.away)+esc(m.away.name)+'</div></div>'+
      '<div class="chan">'+esc(m.channel||'')+'</div></a>';
  }
  function render(){
    var t=q.value.trim().toLowerCase(),l=lg.value;
    var list=all.filter(function(m){
      return (!l||m.league===l)&&(!t||m.home.name.toLowerCase().indexOf(t)>-1||m.away.name.toLowerCase().indexOf(t)>-1);
    });
    grid.innerHTML=list.length?list.map(card).join(''):'<p class="empty">لا توجد مباريات مطابقة.</p>';
  }
  function schema(ms){
    var s=document.createElement('script');s.type='application/ld+json';
    s.textContent=JSON.stringify(ms.map(function(m){return{"@context":"https://schema.org","@type":"SportsEvent","name":m.home.name+' ضد '+m.away.name,"startDate":m.kickoff,"homeTeam":{"@type":"SportsTeam","name":m.home.name},"awayTeam":{"@type":"SportsTeam","name":m.away.name},"location":{"@type":"Place","name":m.league}}}));
    document.head.appendChild(s);
  }
  function init(data){
    all=(data.matches||[]).sort(function(a,b){var o={live:0,upcoming:1,finished:2};return o[a.status]-o[b.status]||new Date(a.kickoff)-new Date(b.kickoff)});
    Object.keys(all.reduce(function(o,m){o[m.league]=1;return o},{})).forEach(function(n){var o=document.createElement('option');o.value=o.textContent=n;lg.appendChild(o)});
    render();schema(all);
  }
  q.addEventListener('input',render);lg.addEventListener('change',render);
  fetch('data/matches.json').then(function(r){return r.json()}).then(init).catch(function(){
    var el=document.getElementById('matches-data');
    if(el)init(JSON.parse(el.textContent));else grid.innerHTML='<p class="empty">تعذر تحميل المباريات.</p>';
  });
})();
