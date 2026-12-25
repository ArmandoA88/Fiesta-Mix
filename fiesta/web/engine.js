'use strict';
const family=typeof module!=='undefined'?require('./family.js'):FAMILY_RULES;
const PRICE_MARGIN=15, MOVIE_HINT_AFTER=2;
const games = [
 ['México|dice','#fa364f','#ff7741','#a91c40','Descubre las cuatro respuestas antes de tres strikes. Después, cada rival tiene un intento para robar todo con una respuesta pendiente.'],
 ['¿Cuánto|cuesta?','#009b71','#04d394','#046059',`Calcula el precio en pesos mexicanos. Puedes pasarte o quedarte corto hasta un ${PRICE_MARGIN} %.`],
 ['Cultura|general','#6c36e8','#a558fa','#452199','Elige la respuesta correcta sobre ciencia, historia, arte, deportes y mucho más.'],
 ['Completa|el refrán','#f47708','#ffb313','#b14c07','Encuentra el final de cada dicho. A ver quién se sabe los refranes de la abuela.'],
 ['Cine con|emojis','#e51d86','#ff58a4','#a9125a','Adivina un éxito de taquilla premiado. Tras dos fallos verás el género para tu último intento.'],
 ['Adivina|el país','#1364e7','#13bbfa','#0f389b','Viaja por el mundo con pistas de lugares, sabores y tradiciones.'],
 ['Adivina al|famoso','#9432c8','#db56fa','#621595','Elige entre cuatro personas de la misma especialidad. Si juegas sin opciones, di o escribe el nombre.'],
 ['Ruleta de|frases','#007c98','#06c6c3','#095075','Gira para elegir de una a tres letras. Tienes dos giros. Adivina la frase completa cuando quieras.'],
 ['Trivia|navideña','#dc1636','#ff525e','#9b0e36','Pon a prueba lo que sabes de posadas, villancicos, películas y tradiciones navideñas.'],
 ['Completa|la canción','#ce2771','#fa5965','#9f1751','Canta o escribe de 5 a 10 palabras. Con 80 % de coincidencia basta. Se aceptan palabras parecidas.'],
 ['¿Quién es más|probable?','#2f4ac9','#518efc','#252794','A la cuenta de tres, señalen a quien más se parezca a la situación. Marquen a quien reciba más votos.'],
 ['Excusas|ridículas','#d14b13','#ff9930','#ae3210','Todos inventan una excusa en voz alta para salir del apuro. Voten por la más divertida, sin votar por ustedes.'],
 ['¿Qué|prefieres?','#7332c5','#b768fc','#4a2087','Pasen el control y elijan entre dos situaciones incómodas. Suma la mayoría. Si empatan, todos ganan.'],
 ['Confesiones|familiares','#02806b','#08bb95','#075757','Adivina quién lo ha hecho. Quienes quieran contarlo levantan la mano. Pueden pasar sin dar explicaciones.'],
 ['Modo|mixto','#592ad7','#d445e1','#451599','Combina los catorce juegos. En los retos de grupo participa toda la familia.']
];
const gameNamesEN=['Mexico Says','Guess the Price','General Knowledge','Finish the Saying','Emoji Movies','Guess the Country','Guess the Celebrity','Phrase Spinner','Christmas Trivia','Finish the Song','Who Is Most Likely?','Ridiculous Excuses','Would You Rather?','Family Confessions','Mixed Mode'];
const countsForPlay=Array.from({length:11},(_,i)=>i+2);
const modes=['Equipos','Individual','Cooperativo'];
const animal=['Tigre','Ajolote','Dragón','Panda','Zorro','Rana','Gato','Pollito','Mono'];
const colors=['#ffb029','#ff599f','#2bdaca','#9c7af9','#3c9fff','#96df32','#f25e47','#f4de30','#bc6eff'];
const prizes = ['Sin accesorio','Corona','Gorra','Moño','Fiesta','Sombrero'];
function initial(){
 const crews=['Tigres','Ajolotes','Dragones','Pandas','Zorros','Ranas','Gatos','Pollitos','Monos','Leones','Lobos','Águilas'];
 return {edition:14,content:16,mode:1,n:[3,family.players.length,1],rounds:[3,3,10],profiles:[crews,crews.map((_,i)=>family.players[i]||'Jugador '+(i+1)),['Familia']].map((names,m)=>names.map((name,i)=>({name,art:m===2?4:i%9,color:m===2?6:i%9,acc:0,lang:'es'}))),
  audio:true,motion:true,voice:true,boards:[[],[],[]],decks:{},match:null};
}
const fold=s=>String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const norm=s=>fold(s).replace(/^(?:la respuesta es |creo que es |es |opcion |mi respuesta es |the answer is |my answer is |i think it is |it is )/,'').replace(/^(?:los|las|el|la|una|un|unos|unas|the|an|a) /,'');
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
const songBooks=['Todas','Populares','Navideñas','Coros'];
function songIds(book){
 return BANK[9].map((q,i)=>i).filter(i=>!book||(book===3?BANK[9][i].chorus:BANK[9][i].kind===(book===1?'M':'N')));
}
function createMatch(p,g){
 const mode=p.mode, entries=p.profiles[mode].slice(0,p.n[mode]).map(person=>({...person,score:0}));
 const rounds=p.rounds[mode];
 p.match={mode,entries,rounds,g,book:g===9?p.book||0:0,turn:0,max:rounds*(groupRound(g)?1:entries.length),phase:'question',seen:{}};
 nextCard(p);
}
function english(m){
 if(!m||!m.entries)return false;
 const person=m.entries[m.phase==='pass'?nextPlayer(m):m.player];
 return !!person && person.lang==='en';
}
function card(m){
 const q=BANK[m.cat][m.index];
 return english(m)?q.en:q;
}
function choiceList(m){
 const q=card(m);
 const list=m.cat===0?[q.groups[m.group][0],...q.decoys]:q.choices;
 return m.order.map(i=>list[i]);
}
function toggleOptions(m){
 if(m.phase!=='question'||m.cat>=10)return;
 if(m.choices.length)m.choices=[];
 else {m.choices=choiceList(m);m.usedChoices=true}
}
function resetChoices(m){
 m.choices=[];m.usedChoices=false;
 m.group=Math.floor(Math.random()*4);
 m.order=shuffle([0,1,2,3]);
}
function upgradePlayers(p,defaults){
 const individuals=p.profiles[1],taken=new Set();
 const vacancies=[];
 for(const [i,person] of individuals.entries()){
  if(person.name==='Jugador '+(i+1))vacancies.push(i);
  else taken.add(fold(person.name));
 }
 const untouched=vacancies.length===individuals.length;
 let count=p.n[1];
 for(const name of family.players){
  if(taken.has(fold(name))||!vacancies.length)continue;
  const i=vacancies.shift();
  individuals[i].name=name;count=Math.max(count,i+1);
 }
 p.n[1]=Math.min(count,individuals.length);
 if(untouched&&p.mode===0&&!p.match&&p.n[0]===3&&p.profiles[0].every((v,i)=>v.name===defaults.profiles[0][i].name))p.mode=1;
}
function refreshCards(p){
 const m=p.match,replaced=[4,10,11,13];
 for(const cat of replaced){
  delete p.decks['bank'+cat];
  if(m&&m.seen)delete m.seen[cat];
 }
 if(!m||m.phase==='end'||!replaced.includes(m.cat))return;
 // Old choices, ballots and guesses must never apply to a different prompt.
 if(m.phase==='reveal'){advance(p);return}
 m.index=draw(p,'bank'+m.cat,BANK[m.cat].length);
 m.seen[m.cat]=[m.index];m.phase='question';m.movieMisses=0;
 m.steal=false;m.player=m.owner;m.party=freshParty();m.success=false;
 m.answer=m.baseAnswer='';resetChoices(m);
}
function restore(p){
 const defaults=initial();
 p.profiles=defaults.profiles.map((list,k)=>{
  const saved=p.profiles&&p.profiles[k]||[];
  return list.map((person,i)=>{
   if(saved[i])return {...person,...saved[i]};
   if(k===1&&p.content!==16)person.name='Jugador '+(i+1);
   if(saved.some(a=>fold(a.name)===fold(person.name)))person.name='Perfil '+(i+1);
   return person;
  });
 });
 delete p.famousChoices;
 p.decks=p.decks||{};
 const m=p.match;
 if(m&&!m.seen)m.seen={};
 if(p.edition!==14){
  p.edition=14;p.decks=p.decks||{};delete p.decks.bank7;delete p.decks.mix;
  if(m){
   if(m.g===9)m.g=14;
   if(m.seen)delete m.seen[7];
   if(m.cat===7&&m.phase!=='end'){
    m.seen=m.seen||{};
    // A revealed case has already been scored. Preserve only unplayed turns.
    if(m.phase==='reveal')advance(p);else nextCard(p);
   }
  }
 }
 if(p.content!==16){
  upgradePlayers(p,defaults);
  p.content=16;
  refreshCards(p);
 }
 if(m && !m.order&&m.phase!=='end'){
  // Keep existing scores. A list already visible before the update is worth base points.
  const visible=!!(m.choices&&m.choices.length);
  for(const entry of m.entries||[])entry.lang='es';
  m.movieMisses=m.movieMisses||0;
  delete m.famousChoices;delete m.suggestions;
  resetChoices(m);
  if(visible){m.usedChoices=true;m.choices=choiceList(m)}
 }
 // 1.4 saves had no partial board. A completed question was already scored.
 if(m&&m.cat===0&&!m.survey&&m.phase!=='end'){
  if(m.phase==='reveal')advance(p);
  else{
   m.survey=newSurvey();
   if(m.phase==='pass'||m.steal)m.survey.strikes=3;
  }
 }
 return p;
}
function nextCard(p){
 const m=p.match;
 m.cat=m.g===14?draw(p,'mix',BANK.length):m.g;
 const seen=m.seen[m.cat]||(m.seen[m.cat]=[]);
 const subset=m.cat===9&&m.book?songIds(m.book):null;
 const count=subset?subset.length:BANK[m.cat].length;
 if(seen.length>=count)seen.length=0;
 const id=draw(p,subset?'songs'+m.book:'bank'+m.cat,count,seen);
 m.index=subset?subset[id]:id;
 seen.push(id);
 m.steal=false;
 m.owner=m.turn%m.entries.length;
 m.player=m.owner;
 m.phase='question';
 m.movieMisses=0;
 m.survey=m.cat===0?newSurvey():null;
 m.spins=2;m.picks=0;m.picked='';m.wedge=-1;m.party=freshParty();
 resetChoices(m);
 m.answer='';m.baseAnswer='';m.success=false;
}
const letters='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const keyLetter=c=>c==='Ñ'?'Ñ':c.normalize('NFD')[0];
function masked(m){
 return [...card(m).a.toUpperCase()].map(c=>{
  const k=keyLetter(c);
  return !letters.includes(k)||m.picked.includes(k)?c:'▢';
 }).join('');
}
function spin(m,random=Math.random){
 if(m.cat!==7||m.phase!=='question'||m.picks||!m.spins||!masked(m).includes('▢'))return;
 m.spins--;m.wedge=Math.floor(random()*6);m.picks=m.wedge%3+1;
}
function pick(m,c){
 if(m.cat!==7||m.phase!=='question'||!m.picks||c.length!==1||!letters.includes(c)||m.picked.includes(c))return;
 m.picked+=c;m.picks--;
 return [...card(m).a.toUpperCase()].filter(x=>keyLetter(x)===c).length;
}
function freshParty(){
 return {stage:'intro',marked:[],guess:null,votes:[],winners:[],tally:[],skipped:false};
}
// Never persist the guess or the volunteers in a confession round.
function saveState(p){
 return JSON.stringify(p,(k,v)=>k==='party'&&p.match.cat===13?{...freshParty(),winners:v.winners,skipped:v.skipped}:v);
}
function groupRound(id){return id>=10&&id<=12}
function partyStep(m,action,i){
 if(m.phase!=='question'||m.cat<10)return;
 const r=m.party,n=m.entries.length;
 const end=(winners)=>{
  r.winners=winners;m.success=!!winners.length;
  m.player=m.owner;
  for(const j of winners)m.entries[j].score+=points(m);
  r.marked=[];r.guess=null;r.votes=[];m.phase='reveal';
 };
 if(action==='skip'){r.skipped=true;end([]);return}
 if(m.cat===12){
  if(action!=='vote'||![0,1].includes(i))return;
  r.votes.push(i);
  if(r.votes.length<n){m.player=(m.owner+r.votes.length)%n;return}
  const b=r.votes.reduce((s,x)=>s+x,0);
  r.tally=[n-b,b];
  end(r.votes.flatMap((v,j)=>r.tally[v]>=r.tally[1-v]?[(m.owner+j)%n]:[]));return;
 }
 if(action==='ready'&&r.stage==='intro'&&m.cat!==13){r.stage='mark';return}
 if(action==='person'&&Number.isInteger(i)&&i>=0&&i<n){
  if(m.cat===13&&r.stage==='intro'){r.guess=i;r.stage='mark';return}
  if(r.stage==='mark')r.marked=r.marked.includes(i)?r.marked.filter(v=>v!==i):r.marked.concat(i);
  return;
 }
 if(action==='nobody'&&m.cat===13){
  if(r.stage==='intro'){r.guess=-1;r.stage='mark'}
  else end(r.guess===-1?[m.owner]:[]);
  return;
 }
 if(action==='done'&&r.stage==='mark'&&r.marked.length){
  end(m.cat===13?(r.marked.includes(r.guess)?[m.owner]:[]):r.marked);
 }
}
function last(m){return m.turn>=m.max-(groupRound(m.g)?1:m.entries.length)}
function points(m,stealing=m.steal){return (last(m)?2:1)*(stealing&&m.cat!==0?5:10)*(m.usedChoices?1:2)}
function target(m){return Math.ceil((m.max+1)*.6)*10}
function selected(v,m){
 let text=norm(v).replace(/^(?:opcion|inciso|letra|respuesta|option|letter|answer) /,'');
 const codes=[['a','ah','primera','first','ay'],['b','be','ve','segunda','second','bee'],['c','ce','se','tercera','third','see'],['d','de','cuarta','fourth','dee']];
 // "Bee" and "second" can be actual answers. A single letter always selects its button.
 let pos=text.length>1?m.choices.findIndex(s=>norm(s)===text):-1;
 if(pos===-1)pos=codes.findIndex(group=>group.includes(text));
 if(pos===-1)pos=m.choices.findIndex(s=>norm(s)===text);
 if(pos>=m.choices.length) pos=-1;
 return pos;
}
function pesos(value){
 const s=fold(String(value).replace(/[.,]00(?:\s*(?:mxn|pesos?))?$/i,'').replace(/(\d)[,. ](?=\d{3}(?:\D|$))/g,'$1')).replace(/^(?:cuesta |son |vale |unos |serian |creo que cuesta |creo que |it costs |it is |about )/,'').replace(/ (?:mexican )?(pesos|peso|mxn)( mexicanos)?( con .*)?$/,'').trim();
 if(/^\d{1,6}$/.test(s))return Number(s);
 const low='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ');
 const tens='cero diez veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' ');
 const high='cero cien doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ');
 const englishLow='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
 const englishTens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
 let n=0,partial=0;
 for(let w of s.split(' ')){
  if(w==='un')w='uno';if(w==='veintiun')w='veintiuno';if(w==='ciento')w='cien';
  if(w==='y'||w==='and')continue;
  if(w==='hundred')partial=(partial||1)*100;
  else if(englishLow.includes(w))partial+=englishLow.indexOf(w);
  else if(englishTens.includes(w))partial+=englishTens.indexOf(w)*10;
  else if(w==='mil'||w==='thousand'){n=(partial||1)*1000;partial=0}
  else if(low.includes(w))partial+=low.indexOf(w);
  else if(tens.includes(w))partial+=tens.indexOf(w)*10;
  else if(high.includes(w))partial+=high.indexOf(w)*100;
  else return NaN;
 }
 return n+partial;
}
// Word-level edit distance keeps repeated words and their order significant.
// The same routine with characters handles small spelling and dictation errors.
function edits(a,b,same){
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const row=[i];
  for(let j=1;j<=b.length;j++)
   row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(same(a[i-1],b[j-1])?0:1));
  prev=row;
 }
 return prev[b.length];
}
const related=new Map();
for(const words of family.synonyms){
 const group=words.split(' ');
 for(const word of group)related.set(word,new Set([...(related.get(word)||[]),...group]));
}
function sameWord(a,b){
 if(a===b||(related.has(a)&&related.get(a).has(b)))return true;
 const len=Math.max(a.length,b.length);
 if(len<5||Math.abs(a.length-b.length)*5>len)return false;
 return edits(a,b,(x,y)=>x===y)*5<=len;
}
function songMatch(value,answer,cue=''){
 let guess=fold(value);
 const expected=fold(answer);
 if(!guess||!expected)return false;
 if(guess===expected)return true;
 const start=fold(cue);
 if(start&&guess.startsWith(start+' '))guess=guess.slice(start.length+1);
 guess=guess.replace(/^(?:la respuesta es|mi respuesta es|the answer is|my answer is) /,'');
 const a=guess.split(' '),b=expected.split(' '),size=Math.max(a.length,b.length);
 return Math.abs(a.length-b.length)*5<=size&&edits(a,b,sameWord)*5<=size;
}
function matchAnswer(v,a){
 const plain=norm(v), canonical=norm(a);
 if(!plain||!canonical)return false;
 return plain===canonical || plain.replace(/ /g,'')===canonical.replace(/ /g,'') || (canonical.length>3 && (plain+'s'===canonical || plain===canonical+'s'));
}
function surveyPos(q,v){return q.groups.findIndex(group=>group.some(a=>matchAnswer(v,a)))}
function newSurvey(){
 return {found:[],strikes:0,feedback:'',result:''};
}
function nextPlayer(m){return (m.player+1)%m.entries.length}
function surveyAnswer(m,v){
 const s=m.survey,id=surveyPos(card(m),v),passed=!v.trim(),repeat=s.found.includes(id);
 if(id>=0&&!repeat){
  s.found.push(id);
  s.feedback='hit';
  if(!m.steal&&s.found.length<4){
   const remaining=[0,1,2,3].filter(i=>!s.found.includes(i));
   m.group=remaining[Math.floor(Math.random()*remaining.length)];
   m.order=shuffle([0,1,2,3]);
   if(m.choices.length)m.choices=choiceList(m);
   return;
  }
  s.result=m.steal?'stolen':'complete';
  m.success=true;
 }else{
  s.feedback=passed?'passed':repeat?'repeat':'miss';
  if(!m.steal&&!passed){
   if(repeat)return;
   if(++s.strikes<3)return;
  }
  // Each opponent gets exactly one attempt. Returning to the owner ends the board.
  if(nextPlayer(m)!==m.owner){m.phase='pass';return}
  s.result=m.entries.length===1?'lost':'held';
  m.player=m.owner;m.steal=false;
 }
 m.phase='reveal';
 if(s.result!=='lost')m.entries[m.player].score+=points(m);
}
function priceRange(price){
 // The keyboard accepts whole pesos. Round the tolerance inward at both ends.
 const delta=Math.floor(price*PRICE_MARGIN/100);
 return [price-delta,price+delta];
}
function right(m,v){
 const q=card(m);
 if(m.cat===9)return songMatch(v,q.a,q.q);
 if(m.cat===0){
  const id=surveyPos(q,v);
  return id>=0&&(!m.survey||!m.survey.found.includes(id));
 }
 if(m.cat===1){
  const n=pesos(v),[min,max]=priceRange(q.a);
  return n>=min && n<=max;
 }
 return [q.a,...(q.alt||[])].some(a=>matchAnswer(v,a));
}
function respond(m,v,override){
 if(m.phase!=='question'||m.cat>=10)return;
 m.answer=v=String(v);
 if(m.cat===0)return surveyAnswer(m,v);
 m.success=override===undefined?right(m,v):override;
 if(m.cat===4 && !m.success && !m.steal && v.trim() && m.movieMisses<MOVIE_HINT_AFTER){
  m.movieMisses++;
  return;
 }
 if(!m.success && override===undefined && !m.steal && m.entries.length>1){
  m.phase='pass';m.baseAnswer=v;
  return;
 }
 if(m.success)m.entries[m.player].score+=points(m);
 m.phase='reveal';
}
function steal(m){
 if(m.phase!=='pass')return;
 m.steal=true;m.player=nextPlayer(m);m.phase='question';m.answer='';
 if(m.cat===0)m.survey.feedback='';
 if(m.choices.length)m.choices=choiceList(m);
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
if(typeof module!=='undefined')module.exports={songIds,spin,pick,masked,last,partyStep,saveState,groupRound,initial,english,toggleOptions,restore,createMatch,draw,respond,steal,advance,points,target,selected,pesos,priceRange,card,right,fold,surveyPos,matchAnswer,songMatch,sameWord};

