const {launch}=require('./browser.cjs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await launch();
 try{
  await page.addStyleTag({content:'.focus:after{display:none}'}); // omit the 6 px focus halo when measuring text
  const report=await page.evaluate(async()=>{
   p=initial();p.audio=p.motion=false;p.mode=1;p.n[1]=12;
   p.profiles[1].forEach((person,i)=>{person.name=('M'.repeat(11)+i).slice(-12);person.acc=i%6});
   store();await document.fonts.ready;
   const missing=[],failures=[];let count=0;
   const assets=new Set(['art/g0.webp','art/a0.webp']);
   for(const group of BANK)for(const q of group)for(const code of q.emoji||[q.flag].filter(Boolean))assets.add('emoji/'+code+'.svg');
   for(let i=0;i<14;i++){if(i>=9){assets.add('art/g'+i+'.webp');continue}assets.add('art/g'+i+'.webp');assets.add('art/a'+i+'.webp')}
   await Promise.all([...assets].map(async url=>{const img=new Image();img.src=url;try{await img.decode()}catch(e){missing.push(url)}}));
   for(const lang of ["es","en"])for(let c=0;c<10;c++){
    createMatch(p,c);
    const m=p.match;
    m.turn=m.max-1;m.player=11;m.entries[11].lang=lang;m.steal=true;m.movieMisses=2;m.baseAnswer='Lápices';
    for(let i=0;i<BANK[c].length;i++){
     m.index=i;
     if(!c){m.survey.found=[0,1,2];m.group=3;m.survey.strikes=3;m.survey.result='';}
     m.choices=[];toggleOptions(m);
     play();count++;
     for(const x of document.querySelectorAll('.scorebar,.score,.question,.choices,.option,.turnline,.game-header,.prompt,.empty-slot,.question .btns')){
      if(x.scrollWidth>x.clientWidth+3||x.scrollHeight>x.clientHeight+4||x.getBoundingClientRect().right>1570||x.getBoundingClientRect().left<30){
       if(failures.length<12)failures.push([c,i,x.className,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])
      }
     }
     if([0,1,3,4,7,9].includes(c)){
      m.phase='reveal';m.answer=String(card(m).a);m.success=true;
      if(!c){m.survey.found.push(3);m.survey.result='stolen'}
      play();const panel=document.querySelector('.result');
      if(panel.scrollHeight>panel.clientHeight+2)failures.push(['reveal',c,i]);
      m.phase='question'
     }
    }
   }
   return {count,assets:assets.size,missing,failures}
  });
  console.log(report);assert.equal(errors.length,0);assert.equal(report.missing.length,0);assert.equal(report.failures.length,0)
 }finally{await browser.close()}
})()
