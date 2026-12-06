/* Builds every guided lesson for every chord type in all 18 keys, in the built order and shuffled, and reports
   broken text, notes off the board, position and string-drill steps with too few tones, string drills without a
   highlight or out of order, play steps with no find-it step first, shuffles that lose, change or misplace steps,
   and steps whose notes cannot be written on the staff.
   Run: tools/harness.sh index.html tools/check.js */
let bad=0;const sum=[];
const flag=(...a)=>{bad++;if(bad<20)console.log(...a)};
const steps=(L,tag)=>{
 for(const s of L){const t=`${s.t} ${s.x} ${s.cap||''}`;
  if(/undefined|NaN|fret of|Start on [A-G]|\b0th/.test(t))flag('TEXT',...tag,t.slice(0,160));
  if(s.f)for(const g of s.f.s)for(const [sx,fr] of g){const a=s.f.fn+fr;if(a<0||a>21||sx<0||sx>4)flag('RANGE',...tag,s.t,a)}
  if(/^(Positions|Strings|Boxes)/.test(s.ph)&&s.k==='one'&&s.f.s[0].length<2)flag('FEW',...tag,s.t)
  if(/^(Strings|Boxes)/.test(s.ph)&&!s.f?.hl)flag('NOHL',...tag,s.t)
  /* every step that shows notes gets a staff: names that fit their pitch, written within A𝄪1 and F♭5, the spellings of the lowest and highest notes */
  if(s.f&&s.k!=='ask'&&s.f.s.flat().length){const sn=staffNotes(s.f);if(!sn)flag('STAFF',...tag,s.t);else if(sn.flat().some(n=>n.dn<12||n.dn>38))flag('STAFFRANGE',...tag,s.t)}}
 /* recall first: a new shape, pair, combination or move starts with a find-it step (or a read step that shows it);
    a continuing one (the other direction of the same shape) follows its click step */
 L.forEach((s,i)=>{if((s.k==='one'||s.k==='combo')&&!s.clk){const p=L[i-1];
  if(s.cont?!(p&&p.clk&&p.k===s.k):!(p&&(p.k==='ask'||p.k==='read')))flag('RECALL',...tag,s.t)}
  if(s.k==='ask'&&L[i-1]?.k==='ask')flag('ASK2',...tag,s.t)});
 /* every string drill is a recall step, then out of time, then with the click */
 L.forEach((s,i)=>{if(/^(Strings|Boxes)/.test(s.ph)&&s.k==='ask'&&!(L[i+1]?.k==='one'&&!L[i+1].clk&&L[i+2]?.k==='one'&&L[i+2].clk&&L[i+2].ph===s.ph))flag('ORDER',...tag,s.t)})};
/* a shuffle keeps every step, keeps the single shapes first and in order, and the last step last */
const shuffled=(L0,L,tag)=>{const key=s=>JSON.stringify(s),a=L0.map(key).sort(),b=L.map(key).sort();
 if(a.join()!==b.join())flag('MIXLOST',...tag);
 const fx=L0.filter(s=>!MIXP.test(s.ph)),n=fx.length-(fx[fx.length-1]?.k==='names'?1:0);
 if(L.slice(0,n).map(key).join()!==fx.slice(0,n).map(key).join())flag('MIXFIXED',...tag);
 const m=L0.length-fx.length;if(L.slice(n,n+m).some(s=>!MIXP.test(s.ph)))flag('MIXMID',...tag);
 if(L[L.length-1].k!==L0[L0.length-1].k)flag('MIXLAST',...tag);
 if(L.map(key).join()!==gSteps(tag[2],parse(tag[1]),tag[3]).map(key).join())flag('MIXSEED',...tag)};
let moved=0,pages=0;
for(const ct of CTSET){PATH=buildPath(ct);
 for(const x of ROOTSET){const r=parse(x);
  for(const pg of PATH.filter(p=>GK.has(p.k))){let L0,L;const seed=`2026-12-6|${x}|${pg.id}`,tag=[ct,x,pg.id,seed];
   try{L0=gSteps(pg.id,r);L=gSteps(pg.id,r,seed)}catch(e){flag('THROW',ct,x,pg.id,e.stack.split('\n').slice(0,2).join(' '));continue}
   steps(L0,tag);steps(L,tag);shuffled(L0,L,tag);
   if(pg.k!=='tone'){pages++;if(L.map(s=>s.t).join()!==L0.map(s=>s.t).join())moved++}
   if(x==='C')sum.push(`${pg.id}: ${L.length} steps, ${Math.round(L.reduce((a,s)=>a+s.dur,0)/60)} min`)}}}
console.log([...new Set(sum)].join('\n'));
console.log(`shuffled ${moved} of ${pages} lesson pages`);
console.log('issues',bad);
process.exitCode=bad?1:0;
