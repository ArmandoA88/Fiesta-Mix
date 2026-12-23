const {launch}=require('./browser.cjs');
(async()=>{
 const {browser,page}=await launch(960,540);
 await page.evaluate(async()=>{
  await document.fonts.ready;
  document.querySelector('#scene').innerHTML='<div style="display:flex;height:100%;align-items:center;justify-content:center"><div style="transform:scale(4.5)">'+logo+'</div></div>';
 });
 await page.screenshot({path:'fiesta/android/res/drawable-nodpi/banner.png'});
 await page.setViewportSize({width:512,height:512});
 await page.evaluate(()=>{
  document.body.innerHTML='<div style="width:512px;height:512px;background:radial-gradient(circle at 50% 40%,#9c52ff,#341280);display:flex;align-items:center;justify-content:center"><div style="transform:scale(1.48)">'+logo+'</div></div>';
 });
 await page.screenshot({path:'fiesta/android/res/mipmap-nodpi/icon.png'});
 await browser.close()
})()
