'use strict';
const {launch}=require('./browser.cjs'),assert=require('node:assert/strict');
const E=require('../web/engine.js'),fs=require('node:fs');
global.BANK=Function(fs.readFileSync(__dirname+'/../web/bank.js','utf8')+'return BANK')();
assert.equal(BANK.length,14);
for(const id of [7,9,10,11,12,13]){
 const cards=BANK[id];assert(cards.length>=200);
 for(const side of [q=>q,q=>q.en]){
  const rows=cards.map(side);
  assert.equal(new Set(rows.map(r=>E.fold(id===7?r.a:r.q+' '+(r.b||'')))).size,rows.length);
  if(id===9)rows.forEach(r=>assert(r.a.split(' ').length>=5&&r.a.split(' ').length<=10));
 }
}
{
 const p=E.initial();E.createMatch(p,7);
 const m=p.match;m.index=0;
 assert.equal(E.masked(m),'▢▢▢▢▢ ▢▢ ▢▢▢▢▢▢');
 E.spin(m,()=>.4);assert.equal(m.picks,3);assert.equal(E.pick(m,'A'),3);
 E.pick(m,'A');assert.equal(m.picks,2);E.pick(m,'Ñ');E.pick(m,'T');
 assert.equal(E.masked(m),'TA▢▢▢ A▢ ▢A▢T▢▢');
 E.spin(m,()=>0);E.pick(m,'C');E.spin(m);assert.equal(m.spins,0);assert.equal(m.picks,0);
 E.toggleOptions(m);assert.equal(E.points(m),10);E.respond(m,E.card(m).a);E.advance(p);assert.equal(m.spins,2);
 delete p.edition;m.g=9;m.entries[0].score=80;m.cat=7;p.decks.mix={length:9,left:[5]};
 E.restore(p);assert.equal(m.g,14);assert.equal(m.entries[0].score,80);assert.equal(m.picked,'');assert.equal(m.order.length,4);
}
{
 const p=E.initial();E.createMatch(p,7);delete p.edition;
 p.match.phase='reveal';p.match.entries[0].score=20;E.restore(p);
 assert.equal(p.match.turn,1);assert.equal(p.match.entries[0].score,20);assert.equal(p.match.phase,'question');
}
for(let size=1;size<=12;size++)for(const game of [10,11,12,13,14]){
 const p=E.initial();p.mode=size===1?2:1;p.n[p.mode]=size;p.rounds[p.mode]=game===14?14:2;
 E.createMatch(p,game);const m=p.match,seen=new Set();
 while(m.phase==='question'){
  seen.add(m.cat);const owner=m.owner,before=m.entries[owner].score,pts=E.points(m);
  if(m.cat===12){
   for(let j=0;j<size;j++){assert.equal(m.player,(owner+j)%size);E.partyStep(m,'vote',j%2)}
   assert.deepEqual(m.party.tally,[Math.ceil(size/2),Math.floor(size/2)]);
   assert.equal(m.party.winners.length,size%2?Math.ceil(size/2):size);
  }else if(m.cat>=10){
   if(m.cat===13)E.partyStep(m,'person',owner);else E.partyStep(m,'ready');
   E.partyStep(m,'person',owner);E.partyStep(m,'done');
  }else if(m.cat===0){for(const group of E.card(m).groups)E.respond(m,group[0])}
  else E.respond(m,E.card(m).a);
  assert.equal(m.phase,'reveal');assert.equal(m.entries[owner].score,before+pts);
  E.partyStep(m,'done');assert.equal(m.entries[owner].score,before+pts);E.advance(p);
 }
 assert.equal(m.phase,'end');if(game===14)assert.equal(seen.size,14);
}
(async()=>{
 const {browser,page,errors}=await launch(1280,720);
 const state=c=>page.evaluate(c);
 async function shot(name){
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await page.screenshot({path:'scratch/'+name+'.png'});
 }
 const start=async(id,idx=0)=>state("p.match=null;setup("+id+");newGame();p.match.index="+idx+";play()");
 try{
  await state("p=initial();p.audio=p.motion=false;p.mode=1;p.n[1]=12;p.profiles[1][1].lang='en';store();home()");
  await start(7,19);assert.equal(await state('focusId'),'spin');
  await state("tap('spin');store()");let count=await state('p.match.picks');
  await page.reload();await page.keyboard.press('Enter');
  assert.equal(await state('p.match.picks'),count);await state("tap('spin')");
  assert.equal(await state('popup'),'letters');await shot('letters14');
  await state("tap('pickA');if(popup)close();play()");await shot('wheel14');
  await state("tap('options');tap('skip');tap('steal')");assert.equal(await state('points(p.match)'),5);
  assert.equal(await state("card(p.match).q"),'Food and cooking');
  for(const book of [1,2,3,0]){
   await state("p.match=null;setup(9);pad('ArrowLeft');pad('ArrowLeft');");
   assert.equal(await state('focusId'),'book');
   await page.keyboard.press('Enter');assert.equal(await state('popup'),'book');
   if(book===3)await shot('books14');
   await state("tap('songBook"+book+"')");
   if(book===2)await shot('songSetup14');
   await page.keyboard.press('Enter');assert.equal(await state('p.match.book'),book);
   assert(E.songIds(book).includes(await state('p.match.index')));
  }
  await start(9,0);await shot('song14');await state("tap('sung');back();");
  assert.equal(await state('popup'),'judge');await page.reload();await page.keyboard.press('Enter');
  assert.equal(await state('popup'),'judge');await state("tap('songYes')");
  assert.equal(await state('p.match.entries[0].score'),20);
  await start(10);await state("tap('ready')");await page.waitForFunction(()=>p.match.party.stage==='mark');
  await state("tap('person0');tap('person11')");await shot('probable14');await state("tap('done')");
  assert.deepEqual(await state('p.match.party.winners'),[0,11]);
  await start(11,2);await shot('excuses14');await state("tap('ready');tap('person3');tap('person3');tap('done')");
  assert.equal(await state('p.match.phase'),'question');await state("tap('person7');tap('done')");
  assert.equal(await state('p.match.entries[7].score'),20);
  await start(12,3);await state("tap('vote1')");assert(await state('english(p.match)'));
  await shot('prefer14');await state("for(let i=1;i<12;i++)tap('vote'+(1-i%2))");
  assert.deepEqual(await state('p.match.party.tally'),[6,6]);await shot('votes14');
  await start(13,1);await state("tap('person7');tap('person2');tap('person7')");await shot('confess14');
  assert.equal(await state('JSON.parse(localStorage.getItem(storageKey)).match.party.guess'),null);
  assert.deepEqual(await state('JSON.parse(localStorage.getItem(storageKey)).match.party.marked'),[]);
  await state("tap('done');tap('advance');tap('nobody');tap('nobody');tap('advance');tap('partySkip')");
  assert.deepEqual(await state('p.match.entries.slice(0,3).map(x=>x.score)'),[20,20,0]);
  await page.addStyleTag({content:'.focus:after{display:none}'}); // Measure content without the outer focus ring.
  const checks=await page.evaluate(()=>{
   const issues=[];let viewed=0;
   p.profiles[1].forEach((e,i)=>{e.name='M'.repeat(10)+String(i).padStart(2,'0')});
   for(const g of [10,11,12,13]){
    p.match=null;setup(g);newGame();const m=p.match;
    m.party.stage='mark';m.party.marked=[0,1,10,11];
    for(const lang of ['es','en']){
     m.entries[0].lang=lang;
     for(let i=0;i<BANK[g].length;i++){
      m.index=i;play();viewed++;
      for(const el of scene.querySelectorAll('.question,.dilemma,.voteName,.socialPrompt,.turnline,.peopleVote')){
       if(el.scrollWidth>el.clientWidth+4||el.scrollHeight>el.clientHeight+6){
        if(issues.length<6)issues.push([g,lang,i,el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
       }
      }
     }
    }
   }
   return {issues,viewed};
  });
  console.log(checks);assert.deepEqual(checks.issues,[]);assert.deepEqual(errors,[]);
  console.log('Frases, canciones, votos, confesiones, modo mixto, migración y 1–12 participantes verificados.');
 }finally{await browser.close()}
})();
