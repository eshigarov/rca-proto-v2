(function(){
var DATA=null, NODES=[], TOPICS=[], NB={}, AG=[];
var state={ a:{scope:'sem',topic:'equipment',sel:null}, b:{entity:'ag:1',sel:null}, c:{row:null,month:null} };
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function num(n){ return Number(n||0).toLocaleString('ru-RU'); }
function day(s){ return s ? s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4) : '—'; }
function topicColor(id){ var t=TOPICS.find(function(x){return x.id===id;}); return t?t.color:'#8aa0b8'; }
function topicLabel(id){ var t=TOPICS.find(function(x){return x.id===id;}); return t?t.label:id; }
function kindColor(k){ return {'сущность':'#5b9dff','факт':'#4c6fff','правило':'#c98a00','событие':'#ef5350','решение':'#23946b','корень':'#17171c'}[k]||'#8a98a8'; }
function jsonBlock(o){ return '<div class="json">'+esc(JSON.stringify(o,null,1))+'</div>'; }
function now(v){
  document.body.classList.toggle('shot', new URLSearchParams(location.search).get('chrome')==='0');
  document.getElementById('crumb').textContent='5.2 · память · макет '+v.toUpperCase();
  document.getElementById('modeTag').textContent='макет '+v.toUpperCase();
  document.querySelectorAll('.labbar button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v')===v); });
  var main=document.getElementById('main');
  if(v==='b') renderB(main); else if(v==='c') renderC(main); else renderA(main);
}
function headBlock(lead,right){
  return '<div class="head"><div><h1>Память компании</h1><div class="lead">'+lead+'</div></div><div style="display:flex;gap:6px">'+(right||'')+'</div></div>';
}
function kpis(arr){ return '<div class="kpis">'+arr.map(function(k){ return '<div class="kpi"><span class="lab">'+esc(k.l)+'</span><div class="val">'+esc(k.v)+'</div><span class="sub">'+esc(k.s)+'</span></div>'; }).join('')+'</div>'; }

// ---------- A: полка знаний + лента ----------
function renderA(main){
  var scope=state.a.scope;
  var scoped=NODES.filter(function(n){ return n.id!=='root' && n.scope===scope; });
  var topics=TOPICS.map(function(t){ return {id:t.id,label:t.label,color:t.color,count:scoped.filter(function(n){return n.topic===t.id;}).length}; }).filter(function(t){return t.count>0;});
  var topic=state.a.topic; if(!topics.some(function(t){return t.id===topic;})) topic=topics[0].id;
  state.a.topic=topic;
  var recs=scoped.filter(function(n){return n.topic===topic;});
  var sel=state.a.sel && NB[state.a.sel] ? state.a.sel : (recs[0]&&recs[0].id);
  if(sel && NB[sel].scope!==scope) sel=recs[0]&&recs[0].id;
  state.a.sel=sel;
  var selNode=sel?NB[sel]:null;
  var maxT=Math.max.apply(null,topics.map(function(t){return t.count;}));
  var html=headBlock('Один реестр записей: слева темы, в центре — полка знаний или лента событий, справа — карточка записи с провенансом и JSON для робота.','<button class="btn sm primary">Экспорт JSON</button>');
  html+=kpis([
    {l:'записей',v:'1318',s:'семантика 409 · эпизоды 909'},
    {l:'тем',v:String(TOPICS.length),s:'оборудование, причины, онтология…'},
    {l:'связей',v:'3486',s:'родовые + перекрёстные'},
    {l:'период',v:'01.2023 — 11.2024',s:'эпизоды и семантика'}
  ]);
  html+='<div class="card" style="margin-top:10px">';
  html+='<div class="toolbar"><div class="seg acc"><button class="'+(scope==='sem'?'on':'')+'" onclick="__a.scope(\'sem\')">Семантика · 409</button><button class="'+(scope==='epi'?'on':'')+'" onclick="__a.scope(\'epi\')">Эпизоды · 909</button></div>';
  html+='<input class="inp" placeholder="найти запись памяти…" style="width:200px">';
  html+='<span class="chip">срез: <b>'+esc(topicLabel(topic))+'</b> · '+recs.length+' записей</span>';
  html+='<span class="sp" style="flex:1"></span><span class="mono">id · дата · источник · связи</span></div>';
  html+='<div class="pad"><div class="grid three">';
  // left topics
  html+='<div><p class="mono" style="margin:0 0 6px">ТЕМЫ</p>';
  topics.forEach(function(t){
    html+='<button class="topic '+(t.id===topic?'on':'')+'" onclick="__a.topic(\''+t.id+'\')"><i class="dot" style="background:'+t.color+'"></i><span style="width:92px">'+esc(t.label)+'</span><span class="bar"><i style="width:'+Math.round(t.count/maxT*100)+'%;background:'+t.color+'"></i></span><span class="cnt">'+t.count+'</span></button>';
  });
  html+='</div>';
  // center shelf / timeline
  html+='<div style="min-width:0">';
  if(scope==='sem'){
    html+='<div class="sec-title">'+esc(topicLabel(topic))+' <span class="tag">семантика</span><span class="mono">показано '+Math.min(recs.length,12)+' из '+recs.length+'</span></div>';
    html+='<div class="shelf">';
    recs.slice().sort(function(a,b){ var w={'сущность':0,'факт':1,'правило':2}; return (w[a.kind]==null?3:w[a.kind])-(w[b.kind]==null?3:w[b.kind]); }).slice(0,12).forEach(function(n){
      html+='<button class="item '+(n.id===sel?'sel':'')+'" onclick="__a.sel(\''+n.id+'\')"><div class="ttl">'+esc(n.label)+'</div><div class="sub">'+esc(n.kind)+' · '+esc(day(n.at))+' · '+esc(n.src)+'</div><div class="note">'+esc(n.note)+'</div></button>';
    });
    html+='</div>';
    html+='<div style="margin-top:10px" class="small muted">Нажмите запись — справа откроется карточка: текст, дата, источник, класс онтологии и связи. Робот получает тот же объект через JSON.</div>';
  } else {
    html+='<div class="sec-title">'+esc(topicLabel(topic))+' <span class="tag">лента событий</span><span class="mono">по месяцам</span></div>';
    var byM={}; recs.forEach(function(n){ var m=(n.at||'').slice(0,7); (byM[m]=byM[m]||[]).push(n); });
    var months=Object.keys(byM).sort().reverse().slice(0,6);
    html+='<div class="timeline">';
    months.forEach(function(m){
      var list=byM[m].slice(0,4);
      html+='<div class="tl-month"><b>'+esc(m.slice(8,10)+'.'+m.slice(5,7)+'.'+m.slice(0,4))+'</b><span class="mono">'+byM[m].length+' записей</span></div>';
      list.forEach(function(n){ html+='<div class="rec '+(n.id===sel?'on':'')+'" onclick="__a.sel(\''+n.id+'\')"><div class="h"><span class="dot" style="background:'+topicColor(n.topic)+'"></span><b>'+esc(n.label)+'</b><span class="mono">'+esc(day(n.at))+'</span></div><div class="note">'+esc(n.note)+'</div></div>'; });
    });
    html+='</div>';
  }
  html+='</div>';
  // detail
  html+='<div class="card" style="align-self:start">';
  if(selNode){
    html+='<div class="detail"><div style="display:flex;align-items:center;gap:6px"><span class="tag"><i class="dot" style="background:'+topicColor(selNode.topic)+'"></i>'+esc(topicLabel(selNode.topic))+'</span><span class="tag">'+esc(selNode.kind)+'</span><span class="mono" style="margin-left:auto">'+esc(selNode.id)+'</span></div>';
    html+='<h2>'+esc(selNode.label)+'</h2><p class="small muted" style="margin:0">'+esc(selNode.note)+'</p>';
    html+='<div class="kv"><span>дата</span><b>'+esc(day(selNode.at))+'</b><span>источник</span><b>'+esc(selNode.src)+'</b><span>связи</span><b>'+(selNode.links&&selNode.links.length?esc(selNode.links.join(', ')):'—')+'</b>'+(selNode.cls?'<span>класс</span><b>'+esc(selNode.cls)+'</b>':'')+'</div>';
    html+='<p class="mono" style="margin:10px 0 0">ДЛЯ РОБОТА · JSON</p>';
    html+=jsonBlock({id:selNode.id,kind:selNode.kind,topic:selNode.topic,scope:selNode.scope,at:selNode.at,src:selNode.src,links:selNode.links||[],cls:selNode.cls||null,text:selNode.note});
    html+='</div>';
  }
  html+='</div>';
  html+='</div></div></div>';
  main.innerHTML=html;
}
window.__a={ scope:function(s){ state.a.scope=s; state.a.sel=null; if(s==='epi') state.a.topic='downtime'; else state.a.topic='equipment'; now('a'); }, topic:function(t){ state.a.topic=t; state.a.sel=null; now('a'); }, sel:function(id){ state.a.sel=id; now('a'); } };

// ---------- B: карта связей ----------
function renderB(main){
  var ag=AG.find(function(a){return a.id===state.b.entity;})||AG[0]; state.b.entity=ag.id;
  var recs=NODES.filter(function(n){ return n.grp===ag.id && n.id!==ag.id; });
  var cls=ag.cls?NB['cls:'+ag.cls]:null;
  var groups=[
    {id:'kpi',label:'KPI',rel:'имеет KPI',color:'#5b9dff',nodes:recs.filter(function(n){return n.topic==='equipment';})},
    {id:'causes',label:'Причины',rel:'причины простоя',color:'#f2a93b',nodes:recs.filter(function(n){return n.topic==='causes';})},
    {id:'downtime',label:'Простои',rel:'события',color:'#ef5350',nodes:recs.filter(function(n){return n.topic==='downtime';})},
    {id:'onto',label:'Онтология',rel:'класс',color:'#a78bfa',nodes:cls?[cls]:[]}
  ].filter(function(g){return g.nodes.length;});
  var sel=state.b.sel && NB[state.b.sel] ? state.b.sel : (groups[0].nodes[0]&&groups[0].nodes[0].id);
  state.b.sel=sel; var sn=sel?NB[sel]:ag;
  var W=640,H=540,cx=320,cy=255;
  var svg='<svg viewBox="0 0 '+W+' '+H+'">';
  svg+='<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-opacity=".16"/></filter></defs>';
  var centers=[], nodesPos=[];
  groups.forEach(function(g,gi){
    var ang=-Math.PI/2 + gi*(Math.PI*2/groups.length);
    var hx=cx+Math.cos(ang)*100, hy=cy+Math.sin(ang)*100;
    g._x=hx; g._y=hy; g._ang=ang;
    centers.push({g:g,x:hx,y:hy});
  });
  // edges center→hub
  centers.forEach(function(c){
    svg+='<line x1="'+cx+'" y1="'+cy+'" x2="'+c.x+'" y2="'+c.y+'" stroke="#c9ccd4" stroke-width="1.1"/>';
    var lx=(cx+c.x)/2, ly=(cy+c.y)/2-4;
    svg+='<text x="'+lx+'" y="'+ly+'" text-anchor="middle" font-size="9" fill="#8a90a0" font-family="Onest">'+esc(c.g.rel)+'</text>';
  });
  // leaves
  groups.forEach(function(g,gi){
    var arr=g.nodes.slice(0,10);
    var base=g._ang, spread=Math.min(1.25, 0.35+arr.length*0.07);
    arr.forEach(function(n,i){
      var frac=arr.length>1?i/(arr.length-1):0.5;
      var a=base+(frac-0.5)*spread;
      var r=158+ (i%2)*30;
      var x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
      nodesPos.push({n:n,x:x,y:y,g:g});
      svg+='<line x1="'+g._x+'" y1="'+g._y+'" x2="'+x+'" y2="'+y+'" stroke="'+g.color+'" stroke-opacity=".22" stroke-width="1"/>';
      svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(n.id===sel?5.5:3.6)+'" fill="'+g.color+'" stroke="'+(n.id===sel?'#ff5a1f':'#fff')+'" stroke-width="'+(n.id===sel?2:1)+'" style="cursor:pointer" onclick="__b.sel(\''+n.id+'\')"/>';
      if(i<4 || n.id===sel){
        var t=n.label.replace(/^KPI · /,'').replace(/^Причина · /,'').replace(/^RCA · /,'').replace(/^Класс · /,'').replace(/ · \d{4}-\d{2}-\d{2}$/,'');
        if(t.length>22) t=t.slice(0,20)+'…';
        var anchor=(Math.cos(a)>0.25)?'start':(Math.cos(a)<-0.25?'end':'middle');
        var dx=anchor==='start'?9:(anchor==='end'?-9:0);
        svg+='<text x="'+(x+dx)+'" y="'+(y+3)+'" text-anchor="'+anchor+'" font-size="10" fill="#3c3f4a" font-family="Onest">'+esc(t)+'</text>';
      }
    });
    if(g.nodes.length>10){
      var a2=base; var x2=cx+Math.cos(a2)*224, y2=cy+Math.sin(a2)*224;
      svg+='<text x="'+x2+'" y="'+y2+'" text-anchor="middle" font-size="10" fill="#8a90a0" font-family="Onest">+ ещё '+(g.nodes.length-10)+'</text>';
    }
  });
  // hubs
  centers.forEach(function(c){
    svg+='<circle cx="'+c.x+'" cy="'+c.y+'" r="7" fill="'+c.g.color+'" stroke="#fff" stroke-width="2" filter="url(#sh)" style="cursor:pointer" onclick="__b.sel(\''+c.g.nodes[0].id+'\')"/>';
    svg+='<text x="'+c.x+'" y="'+(c.y-13)+'" text-anchor="middle" font-size="10.5" font-weight="600" fill="#17171c" font-family="Onest">'+esc(c.g.label)+'</text>';
  });
  svg+='<circle cx="'+cx+'" cy="'+cy+'" r="9" fill="#17171c"/>';
  svg+='<text x="'+cx+'" y="'+(cy+22)+'" text-anchor="middle" font-size="12" font-weight="650" fill="#17171c" font-family="Onest">'+esc(ag.label)+'</text>';
  svg+='</svg>';
  var html=headBlock('Граф не всей памяти, а эго-сети выбранного объекта: 1–2 уровня связей с подписями. Остальное скрыто до выбора — читается человеком и отдаётся роботу как подграф.','<button class="btn sm primary">Экспорт подграфа JSON</button>');
  html+='<div class="grid three" style="margin-top:10px">';
  // left entities
  html+='<div class="card" style="padding:10px 10px 8px;overflow:hidden"><div class="mono" style="margin-bottom:6px">СУЩНОСТИ · '+AG.length+'</div><input class="inp" placeholder="найти агрегат…" style="width:100%;margin-bottom:6px"><div style="max-height:540px;overflow:auto">';
  AG.forEach(function(a){ html+='<button class="entity '+(a.id===ag.id?'on':'')+'" onclick="__b.entity(\''+a.id+'\')"><span class="dot" style="background:#5b9dff"></span><span>'+esc(a.label)+'</span></button>'; });
  html+='</div></div>';
  html+='<div style="min-width:0;display:flex;flex-direction:column;gap:10px">';
  html+='<div class="card"><div class="toolbar"><span class="chip">выбран: <b>'+esc(ag.label)+'</b></span><span class="chip">связей: <b>'+recs.length+'</b></span><span class="chip">тем: <b>'+groups.length+'</b></span><span class="sp" style="flex:1"></span><button class="btn sm">2D</button><button class="btn sm ghost">3D</button></div>';
  html+='<div class="egowrap">'+svg+'<div class="hint">клик по узлу — карточка справа · клик по сущности слева — перестроить граф</div></div></div>';
  html+='<div class="card"><div class="legend">'+groups.map(function(g){ return '<span><i class="dot" style="background:'+g.color+'"></i>'+esc(g.label)+' · '+g.nodes.length+'</span>'; }).join('')+'<span style="margin-left:auto">связи: центр → тема → запись</span></div></div>';
  html+='</div>';
  // detail
  html+='<div class="card" style="align-self:start"><div class="detail">';
  html+='<div style="display:flex;gap:6px;align-items:center"><span class="tag"><i class="dot" style="background:'+kindColor(sn.kind)+'"></i>'+esc(sn.kind)+'</span><span class="mono" style="margin-left:auto">'+esc(sn.id)+'</span></div>';
  html+='<h2>'+esc(sn.label)+'</h2><p class="small muted" style="margin:0">'+esc(sn.note)+'</p>';
  html+='<div class="kv"><span>дата</span><b>'+esc(day(sn.at))+'</b><span>источник</span><b>'+esc(sn.src)+'</b><span>связи</span><b>'+(sn.links&&sn.links.length?esc(sn.links.join(', ')):'—')+'</b></div>';
  html+='<p class="mono" style="margin:10px 0 0">ДЛЯ РОБОТА · ПОДГРАФ JSON</p>';
  html+=jsonBlock({center:{id:ag.id,label:ag.label},selected:{id:sn.id,label:sn.label,kind:sn.kind,at:sn.at,src:sn.src,links:sn.links||[]},edges:groups.map(function(g){return {group:g.id,relation:g.rel,count:g.nodes.length};})});
  html+='</div></div>';
  html+='</div>';
  main.innerHTML=html;
}
window.__b={ entity:function(id){ state.b.entity=id; state.b.sel=null; now('b'); }, sel:function(id){ state.b.sel=id; now('b'); } };

// ---------- C: матрица памяти ----------
function renderC(main){
  var ev=NODES.filter(function(n){ return n.topic==='downtime' && n.scope==='epi'; });
  var months=Array.from(new Set(ev.map(function(n){return (n.at||'').slice(0,7);}))).sort();
  var rows=AG.map(function(a){
    var arr=ev.filter(function(n){return n.grp===a.id;});
    var cells={}; arr.forEach(function(n){ var m=(n.at||'').slice(0,7); cells[m]=(cells[m]||0)+1; });
    return {id:a.id,label:a.label,total:arr.length,cells:cells};
  }).sort(function(a,b){ return b.total-a.total; });
  var max=0,maxCell=null;
  rows.forEach(function(r){ months.forEach(function(m){ var v=r.cells[m]||0; if(v>max){ max=v; maxCell={row:r.id,month:m}; } }); });
  if(!state.c.row || !state.c.month){ state.c.row=maxCell.row; state.c.month=maxCell.month; }
  var row=rows.find(function(r){return r.id===state.c.row;})||rows[0]; state.c.row=row.id;
  var month=state.c.month||months[months.length-1]; state.c.month=month;
  var cellRecs=ev.filter(function(n){return n.grp===row.id && (n.at||'').slice(0,7)===month;});
  var peak=rows.reduce(function(best,r){ var v=r.cells[month]||0; return v>best.v?{r:r,v:v}:best; },{r:null,v:0});
  var html=headBlock('Матрица «агрегат × месяц»: видно объём, тренды и провалы. Клик по ячейке — записи месяца. Для робота — та же таблица в CSV/JSON.','<button class="btn sm">CSV</button><button class="btn sm primary">Экспорт JSON</button>');
  html+=kpis([
    {l:'событий простоя',v:'881',s:'эпизоды ЖП · 21 месяц'},
    {l:'агрегатов',v:String(rows.length),s:'строк в матрице'},
    {l:'месяцев',v:String(months.length),s:'01.2023 — 09.2024'},
    {l:'пик ячейки',v:max.toString(),s:'максимум записей в агрегате за месяц'}
  ]);
  html+='<div class="card" style="margin-top:10px">';
  html+='<div class="toolbar"><div class="seg"><button class="on">Простои (эпизоды)</button><button>Семантика</button></div><span class="chip">период: <b>все</b></span><span class="chip">разрез: <b>агрегат × месяц</b></span><span class="sp" style="flex:1"></span><div class="scale">0<i style="background:var(--surface2);border:1px solid var(--line)"></i><i style="background:rgba(255,90,31,.25)"></i><i style="background:rgba(255,90,31,.55)"></i><i style="background:rgba(255,90,31,.9)"></i>'+max+'</div></div>';
  html+='<div class="pad"><div class="grid two">';
  html+='<div style="min-width:0"><div class="heatwrap" style="max-height:512px;border:1px solid var(--line);border-radius:8px"><table class="heat"><thead><tr><th class="rl">агрегат</th>'+months.map(function(m){ return '<th>'+esc(m.slice(8,10)+'.'+m.slice(5,7))+'</th>'; }).join('')+'</tr></thead><tbody>';
  rows.slice(0,20).forEach(function(r){
    html+='<tr><th class="rl">'+esc(r.label)+'</th>';
    months.forEach(function(m){
      var v=r.cells[m]||0; var t=max?Math.min(1,v/max):0;
      var bg=v?('rgba(255,90,31,'+(0.12+0.78*Math.sqrt(t)).toFixed(2)+')'):'var(--surface2)';
      var fg=t>0.55?'#fff':'#17171c';
      html+='<td class="c '+(v?'':'empty')+' '+(state.c.row===r.id&&state.c.month===m?'sel':'')+'" style="background:'+bg+';color:'+fg+'" onclick="__c.cell(\''+r.id+'\',\''+m+'\')" title="'+esc(r.label+' · '+m+' · '+v+' событий')+'">'+(v||'')+'</td>';
    });
    html+='</tr>';
  });
  html+='</tbody></table></div><div class="small muted" style="margin-top:6px">Показано 20 из '+rows.length+' строк — таблица прокручивается. Клик по ячейке обновляет список справа.</div></div>';
  // right panel
  html+='<div class="card" style="align-self:start"><div class="detail">';
  html+='<div style="display:flex;gap:6px;align-items:center"><span class="tag"><i class="dot" style="background:#ef5350"></i>Простои</span><span class="mono" style="margin-left:auto">'+esc(month)+'</span></div>';
  html+='<h2>'+esc(row.label)+' · '+esc(month.slice(8,10)+'.'+month.slice(5,7)+'.'+month.slice(0,4))+'</h2>';
  html+='<p class="small muted" style="margin:0">'+cellRecs.length+' событий простоя в выбранной ячейке. '+(peak.r?'Максимум месяца: '+esc(peak.r.label)+' — '+peak.v+'.':'')+'</p>';
  html+='<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;max-height:340px;overflow:auto">';
  cellRecs.slice(0,10).forEach(function(n){ html+='<div class="rec"><div class="h"><b>'+esc(n.label)+'</b><span class="mono">'+esc(day(n.at))+'</span></div><div class="note">'+esc(n.note)+'</div></div>'; });
  html+='</div>';
  html+='<p class="mono" style="margin:10px 0 0">ДЛЯ РОБОТА · СРЕЗ ЯЧЕЙКИ</p>';
  html+=jsonBlock({filter:{topic:'downtime',scope:'epi',entity:row.id,month:month},count:cellRecs.length,records:cellRecs.slice(0,3).map(function(n){return {id:n.id,at:n.at,label:n.label,note:n.note,src:n.src};})});
  html+='</div></div>';
  html+='</div></div></div>';
  main.innerHTML=html;
}
window.__c={ cell:function(r,m){ state.c.row=r; state.c.month=m; now('c'); } };

fetch('memory.json').then(function(r){return r.json();}).then(function(d){
  DATA=d; NODES=d.nodes; TOPICS=d.topics; NB={}; NODES.forEach(function(n){NB[n.id]=n;}); AG=NODES.filter(function(n){return n.id.indexOf('ag:')===0;});
  var v=new URLSearchParams(location.search).get('v')||'a'; if(v==='c') v='a';
  document.querySelectorAll('.labbar button').forEach(function(b){ b.onclick=function(){ var nv=b.getAttribute('data-v'); var q=new URLSearchParams(location.search); q.set('v',nv); location.search=q.toString(); }; });
  now(v);
});
})();