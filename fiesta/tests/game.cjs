const fs=require('node:fs'),assert=require('node:assert/strict');
global.BANK=JSON.parse(fs.readFileSync(__dirname+'/../web/bank.js','utf8').trim().slice(11,-1));
const E=require('../web/engine.js');
// Simulate a family updating partway through a cycle, or on the last old card.
for(const [category,oldSize] of [[0,100],[1,171],[3,140]]){
 const size=BANK[category].length,key='bank'+category;
 assert.equal(size,oldSize*2);
 for(const played of [1,Math.floor(oldSize/2),oldSize-1,oldSize]){
  const original=E.initial(),seen=new Set();
  for(let j=0;j<played;j++)seen.add(E.draw(original,key,oldSize));
  const updated=JSON.parse(JSON.stringify(original));
  for(let j=played;j<size;j++){
   const index=E.draw(updated,key,size);
   assert(!seen.has(index),key+' repeat after update');
   assert(index>=0&&index<size);
   seen.add(index);
  }
  assert.equal(seen.size,size);
 }
}
console.log('Actualización desde 1.0 sin repetir retos en las categorías ampliadas que conservan su orden.');
// Every product uses the inclusive 15% range, including fractional boundaries.
for(const [index,{a}] of BANK[1].entries()){
 const m={cat:1,index},min=Math.ceil(a*85/100),max=Math.floor(a*115/100);
 assert.deepEqual(E.priceRange(a),[min,max]);
 for(const n of [min-1,min,max,max+1])assert.equal(E.right(m,String(n)),n>=min&&n<=max);
}
for(const movie of BANK[4]){
 assert(movie.genre && movie.emoji.length);
 assert.equal(movie.choices.length,4);
}
for(const mode of [0,1,2]){
 const p=E.initial();p.mode=mode;
 E.createMatch(p,4);
 const m=p.match,index=m.index;
 assert.deepEqual(m.choices,[]);
 for(let guess=1;guess<=2;guess++){
  E.respond(m,'Otra película');
  assert.equal(m.phase,'question');assert.equal(m.movieMisses,guess);
  assert.equal(m.index,index);assert.equal(m.player,0);assert.equal(m.entries[0].score,0);
 }
 const saved=E.restore(JSON.parse(JSON.stringify(p)));
 assert.equal(saved.match.movieMisses,2);
 E.respond(saved.match,E.card(m).a);
 assert.equal(saved.match.entries[0].score,20);
 E.advance(saved);assert.equal(saved.match.movieMisses,0);
 E.respond(m,'Tampoco');
 if(mode!==2){
  assert.equal(m.phase,'pass');E.steal(m);
  assert.equal(m.movieMisses,2);E.respond(m,'Otro intento');
 }
 assert.equal(m.phase,'reveal');assert.equal(m.success,false);
}
const groups=fs.readFileSync(__dirname+'/../data/grupos-famosos.txt','utf8').trim().split(/\r?\n/).map(s=>s.split('|').slice(1));
for(const q of BANK[6]){
 const group=groups.find(names=>names.includes(q.a));
 assert.equal(q.choices.length,4);assert(q.choices.every(name=>group.includes(name)),q.a);
}
// A 1.2 save retains existing profiles, scores and progress, even on a visible question.
{
 const old=E.initial();old.profiles[1].length=6;old.profiles[1][0]={name:'Ana',art:1,color:1,acc:1};
 E.createMatch(old,6);old.match.entries[0].score=30;
 delete old.match.order;old.match.choices=['A','B','C','D'];
 const updated=E.restore(old);
 assert.equal(updated.profiles[1].length,12);
 assert.equal(updated.profiles[1][0].lang,'es');assert.equal(updated.profiles[1][0].name,'Ana');
 assert.equal(updated.match.entries[0].score,30);assert.equal(E.points(updated.match),10);
 assert.equal(updated.match.choices.length,4);
}
console.log('Pista al segundo fallo, grupos de famosos y límites de los 342 precios verificados.');
for(const [cat,cards] of BANK.slice(0,10).entries()){
 const p=E.initial();p.mode=1;p.n[1]=12;p.profiles[1][1].lang='en';
 for(let index=0;index<cards.length;index++){
  E.createMatch(p,cat);const m=p.match;m.index=index;
  assert.equal(E.points(m),20);assert.equal(m.choices.length,0);
  E.toggleOptions(m);const correct=m.choices.findIndex(v=>E.right(m,v));
  assert(correct>=0);assert.equal(m.choices.filter(v=>E.right(m,v)).length,1,'ES '+cat+' '+index);
  E.toggleOptions(m);assert.equal(E.points(m),10);assert.equal(m.choices.length,0);
  E.toggleOptions(m);assert.equal(E.points(m),10);E.respond(m,'');
  E.steal(m);assert(E.english(m));const en=E.card(m);
  assert.equal(en,cards[index].en);assert.equal(E.points(m),cat===0?10:5);
  assert.equal(m.choices.findIndex(v=>E.right(m,v)),correct);
  assert.equal(m.choices.filter(v=>E.right(m,v)).length,1,'EN '+cat+' '+index);
  for(const v of [en.a,...en.alt||[],...(en.groups||[]).flat()])assert(E.right(m,String(v)),en.q+' '+v);
  assert(E.right(m,E.fold(en.a)),en.q+' '+en.a);
  assert.equal(E.selected('option B',m),1);
  E.respond(m,m.choices[correct]);assert.equal(m.entries[1].score,cat===0?10:5);
  E.advance(p);assert(E.english(m));assert.equal(E.points(m),20);assert.equal(m.choices.length,0);
 }
}
for(let game=0;game<10;game++){
 const p=E.initial();p.mode=0;p.n[0]=12;p.rounds[0]=10;
 p.profiles[0].forEach((player,i)=>{player.lang=i%2?'en':'es'});
 E.createMatch(p,game);
 for(let j=0;j<120;j++){
  const m=p.match;
  assert.equal(m.player,j%12);assert.equal(E.english(m),j%2===1);
  if(j%2)E.toggleOptions(m);
  if(game===0)for(const group of E.card(m).groups)E.respond(m,group[0]);
  else E.respond(m,String(E.card(m).a));
  E.advance(p);
 }
 assert.equal(p.match.phase,'end');p.match.entries.forEach((e,i)=>assert.equal(e.score,i%2?110:220));
}
console.log('Los 2,257 retos con respuesta en ambos idiomas y 10 partidas de 12 participantes pasaron las pruebas.');
let tested=0;
for(const [i,pool] of BANK.slice(0,10).entries()){
 const p=E.initial(),seen=new Set();
 assert(pool.length>=60);
 for(let j=0;j<pool.length;j++){
  const index=E.draw(p,'cat'+i,pool.length);
  assert(!seen.has(index));
  seen.add(index);
  let card=pool[index],m={cat:i,index,choices:card.choices||[]};
  assert(E.right(m,card.a),JSON.stringify(card));
  if(i===4||i===6){
   const input=E.fold(card.a);
   assert(input.length<=(i===4?64:32) && E.right(m,input),'Teclado: '+card.a);
  }
  assert(!E.right(m,''),card.q);
  for(const alias of card.alt||[])assert(E.right(m,alias),alias);
  for(const a of (card.choices||[]).slice(1))assert(!E.right(m,a),'ambiguo '+a+' '+card.q);
  for(const v of (card.decoys||[]))assert(!E.right(m,v),v);
  for(const choice of card.groups||[])for(const word of choice)assert(E.right(m,word),word);
  for(let offset=0;offset<m.choices.length;offset++){
   m.choices=m.choices.slice(1).concat(m.choices[0]);
   for(let letter=0;letter<m.choices.length;letter++){
    const name='ABCD'[letter];
    for(const spoken of [name,'la opción '+name,'letra '+name])assert.equal(E.selected(spoken,m),letter,card.q);
   }
  }
  tested++;
 }
 const saved=JSON.parse(JSON.stringify(p));const next=E.draw(saved,'cat'+i,pool.length);
 assert.notEqual(next,p.decks['cat'+i].last);
}
for(let g=0;g<10;g++){
 for(const mode of [0,1,2]){
  const p=E.initial();p.mode=mode;p.n[mode]=mode===2?1:6;p.rounds[mode]=mode===2?20:10;
  for(let trial=0;trial<3;trial++){
   E.createMatch(p,g);
   const m=p.match, seen=new Set();
   for(let j=0;j<m.max;j++){
    assert.equal(m.turn,j);
    assert(!seen.has(m.cat+'.'+m.index));
    seen.add(m.cat+'.'+m.index);
    const isLast=j>=m.max-m.entries.length;
    assert.equal(E.points(m),isLast?40:20);
    if(trial===1&&mode!==2){
     E.respond(m,'');
     assert.equal(m.phase,'pass');E.steal(m);
     assert.equal(m.player,(j+1)%m.entries.length);
     assert.equal(E.points(m),(isLast?2:1)*(g===0?20:10))
    }
    if(g===0&&trial!==2&&!m.steal)for(const group of E.card(m).groups)E.respond(m,group[0]);
    else E.respond(m,trial===2?'':String(E.card(m).a));
    while(m.phase==='pass'){E.steal(m);E.respond(m,'')}
    assert.equal(m.phase,'reveal');
    E.advance(p);
   }
   assert.equal(m.phase,'end');
   for(const entry of m.entries)assert.equal(entry.score,trial===2&&(g!==0||mode===2)?0:(m.rounds+1)*(trial===1&&mode!==2&&g!==0?10:20));
   assert(p.boards[mode].every(r=>r.count===trial+1));
  }
 }
}
for(const [v,n] of [['ciento veintidós pesos',122],['$1,999.00',1999],['mil quinientos dieciséis',1516],['cuesta veintiséis pesos mexicanos',26],['1 120',1120],['quinientos',500],['ochenta y un pesos',81],['one thousand two hundred and sixty-three pesos',1263],['forty Mexican pesos',40]])assert.equal(E.pesos(v),n);
const q={choices:['Verde','Azul','Roja','Blanca']};
for(const [v,n] of [['opción B',1],['la letra c',2],['el inciso A',0],['la blanca',3],['d',3]])assert.equal(E.selected(v,q),n);
console.log('Correctos:',tested,'retos y alias, 90 partidas completas, puntuación, robos, persistencia de mazos, letras e importes en español.');
