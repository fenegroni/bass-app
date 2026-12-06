/* Builds every guided lesson for every chord type in all 18 keys and reports broken text,
   notes off the board, and position steps with too few tones.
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
    if(s.ph.startsWith('Positions')&&s.k==='one'&&s.f.s[0].length<2)flag('FEW',ct,x,pg.id,s.t)}
   if(x==='C')sum.push(`${pg.id}: ${L.length} steps, ${Math.round(L.reduce((a,s)=>a+s.dur,0)/60)} min`)}}}
console.log([...new Set(sum)].join('\n'));
console.log('issues',bad);
process.exitCode=bad?1:0;
