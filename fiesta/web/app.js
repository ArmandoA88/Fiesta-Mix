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
let p; try{p=restore(JSON.parse(localStorage.getItem(storageKey))||fallback)}catch(e){p=fallback}
let page='home',popup='',focusId='',lastGame=0,setupGame=0,boardMode=p.mode,boardPage=0,setupFrom='',editing=0,draft=null,buffer='',keyboardFor='',voiceFor='',token=0,heardText='',restoreFocus='',voiceInput=null, audioCtx=null,noticeTimer,waitTimer;
const tr=(es,en)=>page==='play'&&english(p.match)?en:es;
const voiceLang=()=>tr('es-MX','en-US');
const active=()=>p.profiles[p.mode].slice(0,p.n[p.mode]);
const descCount=()=>p.mode===2?'Todos juntos':p.n[p.mode]+(p.mode?' jugadores':' equipos');
function store(){
 try{localStorage.setItem(storageKey,saveState(p))}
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
const faces=(size=48)=>`<span class="faces">${active().slice(0,6).map(a=>face(a,size)).join('')}</span>`;
function header(tab){
 return `<header>${logo}<nav class="nav">${[['home','Gamepad2','Juegos'],['players','UsersRound','Jugadores'],['board','Trophy','Ranking']].map(([id,ic,t])=>btn(id,icon(ic,29)+t,'navbtn'+(tab===id?' active':''))).join('')}</nav><div class="row">${btn('audio',icon(p.audio?'Volume2':'VolumeX',31),'round','aria-label="Sonido"')}${btn('settings',icon('Settings',31),'round','aria-label="Ajustes"')}</div></header>`
}
function foot(right='',back='Volver'){
 return `<footer><div class="guides"><span>${cross}${tr('Mover','Move')}</span>${kbd('OK',tr('Elegir','Select'))}${kbd(icon('Undo2',24),back)}</div>${right}</footer>`;
}
function home(focus='game'+lastGame){
 page='home';popup='';layer.innerHTML='';setupFrom='';
 const cards=games.map((g,i)=>btn('game'+i,burst()+`<span class="display">${g[0].replace('|','<br>')}</span>`+(i===14?'<span class="mixArt">'+icon('Shuffle',85,3)+'</span>':art(i)),'card','style="'+theme(i)+'"')).join('');
 scene.innerHTML=header(page)+`<div class="heading spread"><h1>Elige un juego ${rays}</h1><div class="row">${p.match?btn('resume',icon('Play',25)+'Continuar','ghost'):''}</div></div><div class="grid">${cards}</div>`+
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
  const rows=['name',draft.lang==='en'?'lang1':'lang0','art'+draft.art,'color'+draft.color,'acc'+draft.acc,'save'];
  const i=rows.findIndex(t=>t.replace(/\d+$/,'')===focusId.replace(/\d+$/,''));
  const id=rows[i+(positive?1:-1)];
  if(i>=0&&id){setFocus(id);sound('move');return}
 }
 if(page==='setup'&&!popup&&setupGame===9){
  if(key==='ArrowLeft'&&focusId==='avatars'){setFocus('book');return}
  if(key==='ArrowRight'&&focusId==='book'){setFocus('avatars');return}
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
let typing=false;
window.addEventListener('keydown',e=>{
 if(popup==='keyboard'){
  if(e.key.startsWith('Arrow'))typing=false;
  if(e.key==='Enter' && typing){e.preventDefault();if(!e.repeat)submitBuffer();return}
  if(/^[a-zA-ZñÑáéíóúÁÉÍÓÚ0-9 ]$/.test(e.key)){
   e.preventDefault();typing=true;type(e.key.toUpperCase());return;
  }
 }
 if(e.key.startsWith('Arrow')||['Enter','Escape','Backspace',' '].includes(e.key)){
  e.preventDefault();
  if((e.key==='Enter'||e.key===' ')&&e.repeat)return;
  if(popup==='keyboard'&&e.key==='Backspace'){tap('erase');return}
  pad(e.key===' '?'Enter':e.key);
 }
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&scope().contains(b)){setFocus(b.dataset.id);tap(b.dataset.id)}});
document.addEventListener('pointermove',e=>{const b=e.target.closest('button');if(e.pointerType==='mouse'&&b&&scope().contains(b)&&focusId!==b.dataset.id)setFocus(b.dataset.id)});
function boot(){decorate();tv.classList.toggle('reduce',!p.motion);home(p.match?'resume':'game0')}
boot();

const backBtn=()=>btn('back',icon('ArrowLeft',32),'round','aria-label="Volver"');
const modesBar=mode=>`<div class="tabs">${modes.map((s,i)=>btn('mode'+i,icon(['UsersRound','UserRound','HeartHandshake'][i],27)+s,'tab'+(mode===i?' chosen':''))).join('')}</div>`;
const counts=(options,value,what)=>`<div class="btns ${what==='n'?'participant-count':''}">${options.map(n=>btn(what+n,n,'count'+(n===value?' chosen':''))).join('')}</div>`;
function panelHeading(title,right=''){
 return `<div class="spread subbar"><div class="row">${backBtn()}<h1>${title}</h1></div>${right}</div>`
}
function setup(g,focus='start'){
 page='setup';setupGame=lastGame=g;setupFrom='';
 const mode=p.mode, n=p.n[mode], r=p.rounds[mode], total=groupRound(g)?r:n*r;
 const rule=g===0?(mode===2?'Meta de '+target({max:r})+' puntos. Sin robos.':total+' tableros. Si nadie roba, gana quien empezó.')+' +20 sin opciones o +10 al verlas. Última ronda al doble.':g>=10&&g<=13?(total+' retos. '+(mode===2?'Meta de '+target({max:r})+' puntos. ':'')+'Cada ganador suma 20 puntos. Se permiten empates. ¡Última ronda al doble!'):(mode===2?'Meta de '+target({max:r})+' puntos.':total+(g===14?' retos.':' preguntas. Robo por la mitad.'))+' Sin opciones, +20. Al verlas, +10 aunque las ocultes. ¡Última ronda al doble!';
 const intro=g===14?`<div class="collage">${art(0)+art(4)+art(5)}</div>`:art(g);
 scene.innerHTML=`<main class="page ${focus==='start'?'lift':''}">${panelHeading('Prepara la partida',btn('settings',icon('Settings'),'round','aria-label="Ajustes"'))}
 <div class="setup"><section class="artboard ${g>=9?'compactArt':''} ${g===9?'songSetup':''}" style="${theme(g)}">${burst()}${intro}<h2>${label(g)}</h2><p>${g===0&&mode===2?'Entre todos, descubran las cuatro respuestas antes de tres strikes. Si se agotan los intentos, el tablero se cierra sin puntos.':games[g][4]}</p>${g===9?btn('book',icon('BookOpen',26)+'Canciones · '+songBooks[p.book||0],'soft'):''}</section>
 <section class="panel options">${modesBar(mode)}
 <div class="group"><h3>${mode===2?'Un solo equipo':mode?'Jugadores':'Equipos'}</h3>${mode===2?faces(65):counts(countsForPlay,n,'n')}</div>
 <div class="group"><h3>${mode===2?'Preguntas':'Rondas'}</h3>${counts(mode===2?[5,10,15,20]:[2,3,5,8,10],r,'r')}</div>
 <div class="rule">${icon(mode===2?'Target':'Zap',37)}<span>${rule}</span></div>
 <div class="spread">${btn('avatars',icon('Pencil',28)+(mode===2?'Editar equipo':'Jugadores e idioma'),'soft')}${btn('start',icon('Play',34)+'¡A jugar!','btn yellow lead grow')}</div>
 </section></div></main>`+foot(`<div class="row muted small">${icon('BookOpen',27)}${(g===14?BANK.reduce((n,x)=>n+x.length,0):g===9?songIds(p.book).length:BANK[g].length).toLocaleString('es-MX')} retos</div>`);
 setFocus(focus)
}
function players(focus='edit0'){
 page='players';
 scene.innerHTML=(setupFrom?`<div class="page">${panelHeading('Jugadores',btn('toSetup',icon('Check')+'Listo','btn yellow'))}</div>`:header('players'))+
 `<div class="spread heading"><h1>Jugadores ${rays}</h1>${modesBar(p.mode)}</div>
 <div class="spread groupbox"><h3>${p.mode===2?'Todos juegan por la misma meta':p.mode?'¿Cuántos van a jugar?':'¿Cuántos equipos van a jugar?'}</h3>${p.mode===2?'':counts(countsForPlay,p.n[p.mode],'n')}</div>
 <div class="people ${p.mode===2?'one':p.n[p.mode]>6?'many':''}">${active().map((person,i)=>btn('edit'+i,face(person,p.mode===2?148:p.n[p.mode]>6?74:112)+`<div><h3>${esc(person.name)}</h3><small>${icon('Pencil',21)}Personalizar · ${person.lang==='en'?'EN':'ES'}</small></div>`,'player')).join('')}</div>`+
 foot(btn('ready',icon('Check',25)+(setupFrom?'Volver a la partida':'Elegir juego'),'ghost'));
 setFocus(focus)
}
function editor(focus='name'){
 page='edit';
 const picker=(key,items,fn)=>`<div class="pick">${items.map((item,i)=>btn(key+i,fn(i,item),key==='color'?'color':'tiny field'+(draft[key]===i?' chosen':''),'aria-label="'+(key==='color'?'Color '+(i+1):item)+'" style="'+(key==='color'?'background:'+item:'')+'"')).join('')}</div>`;
 scene.innerHTML=`<main class="page">${panelHeading('Personalizar jugador')}
 <div class="edit-panel"><div class="panel stack">${face(draft,255)}<h2>${esc(draft.name)}</h2></div>
 <div class="panel options">${btn('name','<span class="muted">Nombre</span>'+esc(draft.name)+icon('Pencil',28),'namefield')}
 <div class="spread language"><h3>Idioma / Language</h3><div class="btns">${['Español','English'].map((name,i)=>{
  const chosen=draft.lang===(i?'en':'es');
  return btn('lang'+i,(chosen?icon('Check',24):'')+name,'tab'+(chosen?' chosen':''),'aria-pressed="'+chosen+'"');
 }).join('')}</div></div>
 <h3>Personaje</h3>${picker('art',animal,i=>'<img alt="" src="art/a'+i+'.webp">')}
 <h3>Color</h3>${picker('color',colors,i=>draft.color===i?icon('Check',36):'')}
 <h3>Accesorio</h3>${picker('acc',prizes,i=>i?'<img alt="" src="emoji/'+accessories[i]+'.svg">':icon('X'))}
 </div></div></main>`+foot(btn('save',icon('Check')+'Guardar cambios','btn yellow'));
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
 modal('info',`<h2>Cómo jugar</h2><p>Pasen el control a quien indique la pantalla. Digan o escriban la respuesta. Si hay opciones, también pueden decir la letra o elegir con las flechas.</p>
 <p>En Cine con emojis, dos fallos revelan el género para el último intento. Cada pregunta vale 20 puntos. Ver opciones baja el valor a 10 aunque se oculten.</p>
 <p>En México dice, busca las cuatro respuestas. Tras tres strikes, cada rival puede robar todo con un acierto. Si nadie roba, gana quien empezó. En otros juegos el robo vale la mitad.</p>
 <p class="note">La última ronda vale el doble. Elige el idioma en Jugadores → Personalizar. Los precios de ejemplo en MXN admiten ±${PRICE_MARGIN} %.</p>
 <p class="note">Fiesta Mix 1.6 · Iconos de Lucide (ISC). Emojis de Twemoji © Twitter y colaboradores, CC BY 4.0, creativecommons.org/licenses/by/4.0. Tipografías Lilita One y Nunito (OFL).</p>${btn('settings','Volver a ajustes','btn yellow')}`,'settings',true)
}
function keyboard(kind,value=''){
 keyboardFor=kind;buffer=value;typing=false;
 const numeric=kind==='price',name=kind==='name',movie=kind==='movie';
 const digits='1234567890',chars=numeric?digits:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
 const keys=s=>[...s].map(x=>btn('letter'+x,x,'key')).join('');
 const prompt=!name&&p.match.cat===7?phraseBoard(p.match):movie?movieClue(p.match):!name&&card(p.match).flag?buildPrompt(p.match):`<h2>${numeric?tr('¿Cuántos pesos?','How many pesos?'):name?'Elige un nombre':tr('Tu respuesta','Your answer')}</h2>${name?'':'<p class="miniPrompt">'+esc(card(p.match).q)+'</p>'}`;
 modal('keyboard',`${prompt}
 <div class="textbox" id="input"></div><div class="keys ${numeric?'numeric':''}">${keys(chars)}${!numeric&&!name?'<div class="keyDigits">'+keys(digits)+'</div>':''}</div>
 <div class="btns">${btn('erase',icon('Delete')+tr('Borrar','Delete'),'soft')}${numeric?'':btn('space',tr('Espacio','Space'),'soft')}${name?btn('clear','Limpiar','soft'):''}${btn('submit',icon('Check')+(name?'Listo':tr('Responder','Submit')),'btn yellow')}</div>`,name&&value?'clear':'letter'+chars[0],true);
 layer.querySelector('.dialog').classList.add('keyboard-dialog');drawInput()
}
function drawInput(){$('#input').textContent=(keyboardFor==='price'?'$ ':'')+(buffer||'…')+(keyboardFor==='price'?' MXN':'')}
function type(c){
 const limit=keyboardFor==='price'?6:keyboardFor==='name'?12:96;
 if(buffer.length<limit && (keyboardFor!=='price'||/^\d$/.test(c)))buffer+=c;
 drawInput()
}
function submitBuffer(){
 if(keyboardFor==='price'&&buffer&&Number(buffer)<1){notify(tr('El precio debe ser mayor que cero.','Enter a price above zero.'));return}
 if(!buffer.trim()){notify(tr('Escribe tu respuesta para continuar.','Enter your answer to continue.'));return}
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
 if(!v)return tr('Sin respuesta','No answer');
 return m.cat===1?money(pesos(v)):esc(v)
}
function scorebar(m){
 return '<div class="scorebar '+(m.entries.length>6?'many':'')+'">'+m.entries.map((person,i)=>
 `<div class="score ${i===(m.phase==='pass'?nextPlayer(m):m.player)?'current':''}">${face(person,m.entries.length>6?34:53)}${m.entries.length>4?'<em>'+esc(person.name)+'</em>':esc(person.name)}<b>${person.score}</b></div>`).join('')+
 (m.mode===2?'<span class="score">'+icon('Target',32)+tr('Meta','Goal')+' <b>'+target(m)+'</b></span>':'')+'</div>'
}
function movieClue(m){
 const q=card(m);
 const images=q.emoji.map((code,i)=>'<img alt="" style="animation-delay:'+i*.055+'s" src="emoji/'+code+'.svg">').join('');
 const hint=m.movieMisses>=MOVIE_HINT_AFTER?'<div class="genre">'+icon('Lightbulb',30)+tr('Género','Genre')+' · '+esc(q.genre)+'</div>':'';
 return '<div class="emoji movie">'+images+'</div>'+hint;
}
function surveySlots(m,all=false){
 const s=m.survey;
 return '<div class="surveyBoard">'+card(m).groups.map((group,i)=>{
  const found=s.found.includes(i),stolen=s.result==='stolen'&&s.found[s.found.length-1]===i;
  const value=found||all?'<strong>'+esc(group[0])+'</strong>':'<b aria-hidden="true">•••••</b>';
  return '<div class="empty-slot'+(found?' correct':'')+(stolen?' stolen':'')+'"><span class="num">'+(i+1)+'</span>'+value+(found?icon('Check',29):'')+'</div>';
 }).join('')+'</div>';
}
function surveyCounters(m){
 const s=m.survey;
 const crosses=[0,1,2].map(i=>'<i class="'+(i<s.strikes?'struck':'')+'">×</i>').join('');
 return '<span class="surveyCount">'+s.found.length+' / 4</span>'+(m.steal?'<span class="oneTry">'+tr('1 intento','1 guess')+'</span>':'<span class="strikes" aria-label="'+s.strikes+' / 3 strikes">Strikes '+crosses+'</span>');
}
function surveyPrompt(m){
 const s=m.survey;
 const text=m.steal?tr('Acierta una de las respuestas ocultas para robar todo.','Name one hidden answer to steal all the points.'):
  s.feedback==='repeat'?tr('Esa ya salió. Prueba con otra.','Already on the board. Try another answer.'):
  s.feedback==='miss'?tr('¡Strike! Sigue intentando.','Strike! Try again.'):
  s.found.length===3?tr('¡Solo falta una!','One more to go!'):
  s.found.length?tr('¡Bien! Sigue con la siguiente.','That’s one! Keep going.'):
  tr('Descubre las cuatro respuestas antes de tres strikes.','Find all four answers before three strikes.');
 return '<div class="prompt surveyPrompt"><h2>'+esc(card(m).q)+'</h2>'+surveySlots(m)+'<p class="surveyNote '+s.feedback+'" aria-live="polite">'+text+'</p></div>';
}
function surveyPass(m){
 const to=m.entries[nextPlayer(m)],from=esc(m.entries[m.player].name);
 const reason=m.survey.feedback==='passed'?from+tr(' pasó.',' passed.'):m.steal?from+tr(' no logró robar.',' missed the steal.'):tr('Tres strikes para ','Three strikes for ')+from+'.';
 const which=(nextPlayer(m)-m.owner+m.entries.length)%m.entries.length;
 return '<section class="result surveyPass pop">'+face(to,104)+'<h1 class="gold">'+tr('¡Turno de robo!','Chance to steal!')+'</h1>'+
  '<p class="explain">'+reason+' '+tr('Pasa el control a ','Pass the remote to ')+'<b class="gold">'+esc(to.name)+'</b>.</p>'+
  '<p class="muted">'+tr('Robo ','Steal ')+which+' / '+(m.entries.length-1)+'　·　'+tr('Un intento para acertar una respuesta oculta.','One guess to find a hidden answer.')+'</p>'+
  btn('steal',tr('Robar ','Steal ')+points(m)+' pts'+icon('ArrowRight'),'btn yellow lead')+'</section>';
}
function surveyReveal(m){
 const result=m.survey.result;
 const heading=result==='complete'?tr('¡Tablero completo!','Board complete!'):result==='stolen'?tr('¡Robo total!','You stole it all!'):result==='held'?tr('¡Nadie logró robar!','No one stole the board!'):tr('¡Buen intento!','Good try!');
 const winner=esc(m.entries[m.player].name);
 const message=result==='lost'?tr('No se completó el tablero.','The board was not completed.'):
  result==='held'?tr('Los puntos se quedan con ','The points stay with ')+winner:winner;
 return '<section class="result surveyResult pop '+(m.success?'right':'')+'"><h1 class="'+(m.success?'mint':'gold')+'">'+heading+'</h1>'+
  '<div class="turnline">'+message+(result==='lost'?'':'<span class="value">+'+points(m)+' pts</span>')+'</div>'+
  surveySlots(m,true)+btn('advance',(m.turn+1===m.max?tr('Ver resultados','View results'):tr('Siguiente tablero','Next board'))+icon('ArrowRight'),'btn yellow lead')+'</section>';
}
function buildPrompt(m){
 const q=card(m),t=q.q;
 if(m.cat===0)return surveyPrompt(m);
 if(m.cat===7)return wheelPrompt(m);
 if(m.cat===9)return '<div class="prompt song"><h3 class="gold">'+esc(q.title)+'</h3><h2 class="'+(t.length>55?'long':'')+'">'+esc(t)+'</h2><p class="muted">'+tr('Completa las siguientes ','Add the next ')+q.a.split(' ').length+tr(' palabras · Basta con 80 %',' words · 80% is enough')+'</p></div>';
 const size=t.length>123?'longer':t.length>74?'long':'';
 let clue='<h2 class="'+size+'">'+esc(t)+'</h2>',hint='';
 if(q.flag){clue='<div class="emoji"><img style="width:186px;height:150px" src="emoji/'+q.flag+'.svg" alt="'+tr('Bandera','Flag')+'"></div>'}else if(m.cat===4){
  clue=movieClue(m);
  if(!m.steal && m.movieMisses)hint='<p class="muted">'+(m.movieMisses===1?tr('No acertaste. Inténtalo de nuevo.','Try again.'):tr('¡Último intento!','Last try!'))+'</p>';
 }else if(m.cat===1){
  if(!m.choices.length)clue=art(1,'price')+clue;
  hint='<p class="muted">'+tr('Precio en pesos mexicanos','Price in Mexican pesos')+' · ±'+PRICE_MARGIN+' %</p>';
 }
 return '<div class="prompt">'+clue+hint+'</div>'
}
function question(m){
 if(m.cat>=10)return partyQuestion(m);
 const extra=m.choices.length?'':m.cat===7&&(m.spins||m.picks)&&masked(m).includes('▢')?
  btn('spin',icon('RotateCcw',28)+(m.picks?tr('Elegir letra','Pick letter')+' · '+m.picks:tr('Girar','Spin')),'btn yellow'):
  m.cat===9?btn('sung',icon('Check',28)+tr('Ya canté','I sang it'),'btn yellow'):'';
 const person=m.entries[m.player],shown=!!m.choices.length;
 const choices=shown?`<div class="choices ${m.choices.length===3?'three':''}">${m.choices.map((a,i)=>btn('answer'+i,'<strong style="--badge:'+['#ffb837','#70e4fc','#ff8cbf','#76f2ae'][i]+'">'+('ABCD'[i])+'</strong>'+esc(m.cat===1?money(a):a),'option'+(a.length>28?' long':''))).join('')}</div>`:'';
 const mic=p.voice?btn('speak',icon('Mic',29)+(extra?tr('Voz','Speak'):tr('Responder por voz','Speak answer')),extra?'soft':'btn yellow'):'';
 const write=m.cat===1?tr('Ingresar precio','Enter price'):m.cat===4?tr('Escribir título','Type title'):m.cat===6?tr('Escribir nombre','Type name'):tr('Escribir','Type answer');
 const switchLabel=shown?tr('Ocultar opciones','Hide choices'):tr('Ver opciones','Show choices')+(m.usedChoices?'':' · '+points(m)/2+' pts');
 const toggle=btn('options','<span class="switch-track"></span>'+switchLabel,'soft option-switch','role="switch" aria-checked="'+shown+'"');
 return `<section class="question lift cat${m.cat} ${shown?'with-options':''}"><div class="turnline">${m.steal?'<span class="value steal">'+tr('ROBO','STEAL')+'</span>':''}
 <span>${m.mode===2?tr('Juegan','Playing'):tr('Turno de','Up now')} <b>${esc(person.name)}</b></span><span class="value">+${points(m)} ${tr('puntos','points')}</span>${m.cat===0?surveyCounters(m):''}</div>
 ${buildPrompt(m)}${choices}
 <div class="btns">${extra}${mic}${!shown?btn('write',icon('Keyboard')+write,(p.voice||extra)?'soft':'btn yellow'):''}${toggle}${btn('skip',icon('SkipForward',27)+tr('Pasar','Pass'),'soft')}</div></section>`
}
function pass(m){
 if(m.cat===0)return surveyPass(m);
 const to=m.entries[nextPlayer(m)];
 const name='<b class="gold">'+esc(to.name)+'</b>',score=points(m,true);
 return `<section class="result pop">${face(to,124)}
 <h1 class="gold">${tr('¡Oportunidad de robo!','Chance to steal!')}</h1>
 <p class="explain">${esc(m.entries[m.owner].name)} ${m.answer?tr('no acertó','missed'):tr('pasó','passed')}. ${tr('Pásenle el control a ','Pass the remote to ')}${name}.<br>${tr('Un acierto suma '+score+' puntos.','A correct answer earns '+score+' points.')}</p>
 ${btn('steal',tr('Intentar el robo','Try to steal')+icon('ArrowRight'),'btn yellow lead')}</section>`
}
function reveal(m){
 if(m.cat===0)return surveyReveal(m);
 if(m.cat>=10)return partyResult(m);
 const q=card(m),ok=m.success;
 let solution=m.cat===1?money(q.a):esc(q.a);
 let explanation=q.why||'';
 solution='<h2 class="reveal">'+solution+'</h2>';
 if(m.cat===1){
  const [min,max]=priceRange(q.a);
  explanation='±'+PRICE_MARGIN+' % · '+tr('Se acepta de ','Accepted range ')+money(min)+tr(' a ',' to ')+money(max)+'.';
 }
 return `<section class="result pop ${ok?'right':''}"><h1 class="${ok?'mint':'gold'}">${ok?(m.steal?tr('¡Robo exitoso!','Successful steal!'):tr('¡Correcto!','Correct!'))+' +'+points(m):tr('¡Buen intento!','Good try!')}</h1>
 <p class="muted">${esc(m.entries[m.player].name)} · ${responseText(m,m.answer)} · ${m.cat===1?tr('Precio objetivo','Target price'):tr('Respuesta correcta','Correct answer')}</p>
 ${solution}${explanation?'<p class="explain">'+esc(explanation)+'</p>':''}
 ${btn('advance',(m.turn+1===m.max?tr('Ver resultados','View results'):tr('Siguiente turno','Next turn'))+icon('ArrowRight'),'btn yellow lead')}
 </section>`
}
function manualFocus(m){return m.choices.length?'answer0':'write'}
function questionGuide(m){
 if(m.cat===0&&m.steal)return tr('Un intento para robar todo','One guess to steal it all');
 if(m.cat>=10)return tr('Pueden pasar sin dar explicaciones','You can pass at any time');
 if(m.cat===7&&!m.choices.length&&!m.usedChoices)return tr('Descubre letras o resuelve la frase','Reveal letters or solve the phrase');
 if(m.cat===9&&!m.choices.length&&!m.usedChoices)return tr('Canta antes de elegir «Ya canté»','Sing before choosing “I sang it”');
 if(m.choices.length)return p.voice?tr('Di la respuesta o su letra','Say the answer or its letter'):tr('Elige con las flechas','Choose with the arrows');
 if(m.usedChoices)return tr('Ya viste las opciones · puntos reducidos','Choices viewed · reduced points');
 if(m.cat===4)return tr('¿Qué película es?','What movie is this?');
 if(card(m).flag)return tr('¿Qué país es?','What country is this?');
 return tr('Sin opciones · doble de puntos','No choices · double points');
}
function play(focus){
 page='play';layer.innerHTML='';popup='';$('#toast').classList.remove('show');
 const m=p.match;
 if(m.phase==='end'){results();return}
 const round=Math.floor(m.turn/(groupRound(m.g)?1:m.entries.length))+1;
 let content=m.phase==='pass'?pass(m):m.phase==='reveal'?reveal(m):question(m);
 const sub=m.phase==='question'?questionGuide(m):'';
 scene.innerHTML=`<div class="game-header"><div class="row">${btn('pause',icon('Pause'),'round','aria-label="'+tr('Pausa','Pause')+'"')}${art(m.cat)}<h2>${tr(label(m.cat),gameNamesEN[m.cat])}</h2></div>
 <div class="row">${last(m)?'<span class="value steal">'+tr('¡ÚLTIMA AL DOBLE!','FINAL ROUND ×2')+'</span>':''}<div>${m.mode===2?tr('Pregunta','Question'):tr('Ronda','Round')} ${round} ${tr('de','of')} ${m.rounds}<div class="track"><span style="width:${(m.turn+1)*100/m.max}%"></span></div></div></div></div>`+content+scorebar(m)+foot('<span class="muted small">'+sub+'</span>',tr('Pausa','Pause'));
 setFocus(focus||(m.phase==='pass'?'steal':m.phase==='reveal'?'advance':challengeFocus(m)))
 if(m.judging&&m.phase==='question')partyTap('sung');
}
function submit(value){
 const m=p.match;
 respond(m,value);store();play(m.phase==='question'?focusId:undefined);
 if(m.success){sound('win');confetti()}
 else if(m.cat===0&&m.survey.feedback!=='miss')sound('tap');
 else sound('miss')
}
function results(){
 page='results';
 const m=p.match,order=ranking(m),hi=order[0].score;
 const coop=m.mode===2,tied=!coop&&order[1].score===hi;
 const won=coop?hi>=target(m):hi>0;
 const title=coop?(won?'¡Meta cumplida!':'¡Casi lo logran!'):tied?'¡Empate!':'¡Ganó '+esc(order[0].name)+'!';
 scene.innerHTML=`<div class="page">${panelHeading('Resultados',logo)}
 <div class="tally ${order.length>6?'many':''}"><div class="winner stack"><div class="circle-icon">${icon(won?'Trophy':'HeartHandshake',65)}</div>
 <h1 class="gold">${title}</h1><h3>${hi} puntos${coop?' de una meta de '+target(m):''}</h3>
 <p class="muted">${coop?'¡Todos en el mismo equipo!':!tied&&order[order.length-1].score!==order[order.length-2].score?'¡A '+esc(order[order.length-1].name)+' le toca lavar los platos!':'¡Hoy se reparten los platos!'}</p></div>
 <div class="panel final-list">${order.map((a,i)=>'<div class="final-item">'+(order.findIndex(x=>x.score===a.score)+1)+'. '+face(a,order.length>6?40:58)+'<span>'+esc(a.name)+'</span>'+'<b class="gold">'+a.score+' pts</b></div>').join('')}</div></div>
 <div class="center finishbuttons">${btn('replay',icon('RotateCcw')+'Revancha','btn yellow lead')}${btn('catalog',icon('Gamepad2')+'Otros juegos','soft')}${btn('ranking',icon('Trophy')+'Ranking','soft')}</div></div>`;
 setFocus('replay');
 if(won){sound('end');confetti()}
}
function pause(){
 modal('pause',`<h2>${tr('Partida en pausa','Game paused')}</h2><p>${tr('Puedes seguir desde el menú sin perder los puntos.','Resume from the menu without losing your points.')}</p><div class="settings">${btn('cancel',icon('Play')+tr('Seguir jugando','Resume'),'btn yellow')}${btn('homePause',icon('House')+tr('Guardar e ir al menú','Save and go to menu'))}${btn('quit',icon('LogOut')+tr('Abandonar partida','Quit game'))}</div>`,'cancel')
}
function listen(where){
 voiceFor=where;
 const id=++token;
 modal('listen',`<div class="circle-icon micPulse">${icon('Mic',61)}</div><h2>${tr('Te escucho…','Listening…')}</h2><p>${tr('Habla cerca del micrófono del control.','Speak close to the remote microphone.')}</p>${btn('voiceCancel',tr('Cancelar','Cancel'),'soft')}`,'voiceCancel');
 clearTimeout(waitTimer);
 waitTimer=setTimeout(()=>heard(id,'','error'),35000);
 if(window.SalaTV){SalaTV.speak(id,voiceLang());return}
 try{
  const api=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!api){heard(id,'','unavailable');return}
  voiceInput=new api();voiceInput.lang=voiceLang();voiceInput.interimResults=false;
  voiceInput.onresult=e=>heard(id,e.results[0][0].transcript,'');
  voiceInput.onerror=e=>heard(id,'',e.error==='not-allowed'?'permission':'error');
  voiceInput.start()
 }catch(e){heard(id,'','unavailable')}
}
function systemKeyboard(){
 clearTimeout(waitTimer);
 modal('listen',tr('<h2>Teclado de la TV</h2><p>Selecciona el micrófono para dictar si está disponible.</p>','<h2>TV keyboard</h2><p>Select the microphone to dictate if available.</p>')+btn('voiceCancel',tr('Cancelar','Cancel')),'voiceCancel');
 window.SalaTV.keyboard(++token,voiceLang());
}
function heard(id,value,error){
 if(id!==token||popup!=='listen')return;
 clearTimeout(waitTimer);
 if(!error&&!String(value).trim())error='error';
 heardText=String(value).trim().slice(0,96);
 const m=p.match;
 if(voiceFor==='answer'&&!error){
  const i=selected(heardText,m);
  if(i!==-1)heardText=m.choices[i];
  else if(m.cat===1){
   const n=pesos(heardText);if(!isFinite(n)||!n)error='number';else heardText=String(n);
  }else if(m.choices.length&&m.cat!==0){
   if(!right(m,heardText))error='choice';
  }
 }
 const hints={unavailable:'No se encontró un servicio de voz en este dispositivo.',permission:'Activa el permiso de micrófono en los ajustes de la TV o usa las flechas.',cancel:'Se canceló el reconocimiento. Puedes volver a intentarlo.',network:'El servicio de voz necesita conexión. Revisa el internet de la TV.',error:'No pude escucharte. Acerca el control y espera la señal.',choice:'No coincide con una opción. Di la letra o elige con las flechas.',number:'Di solo el precio en pesos. También puedes usar el teclado.'};

 if(english(m)&&page==='play')Object.assign(hints,{
  unavailable:'Voice recognition is unavailable on this device.',permission:'Allow microphone access in TV settings or use the remote.',
  cancel:'Voice input canceled. Try again.',network:'Voice recognition needs an internet connection.',
  error:'Please move closer to the microphone and wait for the signal.',choice:'Say a choice letter or use the arrows.',number:'Say the price in pesos or use the keyboard.'
 });
 const testing=voiceFor==='test';
 let title=error?tr('Intentemos de nuevo','Try again'):testing?'¡Te escuché!':tr('¿Es tu respuesta?','Is this your answer?');
 let words=heardText?(error||testing?esc(heardText):responseText(m,heardText)):'';
 modal('heard',`<h2>${title}</h2>${words?'<div class="voiceResult">“'+words+'”</div>':''}${error?'<p>'+hints[error]+'</p>':''}<div class="btns">
 ${!testing&&!error?btn('accept',icon('Check')+tr('Confirmar','Confirm'),'btn yellow'):''}
 ${btn('retry',icon('Mic')+tr('Repetir','Try again'),'soft')}${error&&window.SalaTV&&window.SalaTV.keyboard?btn('native',icon('Keyboard')+tr('Teclado de la TV','TV keyboard'),'soft'):''}${btn('voiceCancel',testing?'Listo':tr('Usar control','Use remote'),testing?'btn yellow':'soft')}</div>`,testing?'voiceCancel':error?'voiceCancel':'accept',true)
}
window.heard=heard;
function stopVoice(){
 const repeat=voiceFor==='test';
 close();
 if(repeat)settings('test');else setFocus(manualFocus(p.match))
}

function back(){
 if(popup==='judge'){notify(tr('Confirma el resultado.','Please confirm the result.'));return}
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
 if(partyTap(id))return;
 if(id==='book'){
  modal('book','<h2>Elige el cancionero</h2><div class="settings">'+songBooks.map((title,i)=>btn('songBook'+i,title+' · '+songIds(i).length+' retos',i===(p.book||0)?'btn yellow':'soft')).join('')+'</div>'+btn('cancel','Volver'),'songBook'+(p.book||0));return
 }
 if(id.startsWith('songBook')){p.book=Number(id.slice(8));store();close();setup(9);return}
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
 if(/^edit\d+$/.test(id)){editing=+id.slice(4);draft={...p.profiles[p.mode][editing]};editor();return}
 if(/^lang[01]$/.test(id)){draft.lang=id==='lang1'?'en':'es';editor(id);return}
 if(/^(art|color|acc)\d$/.test(id)){
  draft[id.slice(0,-1)]=+id.slice(-1);editor(id);return
 }
 if(id.startsWith('letter')){type(id.slice(6));return}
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
  case 'quit':modal('quit','<h2>'+tr('¿Abandonar la partida?','Quit game?')+'</h2><p>'+tr('Se perderán los puntos de esta partida.','Your points from this game will be lost.')+'</p><div class="btns">'+btn('cancel',tr('Continuar','Continue'),'btn yellow')+btn('discard',tr('Abandonar','Quit'),'soft')+'</div>','cancel');break;
  case 'homePause':home('resume');break;
  case 'catalog':case 'discard':p.match=null;store();home();break;
  case 'test':listen('test');break;
  case 'speak':listen('answer');break;
  case 'retry':listen(voiceFor);break;
  case 'native':systemKeyboard();break;
  case 'voiceCancel':stopVoice();break;
  case 'accept':close();submit(heardText);break;
  case 'skip':submit('');break;
  case 'options':toggleOptions(p.match);store();play(p.match.choices.length?'answer0':'options');break;
  case 'write':keyboard(p.match.cat===1?'price':p.match.cat===4?'movie':'text');break;
  case 'steal':steal(p.match);store();play();break;
  case 'advance':advance(p);store();play();break;
  case 'replay':setupGame=p.match.g;p.mode=p.match.mode;p.n[p.mode]=p.match.entries.length;p.rounds[p.mode]=p.match.rounds;p.match=null;newGame();break;
  case 'back':back();break;
  case 'cancel':close();if(page!=='play'&&scene.querySelector('[data-id="audio"]'))scene.querySelector('[data-id="audio"]').innerHTML=icon(p.audio?'Volume2':'VolumeX',31);break;
  case 'exit':if(window.SalaTV)SalaTV.exit();break;
 }
}

function phraseBoard(m){
 return '<div class="phrase">'+masked(m).split(' ').map(word=>'<span>'+[...word].map(c=>'<b class="'+(c==='▢'?'blank':'')+'">'+(c==='▢'?'':esc(c))+'</b>').join('')+'</span>').join('')+'</div>';
}
function wheelPrompt(m){
 const wedge=m.wedge>=0?m.wedge:0;
 const disk='<div class="spinner"><div class="disk" style="--angle:'+(-wedge*60)+'deg">'+[1,2,3,1,2,3].map((v,i)=>'<b style="transform:rotate('+i*60+'deg)">'+v+'</b>').join('')+'</div></div>';
 return '<div class="prompt wheel">'+disk+'<div class="puzzle"><h3 class="gold">'+esc(card(m).q)+'</h3>'+phraseBoard(m)+
 '<p class="muted">'+(m.picks?(tr('Letras por elegir','Letters left')+' · '+m.picks):tr('Giros disponibles','Spins left')+' · '+m.spins)+(m.picked?'　 '+tr('Usadas','Used')+' · '+m.picked.split('').join(' '):'')+'</p></div></div>';
}
function letterPanel(m,message=''){
 const open=letters.split('').filter(c=>!m.picked.includes(c));
 const keys=letters.split('').map(c=>m.picked.includes(c)?'<span class="key used">'+c+'</span>':btn('pick'+c,c,'key')).join('');
 modal('letters',phraseBoard(m)+'<p>'+(message||tr('Elige una letra','Choose a letter'))+'　·　'+tr('Quedan','Left')+' '+m.picks+'</p><div class="keys">'+keys+'</div>'+btn('cancel',tr('Volver al tablero','Back to puzzle')),'pick'+open[0],true);
}
function challengeFocus(m){
 if(m.cat===7&&!m.choices.length&&(m.spins||m.picks)&&masked(m).includes('▢'))return 'spin';
 if(m.cat===9&&!m.choices.length)return 'sung';
 if(m.cat>=10){
  if(m.cat===12)return 'vote0';
  return m.cat===13||m.party.stage==='mark'?'person0':'ready';
 }
 return p.voice?'speak':manualFocus(m);
}
function partyQuestion(m){
 const r=m.party,q=card(m),mark=r.stage==='mark',name=esc(m.entries[m.player].name);
 const skip=btn('partySkip',tr('Pasar','Pass'));
 let title=tr('Juegan todos','Everyone plays'),main='',actions='',help='';
 if(m.cat===12){
  title=name+'　·　'+tr('Voto','Vote')+' '+(r.votes.length+1)+' / '+m.entries.length;
  main='<div class="votePair">'+[q.q,q.b].map((x,i)=>btn('vote'+i,'<strong>'+'AB'[i]+'</strong>'+esc(x),'dilemma')).join('')+'</div>';
  help=tr('Elige A o B y pasa el control.','Pick A or B and pass the remote.');
 }else{
  if(m.cat===13)title=mark?tr('¡Que levanten la mano!','Show of hands!'):name+'　·　'+tr('Haz tu apuesta','Make your guess');
  main='<h2 class="socialPrompt">'+esc(q.q)+'</h2>';
  if(m.cat===13||mark){
   help=m.cat===13?(mark?tr('Marca a quienes lo admitan. Pueden pasar.','Select everyone who admits it. You can pass.'):tr('Elige a una persona o a nadie.','Pick one person or nobody.')):m.cat===11?tr('Voten por la mejor excusa y marquen a los ganadores.','Vote for the best excuse and select the winners.'):tr('Marquen a quienes recibieron más votos.','Select everyone with the most votes.');
   main+='<div class="peopleVote">'+m.entries.map((e,i)=>btn('person'+i,face(e,38)+esc(e.name)+(r.marked.includes(i)?icon('Check',24):''),'voteName'+(r.marked.includes(i)?' marked':''),'aria-pressed="'+r.marked.includes(i)+'"')).join('')+'</div>';
   if(m.cat===13)actions+=btn('nobody',tr('Nadie','Nobody'));
   if(mark)actions+=btn('done',tr('Confirmar','Confirm'),'btn yellow');
  }else{
   help=m.cat===10?tr('Cuando termine la cuenta, señalen a la vez.','When the countdown ends, point at the same time.'):tr('Por turnos, inventen su mejor excusa en voz alta.','Take turns making up your best excuse out loud.');
   actions=btn('ready',m.cat===10?tr('Iniciar cuenta','Start countdown'):tr('Elegir ganadores','Pick winners'),'btn yellow lead');
  }
 }
 return '<section class="question party"><div class="turnline"><b>'+title+'</b><span class="value">+'+points(m)+' pts</span></div>'+main+'<p class="muted">'+help+'</p><div class="btns">'+actions+skip+'</div></section>';
}
function partyResult(m){
 const r=m.party,ok=r.winners.length>0,q=card(m);
 const title=r.skipped?tr('Reto omitido','Skipped'):m.cat===13?(ok?tr('¡Adivinaste!','You guessed it!'):tr('¡Buen intento!','Good try!')):r.winners.length>1?tr('¡Puntos compartidos!','Points to share!'):tr('¡Tenemos ganador!','We have a winner!');
 const tally=r.tally.length?'<div class="tallyVotes"><span>A · '+r.tally[0]+'　'+esc(q.q)+'</span><span>B · '+r.tally[1]+'　'+esc(q.b)+'</span></div>':'';
 return '<section class="result partyResult"><h1 class="gold">'+title+'</h1>'+tally+(ok?'<p class="explain">'+r.winners.map(i=>esc(m.entries[i].name)).join(' · ')+'</p><h2 class="mint">+'+points(m)+' pts</h2>':'')+btn('advance',(m.turn+1===m.max?tr('Ver resultados','View results'):tr('Siguiente reto','Next challenge'))+icon('ArrowRight'),'btn yellow lead')+'</section>';
}
function partyTap(id){
 if(page!=='play')return false;
 const m=p.match;
 if(m.phase!=='question')return false;
 if(m.cat===7&&id==='spin'){
  if(m.picks){letterPanel(m);return true}
  spin(m);store();play();
  const disk=$('.disk');
  if(p.motion&&disk.animate)disk.animate([{transform:'rotate(-1080deg)'},{transform:'rotate('+(-m.wedge*60)+'deg)'}],{duration:1000,easing:'ease-out'});
  return true;
 }
 if(m.cat===7&&id.startsWith('pick')&&popup==='letters'){
  const c=id.slice(4),n=pick(m,c);
  if(n===undefined)return true;
  const msg=c+' · '+(n===0?tr('No aparece','No match'):n+' '+tr('en el tablero','on the board'));
  store();play();
  if(m.picks&&masked(m).includes('▢'))letterPanel(m,msg);
  else notify(msg);
  return true;
 }
 if(m.cat===9&&id==='sung'){
  m.judging=true;store();
  modal('judge','<h2>'+tr('¿Cómo siguió?','How did it go?')+'</h2><p>'+esc(card(m).q)+'</p><h2 class="gold">'+esc(card(m).a)+'</h2><p>'+tr('Acepten una versión parecida al 80 % o más.','Accept versions that match at least 80%.')+'</p><div class="btns">'+btn('songYes',tr('Acertó','Correct'),'btn yellow')+btn('songNo',tr('Falló','Missed'))+'</div>','songYes',true);
  return true;
 }
 if(m.cat===9&&popup==='judge'&&(id==='songYes'||id==='songNo')){
  m.judging=false;respond(m,id==='songYes'?card(m).a:'',id==='songYes');store();play();
  if(m.success)confetti();
  return true;
 }
 if(m.cat<10||!/^(partySkip|ready|done|nobody|person\d+|vote[01])$/.test(id))return false;
 const action=id==='partySkip'?'skip':id.replace(/\d+$/,'');
 if(action==='ready'&&m.cat===10){
  modal('countdown','<h2>'+esc(card(m).q)+'</h2><h1 class="gold countDown">3</h1>'+btn('cancel',tr('Cancelar','Cancel')),'cancel',true);
  let left=3;
  function tick(){
   if(popup!=='countdown')return;
   if(--left<0){partyStep(m,'ready');store();play();return}
   $('.countDown').textContent=left||tr('¡Señalen!','Point!');
   waitTimer=setTimeout(tick,1000);
  }
  waitTimer=setTimeout(tick,1000);return true;
 }
 if(action==='done'&&!m.party.marked.length){notify(tr('Primero elige a alguien.','Pick someone first.'));return true}
 const marking=m.party.stage==='mark';
 partyStep(m,action,Number((id.match(/\d+$/)||[])[0]));
 store();play(marking&&action==='person'?id:undefined);
 if(m.phase==='reveal'&&m.success){confetti();sound('win')}
 return true;
}
