// Daily schedule check: flights 1-38 never change; from 39 on no category repeats within 7 days.
// Run: node test/schedule.test.js
const fs=require('fs');global.window=globalThis;
global.SKY_CATEGORIES=require(__dirname+'/../data.js');global.SkyMatch=require(__dirname+'/../match.js');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const grab=(a,b)=>{const i=html.indexOf(a);return html.slice(i,html.indexOf(b,i));};
const code=grab('const CATS =','const TIERS')+grab('function rng(','\n',0)+'\n'+grab('function shuffle(','\n')+'\n'+grab('// Daily prompts.','\n}\n')+'\n}\n'+grab('const PACKS = [','// ---------- challenge');
eval(code+';global.T={CATS,dailyCats,PACKS};');
const {CATS:C,dailyCats:dc,PACKS:P}=T;
const old=require('./legacy-days.json');let bad=0;
for(let d=1;d<=38;d++) if(JSON.stringify(dc(d))!==JSON.stringify(old[d])){console.log('CHANGED',d);bad++;}
for(let d=39;d<=1500;d++){const prev=new Set();for(let k=1;k<=6;k++)dc(d-k).forEach(i=>prev.add(i));dc(d).forEach(i=>{if(prev.has(i)){bad++;console.log('REPEAT',d,C[i].p)}});}
for(let d=39;d<=1500;d++) if(new Set(dc(d)).size!==7){bad++;console.log('DUP in day',d)}
// fairness
const cnt=new Array(C.length).fill(0);for(let d=39;d<=1500;d++)dc(d).forEach(i=>cnt[i]++);
console.log('uses per category over 1462 days: min',Math.min(...cnt),'max',Math.max(...cnt));
P.forEach(p=>{if(p.idx.length!==p.cats.length){bad++;console.log('PACK missing',p.id,p.cats.filter(c=>C.findIndex(x=>x.p===c)<0))}});
console.log('day 36:',dc(36).map(i=>C[i].p.slice(7)).join(' / '));
console.log('day 39:',dc(39).map(i=>C[i].p.slice(7)).join(' / '));
console.log(bad?bad+' PROBLEMS':'schedule OK');process.exit(bad?1:0);
