'use strict';
const {launch}=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../web/engine.js');
global.BANK=Function(fs.readFileSync(__dirname+'/../web/bank.js','utf8')+'return BANK')();
const names=['Armando','Arlette','César','Leonor','Gaby','Diana','Jesús','Angélica','Rubén','Jesse'];
const roster=p=>p.profiles[1].slice(0,p.n[1]).map(v=>v.name);
function previous(){
 const p=E.initial();delete p.content;p.mode=0;p.n[1]=4;
 p.profiles[1].forEach((v,i)=>v.name='Jugador '+(i+1));
 return p;
}
const clean=E.initial();
assert.equal(clean.mode,1);
assert.deepEqual(roster(clean),names);
assert.equal(clean.profiles[1].length,12);
assert.deepEqual(roster(E.restore(previous())),names);
const old=previous();
old.profiles[1][0].name='Cesar';
old.profiles[1][1].name='Luz';old.profiles[1][1].lang='en';
E.restore(old);
assert.deepEqual(roster(old),['Cesar','Luz',...names.filter(v=>v!=='César')]);
assert.equal(old.profiles[1][1].lang,'en');
old.profiles[1][5].name='Eva';old.n[1]=6;
assert.deepEqual(roster(E.restore(JSON.parse(E.saveState(old)))),roster(old));
for(const cat of [4,10,11,13]){
 const p=previous();E.createMatch(p,cat);
 const m=p.match;m.entries[0].score=45;m.party={marked:[1],guess:2,votes:[2]};
 m.choices=['stale'];m.usedChoices=true;m.movieMisses=2;
 p.decks.bank6={left:[3,4],last:1};E.restore(p);
 assert.equal(m.entries[0].score,45);assert.equal(m.turn,0);assert.equal(m.phase,'question');
 assert.equal(m.movieMisses,0);assert(!m.usedChoices);assert.deepEqual(m.choices,[]);
 assert.deepEqual(m.party.marked,[]);assert.equal(m.party.guess,null);
 assert.deepEqual(p.decks.bank6.left,[3,4]);assert.deepEqual(m.seen[cat],[m.index]);
 assert.equal(p.decks['bank'+cat].left.length,BANK[cat].length-1);
}
for(const q of BANK[9])for(const c of [q,q.en]){
 const w=E.fold(c.a).split(' '),n=w.length,omit=Math.floor(n*.2);
 assert(E.songMatch(w.slice(omit).join(' '),c.a,c.q));
 assert(!E.songMatch(w.slice(omit+1).join(' '),c.a,c.q));
 assert(E.songMatch(c.q+' '+c.a,c.a,c.q));
 assert(!E.songMatch('',c.a,c.q));
 assert.deepEqual(c.choices.filter(o=>E.songMatch(o,c.a,c.q)),[c.a]);
}
assert(E.songMatch('una hermosa estrelIa sobre ti','una bonita estrella sobre mí'));
assert(E.songMatch('a b c d e f g h x x','a b c d e f g h i j'));
assert(!E.songMatch('a b c d e f g x x x','a b c d e f g h i j'));
assert(!E.songMatch('a c b d e','a b c d e'));
assert.equal(BANK[4].length,260);
for(const c of BANK[4]){
 assert(/Taquilla mundial/.test(c.why)&&/million worldwide/.test(c.en.why));
 for(const r of [c,c.en])assert.equal(r.choices.filter(t=>r.a===t).length,1);
}
console.log('Perfiles, migraciones de mazos, 260 películas y margen de las 222 canciones en ambos idiomas verificados.');
(async()=>{
 const {browser,page,errors}=await launch(1280,720);
 const state=code=>page.evaluate(code);
 try{
  assert.deepEqual(await state("p.profiles[1].slice(0,p.n[1]).map(v=>v.name)"),names);
  await state("p.audio=p.motion=false;home();tap('players')");
  await page.screenshot({path:'scratch/roster16.png'});
  await state("tap('n12');tap('edit11');tap('lang1');tap('save');store()");
  await page.reload();
  assert.deepEqual(await state("[p.n[1],p.profiles[1][11].lang]"),[12,'en']);
  await state("p=initial();p.audio=p.motion=false;p.profiles[1][1].lang='en';setup(9);newGame();p.match.index=0;play()");
  const answer=await state("fold(card(p.match).a).split(' ').slice(1).join(' ')");
  await state("tap('write')");await page.keyboard.type(answer);await page.keyboard.press('Enter');
  assert.deepEqual(await state("[p.match.phase,p.match.entries[0].score]"),['reveal',20]);
  await state("tap('advance');p.match.index=0;play();window.SalaTV={speak:(id,lang)=>{window.lang=lang;window.rec=id},cancel:()=>{}};tap('speak')");
  assert.equal(await state('window.lang'),'en-US');
  await state("heard(window.rec,fold(card(p.match).a).split(' ').slice(2).join(' '),'');tap('accept')");
  assert.deepEqual(await state("[p.match.phase,p.match.entries[1].score]"),['reveal',20]);
  await state("p.match=null;setup(4);newGame();p.match.index=0;play()");
  await page.screenshot({path:'scratch/emoji16-start.png'});
  await state("submit('Titanic')");
  assert.match(await state('scene.textContent'),/Óscar.*Taquilla mundial/);
  await page.screenshot({path:'scratch/emoji16-win.png'});
  assert.deepEqual(errors,[]);
  console.log('Diez jugadores, ampliación a doce, idioma guardado, dictado simulado al 80 % y premio en pantalla verificados.');
 }finally{await browser.close()}
})();
