const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const url=html.match(/rel="canonical" href="([^"]+)/)[1];
const coin=url.includes('coin-swirl');
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(5000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url().startsWith(url)?
   r.fulfill({contentType:'text/html',body:html}):r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame;
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}});
 });
 await p.goto(url+'?utm_source=qa&ignore=secret');
 for(const [width,height] of [[360,780],[390,844],[844,390],[1024,768],[1440,900]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120);
  const issues=await p.evaluate(()=>{
   const issues=[];
   let seed=11;
   const rng=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
   for(const n of [2,3,6,8,14,MAX_PLAYERS]){
    idle();roster.value=Array.from({length:n},(_,i)=>'이름'+(i+1)).join(' ');refresh();resize();
    const cards=[...$('setup').querySelectorAll('.settings-card')];
    if(cards.map(c=>c.getAttribute('aria-labelledby')).join(',')!=='modeTitle,rosterTitle,boardTitle'||document.querySelector('.eyebrow').textContent!=='FUNNY BET')issues.push('settings cards');
    if(cards.some(c=>c.scrollWidth>c.clientWidth+1))issues.push('card overflow '+n);
    const r=$('start').getBoundingClientRect();
    if(r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||document.documentElement.scrollWidth>innerWidth)issues.push('layout '+n);
    const icon=$('start').querySelector('svg').getBoundingClientRect();
    if(Math.abs(r.y+r.height/2-icon.y-icon.height/2)>1)issues.push('icon '+n);
    expand(false);state=createRace(names,rng);phase='intro';paint(1.3);
    const img=canvas.toDataURL();paint(1.3);
    if(canvas.toDataURL()!==img)issues.push('unstable intro '+n);
    const original=labels;
    let count=0;
    labels=all=>{
     original(all);count+=all.length;
     for(const {label:b,x,y,r} of all){
      if(b.x!==x||b.y+b.h/2>=y-r)issues.push('landing '+n);
     }
    };
    try{paint(1.87)}finally{labels=original}
    if(count!==n)issues.push('missing landing names '+n);
    phase='run';
    for(let step=0;step<4500&&!state.done;step++){
     advance(state);if(step%87!==0||state.done)continue;
     paint(state.t);
     spots.forEach(({label:a,x,y,r},i)=>{
      const top=y-r, gap=top-a.y-a.h/2;
      if(!a.meter||a.meter.w<36||a.meter.h<3)issues.push('meter '+n);
      if((!a.callout&&(Math.abs(a.x-x)>.01||gap<0||gap>10))||a.w<=0||a.h<=0)issues.push('detached '+n);
      if(a.x-a.w/2<0||a.x+a.w/2>W||a.y-a.h/2<0||a.y+a.h/2>H)issues.push('edge '+n);
      for(const {label:b} of spots.slice(i+1)){
       if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2)issues.push('overlap '+n);
      }
     });
    }
    finish();showResult();
    if(n<=8&&innerHeight>=700&&$('order').scrollHeight>$('order').clientHeight+1)issues.push('order '+n);
    if($('save').getBoundingClientRect().bottom>innerHeight)issues.push('buttons '+n);
    if($('winner').scrollHeight>$('winner').clientHeight+1)issues.push('winner '+n);
    if($('result').scrollWidth>$('result').clientWidth+1)issues.push('result '+n);
    $('result').close();
   }
   return issues;
  });
  console.log(width,issues.length,issues.slice(0,4));errors.push(...issues)
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',url);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
