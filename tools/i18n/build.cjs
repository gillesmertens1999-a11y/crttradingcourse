// Builds app/i18n/keys.js and nl/fr/de/es.js from the translation tables in this folder.
// tr_b*.tsv: index + nl fr de es (index into keys_final.json). Other .tsv: English + nl fr de es. {#} = a number, {*} = any text.
// Run: node build.cjs
process.chdir(__dirname);
const fs=require('fs');
const keys=require('./keys_final.json');
const L=['nl','fr','de','es'];
const tr={nl:[],fr:[],de:[],es:[]};
let bad=0;const ph=s=>(s.match(/\{[#*]\d?\}/g)||[]).map(x=>x[1]).sort().join('');
const skip=new Set([1247,1248,1250,1262,1263]);
for(const f of ['tr_b1.tsv','tr_b2.tsv','tr_b3.tsv','tr_b4.tsv','tr_b5.tsv','tr_b6.tsv'])
  for(const line of fs.readFileSync(f,'utf8').split('\n')){ if(!line.trim())continue; const c=line.split('\t'); const i=+c[0];
    if(c.length!==5){console.log('COLS',f,i,c.length);bad++;continue}
    L.forEach((l,j)=>{ if(ph(c[j+1])!==ph(keys[i])){console.log('PH',l,i,keys[i],'=>',c[j+1]);bad++} tr[l][i]=c[j+1]; }); }
const allKeys=keys.slice();
for(const line of ['tr_extra.tsv','tr_pics.tsv','tr_v15.tsv','tr_v16a.tsv','tr_v16b.tsv'].map(f=>fs.readFileSync(f,'utf8')).join('\n').split('\n')){ if(!line.trim())continue; const c=line.split('\t'); const i=allKeys.length; allKeys.push(c[0]); L.forEach((l,j)=>{ if(ph(c[j+1])!==ph(c[0])){console.log('PH',l,c[0]);bad++} tr[l][i]=c[j+1]; }); }
const missing=keys.map((k,i)=>i).filter(i=>!skip.has(i)&&tr.nl[i]==null);
console.log('missing',missing.length,missing.slice(0,20),'bad',bad);
for(const i of skip){ for(const l of L) tr[l][i]=null; }
const out=require('path').join(__dirname,'../../app/i18n/');
const hdr='// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.\n';
fs.writeFileSync(out+'keys.js',hdr+'// The English texts that have a translation. Each language file lists its translations in this same order.\nwindow.I18N_KEYS = '+JSON.stringify(allKeys,null,0).replace(/","/g,'",\n"')+';\n');
const names={nl:'Dutch',fr:'French',de:'German',es:'Spanish'};
for(const l of L){ const arr=allKeys.map((k,i)=>tr[l][i]??null); fs.writeFileSync(out+l+'.js',hdr+`// ${names[l]} translations, in the same order as i18n/keys.js (null = stays English).\n(window.I18N_DICT = window.I18N_DICT || {}).${l} = `+JSON.stringify(arr).replace(/","/g,'",\n"').replace(/,null/g,',\nnull')+';\n'); }
console.log('keys',allKeys.length);
