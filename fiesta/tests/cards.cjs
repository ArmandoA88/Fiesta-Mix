const {launch}=require('./browser.cjs'),assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await launch();
 try{
  await page.addStyleTag({content:'.focus:after{display:none}'}); // omit the 6 px focus halo when measuring text
  const report=await page.evaluate(async()=>{
   p=initial();p.audio=p.motion=false;p.mode=1;p.n[1]=6;
   p.profiles[1].forEach((person,i)=>{person.name='M'.repeat(11)+i;person.acc=i});
   store();await document.fonts.ready;
   const missing=[],failures=[];let count=0;
   const assets=new Set(['art/g0.webp','art/a0.webp']);
   for(const group of BANK)for(const q of group)for(const code of q.emoji||[q.flag].filter(Boolean))assets.add('emoji/'+code+'.svg');
   for(let i=0;i<9;i++){assets.add('art/g'+i+'.webp');assets.add('art/a'+i+'.webp')}
   await Promise.all([...assets].map(async url=>{const img=new Image();img.src=url;try{await img.decode()}catch(e){missing.push(url)}}));
   for(let c=0;c<9;c++){
    createMatch(p,c);
    const m=p.match;
    m.turn=m.max-1;m.player=5;m.steal=true;m.baseAnswer='Lápices';
    for(let i=0;i<BANK[c].length;i++){
     m.index=i;
     m.choices=card(m).choices||[];
     m.suggestions=c===0?[card(m).groups[0][0],...card(m).decoys]:[];
     play();count++;
     for(const x of document.querySelectorAll('.scorebar,.score,.question,.choices,.option,.turnline,.game-header,.prompt,.empty-slot,.question .btns')){
      if(x.scrollWidth>x.clientWidth+3||x.scrollHeight>x.clientHeight+4||x.getBoundingClientRect().right>1570||x.getBoundingClientRect().left<30){
       if(failures.length<12)failures.push([c,i,x.className,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])
      }
     }
     if(c===0){
      m.suggestions=[card(m).groups.map(g=>g[0]).sort((a,b)=>b.length-a.length)[0],...card(m).decoys];
      surveyChoices();
      for(const el of document.querySelectorAll('.dialog,.dialog .option')){
       if(el.scrollWidth>el.clientWidth+4||el.scrollHeight>el.clientHeight+4)failures.push(['opciones',i,el.className]);
      }
      close();
     }
     if([0,1,3,4,7].includes(c)){
      m.phase='reveal';m.answer=card(m).a;m.success=true;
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
