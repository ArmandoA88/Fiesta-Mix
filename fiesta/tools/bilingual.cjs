// Match the translations by card and choice index. A steal must not reshuffle the answers.
const assert=require('node:assert/strict');
module.exports=function bilingual(bank,data,fold){
 const rows=(file,count)=>{
  const lines=data('en/'+file);
  assert.equal(lines.length,count,file);
  return lines;
 };
 const name=s=>{const [a,...alt]=s.split('/');return {a,alt}};
 const survey=rows('mexico',bank[0].length);
 bank[0].forEach((q,i)=>{
  const [prompt,...fields]=survey[i];
  assert.equal(fields.length,7,prompt);
  const groups=fields.slice(0,4).map(x=>x.split('/'));
  q.en={q:prompt,groups,a:groups[0][0],decoys:fields.slice(4)};
 });
 const prices=rows('precios',bank[1].length);
 bank[1].forEach((q,i)=>{
  const values=new Set([String(q.a)]);
  const ratios=[.78,1.24,.57,1.56,.36,1.95];
  for(let j=0;j<ratios.length&&values.size<4;j++){
   const n=Math.round(q.a*ratios[(i+j)%ratios.length]);
   if(n>0&&Math.abs(n-q.a)*100>15*q.a)values.add(String(n));
  }
  q.choices=[...values];assert.equal(q.choices.length,4);
  q.en={...q,q:prices[i][0]};
 });
 for(const [cat,file] of [[2,'cultura'],[8,'navidad']]){
  rows(file,data(file).length).forEach(([q,answer,b,c,d,why],i)=>{
   const {a,alt}=name(answer);
   bank[cat][i].en={q,a,alt,choices:[a,b,c,d].filter(Boolean),why};
  });
 }
 // Use the translated counterparts of each original distractor, skipping collisions.
 function translateList(cards,translations){
  assert.equal(cards.length,translations.length);
  const byAnswer=new Map(cards.map((q,i)=>[q.a,translations[i].a]));
  cards.forEach((card,i)=>{
   const en=translations[i],choices=[en.a],seen=new Set([en.a,...en.alt].map(fold));
   const options=card.choices.slice(1).map(a=>byAnswer.get(a));
   for(const a of [...options,...byAnswer.values()]){
    if(choices.length===4)break;
    if(a&&!seen.has(fold(a))){seen.add(fold(a));choices.push(a)}
   }
   card.en={...en,choices};
  });
 }
 translateList(bank[3],rows('refranes',bank[3].length).map(([q,s])=>({q,...name(s)})));
 const movies=rows('cine',bank[4].length).map(([s])=>name(s));
 const genres=new Map(data('en/generos'));
 bank[4].forEach((q,i)=>{
  const ids=[i],seen=new Set([movies[i].a,...movies[i].alt].map(fold));
  const candidates=bank[4].map((_,k)=>(i+(k+1)*37)%bank[4].length);
  for(const j of [...candidates.filter(j=>bank[4][j].genre===q.genre),...candidates]){
   if(ids.length===4)break;
   if(!seen.has(fold(movies[j].a))){ids.push(j);seen.add(fold(movies[j].a))}
  }
  q.choices=ids.map(j=>bank[4][j].a);
  q.en={...movies[i],q:'What movie is this?',emoji:q.emoji,genre:genres.get(q.genre),choices:ids.map(j=>movies[j].a)};
  assert(q.en.genre,q.genre);
 });
 const countries=data('paises'),en=rows('paises',countries.length);
 en.forEach(([code],i)=>assert.equal(code,countries[i][0]));
 translateList(bank[5].slice(0,en.length),en.map(([,s,,q])=>({q,...name(s)})));
 translateList(bank[5].slice(en.length),en.map(([,s],i)=>({q:'Which country does this flag belong to?',flag:bank[5][i+en.length].flag,...name(s)})));
 const capitals=en.filter(([code])=>!'BO ZA ID CH LK GT PA MX LU TN SG'.split(' ').includes(code));
 translateList(bank[2].slice(data('cultura').length),capitals.map(([,country,city])=>({
  q:'What is the capital of '+(/^(US|United States|United Kingdom|Philippines|Netherlands|United Arab Emirates|Dominican Republic)(\/|$)/.test(country)?'the ':'')+name(country).a+'?',...name(city)
 })));
 rows('famosos',bank[6].length).forEach(([q],i)=>{const v=bank[6][i];v.en={...v,q}});
 for(const [cat,cards] of bank.entries()){
  const ids=new Set();
  for(const {en:q,choices} of cards){
   assert(q.q&&q.a,q.q);
   const id=JSON.stringify([q.q,q.flag,q.emoji]);
   assert(!ids.has(id),'Repeated English clue '+id);ids.add(id);
   if(choices){
    assert.equal(q.choices[0],String(q.a),q.q);
    assert.equal(new Set(q.choices.map(fold)).size,choices.length,q.q);
   }
  }
 }
};
