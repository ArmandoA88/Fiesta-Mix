'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../web/engine.js');
const {launch}=require('./browser.cjs');
global.BANK=JSON.parse(fs.readFileSync(__dirname+'/../web/bank.js','utf8').trim().slice(11,-1));
function match(n=3,owner=0,last=false){
 const p=E.initial();p.mode=n===1?2:1;p.n[p.mode]=n;
 p.profiles[p.mode].forEach((person,i)=>person.lang=i%2?'en':'es');
 E.createMatch(p,0);
 const m=p.match;m.owner=m.player=owner;m.turn=(last?m.max-n:0)+owner;m.index=0;
 return p;
}
const sum=m=>m.entries.reduce((s,row)=>s+row.score,0);
const reload=p=>E.restore(JSON.parse(E.saveState(p)));
for(const language of ['es','en'])for(let i=0;i<BANK[0].length;i++){
 const p=match(),m=p.match;m.index=i;m.entries[0].lang=language;
 E.toggleOptions(m);
 for(let j=0;j<4;j++){
  assert.equal(sum(m),0);assert.equal(m.phase,'question');
  assert.equal(m.choices.length,4);
  const answers=m.choices.filter(v=>E.right(m,v));
  assert.equal(answers.length,1);
  const group=E.surveyPos(E.card(m),answers[0]);
  const alias=E.card(m).groups[group].slice(-1)[0];
  E.respond(m,alias);assert.equal(m.survey.found.length,j+1);
  assert(!E.right(m,answers[0]));
  if(j!==3){
   E.respond(m,answers[0]);assert.equal(m.survey.feedback,'repeat');
   assert.equal(m.survey.strikes,0);assert.equal(m.survey.found.length,j+1);
  }
 }
 assert.equal(m.phase,'reveal');assert.equal(m.survey.result,'complete');
 assert.equal(m.entries[0].score,10);E.respond(m,'');assert.equal(sum(m),10);
}
for(let n=2;n<=12;n++)for(let owner=0;owner<n;owner++)for(let win=0;win<n;win++){
 const last=(owner+win)%2===0,visible=win%3===2;
 let p=match(n,owner,last),m=p.match;
 if(visible){E.toggleOptions(m);E.toggleOptions(m)}
 const value=(visible?10:20)*(last?2:1);
 const turn=m.turn;
 E.respond(m,E.card(m).groups[1][0]);E.respond(m,'xxx');
 E.respond(m,E.card(m).groups[2][0]);E.respond(m,'yyy');
 assert.equal(m.survey.strikes,2);assert.equal(m.phase,'question');
 p=reload(p);m=p.match;E.respond(m,'zzz');
 assert.equal(m.survey.strikes,3);
 for(let step=1;step<n;step++){
  const j=(owner+step)%n;
  assert.equal(m.phase,'pass');assert.equal(sum(m),0);assert.equal(E.english(m),!!(j%2));
  p=reload(p);m=p.match;E.steal(m);assert.equal(m.player,j);
  assert.equal(m.phase,'question');assert.deepEqual(m.survey.found,[1,2]);
  assert.equal(E.points(m),value);assert.equal(m.turn,turn);
  if(step===win){E.respond(m,E.card(m).groups[3][0]);break}
  E.respond(m,step%3===1?'not on the board':step%3===2?E.card(m).groups[1][0]:'');
 }
 assert.equal(m.phase,'reveal');assert.equal(m.survey.result,win?'stolen':'held');
 assert.equal(m.player,(owner+win)%n);assert.equal(m.entries[m.player].score,value);
 E.steal(m);E.respond(m,'anything');assert.equal(sum(m),value);
 p=reload(p);m=p.match;assert.equal(m.entries[(owner+win)%n].score,value);
 E.advance(p);assert.equal(m.turn,turn+1);
 if(m.phase!=='end'){
  assert.equal(m.player,(owner+1)%n);assert.equal(m.owner,m.player);
  assert.equal(m.survey.strikes,0);assert(!m.survey.found.length);assert.equal(m.usedChoices,false);
 }
}
{
 const p=match(1);const m=p.match;
 E.respond(m,'Tortillas');E.respond(m,'a miss');E.respond(m,'a miss');E.respond(m,'a miss');
 assert.equal(m.survey.result,'lost');assert.equal(sum(m),0);assert.equal(m.phase,'reveal');
}
{
 const p=match(2);const m=p.match;delete m.survey;
 assert.deepEqual(reload(p).match.survey.found,[]);
 m.phase='pass';assert.equal(reload(p).match.survey.strikes,3);
 m.phase='reveal';m.entries[0].score=20;
 const resumed=reload(p);assert.equal(resumed.match.turn,1);assert.equal(sum(resumed.match),20);
}
console.log('200 tableros en ambos idiomas y todas las posiciones de robo para 2–12 perfiles verificadas.');
(async()=>{
 const {browser,page,errors}=await launch(1280,720);
 const run=code=>page.evaluate(code);
 const shot=async name=>{
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await page.screenshot({path:'scratch/mx15-'+name+'.png'});
 };
 const press=async key=>page.keyboard.press(key);
 try{
  await run("p=initial();p.audio=p.motion=false;p.mode=1;p.n[1]=4;['María','Robert','Claudia','Diego'].forEach((name,i)=>p.profiles[1][i].name=name);p.profiles[1][1].lang='en';p.decks.bank0={length:200,left:[1,0],last:-1};setup(0);store()");
  await shot('setup');await press('Enter');await shot('start');
  assert.equal(await run("scene.querySelectorAll('.surveyBoard .correct').length"),0);
  assert.equal(await run("scene.textContent.includes('Tortillas')"),false);
  await run("tap('write')");await page.keyboard.type('Tortillas');await press('Enter');
  await run("window.SalaTV={speak:(id,lang)=>{window.id=id;window.lang=lang},cancel:()=>{}};tap('speak');heard(window.id,'limón','');tap('accept');submit('Limones')");
  assert.equal(await run("p.match.survey.feedback"),'repeat');
  await run("submit('Jugo');submit('Coco');store()");
  await page.reload();await press('Enter');
  assert.deepEqual(await run("p.match.survey.found"),[0,2]);
  assert.equal(await run("scene.querySelectorAll('.struck').length"),2);
  assert.equal(await run("scene.querySelectorAll('.empty-slot.correct').length"),2);
  await shot('progress');await run("submit('Otra')");
  assert.equal(await run("focusId"),'steal');await shot('pass');
  await press('Enter');await shot('steal');
  assert.match(await run("scene.textContent"),/Limes/);
  assert.doesNotMatch(await run("scene.textContent"),/Meat|Salsa/);
  await run("submit('Limes')");await press('Enter');assert.equal(await run('p.match.player'),2);
  await run("submit('pastor')");assert.equal(await run('p.match.entries[2].score'),20);await shot('won');
  await press('Enter');assert.equal(await run('p.match.owner'),1);
  await run("tap('options');tap('answer'+p.match.choices.findIndex(a=>right(p.match,a)))");
  await shot('choices');assert.equal(await run("p.match.survey.found.length"),1);
  await run("tap('skip');for(let k=0;k<3;k++){tap('steal');tap('skip')}");
  assert.equal(await run('p.match.survey.result'),'held');assert.equal(await run('p.match.entries[1].score'),10);await shot('held');
  await run("p.match=null;p.n[1]=12;setup(14);p.decks.mix={length:14,left:[3,0],last:-1};newGame();for(let j=0;j<3;j++)submit('fallo');for(let j=1;j<12;j++){tap('steal');submit('fallo')}");
  assert.equal(await run('p.match.entries[0].score'),20);assert.equal(await run('p.match.phase'),'reveal');
  await run("tap('advance')");assert.equal(await run('p.match.cat'),3);assert.equal(await run('p.match.player'),1);
  assert.deepEqual(errors,[]);console.log('Teclado, voz simulada, pausa, opciones, robo bilingüe, vuelta completa y modo mixto verificados.');
 }finally{await browser.close()}
})();
