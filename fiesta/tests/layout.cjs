const {launch}=require('./browser.cjs');
(async()=>{
const {browser,page,errors}=await launch();
try{
 const report=await page.evaluate(async()=>{
  await document.fonts.ready;
  let reports=[];
  p=initial();p.audio=p.motion=false;store();home();
  function check(name,print=false){
   const start=focusId,found=new Set([start]),seen=new Set(),queue=[start],map={};
   const arrows=['Left','Up','Right','Down'];
   while(queue.length){
    const key=queue.pop();seen.add(key);
    map[key]=arrows.map(dir=>{
     setFocus(key);move('Arrow'+dir);
     if(!found.has(focusId)){found.add(focusId);queue.push(focusId)}
     return focusId===key?'—':focusId;
    }).join(' ')
   }
   setFocus(start);
   const all=[...scope().querySelectorAll('button')].map(el=>el.dataset.id);
   const missing=all.filter(k=>!seen.has(k));if(missing.length)reports.push([name,'inalcanzables',missing]);
   if(print)reports.push([name,map]);
   const o=[...scope().querySelectorAll('button,.panel,.prompt,.question,.dialog,.option,.score,.scorebar,.result,.namefield,.artboard,.voiceResult')].filter(x=>x.scrollHeight>x.clientHeight+6||x.scrollWidth>x.clientWidth+6).map(x=>[x.dataset.id||x.className,x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth]);if(o.length)reports.push([name,'desbordamiento',o]);
  }
  check('menu',true);settings();check('settings');info();check('help');close();
  for(let i=0;i<10;i++){setup(i);check('setup'+i,i===0)}
  players();check('jugadores');tap('mode1');check('seis');tap('edit1');check('crear');tap('name');check('nombre');close();tap('save');leaderboard();check('ranking');home();
  for(let c=0;c<9;c++){
   p.profiles[1].forEach((x,i)=>x.name='MMMMMMMMMMM'+i);
   setup(c);newGame();check('pregunta'+c,[0,2,7].includes(c));pause();check('pausa');close();
   if(c<2){tap('write');check('escribe'+c);close()}
   submit('');check('robo'+c);tap('steal');check('tras robo'+c);
   submit(String(card(p.match).a));check('solucion'+c);
   p.match=null;
  }
  return reports;
 });
 for(const x of report)console.log(...x);
 console.log('Errores',errors)
}finally{await browser.close()}
})()
