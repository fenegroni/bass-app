/* Builds every guided lesson for every chord type in all 18 keys and reports broken text,
   notes off the board, position and string-drill steps with too few tones, and string drills
   without a highlight or out of order, and play steps with no find-it step first.
   Run: tools/harness.sh index.html tools/check.js */
let bad=0;const sum=[];
const flag=(...a)=>{bad++;if(bad<20)console.log(...a)};
for(const ct of CTSET){PATH=buildPath(ct);
 for(const x of ROOTSET){const r=parse(x);
  for(const pg of PATH.filter(p=>GK.has(p.k))){let L;
   try{L=gSteps(pg.id,r)}catch(e){flag('THROW',ct,x,pg.id,e.stack.split('\n').slice(0,2).join(' '));continue}
   for(const s of L){const t=`${s.t} ${s.x} ${s.cap||''}`;
    if(/undefined|NaN|fret of|Start on [A-G]|\b0th/.test(t))flag('TEXT',ct,x,pg.id,t.slice(0,160));
    if(s.f)for(const g of s.f.s)for(const [sx,fr] of g){const a=s.f.fn+fr;if(a<0||a>21||sx<0||sx>4)flag('RANGE',ct,x,pg.id,s.t,a)}
    if(/^(Positions|Strings|Boxes)/.test(s.ph)&&s.k==='one'&&s.f.s[0].length<2)flag('FEW',ct,x,pg.id,s.t)
    if(/^(Strings|Boxes)/.test(s.ph)&&!s.f?.hl)flag('NOHL',ct,x,pg.id,s.t)}
   /* recall first: a new shape, pair, combination or move starts with a find-it step (or a read step that shows it);
      a continuing one (the other direction of the same shape) follows its click step */
   L.forEach((s,i)=>{if((s.k==='one'||s.k==='combo')&&!s.clk){const p=L[i-1];
    if(s.cont?!(p&&p.clk&&p.k===s.k):!(p&&(p.k==='ask'||p.k==='read')))flag('RECALL',ct,x,pg.id,s.t)}
    if(s.k==='ask'&&L[i-1]?.k==='ask')flag('ASK2',ct,x,pg.id,s.t)});
   /* every string drill is a recall step, then out of time, then with the click */
   L.forEach((s,i)=>{if(/^(Strings|Boxes)/.test(s.ph)&&s.k==='ask'&&!(L[i+1]?.k==='one'&&!L[i+1].clk&&L[i+2]?.k==='one'&&L[i+2].clk&&L[i+2].ph===s.ph))flag('ORDER',ct,x,pg.id,s.t)});
   if(x==='C')sum.push(`${pg.id}: ${L.length} steps, ${Math.round(L.reduce((a,s)=>a+s.dur,0)/60)} min`)}}}
console.log([...new Set(sum)].join('\n'));
console.log('issues',bad);
process.exitCode=bad?1:0;
