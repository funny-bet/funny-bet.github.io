const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const engine=html.split('// RACE_ENGINE')[1].split('// END_ENGINE')[0];
const pace=html.slice(html.indexOf('function planRace('),html.indexOf('function orderText('));
new Function('COIN','process','require',engine+'\nconst flat={matches:false};\n'+pace+'\n;('+test.toString()+')()')(html.includes('const COIN=true'),process,require);
function test(){
const assert=require('node:assert/strict');
function check(){
 let seed=Number(process.argv[3])||0x18EA23;
 function random(){seed=(seed+0x6D2B79F5)|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,x|61)^x;return ((x^x>>>14)>>>0)/4294967296}
 const rounds=Number(process.argv[2])||600;
 const draw=process.argv[4]||'first';
 assert(['first','last','rank'].includes(draw));
 const q=(a,p)=>a.slice().sort((a,b)=>a-b)[Math.ceil(p*a.length)-1].toFixed(2);
 const rate=(a,b)=>(a/b*100).toFixed(1);
 // Pearson X² and upper-tail probability for integer degrees of freedom.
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
 const stats=[];
 for(const n of [2,3,4,5,6,7,8,12,COIN?20:16]){
  const names=Array.from({length:n},(_,i)=>String(i)),times=[],starts=[],duel=[],shown=[],shownFirst=[],shownDuel=[],bySlot=Array(n*n).fill(0),first=Array(n).fill(0),last=Array(n).fill(0),bySkin=Array(16*n).fill(0);
  let duels=0,ties=0;
  for(let k=0;k<rounds;k++){
   const s=createRace(names,random), copy={...s,live:s.live.map(p=>({...p})),out:[]};
   const initial=seed,plan=planRace(s);
   let seconds=0,firstShown=0,two=null;
   while(s.t<50&&!s.done){
    if(s.live.length===2&&two===null)two=seconds;
    seconds+=dt/playRate(s,plan,draw);advance(s);
    if(s.out.length&&!firstShown)firstShown=seconds;
   }
   const final=seed;seed=initial;
   while(copy.t<50&&!copy.done)advance(copy);
   assert.equal(seed,final);
   assert.deepEqual(s.out.map(p=>[p.name,p.time]),copy.out.map(p=>[p.name,p.time]));
   duel.push(s.t-(s.duel??s.t));shown.push(seconds);shownFirst.push(firstShown);shownDuel.push(seconds-(two??seconds));
   assert(s.done&&s.out.length===n&&new Set(s.out.map(p=>p.name)).size===n);
   if(!COIN)assert.equal(new Set(s.out.map(p=>p.skin)).size,n);
   starts.push(s.out[0].time);times.push(s.t);first[s.out[0].slot]++;last[s.out[n-1].slot]++;
   s.out.forEach((p,i)=>{bySlot[p.slot*n+i]++;if(!COIN)bySkin[p.skin*n+i]++});
   if(s.duel!==null&&s.out.slice(-2).every(p=>p.turns>=3))duels++;
   if(s.out[0].same)ties++;
  }
  const score=bySkin.map((v,i)=>{let off=i-i%n;let m=bySkin.slice(off,off+n).reduce((a,b)=>a+b,0)/n;return (v-m)/Math.sqrt(m||1)});
  const skinX=score.reduce((a,b)=>a+b*b,0);
  const r={n,rounds,first:q(starts,.5),median:q(times,.5),p90:q(times,.9),ties,firstSlot:chi(first,n-1),lastSlot:chi(last,n-1),order:chi(bySlot,(n-1)**2)};
  if(COIN)r.duel3=rate(duels,rounds);
  else {r.skin=tail(skinX,15*(n-1))}
  Object.assign(r,{duel:q(duel,.5),displayFirst:q(shownFirst,.5),display:q(shown,.5),display90:q(shown,.9),displayDuel:q(shownDuel,.5)});
  stats.push(r);
 }
 const tie=createRace(['가','나','다'],random),[a,b]=tie.live;a.prev=.04;b.prev=.01;fall(tie,[a,b]);
 assert(tie.out[0]===b&&a.same&&b.same);
 if(!COIN){
  for(const n of [2,3,4,5,6,7,8,12,16])for(let i=0;i<60;i++){
   const names=Array.from({length:n},(_,j)=>String(j)), initial=seed;
   function play(shift){
    seed=initial;const s=createRace(names,random);
    for(const p of s.live)p.skin=(p.skin+shift)%16;
    while(!s.done&&s.t<50)advance(s);
    return s.out.map(p=>[p.name,p.time,p.position]);
   }
   assert.deepEqual(play(0),play(1+i%15));
  }
 }
 console.log(JSON.stringify(stats));
}
check();
}