# 앱 아이콘 원본(별나루, 별빛 돛단배). 실행하면 지금 폴더에 B.png(1024, 일반)와 Bm.png(1024, 안드로이드 둥근 틀용)를 만든다
import asyncio, base64, re
from playwright.async_api import async_playwright
C='''precision highp float; uniform vec2 R;
float h1(vec3 p){ p=fract(p*0.3183+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n1(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a=0.5,s=0.0; for(int i=0;i<6;i++){ s+=a*n1(p); p=p*2.03+7.1; a*=0.5; } return s; }
mat2 r2(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float stars(vec2 u,float k,float th){ vec2 i=floor(u*k),f=fract(u*k)-0.5; float r=h1(vec3(i,3.0)); vec2 o=vec2(h1(vec3(i,5.0)),h1(vec3(i,9.0)))-0.5; float d=length(f-o*0.6); return step(th,r)*smoothstep(0.10,0.0,d)*(0.4+0.6*h1(vec3(i,11.0))); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.0,1.0)); }
float tri(vec2 p,vec2 a,vec2 b,vec2 c){ vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c; vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.); float s=sign(e0.x*e2.y-e0.y*e2.x); vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x))); return -sqrt(d.x)*sign(d.y); }
vec4 ball(vec2 u,vec2 c,float r,int k,vec3 l){ vec2 q=(u-c)/r; float d=length(q),a=smoothstep(1.0,0.985,d); vec3 p=vec3(q,sqrt(max(1.0-d*d,0.0))),s=p; s.xy=r2(0.35)*s.xy; vec3 col; float w;
 if(k==0){ w=fb(s*2.2+fb(s*3.0)*1.4); col=mix(vec3(0.02,0.16,0.55),vec3(0.10,0.45,0.95),fb(s*2.0)); col=mix(col,vec3(0.97),smoothstep(0.55,0.75,w)*0.9); }
 else if(k==1){ w=fb(vec3(s.x*1.2,s.y*7.0,s.z*1.2)+fb(s*2.5)*0.9); col=mix(vec3(0.72,0.42,0.20),vec3(1.0,0.84,0.55),smoothstep(0.3,0.72,w)); }
 else { w=fb(s*3.0+fb(s*4.0)); col=mix(vec3(0.42,0.10,0.05),vec3(0.95,0.42,0.20),smoothstep(0.3,0.7,w)); }
 float df=smoothstep(-0.12,0.85,dot(p,l)); col=col*(df*1.25+0.015)+mix(vec3(1.0,0.7,0.4),vec3(0.4,0.7,1.0),k==0?1.0:0.0)*pow(1.0-p.z,2.6)*df*0.7; return vec4(col,a); }
'''
S={}
S['B']='''void main(){ vec2 u=(gl_FragCoord.xy/R*2.0-1.0); float g=exp(-pow((u.y*0.9-u.x*0.45+0.15+(fb(vec3(u*1.6,1.0))-0.5)*0.6)*2.3,2.0)),n=fb(vec3(u*2.6,4.0)+fb(vec3(u*4.0,2.0))); vec3 c=vec3(0.006,0.012,0.04)+vec3(0.10,0.22,0.55)*g*0.55+vec3(0.55,0.62,0.95)*g*pow(n,2.4)*1.7+vec3(1.0,0.55,0.45)*g*pow(fb(vec3(u*3.0,9.0)),6.0)*5.0; c+=vec3(0.95,0.97,1.0)*(stars(u,13.0,0.80-0.30*g)+stars(u+5.0,27.0,0.88-0.35*g)*0.6);
 // a small boat with a sail of light
 vec2 p=r2(0.10)*(u-vec2(-0.02,-0.02)); p/=1.10; float bow=0.55; vec2 hq=p-vec2(0.0,-0.36); float y0=-0.02+0.10*hq.x*hq.x*2.0; float hull=max(hq.y-y0,length(hq*vec2(0.62,1.0)-vec2(0.0,0.20))-0.415); 
 float mast=1e3; vec2 sq=p; sq.x-=0.10*(1.0-pow(clamp((p.y+0.30)/1.0,0.0,1.0)*2.0-1.0,2.0)); float s1=tri(sq,vec2(0.02,0.70),vec2(0.02,-0.27),vec2(0.50,-0.27)),s2=tri(vec2(p.x-0.05*(1.0-pow(clamp((p.y+0.27)/0.8,0.0,1.0)*2.0-1.0,2.0)),p.y),vec2(-0.05,0.50),vec2(-0.05,-0.27),vec2(-0.42,-0.27)); s1-=0.012; s2-=0.012;
 float dm=min(min(s1,s2),hull); c+=vec3(0.35,0.6,1.0)*exp(-max(dm,0.0)*7.0)*0.55; float sh=fb(vec3(p*3.0,7.0));
 vec3 sc=mix(vec3(0.60,0.76,1.0),vec3(1.0,1.0,1.0),smoothstep(-0.3,0.45,p.y+p.x*0.8)); float fo=0.5+0.5*sin((p.y*1.0+p.x*0.35)*17.0); sc*=0.90+0.10*fo; sc=mix(sc,vec3(0.36,0.52,0.95),smoothstep(0.10,-0.01,-s1)*smoothstep(0.05,0.45,p.x)*0.35); c=mix(c,sc*3.0,smoothstep(0.006,-0.006,s1)); float ms=max(abs(p.x+0.012)-0.013,max(-p.y-0.40,p.y+0.20)); c=mix(c,vec3(0.75,0.86,1.0)*1.6,smoothstep(0.006,-0.006,ms)); c=mix(c,vec3(1.0,0.78,0.36)*(0.92+0.08*fo)*(0.8+0.5*smoothstep(-0.3,0.4,p.y))*vec3(2.6,1.7,1.1),smoothstep(0.006,-0.006,s2)); vec3 hc=mix(vec3(0.10,0.22,0.52),vec3(0.42,0.64,1.0),smoothstep(-0.62,-0.34,p.y)); hc*=0.92+0.14*fb(vec3(p.x*3.0,p.y*22.0,1.0)); hc+=vec3(1.0,0.80,0.42)*smoothstep(0.016,0.004,abs(hq.y-y0+0.070))*smoothstep(0.50,0.30,abs(p.x))*0.55; hc+=vec3(0.9,0.95,1.0)*smoothstep(0.022,0.008,abs(hq.y-y0+0.012))*0.8; c=mix(c,hc*1.35,smoothstep(0.006,-0.006,hull));
 float rf=exp(-pow((p.y+0.70)/0.05,2.0))*exp(-p.x*p.x*5.0); c+=vec3(0.7,0.85,1.0)*rf*(0.4+0.6*n)*0.9+vec3(0.6,0.8,1.0)*exp(-pow((p.y+0.80)/0.025,2.0))*exp(-p.x*p.x*11.0)*0.6; c=1.0-exp(-c*1.2); gl_FragColor=vec4(pow(c,vec3(0.92)),1.0); }'''
S['Bm']=S['B'].replace('/R*2.0-1.0)','/R*2.0-1.0)*1.27')
H='''<canvas id=c width=1024 height=1024></canvas><script>window.go=f=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('webgl',{preserveDrawingBuffer:true});const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o};const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.uniform2f(g.getUniformLocation(p,'R'),1024,1024);g.drawArrays(g.TRIANGLES,0,3);return c.toDataURL()}</script>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(); await pg.set_content(H)
        for k,f in S.items():
            u=await pg.evaluate("f=>go(f)",C+f); open(f'{k}.png','wb').write(base64.b64decode(u.split(',')[1]))
        await b.close()
asyncio.run(main())
