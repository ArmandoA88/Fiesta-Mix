'use strict';
const assert=require('node:assert/strict');
const themes=[
 ['Cocina','Food and cooking'],['En familia','Family'],['Celebraciones','Celebrations'],
 ['Viajes','Travel'],['Cosas de casa','Around the house'],['Dichos y expresiones','Sayings'],
 ['Animales y naturaleza','Animals and nature'],['Tiempo libre','Free time'],['Navidad','Christmas'],['Vida cotidiana','Everyday life']
];
// Editors place each cue and continuation on adjacent lines. Move whole words across
// the break for very short/long verses, keeping both languages within the same rule.
function segment(line,next,title,kind){
 const before=line.replace('~','').split(' '),after=next.split(' ~')[0].split(' ');
 while(after.length>10)before.push(after.shift());
 while(after.length<5&&before.length>3)after.unshift(before.pop());
 if(after.length<5)return;
 return {q:before.join(' ')+'…',a:after.join(' '),title,kind};
}
module.exports=function party(bank,data,fold){
 bank[7]=data('frases').map(([a,en],i)=>{
  const [q,t]=themes[Math.floor(i/20)];
  return {q,a,en:{q:t,a:en}};
 });
 const songs=bank[9]=[];
 let title,translation,kind,prev;
 for(const row of data('canciones')){
  if(row[0].startsWith('#'))continue;
  if(row.length===3){[kind,title,translation]=row;prev=null;continue}
  assert.equal(row.length,2,row[0]);
  const chorus=row[0].startsWith('*');
  if(chorus)row[0]=row[0].slice(1);
  if(prev){
   const es=segment(prev[0],row[0],title,kind),en=segment(prev[1],row[1],translation,kind);
   if(es&&en)songs.push({...es,chorus,en});
  }
  prev=row;
 }
 for(const cat of [7,9]){
  const list=bank[cat];
  list.forEach((row,i)=>{
   const peers=list.filter(r=>cat===7?r!==row&&r.q===row.q:r.kind===row.kind&&r.title!==row.title);
   const others=peers.map((_,j)=>peers[(i*23+j)%peers.length]).sort((a,b)=>
    Math.abs(a.a.length-row.a.length)-Math.abs(b.a.length-row.a.length)).slice(0,3);
   for(const lang of [r=>r,r=>r.en]){
    const card=lang(row);
    card.choices=[card.a,...others.map(r=>lang(r).a)];
    assert.equal(new Set(card.choices.map(fold)).size,4,card.a);
   }
  });
 }
 bank[10]=data('probable').map(([q,t])=>({q:'¿A quién ves más capaz de '+q+'?',en:{q:'Who is most likely to '+t+'?'}}));
 bank[11]=data('excusas').map(([q,t])=>({q,en:{q:t}}));
 bank[12]=data('prefieres').map(([q,b,t,u])=>({q,b,en:{q:t,b:u}}));
 bank[13]=data('confesiones').map(([q,t])=>({q:'¿Quién de aquí ha '+q+'?',en:{q:'Who here has '+t+'?'}}));
 for(const id of [7,9,10,11,12,13]){
  assert(bank[id].length>=200,'Faltan tarjetas en '+id+' · '+bank[id].length);
  for(const lang of [r=>r,r=>r.en]){
   const prompts=new Set(),answers=new Set();
   for(const row of bank[id].map(lang)){
    assert(row.q&&!row.q.includes('undefined')&&(id!==12||row.b));
    const key=fold(id===7?row.a:row.q+' '+(row.b||''));
    assert(!prompts.has(key),'Repetido '+key);prompts.add(key);
    if(id===9){
     assert(!answers.has(fold(row.a)),row.a);answers.add(fold(row.a));
     assert(row.a.split(' ').length>=5&&row.a.split(' ').length<=10);
    }
   }
  }
 }
};
