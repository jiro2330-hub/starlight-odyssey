const D=require('./en_data.js');
if(!global.window||!global.window.UNIVERSE){global.window={}; require(require('path').join(__dirname,'..','..','data','universe.js'));} const U=window.UNIVERSE;
const names={}; for(const d of U.dests) names[d.name]=d.en;
function koNum(s){ // "5억 9천만", "12억 7,500만", "5,800만", "27억", "1,344"
  s=s.replace(/,/g,'').trim(); let v=0, m;
  if((m=s.match(/([\d.]+)억/))) v+=parseFloat(m[1])*1e8;
  if((m=s.match(/(?:억\s*)?([\d.]+)?천만/))) v+=(m[1]?parseFloat(m[1]):1)*1e7; else if((m=s.match(/(?:억\s*)?([\d.]+)만/))) v+=parseFloat(m[1])*1e4;
  if(!/[억만]/.test(s)) v=parseFloat(s);
  return v;
}
function big(v,unit){ if(v>=1e9) return `${+(v/1e9).toFixed(2)} billion ${unit}`; if(v>=1e6) return `${+(v/1e6).toFixed(2)} million ${unit}`; return `${Math.round(v).toLocaleString('en')} ${unit}`; }
function distEn(s){
  let m;
  const fixed={"출발지":"Starting point","근지구 궤도":"Near-Earth orbit","지구 근처 궤도":"Near-Earth orbit","태양계를 통과":"Passing through the solar system","태양계를 통과 중":"Passing through the solar system","하늘의 한 구역":"A region of the sky","약 138억 년 전의 빛":"Light from about 13.8 billion years ago","평균 5,800만 km(태양)":"58 million km from the Sun (average)"};
  if(fixed[s]) return fixed[s];
  if((m=s.match(/^(.+?)에서 ([\d,]+) km$/))) return `${m[2]} km from ${names[m[1]]||m[1]}`;
  if((m=s.match(/^약 (.+)$/))) { const r=distEn(m[1]); return 'About '+r; }
  if((m=s.match(/^최소 (.+)$/))) { const r=distEn(m[1]); return 'At least '+r; }
  if((m=s.match(/^([\d.]+)년 주기 궤도$/))) return `${m[1]}-year orbit`;
  if((m=s.match(/^([\d.~,]+) AU$/))) return s;
  if((m=s.match(/^([\d.,~]+) 광년$/))) return `${m[1]} ly`;
  if((m=s.match(/^(.+) 광년$/))) return big(koNum(m[1]),'ly');
  if((m=s.match(/^(.+) km$/))) return big(koNum(m[1]),'km');
  return null;
}
const out={}; const bad=[];
for(const s of new Set(U.dests.map(d=>d.dist))){ const e=distEn(s); if(e==null) bad.push(s); else out[s]=e; }
module.exports={out,bad,distEn};
if(require.main===module){ for(const k in out) console.log(k,' => ',out[k]); console.log('BAD',bad); }
