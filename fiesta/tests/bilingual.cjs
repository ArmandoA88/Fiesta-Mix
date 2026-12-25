const {launch}=require('./browser.cjs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await launch(1280,720);
 const state=code=>page.evaluate(code);
 const press=async(...keys)=>{for(const key of keys)await page.keyboard.press(key)};
 const shot=async name=>{
  await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  await page.screenshot({path:'scratch/'+name+'.png'});
 };
 try{
  await state("p=initial();p.motion=p.audio=false;store();home();tap('players');tap('mode1');tap('n12');tap('edit11')");
  await press('ArrowDown','ArrowRight','Enter');
  assert.equal(await state('draft.lang'),'en');
  await press('ArrowDown','ArrowDown','ArrowDown','ArrowDown','Enter');
  assert.equal(await state('p.profiles[1][11].lang'),'en');
  await state("tap('edit1');tap('lang1');tap('save')");
  await shot('players12');
  await page.reload();
  assert.equal(await state("p.profiles[1].filter(a=>a.lang==='en').length"),2);
  await state("setup(2);p.decks.bank2={length:BANK[2].length,last:-1,left:[4,1]};newGame()");
  assert.equal(await state("card(p.match).a"),'Marte');
  assert.equal(await state("document.querySelectorAll('.option').length"),0);
  assert.equal(await state("points(p.match)"),20);
  await state("tap('options')");
  const order=await state('p.match.order');
  await state("tap('options');store()");
  assert.equal(await state("points(p.match)"),10);
  await page.reload();await press('Enter');
  assert.equal(await state('p.match.choices.length'),0);
  await state("tap('options');tap('skip')");
  assert.match(await state('scene.textContent'),/Chance to steal/);
  await press('Enter');
  assert.deepEqual(await state('p.match.order'),order);
  assert.equal(await state('card(p.match).a'),'Mars');
  assert.equal(await state('points(p.match)'),5);
  assert.equal(await state("scene.querySelectorAll('.score').length"),12);
  await shot('english-steal');
  await state("window.SalaTV={speak:(id,lang)=>{window.lang=lang;window.rec=id},cancel:()=>{}};tap('speak')");
  assert.equal(await state('window.lang'),'en-US');
  await state("heard(window.rec,'option '+'ABCD'[p.match.choices.indexOf('Mars')],'');tap('accept')");
  assert.equal(await state("p.match.entries[1].score"),5);
  await state("tap('advance')");
  assert.equal(await state('points(p.match)'),20);
  assert.equal(await state('p.match.choices.length'),0);
  await shot('english-hidden');
  await state("tap('write')");await page.keyboard.type('Carbon dioxide');await press('Enter');
  assert.equal(await state('p.match.entries[1].score'),25);
  await state("tap('advance');tap('speak')");assert.equal(await state('window.lang'),'es-MX');
  await state("tap('voiceCancel');finish(p);results()");await shot('results12');
  assert.equal(await state("scene.querySelectorAll('.final-item').length"),12);
  await state("p.match=null;setup(4);p.profiles[1][0].lang='en';p.decks.bank4={length:BANK[4].length,last:-1,left:[0]};newGame();submit('test');submit('test');tap('options')");
  assert.match(await state("document.querySelector('.genre').textContent"),/Romantic drama/);
  await shot('english-genre');
  await state("tap('options');submit('Titanic')");
  assert.equal(await state('p.match.entries[0].score'),10);
  assert.deepEqual(errors,[]);
  console.log('Idioma y dictado por turno, robo bilingüe, guardado, 12 perfiles y puntuación verificados.');
 }finally{await browser.close()}
})()
