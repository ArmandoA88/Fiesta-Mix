// node tools/bank.cjs [ruta a los SVG de Twemoji]. Sin red para los datos incluidos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));
const data=name=>fs.readFileSync('data/'+name+'.txt','utf8').trim().split(/\r?\n/).filter(Boolean).map(s=>s.split('|'));
const {fold}=require('../web/engine.js');
const bank=Array.from({length:9},()=>[]);
let seed=8294;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const emojiPath=process.argv[2];
function emoji(s){
 const hex=Array.from(s).filter(i=>i!=='\ufe0f'||s.includes('\u200d')).map(i=>i.codePointAt(0).toString(16)).join('-');
 const target='web/emoji/'+hex+'.svg';
 if(!fs.existsSync(target)&&emojiPath)fs.copyFileSync(path.join(emojiPath,hex+'.svg'),target);
 assert(fs.existsSync(target),'Falta emoji '+hex+' '+s);
 return hex
}
function list(cat,rows,pool=rows){
 const answers=pool.map(r=>r.name.split('/')[0]);
 assert.equal(answers.length,new Set(answers.map(fold)).size,'duplicados categoría '+cat);
 rows.forEach(({name,...props},idx)=>{
  const [a,...alt]=name.split('/'),choices=[a];
  while(choices.length<4){
   const next=answers[Math.floor(random()*answers.length)];
   if(!choices.includes(next))choices.push(next)
  }
  bank[cat].push({...props,a,alt,choices})
 });
}
const extras=data('opciones');
assert.equal(extras.length,data('mexico').length);
for(const [q,...g] of data('mexico')){
 assert.equal(g.length,4,q);
 const groups=g.map(v=>v.split('/'));
 const decoys=extras[bank[0].length];assert.equal(decoys.length,3);
 bank[0].push({q,groups,a:groups[0][0],decoys})
}
for(const [q,n] of data('precios')){
 assert(+n>0);bank[1].push({q,a:+n})
}
function explicit(cat,name){
 for(const [q,answer,b,c,d,why] of data(name)){
  const [a,...alt]=answer.split('/');
  const choices=[a,b,c,d].filter(Boolean);
  assert(choices.length>=3,q);
  bank[cat].push({q,a,alt,choices,why})
 }
}
explicit(2,'cultura');
// Keep the original indices and the seeded distractors for existing questions.
// This also preserves the options for the five unchanged games.
const sayings=data('refranes').map(([q,name])=>({name,q}));
list(3,sayings.slice(0,140));
const seg=new Intl.Segmenter('es-MX',{granularity:'grapheme'});
const movies=data('cine').map(([s,name])=>({name,emoji:Array.from(seg.segment(s),c=>emoji(c.segment)),q:'¿Qué película es?'}));
list(4,movies.slice(0,130));
const countries=data('paises');
list(5,countries.map(([code,name,city,q])=>({name,q})));
list(5,countries.map(([code,name,city,q])=>({name,q:'¿De qué país es esta bandera?',flag:emoji([...code].map(l=>String.fromCodePoint(0x1f1e6+l.charCodeAt(0)-65)).join(''))})));
const capitals=countries.filter(([code])=>!'BO ZA ID CH LK GT PA MX LU TN SG'.split(' ').includes(code));
list(2,capitals.map(([code,country,name])=>({name,q:'¿Cuál es la capital de '+country.split('/')[0]+'?'})));
list(6,data('famosos').map(([name,q])=>({name,q})));
explicit(7,'casos');
explicit(8,'navidad');
list(3,sayings.slice(140),sayings);
list(4,movies.slice(130),movies);
for(const [i,cards] of bank.entries()){
 const ids=new Set();
 for(const q of cards){
  const id=JSON.stringify([q.q,q.flag,q.emoji]);
  assert(!ids.has(id),'pista duplicada '+id);ids.add(id);
  assert(q.q && q.a);
  if(i>=2){
   assert(q.choices.includes(q.a));assert.equal(new Set(q.choices.map(fold)).size,q.choices.length,q.q)
  }
  if(i===7)assert(q.why,q.q)
 }
}
console.log(bank.map(xs=>xs.length).join(' + '),'=',bank.flat().length);
fs.writeFileSync('web/bank.js','const BANK='+JSON.stringify(bank)+';\n')
