const DIRECT=+(process.env.DB??100),DLEFT=+(process.env.DL??5);
const SETFIRST=+(process.env.SF??0),FOCUS=+(process.env.FO??0.8),PEAK=+(process.env.PK??120),PREFPEAK=0;
// Swish Run rewards economy: Monte Carlo of the v1 model in docs/rider-look/rewards.md (30 maps: 14 Academy + 16 chapter).
// Run: node docs/rider-look/rewards-sim.mjs   (env: PK = Peak price, FO = set focus 0..1, SF=1 = set items before loose items, DB = direct price of a standard item (0 = off), DL = buy directly when this many standard set pieces are left)
// Player strategy: Snow until the standard sets are done (buying the last DL pieces directly), then Peak until the rare set pieces are done, then Summit.
const sets = [ // [name, tier, std, rare, leg] counts of pieces by rarity
 ['galaxy',0,4,3],['inferno',0,4,3],['zebra',0,5,0],['leopard',0,5,0],['checker',5,0,0],['bolt',5,0,0],['pixel',5,0,0]];
function pool(){ const it=[]; for(const [s,st,r,l] of sets){ for(let i=0;i<st;i++)it.push({t:'s',set:s});for(let i=0;i<r;i++)it.push({t:'r',set:s});for(let i=0;i<l;i++)it.push({t:'l',set:s}); }
 for(let i=0;i<57-15;i++)it.push({t:'s'}); for(let i=0;i<38-18;i++)it.push({t:'r'}); for(let i=0;i<11-6;i++)it.push({t:'l'}); return it; }
// events in play order: [flakes, trophies, hoursAfter]
const ev=[]; const A=[10,15,25,50], C=[15,25,40,80], T=[1,1,1,2];
const push=(n,val,tro,hrs,tag)=>{for(let i=0;i<n;i++)ev.push({f:val,tr:tro,h:hrs/n,tag});};
push(14,A[0]+A[1],2,1.0,'aBS'); push(14,A[2],1,2.0,'aG'); push(16,C[0]+C[1],2,2.0,'cBS'); push(16,C[2],1,4.0,'cG');
push(14,A[3],2,5.5,'aP'); push(16,C[3],2,10.5,'cP');
function run(rng){ const items=pool(); const own=new Set(); let stdDoneH=null,fl=0,tro=0,lvl=0,h=0,golds=0,acadG=0,summits=0,firstLeg=null,wR=0,wL=0;
 const missing=(t)=>items.filter((x,i)=>!own.has(i)&&x.t===t);
 const pick=(t)=>{ const idx=items.map((x,i)=>i).filter(i=>!own.has(i)&&items[i].t===t); if(!idx.length)return false;
   const started=new Set(items.filter((x,i)=>own.has(i)&&x.set).map(x=>x.set));
   const last=idx.filter(i=>{const s=items[i].set; return s&&items.filter((x,j)=>x.set===s&&!own.has(j)).length===1;});
   let c; if(last.length)c=last; else{ const st=idx.filter(i=>SETFIRST?items[i].set:started.has(items[i].set)); c=(st.length&&rng()<FOCUS)?st:idx; }
   own.add(c[Math.floor(rng()*c.length)]); if(t==='l'&&firstLeg===null)firstLeg=h; return true; };
 const wild=(t)=>{ const idx=items.map((x,i)=>i).filter(i=>!own.has(i)&&items[i].t===t&&items[i].set); const any=items.map((x,i)=>i).filter(i=>!own.has(i)&&items[i].t===t); const c=idx.length?idx:any; if(c.length){own.add(c[0]); if(t==='l'&&firstLeg===null)firstLeg=h;} };
 const snow=()=>{ pick(rng()<0.85?'s':'r')||pick('r')||pick('s'); };
 snow(); // gift box
 for(const e of ev){ if(stdDoneH===null&&!items.some((x,i)=>x.set&&x.t==='s'&&!own.has(i)))stdDoneH=h; h+=e.h; fl+=e.f; tro+=e.tr; if(e.tag==='aG'||e.tag==='cG')golds++; if(e.tag==='aG')acadG++;
   while(Math.floor(tro/10)>lvl){ lvl++; snow(); if(lvl%3===0&&lvl<15) wild('r'); if(lvl===15) wild('l'); }
   // spend: std sets incomplete -> Snow; else Summit if open, else Peak if open, else Snow
   for(;;){ const stdSetMissing=items.some((x,i)=>x.set&&x.t==='s'&&!own.has(i));
     const stdSetLeft=items.filter((x,i)=>x.set&&x.t==='s'&&!own.has(i)); if(stdSetMissing&&DIRECT&&stdSetLeft.length<=DLEFT){ if(fl>=DIRECT){fl-=DIRECT; own.add(items.indexOf(stdSetLeft[0])); continue;} break; }
     if(stdSetMissing||golds<5){ if(fl>=50&&(missing('s').length||missing('r').length)){fl-=50;snow();continue;} break; }
     const rSetMissing=items.some((x,i)=>x.set&&x.t==='r'&&!own.has(i)); if(rSetMissing){ if(fl>=PEAK){fl-=PEAK; pick(rng()<0.05?'l':'r')||pick('r');continue;} break; }
     if(acadG>=14&&fl>=300&&!(PREFPEAK&&missing('r').filter(x=>x.set).length&&fl<300)&&(missing('r').length||missing('l').length)){ fl-=300; summits++; const leg=summits%8===0||rng()<0.25; (leg?pick('l'):pick('r'))||pick('l')||pick('r'); continue; }
     if(acadG<14&&fl>=PEAK&&missing('r').length){ fl-=PEAK; pick(rng()<0.05?'l':'r')||pick('r'); continue; }
     break; } }
 const doneSet=s=>items.every((x,i)=>x.set!==s||own.has(i));
 return {own:own.size, std:items.filter((x,i)=>own.has(i)&&x.t==='s').length, rare:items.filter((x,i)=>own.has(i)&&x.t==='r').length, leg:items.filter((x,i)=>own.has(i)&&x.t==='l').length,
   srSets:['zebra','leopard','checker','bolt','pixel'].filter(doneSet).length, legSets:['galaxy','inferno'].filter(doneSet).length, firstLeg, lvl, hours:h, stdDoneH:stdDoneH??25};
}
let seed=1; const rng=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/2**32;};
const N=5000, R=[]; for(let i=0;i<N;i++)R.push(run(rng));
const avg=k=>(R.reduce((a,r)=>a+(r[k]??0),0)/N).toFixed(2);
const q=(k,p)=>{const v=R.map(r=>r[k]??99).sort((a,b)=>a-b); return v[Math.floor(p*N)].toFixed(1);};
console.log({own:avg('own'),std:avg('std'),rare:avg('rare'),leg:avg('leg'),srSetsAvg:avg('srSets'),allSR:(R.filter(r=>r.srSets===5).length/N).toFixed(3),legSets:avg('legSets'),firstLegMedianH:q('firstLeg',0.5),firstLeg10:q('firstLeg',0.1),firstLeg90:q('firstLeg',0.9),stdSetsDoneMedianH:q('stdDoneH',0.5),stdSetsDone90H:q('stdDoneH',0.9),lvl:avg('lvl'),hours:avg('hours')});
// also: state at end of all-gold (no platinum)
