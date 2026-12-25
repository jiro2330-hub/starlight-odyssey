const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..'),acorn=require('acorn'),walk=require('acorn-walk');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const ast=acorn.parse(js,{ecmaVersion:2022,allowReturnOutsideFunction:true});
const keys=new Set();
walk.simple(ast,{CallExpression(n){ if(n.callee.type==='Identifier'&&n.callee.name==='L'&&n.arguments[0]&&n.arguments[0].type==='Literal'&&typeof n.arguments[0].value==='string') keys.add(n.arguments[0].value); },
 TaggedTemplateExpression(n){ if(n.tag.type==='Identifier'&&n.tag.name==='L'){ const q=n.quasi; let k=''; q.quasis.forEach((x,i)=>{k+=x.value.cooked; if(i<q.expressions.length) k+='{'+i+'}';}); keys.add(k);} }});
global.window={}; require(path.join(ROOT,'data','i18n_en.js')); const ui=window.I18N_EN.ui;
const miss=[...keys].filter(k=>/[가-힣]/.test(k)&&ui[k]==null);
fs.writeFileSync(path.join(__dirname,'missing.txt'),miss.join('\n'));
console.log('missing English lines:',miss.length); if(miss.length){ console.log(miss.slice(0, 400).join('\n')); process.exit(1); }
