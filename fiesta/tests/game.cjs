const fs=require('node:fs'),assert=require('node:assert/strict');
global.BANK=JSON.parse(fs.readFileSync(__dirname+'/../web/bank.js','utf8').trim().slice(11,-1));
const E=require('../web/engine.js');
// Simulate a family updating partway through a cycle, or on the last old card.
for(const [category,oldSize] of [[0,100],[1,171],[3,140],[4,130]]){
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
console.log('Actualización desde 1.0 sin repetir retos en las cuatro categorías ampliadas.');
let tested=0;
for(const [i,pool] of BANK.entries()){
 const p=E.initial(),seen=new Set();
 assert(pool.length>=60);
 for(let j=0;j<pool.length;j++){
  const index=E.draw(p,'cat'+i,pool.length);
  assert(!seen.has(index));
  seen.add(index);
  let card=pool[index],m={cat:i,index,choices:card.choices||[]};
  assert(E.right(m,card.a),JSON.stringify(card));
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
    assert.equal(E.points(m),isLast?20:10);
    if(trial===1&&mode!==2){
     E.respond(m,'');
     assert.equal(m.phase,'pass');E.steal(m);
     assert.equal(m.player,(j+1)%m.entries.length);
     assert.equal(E.points(m),isLast?10:5)
    }
    E.respond(m,trial===2?'':String(E.card(m).a));
    if(m.phase==='pass'){E.steal(m);E.respond(m,'')}
    assert.equal(m.phase,'reveal');
    E.advance(p);
   }
   assert.equal(m.phase,'end');
   for(const entry of m.entries)assert.equal(entry.score,trial===2?0:(m.rounds+1)*(trial===1&&mode!==2?5:10));
   assert(p.boards[mode].every(r=>r.count===trial+1));
  }
 }
}
for(const [v,n] of [['ciento veintidós pesos',122],['$1,999.00',1999],['mil quinientos dieciséis',1516],['cuesta veintiséis pesos mexicanos',26],['1 120',1120],['quinientos',500],['ochenta y un pesos',81]])assert.equal(E.pesos(v),n);
const q={choices:['Verde','Azul','Roja','Blanca']};
for(const [v,n] of [['opción B',1],['la letra c',2],['el inciso A',0],['la blanca',3],['d',3]])assert.equal(E.selected(v,q),n);
console.log('Correctos:',tested,'retos y alias, 90 partidas completas, puntuación, robos, persistencia de mazos, letras e importes en español.');
