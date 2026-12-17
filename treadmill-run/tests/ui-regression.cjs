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
 await p.goto(url+'?utm_source=qa&ignore=secret');
 const input=p.locator('#participantsInput');
 assert.equal(await p.evaluate(()=>volume[0]),0);
 await p.click('#soundBtn');await p.click('#mute');await p.click('#closeaudio');
 await input.fill('하나');
 assert(await p.isDisabled('#start'));
 await input.fill('나*35');
 assert.match(await p.innerText('#warning'),new RegExp((coin?15:19)+'명'));
 await input.fill('1. 가나다*2\n2) 이름 A\n- 라마바\n• 민수');
 assert.deepEqual(await p.evaluate(()=>displayNames(names)),['가나다①','가나다②','이름 A','라마바','민수']);
 await p.fill('#bet','아이스 라떼');
 await p.click('[data-mode=rank]');
 assert(await p.isDisabled('#start'));
 await p.click('#ranks button:nth-child(4)');await p.click('#ranks button:last-child');
 await p.click('#share');
 const link=await p.evaluate(()=>copied);
 assert.equal(new URL(link).search,'');
 await p.goto('about:blank');await p.goto(link);
 assert.equal(p.url(),url);
 assert.deepEqual(await p.evaluate(()=>[mode,ranks,names.length,$('bet').value]),['rank',[4,5],5,'아이스 라떼']);
 await p.click('#start');await p.click('#pause');
 assert(await p.evaluate(()=>paused));await p.click('#pause');
 await p.click('#stop');await p.click('#leave');
 await p.evaluate(()=>{const create=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{window.imageBlob=b;return create(b)};window.Kakao={isInitialized:()=>true,Share:{sendDefault:s=>window.card=s}}});
 for(const test of ['rank','first','last']){
  await p.click('[data-mode='+test+']');await p.click('#start');
  await p.evaluate(()=>{for(let i=0;i<600&&phase!=='result';i++)frame(last+100)});
  assert.deepEqual(await p.evaluate(()=>result.winners.map(p=>p.position)),test==='rank'?[4,5]:[test==='first'?1:5]);
  await p.click('#copy');assert((await p.evaluate(()=>copied)).includes('아이스 라떼'));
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
  if(test==='last'){await p.click('#again');assert.equal(await p.evaluate(()=>phase),'intro')}
  else {await p.click('#closeresult');await p.waitForFunction(()=>phase==='idle')}
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',url);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
