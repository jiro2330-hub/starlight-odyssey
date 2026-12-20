const fs=require('fs'),path=require('path');
process.chdir(__dirname);   // dictionary files sit next to this script
const ROOT=path.join(__dirname,'..','..');
const keys=require(require('path').join(__dirname,'keys.json'));
const ui={};let miss=[];
const tr={};for(const f of ['en_ui_1.txt','en_ui_2.txt'])for(const line of fs.readFileSync(f,'utf8').split('\n')){if(!line.trim())continue;const i=line.indexOf('\t');tr[+line.slice(0,i)]=line.slice(i+1);}
tr[38]="{1} is a {3} in {2}."; tr[39]="{1} is one of the 88 constellations defined by the International Astronomical Union. Find all of its named stars and the constellation lines join up.";
tr[559]="Discovered: "; tr[560]="Origin: "; tr[473]=" · tap to preview"; tr[506]=" · {0} names not yet found also match"; tr[507]=", showing only the first {0}"; tr[519]=" · the constellation lines are joined"; tr[538]=" · Boss"; tr[567]=" · No path data for this date"; tr[568]=" · Not launched yet"; tr[569]=" · {0} km/s relative to the Sun"; tr[570]=" · {0} AU from the Sun · {1} from Earth";
keys.forEach(([k],i)=>{ if(tr[i]==null) miss.push(i); else ui[k]=tr[i]; });
// placeholder sanity
keys.forEach(([k],i)=>{ const a=(k.match(/\{\d+\}/g)||[]).sort().join(), b=((tr[i]||'').match(/\{\d+\}/g)||[]).sort().join(); if(a!==b && ![571,572,646,647].includes(i)) console.log('PH mismatch',i,k,'=>',tr[i]); });
for(const line of fs.readFileSync('en_html.txt','utf8').split('\n')){ if(!line.trim())continue; const [k,v]=line.split('\t'); ui[k]=v; }
for(const line of fs.readFileSync('en_ui_3.txt','utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); ui[line.slice(0,i)]=line.slice(i+1); }
for(const line of fs.readFileSync('en_ui_4.txt','utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); ui[line.slice(0,i)]=line.slice(i+1); }
for(const line of fs.readFileSync('en_ui_5.txt','utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); ui[line.slice(0,i)]=line.slice(i+1); }
for(const line of fs.readFileSync('en_ui_6.txt','utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); ui[line.slice(0,i)]=line.slice(i+1); }
for(const f of ['en_ui_7.txt','en_ui_8.txt','en_ui_9.txt'])for(const line of fs.readFileSync(f,'utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); ui[line.slice(0,i)]=line.slice(i+1); }
const D=require('./en_data.js');
Object.assign(ui, D.zones, D.cat, D.parent);
global.window={}; require(path.join(ROOT,'data','universe.js')); const U=window.UNIVERSE;
for(const d of U.dests){ if(!ui[d.name]) ui[d.name]=d.en; }
Object.assign(ui, require('./dist.js').out, {"추진":"Propulsion","선체":"Hull","방어":"Defense","화력":"Firepower","특수":"Special"});
// card descriptions
const cd={}; const rows=fs.readFileSync('carddesc.tsv','utf8').split('\n'); const tr2={};
for(const line of fs.readFileSync('en_carddesc.txt','utf8').split('\n')){ if(!line.trim())continue; const i=line.indexOf('\t'); tr2[+line.slice(0,i)]=line.slice(i+1); }
rows.forEach(r=>{ const [i,,ko]=r.split('\t'); if(tr2[+i]==null) miss.push('cd'+i); else cd[ko]=tr2[+i]; });
const out={ui, kinds:D.kinds, langs:D.langs, cardDesc:cd, facts:D.ufacts};
fs.writeFileSync(path.join(ROOT,'data','i18n_en.js'),'window.I18N_EN='+JSON.stringify(out)+';\n');
console.log('missing',miss,'ui',Object.keys(ui).length,'KB',(fs.statSync(path.join(ROOT,'data','i18n_en.js')).size/1024).toFixed(0));
