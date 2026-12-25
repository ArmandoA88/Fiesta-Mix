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
  for(let i=0;i<15;i++){setup(i);check('setup'+i,i===0)}
  players();check('jugadores');tap('mode1');check('seis');tap('n12');check('doce');tap('edit11');check('crear');tap('name');check('nombre');close();tap('save');leaderboard();check('ranking');home();
  for(let c=0;c<10;c++){
   p.profiles[1].forEach((x,i)=>x.name='MMMMMMMMMMM'+i);
   setup(c);newGame();check('pregunta'+c);tap('options');check('opciones'+c);tap('options');pause();check('pausa');close();
   if(!p.match.choices.length){tap('write');check('escribe'+c);close()}
   submit('');check('robo'+c);tap('steal');check('tras robo'+c);
   submit(String(card(p.match).a));check('solucion'+c);
   finish(p);results();check("resultados"+c);p.match=null;
  }
  for(const c of [10,11,12,13]){
   p.match=null;setup(c);newGame();check('reto'+c);
   if(c!==12){
    if(c===13)tap('person1');else{partyStep(p.match,'ready');play()}
    tap('person7');check('votar'+c);tap('done')
   }else for(let k=0;k<12;k++)tap('vote'+(k%2));
   check('tanteo'+c);
  }
  setup(9);tap('book');check('cancionero');close();
  p.match=null;setup(7);newGame();tap('spin');tap('spin');check('letras');
  return reports;
 });
 for(const x of report)console.log(...x);
 console.log('Errores',errors); if(errors.length||report.some(x=>x.length>2))process.exitCode=1
}finally{await browser.close()}
})()
