'use strict';
const games = [
 ['México|dice','#fa364f','#ff7741','#a91c40','Menciona una de las cuatro respuestas del tablero. Las respuestas populares son propuestas para jugar en familia.'],
 ['¿Cuánto|cuesta?','#009b71','#04d394','#046059','Calcula el precio en pesos mexicanos. Tienes un margen de 10 % sobre un precio de referencia del juego.'],
 ['Cultura|general','#6c36e8','#a558fa','#452199','Elige la respuesta correcta sobre ciencia, historia, arte, deportes y mucho más.'],
 ['Completa|el refrán','#f47708','#ffb313','#b14c07','Encuentra el final de cada dicho. A ver quién se sabe los refranes de la abuela.'],
 ['Cine con|emojis','#e51d86','#ff58a4','#a9125a','Descifra los emojis y descubre el título de la película en español.'],
 ['Adivina|el país','#1364e7','#13bbfa','#0f389b','Viaja por el mundo con pistas de lugares, sabores y tradiciones.'],
 ['Adivina al|famoso','#9432c8','#db56fa','#621595','Usa las pistas para reconocer personalidades de México y Estados Unidos.'],
 ['Acertijos de|detectives','#007c98','#06c6c3','#095075','Lee el caso con atención. Solo una respuesta encaja con todas las pistas.'],
 ['Trivia|navideña','#dc1636','#ff525e','#9b0e36','Pon a prueba lo que sabes de posadas, villancicos, películas y tradiciones navideñas.'],
 ['Modo|mixto','#592ad7','#d445e1','#451599','Combina los nueve juegos. En cada turno cambia el reto y todos tienen la misma cantidad de turnos.']
];
const modes=['Equipos','Individual','Cooperativo'];
const animal=['Tigre','Ajolote','Dragón','Panda','Zorro','Rana','Gato','Pollito','Mono'];
const colors=['#ffb029','#ff599f','#2bdaca','#9c7af9','#3c9fff','#96df32','#f25e47','#f4de30','#bc6eff'];
const prizes = ['Sin accesorio','Corona','Gorra','Moño','Fiesta','Sombrero'];
function initial(){
 const crews=['Tigres','Ajolotes','Dragones','Pandas','Zorros','Ranas'];
 return {mode:0,n:[3,6,1],rounds:[3,3,10],profiles:[crews,crews.map((_,i)=>'Jugador '+(i+1)),['Familia']].map((names,m)=>names.map((name,i)=>({name,art:m===2?4:i,color:m===2?6:i,acc:0}))),
  audio:true,motion:true,voice:true,boards:[[],[],[]],decks:{},match:null};
}
const fold=s=>String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const norm=s=>fold(s).replace(/^(?:la respuesta es |creo que es |es |opcion |mi respuesta es )/,'').replace(/^(?:los|las|el|la|una|un|unos|unas) /,'');
function shuffle(xs,random=Math.random){
 const a=xs.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
// Each bag survives restarting the TV. Its next cycle avoids an immediate repeat.
function draw(state,key,length,avoid=[]){
 let bag=state.decks[key];
 if(!bag || bag.length>length) bag=state.decks[key]={length,left:[],last:-1};
 if(bag.length<length){
  // New editions append entries. Keep the unplayed part of the current cycle.
  const extra=Array.from({length:length-bag.length},(_,i)=>bag.length+i);
  const pending=shuffle(bag.left.concat(extra));
  bag.left=pending.filter(i=>avoid.includes(i)).concat(pending.filter(i=>!avoid.includes(i)));
  bag.length=length;
 }
 if(!bag.left.length) {
  const order=shuffle(Array.from({length},(_,i)=>i));
  bag.left=order.filter(i=>i===bag.last||avoid.includes(i)).concat(order.filter(i=>i!==bag.last&&!avoid.includes(i)));
 }
 bag.last=bag.left.pop();
 return bag.last;
}
function createMatch(p,g){
 const mode=p.mode, entries=p.profiles[mode].slice(0,p.n[mode]).map(person=>({...person,score:0}));
 const rounds=p.rounds[mode];
 p.match={mode,entries,rounds,g,turn:0,max:rounds*entries.length,phase:'question',seen:{}};
 nextCard(p);
}
function nextCard(p){
 const m=p.match;
 m.cat=m.g===9?draw(p,'mix',9):m.g;
 const seen=m.seen[m.cat]||(m.seen[m.cat]=[]);
 m.index=draw(p,'bank'+m.cat,BANK[m.cat].length,seen);
 seen.push(m.index);
 m.steal=false;
 m.owner=m.turn%m.entries.length;
 m.player=m.owner;
 m.phase='question';
 m.choices=shuffle(BANK[m.cat][m.index].choices||[]);
 m.suggestions=m.cat===0?shuffle([shuffle(card(m).groups)[0][0],...card(m).decoys]):[];
 m.answer='';m.baseAnswer='';m.success=false;
}
function last(m){return m.turn>=m.max-m.entries.length}
function points(m){return (last(m)?2:1)*(m.steal?5:10)}
function target(m){return Math.ceil((m.max+1)*.6)*10}
function card(m){return BANK[m.cat][m.index]}
function selected(v,m){
 let text=norm(v).replace(/^(?:opcion|inciso|letra|respuesta) /,'');
 const codes=[['a','ah','primera'],['b','be','ve','segunda'],['c','ce','se','tercera'],['d','de','cuarta']];
 let pos=codes.findIndex(group=>group.includes(text));
 if(pos===-1) pos=m.choices.findIndex(s=>norm(s)===text);
 if(pos>=m.choices.length) pos=-1;
 return pos;
}
function pesos(value){
 const s=fold(String(value).replace(/[.,]00(?:\s*(?:mxn|pesos?))?$/i,'').replace(/(\d)[,. ](?=\d{3}(?:\D|$))/g,'$1')).replace(/^(?:cuesta |son |vale |unos |serian |creo que cuesta |creo que )/,'').replace(/ (pesos|peso|mxn)( mexicanos)?( con .*)?$/,'').trim();
 if(/^\d{1,6}$/.test(s))return Number(s);
 const low='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ');
 const tens='cero diez veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' ');
 const high='cero cien doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ');
 let n=0,partial=0;
 for(let w of s.split(' ')){
  if(w==='un')w='uno';if(w==='veintiun')w='veintiuno';if(w==='ciento')w='cien';
  if(w==='y')continue;
  if(w==='mil'){n=(partial||1)*1000;partial=0}
  else if(low.includes(w))partial+=low.indexOf(w);
  else if(tens.includes(w))partial+=tens.indexOf(w)*10;
  else if(high.includes(w))partial+=high.indexOf(w)*100;
  else return NaN;
 }
 return n+partial;
}
function matchAnswer(v,a){
 const plain=norm(v), canonical=norm(a);
 if(!plain||!canonical)return false;
 return plain===canonical || (canonical.length>3 && (plain+'s'===canonical || plain===canonical+'s'));
}
function surveyPos(q,v){return q.groups.findIndex(group=>group.some(a=>matchAnswer(v,a)))}
function right(m,v){
 const q=card(m);
 if(m.cat===0)return surveyPos(q,v)!==-1;
 if(m.cat===1)return Math.abs(pesos(v)-q.a)<=q.a*.1;
 return [q.a,...(q.alt||[])].some(a=>matchAnswer(v,a));
}
function respond(m,v,override){
 if(m.phase!=='question')return;
 m.answer=v;
 m.success=override===undefined?right(m,v):override;
 if(!m.success && !m.steal && m.entries.length>1){
  m.phase='pass';m.baseAnswer=v;
  return;
 }
 if(m.success)m.entries[m.player].score+=points(m);
 m.phase='reveal';
}
function steal(m){
 if(m.phase!=='pass')return;
 m.steal=true;m.player=(m.owner+1)%m.entries.length;m.phase='question';m.answer='';
}
function ranking(m){return m.entries.slice().sort((a,b)=>b.score-a.score)}
function finish(p){
 const m=p.match;
 if(m.phase==='end')return;
 m.phase='end';
 const board=p.boards[m.mode],top=ranking(m)[0].score;
 for(const entry of m.entries){
  let rec=board.find(a=>fold(a.name)===fold(entry.name));
  if(!rec){rec={total:0,best:0,won:0,count:0};board.push(rec)}
  Object.assign(rec,entry);
  rec.count++;rec.total+=entry.score;rec.best=Math.max(rec.best,entry.score);
  if(m.mode===2?entry.score>=target(m):entry.score>0 && entry.score===top)rec.won++;
 }
 board.sort((a,b)=>b.total-a.total||b.won-a.won||b.best-a.best);
}
function advance(p){
 const m=p.match;
 if(m.phase!=='reveal')return;
 if(++m.turn===m.max) finish(p);else nextCard(p);
}
if(typeof module!=='undefined')module.exports={initial,createMatch,draw,respond,steal,advance,points,target,selected,pesos,card,right,fold,surveyPos,matchAnswer};

