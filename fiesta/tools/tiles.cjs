const fs=require('fs'),sharp=require('sharp');
const web=__dirname+'/../web/',out=__dirname+'/../android/assets/tiles/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 for(const file of fs.readdirSync(web+'emoji/').filter(s=>s.endsWith('.svg'))){
   await sharp(web+'emoji/'+file,{density:270}).resize(120,120,{fit:'contain',background:'#00000000'}).webp({quality:88,alphaQuality:95}).toFile(out+file.replace('.svg','.webp'));
 }
})().catch(e=>{console.error(e);process.exit(1)});
