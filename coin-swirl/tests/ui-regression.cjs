const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const url=html.match(/rel="canonical" href="([^"]+)/)[1];
const coin=url.includes('coin-swirl');
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{
 const p=await b.newPage({acceptDownloads:true,viewport:{width:1440,height:900}});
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
 await p.goto(url+'?utm_source=qa&ignore=secret',{referer:'https://outside.example/path?secret=1'});
 assert.equal(await p.evaluate(()=>analyticsReferrer),'https://outside.example');
 assert(!await p.evaluate(()=>JSON.stringify(dataLayer).includes('secret')));
 assert.equal(await p.evaluate(()=>new URL(document.querySelector('a[href*="forms/d"]').href).searchParams.get('entry.285665836')),coin?'코인 소용돌이':'러닝머신 서바이벌');
 assert.equal(await p.evaluate(()=>JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type']),'VideoGame');
 assert.equal(await p.evaluate(()=>mode),coin?'last':'first');
 assert.deepEqual(await p.evaluate(()=>volume),[25,72]);
 assert.equal(await p.inputValue('#board'),'base');
 assert(!/위험 순서|다음 이벤트|가속까지/.test(html));
 assert(await p.evaluate(()=>{
  const s=createRace(['가','나','다','라'],()=>.42,'alt');
  const pins=pinSet(s);
  if(pins.length!==16||new Set(pins.map(p=>Math.round(100*Math.hypot(p.x,p.y)))).size!==3)return false;
  if(s.live.some(c=>pins.some(p=>Math.hypot(c.x-p.x,c.y-p.y)<=c.r+.031)))return false;
  const c=s.live[0],pin=pins[0];
  Object.assign(c,{x:pin.x+.06,y:pin.y,u:-1,v:0});bumpPin(c,s);
  s.t=20;
  return c.pinAt===0&&pinSet(s)===pins&&!pinSet(createRace(['가','나'],()=>.42,'base'))
 }));
 await p.click('#sound');assert(await p.isVisible('#audio'));
 await p.mouse.click(2,2);await p.waitForFunction(()=>!$('audio').open);
 assert.equal(await p.evaluate(()=>dropSummary([{name:'민수',position:1},{name:'지우',position:2}])),(coin?'첫·2번째 낙하':'첫·2번째 탈락')+' · 민수, 지우');
 await p.evaluate(()=>{volume[0]=31;volume[1]=43;$('mute').click();$('mute').click()});
 assert.deepEqual(await p.evaluate(()=>volume),[31,43]);
 await p.evaluate(()=>{volume[0]=0;volume[1]=72;volumes()});
 const input=p.locator('#participantsInput');
 assert.equal(await p.evaluate(()=>volume[0]),0);
 await p.click('#sound',{button:'right'});await p.click('#mute');await p.click('#closeaudio');
 await input.fill('하나');
 assert(await p.isDisabled('#start'));
 await input.fill('나*35');
 assert.match(await p.innerText('#warning'),new RegExp((coin?15:19)+'명'));
 await input.fill('1. 가나다*2\n2) 이름 A\n- 라마바\n• 민수');
 assert.deepEqual(await p.evaluate(()=>displayNames(names)),['가나다①','가나다②','이름 A','라마바','민수']);
 assert.equal(await p.locator('#bet').count(),0);
 await p.click('#faqLink');await p.waitForFunction(()=>window.scrollY>0);await p.click('#backToGame');await p.waitForFunction(()=>window.scrollY===0);
 await p.click('[data-mode=rank]');
 assert(await p.isDisabled('#start'));
 await p.click('#ranks button:nth-child(4)');await p.click('#ranks button:last-child');
 await p.selectOption('#board','random');await p.click('#share');
 const randomLink=await p.evaluate(()=>copied);
 await p.goto('about:blank');await p.goto(randomLink);
 assert.equal(await p.inputValue('#board'),'random');
 await p.selectOption('#board','alt');await p.click('#share');
 const link=await p.evaluate(()=>copied);
 assert.equal(new URL(link).search,'');
 await p.goto('about:blank');await p.goto(link);
 assert.equal(p.url(),url);assert.equal(await p.inputValue('#board'),'alt');
 assert.deepEqual(await p.evaluate(()=>[mode,ranks,names.length]),['rank',[4,5],5]);
 await p.click('#start');await p.click('#pause');
 assert(await p.evaluate(()=>paused));
 await p.locator('#game').click({position:{x:24,y:145}});
 assert(await p.evaluate(()=>!paused&&focusId===-1));
 await p.click('#pause');assert(await p.evaluate(()=>paused));
 await p.click('#pause');assert(await p.evaluate(()=>!paused));
 await p.click('#stop');await p.click('#leave');
 // The section must not reveal a pending rescue or alter the drop order.
 assert(await p.evaluate(()=>{
  let seed=115;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const oldMode=mode;
  mode='last';phase='run';resetHud();plate=null;elapsed=0;
  state=createRace(['민수','지우','찬영','아영','민지','하늘'],rng,'alt');
  timeline=planRace(state);
  let checked=false;
  while(state.t<45&&!state.done){
   advance(state);elapsed+=dt;
   if(state.live.length!==2)continue;
   const held=state.live.find(p=>p.grip);
   if(!held)continue;
   paint(elapsed);
   if(!section?.visible||elapsed-section.at<.15)continue;
   const win=held.grip.win,frame=canvas.toDataURL();
   held.grip.win=!win;paint(elapsed);
   if(canvas.toDataURL()!==frame)return false;
   held.grip.win=win;checked=true;break
  }
  while(state.t<45&&!state.done)advance(state);
  const same=JSON.stringify(timeline.order)===JSON.stringify(state.out.map(p=>[p.id,p.time,p.saves]));
  mode=oldMode;idle();return checked&&same
 }));
 await p.evaluate(()=>{const create=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{window.imageBlob=b;return create(b)};window.Kakao={isInitialized:()=>true,Share:{sendDefault:s=>window.card=s}}});
 for(const test of ['rank','first','last']){
  await p.click('[data-mode='+test+']');await p.click('#start');
  await p.evaluate(()=>{for(let i=0;i<600&&phase!=='result';i++)frame(last+100)});
  assert.match(await p.textContent('#duration'),/경기 \d+\.\d초/);
  if(test==='first')assert(await p.evaluate(()=>$('duration').textContent.includes(result.winners[0].time.toFixed(2)+'초')));
  assert.deepEqual(await p.evaluate(()=>result.winners.map(p=>p.position)),test==='rank'?[4,5]:[test==='first'?1:5]);
  assert(await p.isVisible('#highlight'));
  assert(await p.evaluate(()=>result.clip.at(-1).time-result.clip[0].time<=.721));
  assert(await p.isVisible('#autoReplay'));await p.click('#skipReplay');assert(!await p.isVisible('#autoReplay'));
  await p.click('#highlight');assert(await p.isVisible('#clip'));await p.click('#closemoment');
  await p.click('#copy');assert((await p.evaluate(()=>copied)).includes('오늘의 당첨자'));
  await p.click('#kakao');assert((await p.evaluate(()=>card.content.link.webUrl)).includes('utm_source=kakaotalk'));
  if(test==='rank'){
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}).catch(()=>null),p.click('#save')]);
  if(dl)assert.match(dl.suggestedFilename(),/-result.png$/);
  assert.deepEqual(await p.evaluate(async()=>{const img=await createImageBitmap(imageBlob);return [imageBlob.type,img.width,img.height]}),['image/png',960,692]);
  await p.click('#status button');assert.equal(await p.evaluate(()=>$('picture').naturalWidth),960);await p.click('#closepreview');
  if(!dl||await dl.failure()) console.warn('Browser download canceled after PNG generation');
  else assert.equal(fs.readFileSync(await dl.path()).toString('ascii',1,4),'PNG');
  }
  assert(!/아이스|가나다|#n=|secret/.test(await p.evaluate(()=>JSON.stringify(dataLayer))));
  if(test==='last'){await p.click('#closeresult');await p.waitForFunction(()=>phase==='idle');await p.click('#previous');await p.click('#again');assert.equal(await p.evaluate(()=>phase),'intro')}
  else {await p.mouse.click(3,3);await p.waitForFunction(()=>phase==='idle')}
 }
 await p.click('#stop');await p.click('#leave');
 await p.evaluate(()=>{roster.value='1.민수\\n2.지우\\n3.찬영\\n4.동준\\n5.태호\\n6.수진'.replaceAll('\\n','\n');mode='first';refresh()});
 assert.equal(await p.evaluate(()=>names[0]),'민수');
 await p.click('#start');
 await p.evaluate(()=>{for(let i=0;i<450&&phase!=='result'&&$('skip').hidden;i++)frame(last+100)});
 if(await p.isVisible('#skip')){
  const name=await p.evaluate(()=>locked[0].name);
  await p.click('#skip');
  assert.equal(await p.textContent('#winner'),name);
  assert.equal(await p.evaluate(()=>result.list.length),6);
  assert(await p.evaluate(()=>result.skipped));
 }else assert(await p.evaluate(()=>state.done));
 await p.emulateMedia({reducedMotion:'reduce'});
 assert(await p.evaluate(()=>{
  const s=createRace(['가','나','다','라'],rand,'alt'),plan=planRace(s);
  while(!s.done&&s.t<60){if(playRate(s,plan)!==1)return false;advance(s)}
  return s.done&&JSON.stringify(plan.order)===JSON.stringify(s.out.map(p=>[p.id,p.time,p.saves]));
 }));
 assert.deepEqual(errors,[]);
 console.log('PASS',url);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
