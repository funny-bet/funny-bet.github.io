const fs=require('fs'),assert=require('assert/strict'),file=process.argv[2],rounds=Number(process.argv[3]||500),html=fs.readFileSync(file,'utf8'),COIN=html.includes("const COIN=true");
const {commentary,createRace,planRace,playRate,advance,dt}=new Function('COIN',html.split('// RACE_ENGINE')[1].split('// END_ENGINE')[0]+'\nconst flat={matches:false};\n'+html.slice(html.indexOf('function planRace('),html.indexOf('function orderText('))+'\n'+html.slice(html.indexOf('function commentary('),html.indexOf('function sceneHud('))+'\nconst compactName=s=>s,eventNames=new Proxy({},{get:(_,k)=>k});return {commentary,createRace,planRace,playRate,advance,dt}')(COIN);
 function chi(obs,df){
  const e=obs.reduce((s,v)=>s+v,0)/obs.length;
  return tail(obs.reduce((s,v)=>s+(v-e)**2/e,0),df)
 }
 function tail(x,df){
  x/=2;
  if(!x)return 1;
  let a=df/2,g=df%2?Math.log(Math.PI)/2:0;
  for(let k=df%2?.5:1;k<a;k++)g+=Math.log(k);
  let term=1/a,sum=term;
  for(let j=1;j<1000;j++){term*=x/(a+j);sum+=term;if(term<sum*1e-14)break}
  return +(1-Math.exp(a*Math.log(x)-x-g)*sum).toFixed(5);
 }

const digest=require('crypto').createHash('sha256');
let seed=Number(process.argv[4]||772609);
function random(){seed=(seed+0x6D2B79F5)|0;let x=Math.imul(seed^seed>>>15,1|seed);x^=x+Math.imul(x^x>>>7,x|61);return ((x^x>>>14)>>>0)/4294967296}
const fix=x=>+x.toFixed(2),q=(xs,p=.5)=>fix(xs.slice().sort((a,b)=>a-b)[Math.ceil(xs.length*p)-1]);
for(let n of (process.argv[5]?[Number(process.argv[5])]:[3,4,6,8])){
 const names=Array.from({length:n},(_,i)=>'P'+i),total=[],first=[],drop=[],duels=[],saved=Array(n).fill(0),expected=saved.slice(),variance=saved.slice(),w=saved.slice(),slot=saved.slice(),skins=Array(16*n).fill(0);
 const contactGaps=[],interactions=[];const gaps=[],calls=[],tries=[],backs=[],hist=[0,0,0,0],finals={};
 let changes=0,observed=0,early=0,late=0,totalEvents=0;
 let dangerTurns=0,lastFlip=0,revives=0,holds=0,duelEvent=0,duelSave=0,identical=0,maxRaw=0;
 for(let k=0;k<rounds;k++){
  const s=createRace(names,random), plan=planRace(s);
  let t=0,start=null,fall=null,duel=null,prev=null,next=0,switchAt=-10,duelAction=false,comeback=false,lastSeq=0;
  const risks=[],stamps=[0],spoken=new Set(),events=[];
  let nextHud=0,lastContact=0,lastContactAt=-1;const contactTimes=[0];
  while(!s.done&&s.t<60){
   if(s.live.length===2&&duel===null)duel=t;
   if(t>=next){
    next=t+.1;let risk,score=Infinity;
    for(let p of s.live){let d=COIN?p.x*p.x+p.y*p.y:1-p.y;if(d<score){risk=p;score=d}}
    risks.push([t,risk.id]);
    if(prev&&!prev.position&&prev!==risk){dangerTurns++;switchAt=t}prev=risk
   }
   t+=dt/playRate(s,plan,COIN?'last':'first');s.clock=t;advance(s);
   if(s.contacts!==lastContact){lastContact=s.contacts;if(t-lastContactAt>.65){contactTimes.push(t);lastContactAt=t}}
   if(!process.env.BENCH_FAST&&t>=nextHud){
    const cue=commentary(s);
    if(cue.words)spoken.add(cue.key);
    nextHud=t+1/60
   }
   if(s.seq!==undefined&&s.seq!==lastSeq){
    for(const a of s.cues.slice(lastSeq)){
     if(a.kind!=='final'||a.title)stamps.push(t);
     if(a.title&&['event','final'].includes(a.kind))events.push(t);
     if(a.kind==='final')finals[a.title||'silent']=(finals[a.title||'silent']||0)+1;
    }
    lastSeq=s.seq;const e=s.signal;
    if(e.kind==='event'||e.kind==='hold'||e.kind==='save')start??=t;
    if(duel!==null&&(['event','save'].includes(e.kind)||e.kind==='final'&&e.title))duelAction=true;
    if(duel!==null&&e.kind==='save')comeback=true;
   }
   if(s.out.length){if(s.out.length!==s.seen){stamps.push(t);s.seen=s.out.length}fall??=t;start??=t}
  }
  assert(s.done&&s.out.length===n&&new Set(s.out.map(p=>p.id)).size===n);
  if(plan.order){assert.deepEqual(s.out.map(p=>[p.id,p.time,p.saves]),plan.order);identical++}
  digest.update(JSON.stringify(s.out.map(p=>[p.id,p.time,p.saves])));assert.equal(plan.end,s.t);maxRaw=Math.max(maxRaw,s.t);
  assert(events.length>=1&&events.length<=3);
  assert(COIN||s.cues.some(a=>['water','peel','shake'].includes(a.title)));
  assert(s.impacts<=2&&t<30);
  hist[events.length]++;totalEvents+=events.length;
  const riskAt=x=>risks.findLast(a=>a[0]<=x)?.[1];
  early+=Number(riskAt(fall-3)===s.out[0].id);
  late+=Number(riskAt(fall-1.5)===s.out[0].id);
  for(const time of events){
   const before=riskAt(time);
   observed++;changes+=Number(risks.some(([at,id])=>at>time&&at<=time+1&&id!==before))
  }
  contactTimes.push(...stamps,t);contactTimes.sort((a,b)=>a-b);contactGaps.push(Math.max(...contactTimes.slice(1).map((v,i)=>v-contactTimes[i])));interactions.push(s.interactions||0);
  stamps.push(t);gaps.push(Math.max(...stamps.slice(1).map((v,i)=>v-stamps[i])));
  calls.push(spoken.size);tries.push(s.out.reduce((a,p)=>a+p.tries,0));backs.push(s.out.reduce((a,p)=>a+p.saves,0));
  first.push(start);drop.push(fall);total.push(t);duels.push(t-(duel??t));
  if(t-switchAt<=5)lastFlip++;if(duelAction)duelEvent++;if(comeback)duelSave++;
  const win=COIN?s.out[n-1]:s.out[0];w[win.id]++;slot[win.slot]++;
  s.out.forEach((p,i)=>{skins[p.skin*n+i]++;revives+=p.saves||0;holds+=p.tries||0;
   saved[p.id]+=p.success||0;expected[p.id]+=p.chance||0;variance[p.id]+=p.variance||0});
 }
 const sx=skins.reduce((sum,v,i)=>{let o=i-i%n,e=skins.slice(o,o+n).reduce((a,b)=>a+b)/n;return sum+(v-e)**2/(e||1)},0);
 const residual=saved.map((v,i)=>v-expected[i]),offset=residual.reduce((a,b)=>a+b)/Math.max(1,variance.reduce((a,b)=>a+b));
 const rx=residual.reduce((a,v,i)=>a+(v-offset*variance[i])**2/(variance[i]||1),0);
 console.log(JSON.stringify({n,rounds,events:fix(totalEvents/rounds),hist,finals,flip1:fix(100*changes/observed),predict3:fix(100*early/rounds),predict15:fix(100*late/rounds),gap:q(gaps),contactGap:q(contactGaps),interaction:q(interactions),calls:process.env.BENCH_FAST?null:q(calls),holdsMedian:q(tries),savesMedian:q(backs),total:q(total),p90:q(total,.9),max:q(total,1),rawMax:fix(maxRaw),event:q(first),fall:q(drop),holds:fix(holds/rounds),saves:fix(revives/rounds),flips:fix(dangerTurns/rounds),late:100*lastFlip/rounds,duel:q(duels),action:100*duelEvent/rounds,duelSave:100*duelSave/rounds,id:chi(w,n-1),slot:chi(slot,n-1),skin:COIN?null:tail(sx,15*(n-1)),saveP:revives?tail(rx,n-1):null,identical}))
}

console.log('race-digest',digest.digest('hex'));
