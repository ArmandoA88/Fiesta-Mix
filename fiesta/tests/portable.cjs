const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 const file=path.join(process.env.OUTPUT_DIR||path.join(__dirname,'../../entrega'),'FiestaMix.html');
 await page.route('**/*',r=>r.request().url()==='https://appassets.androidplatform.net/FiestaMix.html'?r.fulfill({path:file}):r.abort());
 await page.goto('https://appassets.androidplatform.net/FiestaMix.html');
 assert.deepEqual(errors,[]);
 const report=await page.evaluate(async()=>{
 const check=async()=>{for(const x of document.images)await x.decode()};
 await check();players();await check();tap('n12');tap('edit0');tap('lang1');tap('acc1');await check();tap('save');
 p.motion=p.audio=p.voice=false;store();
 for(let i=0;i<=9;i++){
  p.match=null;setup(i);await check();newGame();await check();
  if(i===5){p.match.index=128;play();await check()}
  if(!english(p.match)||p.match.entries.length!==12||p.match.choices.length)throw Error('perfil');
  tap('options');
  for(let k=0;k<(i===0?4:1);k++)tap('answer'+p.match.choices.findIndex(a=>right(p.match,a)));
  if(!p.match.success||p.match.entries[0].score!==10)throw Error('opciones')
 }
 for(let i=10;i<=14;i++){
  p.match=null;setup(i);await check();newGame();await check();
  if(i===14&&p.match.cat<10)tap('options');
  else if(p.match.cat===12){for(let j=0;j<12;j++)tap('vote1')}
  else tap('partySkip');
  if(i!==14&&p.match.phase!=='reveal')throw Error('Reto familiar');
 }
 return document.fonts.check('42px Lilita')
 });
 assert(report);assert.deepEqual(errors,[]);console.log('FiestaMix.html funciona con recursos incorporados en los 14 juegos y el modo mixto.')
 }finally{await browser.close()}
})()
