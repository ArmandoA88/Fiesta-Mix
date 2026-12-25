const {launch}=require('./browser.cjs'),assert=require('node:assert/strict');
(async()=>{
const {browser,page,errors}=await launch(1600,900);
const press=async(...keys)=>{for(const key of keys)await page.keyboard.press(key)};
const state=code=>page.evaluate(code);
const shot=async file=>{await page.waitForTimeout(510);await page.screenshot({path:'scratch/'+file+'.png'})};
try{
 await page.evaluate(()=>{p.audio=false;store()});
 await shot('menu');await press('ArrowUp','ArrowRight','Enter','Enter','ArrowDown','ArrowDown','ArrowRight','Enter','ArrowDown','ArrowRight','Enter','ArrowDown','ArrowRight','Enter');await shot('avatar');
 assert.equal(await state("focusId"),'acc1');await press('ArrowDown','Enter');
 assert.equal(await state('p.profiles[1][0].acc'),1);
 await press('Escape','Enter');await state('home("game0");p=initial();p.audio=false;store();');
 await press('Enter','Enter','ArrowRight','Enter');
 assert.equal(await state('popup'),'keyboard');await shot('keys');
 await press('Escape','Escape','ArrowDown','Enter');
 assert.equal(await state("focusId"),'resume');
 const orig=await state('JSON.stringify(p.match)');await page.reload();
 await press('Enter');assert.equal(await state('JSON.stringify(p.match)'),orig);
 await state('window.SalaTV={speak:id=>{window.recId=id},cancel:()=>{},exit:()=>{}}');
 await press('Enter');await state("window.heard(window.recId,card(p.match).a,'')");assert.equal(await state('focusId'),'accept');await shot('voice');
 await press('Enter');assert.equal(await state('p.match.entries[0].score'),0);
 assert.equal(await state('p.match.survey.found.length'),1);
 await state('for(const group of card(p.match).groups.slice(1))submit(group[0])');
 assert.equal(await state('p.match.entries[0].score'),20);
 await press('Enter','Enter');await state("window.heard(window.recId,'','permission')");await press('Enter');assert.equal(await state('focusId'),'write');
 await press('ArrowRight','Enter');assert.equal(await state('focusId'),'answer0');await state(`tap('skip');tap('steal')`);assert.equal(await state('p.match.steal'),true);
 await page.evaluate(()=>{p=initial();p.audio=false;store();home();});
 await press('ArrowRight','ArrowRight','Enter','ArrowUp','ArrowLeft','Enter','ArrowDown','Enter');
 assert.equal(await state('p.match.rounds'),2);
 await shot('quiz');
 const report=await page.evaluate(async()=>{
  let n=0;
  p.motion=false;p.audio=false;
  for(let mode=0;mode<3;mode++){
   for(let cat=0;cat<10;cat++){
    p.match=null;p.mode=mode;p.voice=cat%2===0;
    p.n[mode]=mode===2?1:mode===0?3:6;p.rounds[mode]=mode===2?5:2;store();
    home();tap('game'+cat);pad('Enter');
    const m=p.match;
    while(m.phase!=='end'){
     let q=card(m);
     if(m.turn===0&&m.mode<2){tap('skip');if(m.phase!=='pass')throw Error('robo');pad('Enter')}
     if(p.voice){
      tap('speak');
      const val=!m.choices.length?String(q.a):'la opción '+('ABCD'[m.choices.indexOf(q.a)]);
      heard(window.recId,val,'');
      if(focusId!=='accept')throw Error('no conf '+val+' '+focusId);
      pad('Enter');
     }else if(!m.choices.length){
      tap('write');for(const c of fold(q.a))type(c);tap('submit');
     }else tap('answer'+m.choices.indexOf(q.a));
     if(!cat&&!m.steal)for(const group of q.groups.slice(1))submit(group[0]);
     if(!m.success||m.phase!=='reveal')throw Error('acierto '+JSON.stringify(q));
     pad('Enter');n++;
    }
    if(page!=='results')throw Error('final');
    tap('ranking');
    if(page!=='board'||boardMode!==mode)throw Error('ranking');
   }
  }
  return [n,p.boards.map(rows=>rows.map(r=>r.count))];
 });
 assert(report[1].flat().every(n=>n===10));console.log('30 partidas de interfaz con 3 modalidades y los diez juegos de preguntas:',report);
 await page.evaluate(()=>{p=initial();p.audio=false;store();home();setup(4);newGame();p.match.index=15;play()});await shot('cine');
 await page.evaluate(()=>{p.match=null;setup(7);newGame();p.match.index=12;p.match.picked='STA';play()});await shot('ruleta');
 await page.evaluate(()=>{home();settings('test')});await shot('settings');
 await page.evaluate(()=>{close();p=initial();p.audio=false;store();home()});
 for(const [width,height] of [[960,540],[1280,720],[1920,1080],[3840,2160]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(120);
  assert(await page.evaluate(()=>[...document.querySelectorAll('.card')].every(e=>{const r=e.getBoundingClientRect();return r.top>0&&r.bottom<innerHeight&&r.left>0&&r.right<innerWidth})));
 }
 assert.deepEqual(errors,[]);
 console.log('OK · guardado, avatares, lectura simulada, micrófono rechazado y 4 tamaños de TV')
}finally{await browser.close()}
})()
