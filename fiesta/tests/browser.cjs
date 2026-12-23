const {chromium}=require("playwright"),path=require('node:path');
async function launch(width=1600,height=900){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  await page.route('https://appassets.androidplatform.net/**',async route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    await route.fulfill({path:path.join(__dirname,'../web',name)});
  });
  await page.goto('https://appassets.androidplatform.net/index.html');
  return {browser,page,errors}
}
module.exports={launch};
if(require.main===module)(async()=>{
 const {browser,page,errors}=await launch(Number(process.argv[2]),Number(process.argv[3]));
 for(const key of process.argv.slice(4)){
  if(key.startsWith('#'))await page.evaluate(id=>document.querySelector('[data-id="'+id+'"]').click(),key.slice(1));
  else await page.keyboard.press(key)
 }
 await page.waitForTimeout(600); await page.screenshot({path:'scratch/current.png'});
 if(errors.length)console.error(errors);
 await browser.close()
})()
