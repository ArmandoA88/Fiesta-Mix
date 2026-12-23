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
 await check();players();await check();tap('edit0');tap('acc1');await check();tap('save');
 p.motion=p.audio=p.voice=false;store();
 for(let i=0;i<=9;i++){
  p.match=null;setup(i);await check();newGame();await check();
  if(i===5){p.match.index=128;play();await check()}
  if(i===0){tap('options');tap('suggest'+p.match.suggestions.findIndex(a=>right(p.match,a)));if(!p.match.success)throw Error('tablero')}
 }
 return document.fonts.check('42px Lilita')
 });
 assert(report);assert.deepEqual(errors,[]);console.log('FiestaMix.html funciona con recursos incorporados en las 10 selecciones.')
 }finally{await browser.close()}
})()
