'use strict';
const $=s=>document.querySelector(s), scene=$('#scene'), layer=$('#layer'), tv=$('#tv');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(s,w=30,sw=2.5)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[s]||''}</svg>`;
const btn=(id,inside,cls='soft',extra='')=>`<button type="button" data-id="${id}" class="${cls}" ${extra}>${inside}</button>`;
const label=id=>games[id][0].replace('|',' ');
const art=(id,cls='art')=>`<img alt="" class="${cls}" src="art/g${id}.webp" draggable="false">`;
const theme=id=>`--c1:${games[id][1]};--c2:${games[id][2]};--base:${games[id][3]}`;
const rays=`<svg class="rays" width="43" height="43" viewBox="0 0 42 42" fill="currentColor"><path d="M2 20Q0 -2 8 1Q15 3 7 20Q5 23 2 20M12 24Q24 -1 31 7Q36 14 15 27Q11 28 12 24M18 33Q40 23 41 33Q44 42 18 38Q15 36 18 33"/></svg>`;
const logo=`<div class="logo"><svg viewBox="0 0 312 108"><path fill="#fc237f" d="M15 88Q118 57 267 75L243 87Q150 76 15 96Z"/><path fill="#4afce4" d="M33 99Q182 79 229 95Q145 90 33 99"/><path fill="#ffdb22" d="M7 41Q-6 24 2 23Q9 23 12 40ZM15 33Q7 6 17 11Q24 13 20 33ZM25 25Q28 7 35 12Q39 16 28 28ZM285 10L289 22 302 25 290 30 286 43 281 31 269 27 281 23Z"/><path fill="#ff56b5" d="M257 0L260 6 267 9 260 12 258 19 255 11 248 9 255 6Z"/></svg><span>Fiesta</span><span>Mix</span></div>`;
const kbd=(a,b)=>`<span><kbd>${a}</kbd>${b}</span>`;
const cross=`<svg width="34" height="34" viewBox="0 0 32 32" fill="none"><path d="M11 3Q11 2 13 2H19Q21 2 21 4V11H28Q30 11 30 13V19Q30 21 28 21H21V28Q21 30 19 30H13Q11 30 11 28V21H4Q2 21 2 19V13Q2 11 4 11H11Z" fill="#dcd5ff" stroke="#eeeaff"/><circle cx="16" cy="16" r="3" fill="#634996"/></svg>`;
const fallback=initial(), storageKey='fiestamix.1';
let p; try{p=JSON.parse(localStorage.getItem(storageKey))||fallback}catch(e){p=fallback}
let page='home',popup='',focusId='',lastGame=0,setupGame=0,boardMode=p.mode,boardPage=0,setupFrom='',editing=0,draft=null,buffer='',keyboardFor='',voiceFor='',token=0,heardText='',restoreFocus='',voiceInput=null, audioCtx=null,noticeTimer,waitTimer;
const active=()=>p.profiles[p.mode].slice(0,p.n[p.mode]);
const descCount=()=>p.mode===2?'Todos juntos':p.n[p.mode]+(p.mode?' jugadores':' equipos');
function store(){
 try{localStorage.setItem(storageKey,JSON.stringify(p))}
 catch(e){notify('No se pudo guardar la partida en este dispositivo.')}
 tv.classList.toggle('reduce',!p.motion);
}
function notify(msg){
 const t=$('#toast');t.textContent=msg;t.classList.add('show');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.classList.remove('show'),2600);
}
function sound(kind){
 if(!p.audio)return;
 try{
  if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const ctx=audioCtx;
  if(ctx.state==='suspended')ctx.resume();
  const tones={move:[480],tap:[600,800],win:[523,659,784,1046],miss:[320,230],end:[523,659,784,659,784,1046,1319]}[kind];
  const short=kind==='move'||kind==='tap';
  tones.forEach((hz,i)=>{
   const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*(short?.055:.115),d=short?.08:.31;
   osc.type=kind==='miss'?'triangle':'sine';osc.frequency.value=hz;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(short?.045:.11,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   osc.connect(g);g.connect(ctx.destination);osc.start(t);osc.stop(t+d+.01)
  });
 }catch(e){}
}
function confetti(){
 if(!p.motion)return;
 const bits=Array.from({length:74},(_,i)=>`<i style="position:absolute;top:-36px;background:${colors[i%9]};left:${Math.random()*99}%;width:${6+i%9}px;height:${9+i%16}px;border-radius:3px;animation:drop ${1.2+Math.random()*1.7}s ${Math.random()*.7}s ease-in both"></i>`).join('');
 $('#fx').innerHTML=bits;
 setTimeout(()=>$('#fx').innerHTML='',3700);
}
function fit(){tv.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1600,innerHeight/900)+')'}
window.addEventListener('resize',fit);fit();
function decorate(){
 let n=372;const rand=()=>((n=n*16807%2147483647)/2147483647);
 let html='';
 for(let i=0;i<125;i++){
  let x=rand()*1600,y=rand()*900;
  if(i<34)x=(i%2?1:-1)*(rand()*53+733)+800;
  let c=['#ffd237','#57d4ff','#ff49ad','#8a66ff','#66f6d8'][i%5],star=i%4===0;
  html+=`<i class="${star?'star':''}" style="top:${y}px;left:${x}px;color:${i%3?c:'#fff'};font-size:${7+rand()*16}px;opacity:${rand()*.4+.24};animation-delay:-${rand()*4}s;${star?'':'width:'+(i<34?7:4)+'px;height:'+(i<34?17:5)+'px;background:'+c+';transform:rotate('+rand()*180+'deg);border-radius:3px'}"></i>`
 }
 $('#decor').innerHTML=html;
}
function burst(){return '<div class="burst">'+[[54,14,16],[93,65,19],[50,78,11],[88,11,12],[45,30,10],[56,61,13],[95,34,15]].map(([x,y,size],i)=>`<${i>3?'b':'i'} class="${i>3?'':'star'}" style="left:${x}%;top:${y}%;font-size:${size}px"></${i>3?'b':'i'}>`).join('')+'</div>'}
const accessories=['','1f451','1f9e2','1f380','1f389','1f3a9'];
function face(person,size=54){
 return `<span class="face" style="font-size:${size}px;--color:${colors[person.color]}"><img alt="${animal[person.art]}" src="art/a${person.art}.webp">${person.acc?'<img alt="" class="acc" src="emoji/'+accessories[person.acc]+'.svg">':''}</span>`
}
const faces=(size=48)=>`<span class="faces">${active().map(a=>face(a,size)).join('')}</span>`;
function header(tab){
 return `<header>${logo}<nav class="nav">${[['home','Gamepad2','Juegos'],['players','UsersRound','Jugadores'],['board','Trophy','Ranking']].map(([id,ic,t])=>btn(id,icon(ic,29)+t,'navbtn'+(tab===id?' active':''))).join('')}</nav><div class="row">${btn('audio',icon(p.audio?'Volume2':'VolumeX',31),'round','aria-label="Sonido"')}${btn('settings',icon('Settings',31),'round','aria-label="Ajustes"')}</div></header>`
}
function foot(right='',back='Volver'){
 return `<footer><div class="guides"><span>${cross}Mover</span>${kbd('OK','Elegir')}${kbd(icon('Undo2',24),back)}</div>${right}</footer>`;
}
function home(focus='game'+lastGame){
 page='home';popup='';layer.innerHTML='';setupFrom='';
 const cards=games.slice(0,9).map((g,i)=>btn('game'+i,burst()+`<span class="display">${g[0].replace('|','<br>')}</span>`+art(i),'card','style="'+theme(i)+'"')).join('');
 scene.innerHTML=header(page)+`<div class="heading spread"><h1>Elige un juego ${rays}</h1><div class="row">${p.match?btn('resume',icon('Play',25)+'Continuar','ghost'):''}${btn('game9',icon('Shuffle',26)+'Modo mixto','ghost')}</div></div><div class="grid">${cards}</div>`+
  foot(btn('profiles',faces()+descCount()+icon('ChevronRight',25),'profiles'),'Salir');
 setFocus(focus);
}
function scope(){return popup?layer:scene}
function setFocus(id){
 let el=scope().querySelector('[data-id="'+id+'"]')||scope().querySelector('button');
 if(!el)return;
 const prev=$('button.focus');if(prev)prev.classList.remove('focus');
 focusId=el.dataset.id;
 el.classList.add('focus');el.focus({preventScroll:true});
}
function move(key){
 const from=scope().querySelector('.focus'); if(!from)return;
 const hor=/Left|Right/.test(key),positive=/Down|Right/.test(key);
 if(!hor && page==='edit' && !popup){
  const rows=['name','art'+draft.art,'color'+draft.color,'acc'+draft.acc,'save'];
  const i=rows.findIndex(t=>t.replace(/\d+$/,'')===focusId.replace(/\d+$/,''));
  const id=rows[i+(positive?1:-1)];
  if(i>=0&&id){setFocus(id);sound('move');return}
 }
 if(!hor && page==='setup' && !popup){
  const n=p.mode===2?'':'n'+p.n[p.mode],r='r'+p.rounds[p.mode],mode='mode'+p.mode;
  let next='';
  if(focusId.startsWith('mode')&&positive)next=n||r;
  if(/^n[0-9]/.test(focusId))next=positive?r:mode;
  if(/^r[0-9]/.test(focusId))next=positive?'start':n||mode;
  if((focusId==='start'||focusId==='avatars')&&!positive)next=r;
  if(next){setFocus(next);sound('move');return}
 }
 const rect=el=>{let x=0,y=0,t=el;while(t&&t!==tv){x+=t.offsetLeft;y+=t.offsetTop;t=t.offsetParent}
  if(el.closest('.nav')){x-=el.closest('.nav').offsetWidth/2;y-=el.closest('.nav').offsetHeight/2;}
  return {x:x+el.offsetWidth/2,y:y+el.offsetHeight/2,w:el.offsetWidth,h:el.offsetHeight}};
 const a=rect(from),u=hor?'x':'y',v=hor?'y':'x',d=hor?'h':'w',l=hor?'w':'h';
 let best=Infinity,next='';
 for(const el of scope().querySelectorAll('button')){
  if(el===from)continue;
  const b=rect(el),dist=(b[u]-a[u])*(positive?1:-1),across=Math.abs(b[v]-a[v]);
  if(dist<Math.min(a[l],b[l])*.55 || (hor && across>(a.h+b.h)*.44))continue;
  const miss=Math.max(0,across-(a[d]+b[d])/2);
  const cost=dist-(a[l]+b[l])/2+across*.48+miss*3.8;
  if(cost<best){next=el.dataset.id;best=cost}
 }
 if(next){setFocus(next);sound('move')}
}
function pad(key){
 if(key==='Enter')tap(focusId);
 else if(key==='Escape'||key==='Backspace')back();
 else if(key.startsWith('Arrow'))move(key);
}
window.pad=pad;
window.addEventListener('keydown',e=>{
 if(e.key.startsWith('Arrow')||['Enter','Escape','Backspace',' '].includes(e.key)){
  e.preventDefault();
  if((e.key==='Enter'||e.key===' ')&&e.repeat)return;
  if(popup==='keyboard'&&e.key==='Backspace'){tap('erase');return}
  pad(e.key===' '?'Enter':e.key);
 }else if(popup==='keyboard'&&/^[a-zA-ZñÑáéíóúÁÉÍÓÚ0-9]$/.test(e.key)){type(e.key.toUpperCase())}
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&scope().contains(b)){setFocus(b.dataset.id);tap(b.dataset.id)}});
document.addEventListener('pointermove',e=>{const b=e.target.closest('button');if(e.pointerType==='mouse'&&b&&scope().contains(b)&&focusId!==b.dataset.id)setFocus(b.dataset.id)});
function boot(){decorate();tv.classList.toggle('reduce',!p.motion);home(p.match?'resume':'game0')}
boot();

const backBtn=()=>btn('back',icon('ArrowLeft',32),'round','aria-label="Volver"');
const modesBar=mode=>`<div class="tabs">${modes.map((s,i)=>btn('mode'+i,icon(['UsersRound','UserRound','HeartHandshake'][i],27)+s,'tab'+(mode===i?' chosen':''))).join('')}</div>`;
const counts=(options,value,what)=>`<div class="btns">${options.map(n=>btn(what+n,n,'count'+(n===value?' chosen':''))).join('')}</div>`;
function panelHeading(title,right=''){
 return `<div class="spread subbar"><div class="row">${backBtn()}<h1>${title}</h1></div>${right}</div>`
}
function setup(g,focus='start'){
 page='setup';setupGame=lastGame=g;setupFrom='';
 const mode=p.mode, n=p.n[mode], r=p.rounds[mode], total=n*r;
 const intro=g===9?`<div class="collage">${art(0)+art(4)+art(5)}</div>`:art(g);
 scene.innerHTML=`<main class="page ${focus==='start'?'lift':''}">${panelHeading('Prepara la partida',btn('settings',icon('Settings'),'round','aria-label="Ajustes"'))}
 <div class="setup"><section class="artboard" style="${theme(g)}">${burst()}${intro}<h2>${label(g)}</h2><p>${games[g][4]}</p></section>
 <section class="panel options">${modesBar(mode)}
 <div class="group"><h3>${mode===2?'Un solo equipo':mode?'Jugadores':'Equipos'}</h3>${mode===2?faces(65):counts([2,3,4,5,6],n,'n')}</div>
 <div class="group"><h3>${mode===2?'Preguntas':'Rondas'}</h3>${counts(mode===2?[5,10,15,20]:[2,3,5,8,10],r,'r')}</div>
 <div class="rule">${icon(mode===2?'Target':'Zap',37)}<span>${mode===2?'Junten '+(Math.ceil((r+1)*.6)*10)+' puntos. Cada acierto vale 10 puntos y la última pregunta vale 20.':total+' preguntas en total. Acierto +10, robo +5. ¡La última ronda vale el doble!'}</span></div>
 <div class="spread">${btn('avatars',icon('Pencil',28)+(mode===2?'Editar equipo':'Editar avatares'),'soft')}${btn('start',icon('Play',34)+'¡A jugar!','btn yellow lead grow')}</div>
 </section></div></main>`+foot(`<div class="row muted small">${icon('BookOpen',27)}${(g===9?BANK.reduce((n,x)=>n+x.length,0):BANK[g].length).toLocaleString('es-MX')} retos</div>`);
 setFocus(focus)
}
function players(focus='edit0'){
 page='players';
 scene.innerHTML=(setupFrom?`<div class="page">${panelHeading('Jugadores',btn('toSetup',icon('Check')+'Listo','btn yellow'))}</div>`:header('players'))+
 `<div class="spread heading"><h1>Jugadores ${rays}</h1>${modesBar(p.mode)}</div>
 <div class="spread groupbox"><h3>${p.mode===2?'Todos juegan por la misma meta':p.mode?'¿Cuántos van a jugar?':'¿Cuántos equipos van a jugar?'}</h3>${p.mode===2?'':counts([2,3,4,5,6],p.n[p.mode],'n')}</div>
 <div class="people ${p.mode===2?'one':''}">${active().map((person,i)=>btn('edit'+i,face(person,p.mode===2?148:112)+`<div><h3>${esc(person.name)}</h3><small>${icon('Pencil',21)}Personalizar</small></div>`,'player')).join('')}</div>`+
 foot(btn('ready',icon('Check',25)+(setupFrom?'Volver a la partida':'Elegir juego'),'ghost'));
 setFocus(focus)
}
function editor(focus='name'){
 page='edit';
 const picker=(key,items,fn)=>`<div class="pick">${items.map((item,i)=>btn(key+i,fn(i,item),key==='color'?'color':'tiny field'+(draft[key]===i?' chosen':''),'aria-label="'+(key==='color'?'Color '+(i+1):item)+'" style="'+(key==='color'?'background:'+item:'')+'"')).join('')}</div>`;
 scene.innerHTML=`<main class="page">${panelHeading('Crea tu avatar')}
 <div class="edit-panel"><div class="panel stack">${face(draft,255)}<h2>${esc(draft.name)}</h2></div>
 <div class="panel options">${btn('name','<span class="muted">Nombre</span>'+esc(draft.name)+icon('Pencil',28),'namefield')}
 <h3>Personaje</h3>${picker('art',animal,i=>'<img alt="" src="art/a'+i+'.webp">')}
 <h3>Color</h3>${picker('color',colors,i=>draft.color===i?icon('Check',36):'')}
 <h3>Accesorio</h3>${picker('acc',prizes,i=>i?'<img alt="" src="emoji/'+accessories[i]+'.svg">':icon('X'))}
 </div></div></main>`+foot(btn('save',icon('Check')+'Guardar avatar','btn yellow'));
 setFocus(focus)
}
function leaderboard(focus='mode'+boardMode){
 page='board';
 const board=p.boards[boardMode],from=boardPage*6;
 const rows=board.slice(from,from+6).map((a,i)=>`<div class="boardLine"><span class="${!i&&!from?'gold':''}">${i+from+1}</span><span class="row">${face(a,50)}${esc(a.name)}</span><span>${a.count}</span><span>${a.won}</span><span>${a.best}</span><b class="gold">${a.total}</b></div>`).join('');
 scene.innerHTML=header(page)+`<div class="spread heading"><h1>Ranking ${rays}</h1>${modesBar(boardMode)}</div>
 <div class="panel board">${rows?'<div class="boardLine labels"><div>#</div><div style="text-align:left">'+(boardMode===1?'Jugador':'Equipo')+'</div><div>Partidas</div><div>'+(boardMode===2?'Metas logradas':'Victorias')+'</div><div>Récord</div><div>Puntos</div></div>'+rows:
 '<div class="stack empty"><div class="circle-icon">'+icon('Trophy',64)+'</div><h2>¡Aquí va el primer campeón!</h2><p class="muted">Termina una partida para sumar puntos en esta modalidad.</p>'+btn('pick','Elegir juego '+icon('ArrowRight'),'btn yellow')+'</div>'}</div>
 <div class="spread" style="height:90px"><span class="muted small">Los puntos se acumulan por nombre en esta TV.</span><div class="row">${from?btn('prev',icon('ChevronLeft'),'round'):''}${board.length>6?(boardPage+1)+' / '+Math.ceil(board.length/6):''}${board.length>from+6?btn('next',icon('ChevronRight'),'round'):''}</div></div>`+foot();
 setFocus(focus)
}
function modal(name,body,focus='',wide=false){
 if(!popup)restoreFocus=focusId;
 popup=name;
 layer.innerHTML='<div class="veil"><section class="dialog pop '+(wide?'wide':'')+'" role="dialog">'+body+'</section></div>';
 setFocus(focus)
}
function close(){
 if(voiceInput){voiceInput.abort();voiceInput=null}
 clearTimeout(waitTimer);
 if(popup==='listen'&&window.SalaTV)SalaTV.cancel();
 popup='';layer.innerHTML='';setFocus(restoreFocus)
}
function settings(f='voice'){
 const toggle=(id,ic,t)=>btn(id,'<span class="row">'+icon(ic)+t+'</span><b class="toggleText '+(p[id]?'on':'')+'">'+(p[id]?'Sí':'No')+'</b>','soft');
 modal('settings',`<h2>Ajustes</h2><div class="settings">
 ${toggle('voice','Mic','Respuestas por voz')}${toggle('audio','Volume2','Sonidos del juego')}${toggle('motion','Sparkles','Animaciones')}</div>
 <p class="note">Presiona OK sobre el micrófono en pantalla y espera la señal para hablar. Google TV puede necesitar internet.</p>
 <div class="btns">${p.voice?btn('test',icon('Mic')+'Probar voz','soft'):''}${btn('info',icon('Info')+'Ayuda','soft')}${btn('cancel','Listo','btn yellow')}</div>` ,f)
}
function info(){
 modal('info',`<h2>Cómo jugar</h2><p>Pasen el control a quien indique la pantalla. Pueden decir la respuesta o su letra, elegir con las flechas o escribir con OK.</p>
 <p>Si fallan, el siguiente participante puede robar. Al jugar juntos, sumen el 60 % de los puntos posibles, redondeado hacia arriba en decenas.</p>
 <p class="note">México dice usa listas creadas para el juego. Los precios son ejemplos en MXN y pueden variar por tienda. El reconocimiento de voz lo realiza el servicio del dispositivo.</p>
 <p class="note">Fiesta Mix 1.1 · Iconos de Lucide (ISC). Emojis de Twemoji © Twitter y colaboradores, CC BY 4.0, creativecommons.org/licenses/by/4.0. Tipografías Lilita One y Nunito (OFL).</p>${btn('settings','Volver a ajustes','btn yellow')}`,'settings',true)
}
function keyboard(kind,value=''){
 keyboardFor=kind;buffer=value;
 const numeric=kind==='price',name=kind==='name';
 const chars=numeric?'1234567890':'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
 modal('keyboard',`<h2>${numeric?'¿Cuántos pesos?':name?'Elige un nombre':'Tu respuesta'}</h2>${name?'':'<p class="miniPrompt">'+esc(card(p.match).q)+'</p>'}
 <div class="textbox" id="input"></div><div class="keys ${numeric?'numeric':''}">${[...chars].map(x=>btn('letter'+x,x,'key')).join('')}</div>
 <div class="btns">${btn('erase',icon('Delete')+'Borrar','soft')}${numeric?'':btn('space','Espacio','soft')}${name?btn('clear','Limpiar','soft'):''}${btn('submit',icon('Check')+(name?'Listo':'Responder'),'btn yellow')}</div>`,name&&value?'clear':'letter'+chars[0],true);
 drawInput()
}
function drawInput(){$('#input').textContent=(keyboardFor==='price'?'$ ':'')+(buffer||'…')+(keyboardFor==='price'?' MXN':'')}
function type(c){
 const limit=keyboardFor==='price'?6:keyboardFor==='name'?12:32;
 if(buffer.length<limit && (keyboardFor!=='price'||/^\d$/.test(c)))buffer+=c;
 drawInput()
}
function submitBuffer(){
 if(keyboardFor==='price'&&buffer&&Number(buffer)<1){notify('El precio debe ser mayor que cero.');return}
 if(!buffer.trim()){notify('Escribe tu respuesta para continuar.');return}
 const v=buffer.trim();
 close();
 if(keyboardFor==='name'){draft.name=v;editor('name')}
 else submit(v)
}

function start(){
 if(p.match&&p.match.phase!=='end'){
  modal('replace','<h2>Hay una partida en curso</h2><p>Si empiezas otra se perderá el marcador de la anterior.</p><div class="btns">'+btn('resume','Continuar la anterior','btn yellow')+btn('new','Empezar otra','soft')+'</div>','resume');
  return
 }
 newGame()
}
function newGame(){
 createMatch(p,setupGame);store();play()
}
function money(n){return '$'+Number(n).toLocaleString('es-MX')+' MXN'}
function responseText(m,v){
 if(!v)return 'Sin respuesta';
 return m.cat===1?money(pesos(v)):esc(v)
}
function scorebar(m){
 return '<div class="scorebar">'+m.entries.map((person,i)=>
 `<div class="score ${i===m.player?'current':''}">${face(person,53)}${m.entries.length>4?'<em>'+esc(person.name)+'</em>':esc(person.name)}<b>${person.score}</b></div>`).join('')+
 (m.mode===2?'<span class="score">'+icon('Target',32)+'Meta <b>'+target(m)+'</b></span>':'')+'</div>'
}
function buildPrompt(m){
 const q=card(m),t=q.q;
 const size=t.length>123?'longer':t.length>74?'long':'';
 let clue='<h2 class="'+size+'">'+esc(t)+'</h2>',hint='';
 if(q.flag){clue='<div class="emoji"><img style="width:186px;height:150px" src="emoji/'+q.flag+'.svg" alt="Bandera"></div>'}else if(m.cat===4){
  clue='<div class="emoji">'+q.emoji.map((code,i)=>'<img alt="" style="animation-delay:'+i*.055+'s" src="emoji/'+code+'.svg">').join('')+'</div>';
 }else if(m.cat===0){
  hint='<p class="muted">Menciona una de las cuatro respuestas populares.</p><div class="row">'+q.groups.map((x,i)=>'<div class="empty-slot"><span class="num">'+(i+1)+'</span><b>•••••</b></div>').join('')+'</div>';
 }else if(m.cat===1){
  clue=art(1,'price')+clue;
  hint='<p class="muted">Da un precio en pesos mexicanos. Puedes acercarte hasta un 10 %.</p>';
 }
 return '<div class="prompt">'+clue+hint+'</div>'
}
function question(m){
 const person=m.entries[m.player];
 const open=m.cat<2,price=m.cat===1;
 let choices=open?'':`<div class="choices ${m.choices.length===3?'three':''}">${m.choices.map((a,i)=>btn('answer'+i,'<strong style="--badge:'+['#ffb837','#70e4fc','#ff8cbf','#76f2ae'][i]+'">'+('ABCD'[i])+'</strong>'+esc(a),'option'+(a.length>28?' long':''))).join('')}</div>`;
 let mic=p.voice?btn('speak',icon('Mic',29)+'Responder por voz','btn yellow'):'';
 return `<section class="question lift"><div class="turnline">${m.steal?'<span class="value steal">ROBO</span>':''}
 <span>${m.mode===2?'Juegan':'Turno de'} <b>${esc(person.name)}</b></span><span class="value">+${points(m)} puntos</span></div>
 ${buildPrompt(m)}${choices}
 <div class="btns">${mic}${m.cat===0?btn('options',icon('ListChecks')+'Ver opciones',p.voice?'soft':'btn yellow'):''}${open?btn('write',icon('Keyboard')+(price?'Ingresar precio':'Escribir'),p.voice||!price?'soft':'btn yellow'):''}${btn('skip',icon('SkipForward',27)+'Pasar','soft')}</div></section>`
}
function surveyChoices(){
 const m=p.match;
 modal('suggestions',`<h2>${esc(card(m).q)}</h2><p>¿Cuál de estas opciones está en el tablero?</p>
 <div class="choices">${m.suggestions.map((a,i)=>btn('suggest'+i,'<strong>'+'ABCD'[i]+'</strong>'+esc(a),'option'+(a.length>21?' long':''))).join('')}</div>
 ${btn('cancel','Volver','soft')}`,'suggest0',true)
}
function pass(m){
 const to=m.entries[(m.owner+1)%m.entries.length];
 return `<section class="result pop">${face(to,124)}
 <h1 class="gold">¡Oportunidad de robo!</h1>
 <p class="explain">${esc(m.entries[m.owner].name)} ${m.answer?'no acertó':'pasó'}. Pásenle el control a <b class="gold">${esc(to.name)}</b>.<br>Si acierta, suma ${last(m)?10:5} puntos.</p>
 ${btn('steal','Intentar el robo'+icon('ArrowRight'),'btn yellow lead')}</section>`
}
function reveal(m){
 const q=card(m),ok=m.success;
 let solution=m.cat===1?money(q.a):esc(q.a);
 let explanation=q.why||'';
 if(m.cat===0){
  solution='<div class="choices">'+q.groups.map((group,i)=>'<span class="empty-slot reveal '+(surveyPos(q,m.answer)===i?'correct':'')+'" style="animation-delay:'+i*.085+'s"><span class="num">'+(i+1)+'</span>'+esc(group[0])+'</span>').join('')+'</div>';
  explanation='';
 }else{
  solution='<h2 class="reveal">'+solution+'</h2>';
 }
 if(m.cat===1)explanation='Precio de referencia del juego. Se acepta de '+money(Math.ceil(q.a*.9))+' a '+money(Math.floor(q.a*1.1))+'.';
 return `<section class="result pop ${ok?'right':''}"><h1 class="${ok?'mint':'gold'}">${ok?(m.steal?'¡Robo exitoso!':'¡Correcto!')+' +'+points(m):'¡Buen intento!'}</h1>
 <p class="muted">${esc(m.entries[m.player].name)} · ${responseText(m,m.answer)}${m.cat===0?'':' · '+(m.cat===1?'Precio objetivo':'Respuesta correcta')}</p>
 ${solution}${explanation?'<p class="explain">'+esc(explanation)+'</p>':''}
 ${btn('advance',(m.turn+1===m.max?'Ver resultados':'Siguiente turno')+icon('ArrowRight'),'btn yellow lead')}
 </section>`
}
function play(focus){
 page='play';layer.innerHTML='';popup='';
 const m=p.match;
 if(m.phase==='end'){results();return}
 const round=Math.floor(m.turn/m.entries.length)+1;
 let content=m.phase==='pass'?pass(m):m.phase==='reveal'?reveal(m):question(m);
 const sub=m.steal&&m.phase==='question'?'Antes dijeron · '+responseText(m,m.baseAnswer):m.phase==='question'?(card(m).flag?'¿Qué país es?':m.cat===4?'¿Qué película es?':m.cat===0?'Tablero de juego':m.cat===1?'Precio de referencia':p.voice?'Di la respuesta o su letra':'Elige con las flechas'):'';
 scene.innerHTML=`<div class="game-header"><div class="row">${btn('pause',icon('Pause'),'round','aria-label="Pausa"')}${art(m.cat)}<h2>${label(m.cat)}</h2></div>
 <div class="row">${last(m)?'<span class="value steal">¡PUNTOS DOBLES!</span>':''}<div>${m.mode===2?'Pregunta':'Ronda'} ${round} de ${m.rounds}<div class="track"><span style="width:${(m.turn+1)*100/m.max}%"></span></div></div></div></div>`+content+scorebar(m)+foot('<span class="muted small">'+sub+'</span>','Pausa');
 setFocus(focus||(m.phase==='pass'?'steal':m.phase==='reveal'?'advance':p.voice?'speak':m.cat===0?'options':m.cat===1?'write':'answer0'))
}
function submit(value){
 const m=p.match;
 respond(m,value);store();play();
 if(m.success){sound('win');confetti()}else sound('miss')
}
function results(){
 page='results';
 const m=p.match,order=ranking(m),hi=order[0].score;
 const coop=m.mode===2,tied=!coop&&order[1].score===hi;
 const won=coop?hi>=target(m):hi>0;
 const title=coop?(won?'¡Meta cumplida!':'¡Casi lo logran!'):tied?'¡Empate!':'¡Ganó '+esc(order[0].name)+'!';
 scene.innerHTML=`<div class="page">${panelHeading('Resultados',logo)}
 <div class="tally"><div class="winner stack"><div class="circle-icon">${icon(won?'Trophy':'HeartHandshake',65)}</div>
 <h1 class="gold">${title}</h1><h3>${hi} puntos${coop?' de una meta de '+target(m):''}</h3>
 <p class="muted">${coop?'¡Todos en el mismo equipo!':!tied&&order[order.length-1].score!==order[order.length-2].score?'¡A '+esc(order[order.length-1].name)+' le toca lavar los platos!':'¡Hoy se reparten los platos!'}</p></div>
 <div class="panel final-list">${order.map((a,i)=>'<div class="final-item">'+(order.findIndex(x=>x.score===a.score)+1)+'. '+face(a,58)+esc(a.name)+'<b class="gold">'+a.score+' pts</b></div>').join('')}</div></div>
 <div class="center finishbuttons">${btn('replay',icon('RotateCcw')+'Revancha','btn yellow lead')}${btn('catalog',icon('Gamepad2')+'Otros juegos','soft')}${btn('ranking',icon('Trophy')+'Ranking','soft')}</div></div>`;
 setFocus('replay');
 if(won){sound('end');confetti()}
}
function pause(){
 modal('pause',`<h2>Partida en pausa</h2><p>Puedes seguir desde el menú sin perder los puntos.</p><div class="settings">${btn('cancel',icon('Play')+'Seguir jugando','btn yellow')}${btn('homePause',icon('House')+'Guardar e ir al menú')}${btn('quit',icon('LogOut')+'Abandonar partida')}</div>`,'cancel')
}
function listen(where){
 voiceFor=where;
 const id=++token;
 modal('listen',`<div class="circle-icon micPulse">${icon('Mic',61)}</div><h2>Te escucho…</h2><p>Habla cerca del micrófono del control.</p>${btn('voiceCancel','Cancelar','soft')}`,'voiceCancel');
 clearTimeout(waitTimer);
 waitTimer=setTimeout(()=>heard(id,'','error'),35000);
 if(window.SalaTV){SalaTV.speak(id);return}
 try{
  const api=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!api){heard(id,'','unavailable');return}
  voiceInput=new api();voiceInput.lang='es-MX';voiceInput.interimResults=false;
  voiceInput.onresult=e=>heard(id,e.results[0][0].transcript,'');
  voiceInput.onerror=e=>heard(id,'',e.error==='not-allowed'?'permission':'error');
  voiceInput.start()
 }catch(e){heard(id,'','unavailable')}
}
function systemKeyboard(){
 clearTimeout(waitTimer);
 modal('listen','<h2>Teclado de la TV</h2><p>Si aparece un micrófono en el teclado, selecciónalo para dictar.</p>'+btn('voiceCancel','Cancelar'),'voiceCancel');
 window.SalaTV.keyboard(++token);
}
function heard(id,value,error){
 if(id!==token||popup!=='listen')return;
 clearTimeout(waitTimer);
 if(!error&&!String(value).trim())error='error';
 heardText=String(value).trim().slice(0,65);
 const m=p.match;
 if(voiceFor==='answer'&&!error){
  const i=selected(heardText,m);
  if(m.cat===1){
   const n=pesos(heardText);if(!isFinite(n)||!n)error='number';else heardText=String(n);
  }else if(i!==-1) heardText=m.choices[i];
  else if(m.cat>=2&&right(m,heardText)) heardText=card(m).a;
  else if(m.cat>=2&&!right(m,heardText))error='choice';
 }
 const hints={unavailable:'No se encontró un servicio de voz en este dispositivo.',permission:'Activa el permiso de micrófono en los ajustes de la TV o usa las flechas.',cancel:'Se canceló el reconocimiento. Puedes volver a intentarlo.',network:'El servicio de voz necesita conexión. Revisa el internet de la TV.',error:'No pude escucharte. Acerca el control y espera la señal.',choice:'No coincide con una opción. Di la letra o elige con las flechas.',number:'Di solo el precio en pesos. También puedes usar el teclado.'};

 const testing=voiceFor==='test';
 let title=error?'Intentemos de nuevo':testing?'¡Te escuché!':'¿Es tu respuesta?';
 let words=heardText?(error||testing?esc(heardText):responseText(m,heardText)):'';
 modal('heard',`<h2>${title}</h2>${words?'<div class="voiceResult">“'+words+'”</div>':''}${error?'<p>'+hints[error]+'</p>':''}<div class="btns">
 ${!testing&&!error?btn('accept',icon('Check')+'Confirmar','btn yellow'):''}
 ${btn('retry',icon('Mic')+'Repetir','soft')}${error&&window.SalaTV&&window.SalaTV.keyboard?btn('native',icon('Keyboard')+'Teclado de la TV','soft'):''}${btn('voiceCancel',testing?'Listo':'Usar control',testing?'btn yellow':'soft')}</div>`,testing?'voiceCancel':error?'voiceCancel':'accept',true)
}
window.heard=heard;
function stopVoice(){
 const repeat=voiceFor==='test';
 close();
 if(repeat)settings('test');else setFocus(p.match.cat===0?'options':p.match.cat===1?'write':'answer0')
}

function back(){
 if(popup){
  if(popup==='heard'||popup==='listen')stopVoice();
  else if(popup==='info')settings('info');
  else if(popup==='quit')pause();
  else close();
  return
 }
 switch(page){
  case 'play':pause();break;
  case 'edit':players('edit'+editing);break;
  case 'players':if(setupFrom)setup(setupGame,'avatars');else home('players');break;
  case 'board':home('board');break;
  case 'results':p.match=null;store();home();break;
  case 'home':if(window.SalaTV)modal('exit','<h2>¿Salir de Fiesta Mix?</h2><div class="btns">'+btn('cancel','Seguir aquí','btn yellow')+btn('exit','Salir','soft')+'</div>','cancel');else setFocus('game'+lastGame);break;
  default:home()
 }
}
function tap(id){
 if(!id)return;
 if(!id.startsWith('answer')&&!['speak','test','retry','audio'].includes(id))sound('tap');
 if(id.startsWith('game')){setup(+id.slice(4));return}
 if(id.startsWith('mode')){
  const m=+id.slice(4);
  if(page==='board'){boardMode=m;boardPage=0;leaderboard(id);return}
  p.mode=m;store();if(page==='players')players(id);else setup(setupGame,id);return
 }
 if(/^[nr]\d+$/.test(id)){
  if(id[0]==='r')p.rounds[p.mode]=+id.slice(1);else p.n[p.mode]=+id.slice(1);
  store();if(page==='players')players(id);else setup(setupGame,id);return
 }
 if(/^edit\d$/.test(id)){editing=+id.slice(4);draft={...p.profiles[p.mode][editing]};editor();return}
 if(/^(art|color|acc)\d$/.test(id)){
  draft[id.slice(0,-1)]=+id.slice(-1);editor(id);return
 }
 if(id.startsWith('letter')){type(id.slice(6));return}
 if(id.startsWith('suggest')){close();submit(p.match.suggestions[+id.slice(7)]);return}
 if(id.startsWith('answer')){submit(p.match.choices[+id.slice(6)]);return}
 switch(id){
  case 'home':case 'pick':home();break;
  case 'players':case 'profiles':setupFrom='';players();break;
  case 'avatars':setupFrom='setup';players();break;
  case 'ready':case 'toSetup':if(setupFrom)setup(setupGame);else home();break;
  case 'board':case 'ranking':
   if(page==='results'){boardMode=p.match.mode;p.match=null;store()}else boardMode=p.mode;
   boardPage=0;leaderboard();break;
  case 'prev':case 'next':boardPage+=id==='prev'?-1:1;leaderboard();break;
  case 'save':
   if(p.profiles[p.mode].some((a,i)=>editing!==i&&fold(a.name)===fold(draft.name))){notify('Ese nombre ya está ocupado. Elige otro.');break}
   p.profiles[p.mode][editing]={...draft};store();players('edit'+editing);break;
  case 'name':keyboard('name',draft.name);break;
  case 'space':type(' ');break;
  case 'clear':buffer='';drawInput();break;
  case 'erase':buffer=buffer.slice(0,-1);drawInput();break;
  case 'submit':submitBuffer();break;
  case 'settings':settings();break;
  case 'info':info();break;
  case 'voice':case 'motion':case 'audio':
   p[id]=!p[id];store();
   if(popup==='settings'){settings(id);const a=scene.querySelector('[data-id="audio"]');if(a)a.innerHTML=icon(p.audio?'Volume2':'VolumeX',31)}
   else {const a=scene.querySelector('[data-id="audio"]');if(a)a.innerHTML=icon(p.audio?'Volume2':'VolumeX',31);notify(p.audio?'Sonido activado':'Sonido desactivado')}
   if(id==='audio'&&p.audio)sound('tap');
   break;
  case 'start':start();break;
  case 'new':newGame();break;
  case 'resume':lastGame=p.match.g;play();break;
  case 'pause':pause();break;
  case 'quit':modal('quit','<h2>¿Abandonar la partida?</h2><p>Se perderán los puntos de esta partida.</p><div class="btns">'+btn('cancel','Continuar','btn yellow')+btn('discard','Abandonar','soft')+'</div>','cancel');break;
  case 'homePause':home('resume');break;
  case 'catalog':case 'discard':p.match=null;store();home();break;
  case 'test':listen('test');break;
  case 'speak':listen('answer');break;
  case 'retry':listen(voiceFor);break;
  case 'native':systemKeyboard();break;
  case 'voiceCancel':stopVoice();break;
  case 'accept':close();submit(heardText);break;
  case 'skip':submit('');break;
  case 'options':surveyChoices();break;
  case 'write':keyboard(p.match.cat===1?'price':'survey');break;
  case 'steal':steal(p.match);store();play();break;
  case 'advance':advance(p);store();play();break;
  case 'replay':setupGame=p.match.g;p.mode=p.match.mode;p.n[p.mode]=p.match.entries.length;p.rounds[p.mode]=p.match.rounds;p.match=null;newGame();break;
  case 'back':back();break;
  case 'cancel':close();if(page!=='play'&&scene.querySelector('[data-id="audio"]'))scene.querySelector('[data-id="audio"]').innerHTML=icon(p.audio?'Volume2':'VolumeX',31);break;
  case 'exit':if(window.SalaTV)SalaTV.exit();break;
 }
}
