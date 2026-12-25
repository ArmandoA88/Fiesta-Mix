// One offline file for keyboard demonstrations, with the same game logic as TV.
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const web=name=>fs.readFileSync('web/'+name,'utf8');
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('web/'+name).toString('base64');
const css=web('style.css').replace(/url\((fonts\/[^)]+)\)/g,(_,file)=>'url('+data(file,'font/woff2')+')');
const media={};
for(const d of ['art','emoji']){
 for(const name of fs.readdirSync('web/'+d)){
  const id=d+'/'+name;
  media[id]=data(id,d==='art'?'image/webp':'image/svg+xml');
 }
}
const footer=fs.readdirSync('web/licenses').map(f=>web('licenses/'+f)).join('\n');
let main=web('app.js')
 .replace('src="art/g${id}.webp"', 'src="${media[\'art/g\'+id+\'.webp\']}"')
 .replace('src="art/a${person.art}.webp"', 'src="${media[\'art/a\'+person.art+\'.webp\']}"')
 .replace(/src="(emoji\/|art\/a)'\+([^'+]+)\+'(\.webp|\.svg)"/g,(_,folder,idx,ext)=>'src="\'+media[\''+folder+'\'+'+idx+'+\''+ext+'\']+\'"')
 .replace('src="emoji/${code}.svg"','src="${media[\'emoji/\'+code+\'.svg\']}"');
if(/src="(emoji|art)\//.test(main))throw Error("Sin incorporar "+main.match(/src="(emoji|art)\/.{0,64}/)[0]);
const js='const media='+JSON.stringify(media)+';\n'+web('icons.js')+web('bank.js')+web('family.js')+web('engine.js')+main;
const html=web('index.html').replace(/<script src=.+?<\/script>/g,'').replace("script-src 'self'","font-src data:; script-src 'unsafe-inline'").replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('</body>',()=>'<script>'+js.replace(/<\/script>/g,'<\\/script>')+'</script>\n<!-- '+footer.replace(/--/g,'—')+' -->\n</body>');
const out=process.env.OUTPUT_DIR||'../entrega';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'FiestaMix.html'),html);
