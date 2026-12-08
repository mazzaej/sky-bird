// Daily schedule check. Run: node test/schedule.test.js
// Flights 1-38 never change. From 39 on: no category comes back within G days
// (about a month with 208 categories), 7 different prompts a day, 2-4 of them fun.
const fs=require('fs');global.window=globalThis;
global.SKY_CATEGORIES=require(__dirname+'/../data.js');global.SkyMatch=require(__dirname+'/../match.js');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const grab=(a,b)=>{const i=html.indexOf(a);return html.slice(i,html.indexOf(b,i));};
const code=grab('const CATS =','const TIERS')+grab('function rng(','\n')+'\n'+grab('function shuffle(','\n')+'\n'+grab('// Daily prompts.','// ---------- simulated')+grab('const PACKS = [','// ---------- challenge');
eval(code+';global.T={CATS,dailyCats,PACKS,VERSIONS,schedInfo};');
const {CATS:C,dailyCats:dc,PACKS:P,VERSIONS:V,schedInfo:SI}=T;
const old=require('./legacy-days.json');let bad=0;const END=39+365*5;
const say=(...a)=>{bad++;console.log(...a);};
if(V[V.length-1].n!==C.length) say('VERSIONS: last n is',V[V.length-1].n,'but data.js has',C.length,'categories. Add a VERSIONS entry.');
for(let d=1;d<=38;d++) if(JSON.stringify(dc(d))!==JSON.stringify(old[d])) say('CHANGED',d);
const last={},gaps=[];let minGap=1e9;
for(let d=1;d<=END;d++){
  const day=dc(d);
  if(new Set(day).size!==7) say('DUP in day',d);
  if(d>=39){
    const fun=day.filter(i=>SKY_CATEGORIES[i].f).length;
    if(fun<2||fun>4) say('FUN count',d,fun);
    const {G}=SI(d);
    day.forEach(i=>{ if(last[i]!==undefined && last[i]>=39-G){const g=d-last[i]; gaps.push(g); if(g<=G) say('TOO SOON',d,C[i].p,g); minGap=Math.min(minGap,g);} });
  }
  day.forEach(i=>last[i]=d);
}
const cnt=new Array(C.length).fill(0);for(let d=39;d<=END;d++)dc(d).forEach(i=>cnt[i]++);
console.log(`days 39-${END}: shortest gap ${minGap} days, average ${(gaps.reduce((s,x)=>s+x,0)/gaps.length).toFixed(1)}; uses per category min ${Math.min(...cnt)} max ${Math.max(...cnt)}`);
P.forEach(p=>{if(p.idx.length!==p.cats.length) say('PACK missing',p.id,p.cats.filter(c=>C.findIndex(x=>x.p===c)<0))});
for(const d of [38,39,40]) console.log(`day ${d}:`,dc(d).map(i=>(SKY_CATEGORIES[i].f?'*':'')+C[i].p.slice(7)).join(' / '));
console.log(bad?bad+' PROBLEMS':'schedule OK');process.exit(bad?1:0);
