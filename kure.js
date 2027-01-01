// 3D küre: arazi, atmosfer, ağaç ve dağlar, yaklaştıkça beliren yapı modelleri, müze yayları.
window.Kure=function(el,kat,olay){
const T=THREE,RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),yum=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
const yon=(la,lo,v=new T.Vector3)=>{const c=Math.cos(la*RAD);return v.set(c*Math.cos(lo*RAD),Math.sin(la*RAD),-c*Math.sin(lo*RAD))};
const enboy=v=>[Math.asin(clamp(v.y,-1,1))/RAD,Math.atan2(-v.z,v.x)/RAD];
const rd=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true,powerPreference:'high-performance'});
rd.autoClear=false;rd.setClearColor(0,0);
const s1=new T.Scene,s2=new T.Scene,cam=new T.PerspectiveCamera(35,1,.01,120);
for(const s of[s1,s2]){s.add(new T.HemisphereLight('#ffffff','#b6a3dd',2.15))}
const gun1=new T.DirectionalLight('#fff2d6',2.3),gun2=gun1.clone();s1.add(gun1,gun1.target);s2.add(gun2,gun2.target);
const isik=new T.Vector3;

/* ---------- arazi ---------- */
const bosDoku=new T.DataTexture(new Uint8Array([0,60,40,255]),1,1);bosDoku.needsUpdate=true;
const U={tW:{value:bosDoku},tB:{value:bosDoku},uB:{value:0},uH:{value:1},uFar:{value:1},uL:{value:isik},uCam:{value:cam.position},uT:{value:0},
 // kıyı aşamaları (c/s*.webp), iklim ve yükseklik katmanları
 sA:{value:bosDoku},sB:{value:bosDoku},uSf:{value:0},uSk:{value:0},iA:{value:bosDoku},iB:{value:bosDoku},uIf:{value:1},uIk:{value:0},tY:{value:bosDoku},uYk:{value:0},uSu:{value:0}};
const PEN=[[44.5,50.5,29,33,0,1164,512,512],[26,28.6,37,40.2,512,1164,512,512],[29,33.2,29,32.2,1024,1164,512,512],[11,14,44,46,1536,1164,512,512],[22,23.2,40.2,41.1,760,1676,372,372]];
const pf=x=>x.toFixed(4),penGL=PEN.map(([a,b,c,d,x,y,w,h])=>`q=vec2((lo-(${pf(a)}))/${pf(b-a)},(${pf(d)}-la)/${pf(d-c)});m=min(q,1.-q);if(min(m.x,m.y)>0.){t=kare(t_,q,vec4(${pf(x)},${pf(y)},${pf(w)},${pf(h)}));k=smoothstep(0.,.05,min(m.x,m.y));o.x=mix(o.x,mix(e0,t.r,t.g),k);}`).join('\n');
const kiyiGL=`vec3 kare(sampler2D t_,vec2 q,vec4 k){vec2 p=k.xy+clamp(q*k.zw,vec2(.5),k.zw-.5);return textureLod(t_,vec2(p.x/2048.,1.-p.y/2048.),0.).rgb;}
// o tarihteki kıyı (x) ve buz (y); e0 bugünkü kıyı
vec2 kiyi(sampler2D t_,float lo,float la,float e0){vec2 q=vec2((lo+180.)/360.,(90.-la)/180.),m;float k;vec3 t=kare(t_,q,vec4(0.,1676.,744.,372.));vec2 o=vec2(mix(e0,t.r,t.g),t.b);
 q=vec2((lo+12.)/74.,(60.-la)/42.);m=min(q,1.-q);if(min(m.x,m.y)>0.){t=kare(t_,q,vec4(0.,0.,2048.,1162.));k=smoothstep(0.,.03,min(m.x,m.y));o=mix(o,vec2(mix(e0,t.r,t.g),t.b),k);
 ${penGL}}
 return o;}`;
const kureM=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`precision highp float;varying vec3 vP;uniform sampler2D tW,tB;uniform float uB,uH,uFar;uniform vec3 uL,uCam;
uniform sampler2D sA,sB,iA,iB,tY;uniform float uSf,uSk,uIf,uIk,uYk,uSu;
float ad(float t,float v){float f=fwidth(v)*.8+1e-5;return smoothstep(t-f,t+f,v);}
${kiyiGL}
void main(){vec3 P=normalize(vP);float la=degrees(asin(clamp(P.y,-1.,1.))),lo=degrees(atan(-P.z,P.x));
 vec2 uv=vec2((lo+180.)/360.,(la+90.)/180.),dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 vec3 w=textureGrad(tW,uv,dx,dy).rgb;
 vec2 u2=vec2((lo+12.)/74.,(la-18.)/42.);vec2 k=vec2(360./74.,180./42.);vec2 m2=min(u2,1.-u2);
 float bw=uB*smoothstep(0.,.03,min(m2.x,m2.y));
 if(bw>0.)w=mix(w,textureGrad(tB,clamp(u2,0.,1.),dx*k,dy*k).rgb,bw);
 float e0=w.r,bz=0.;if(uSk>.5){vec2 a=kiyi(sA,lo,la,e0),b=kiyi(sB,lo,la,e0);a=mix(a,b,uSf);w.r=a.x;bz=a.y;}
 float s=w.r*2.-1.;float fs=length(vec2(dFdx(s),dFdy(s)));if(fs>.5)fs=.02;fs=fs*.8+1e-5;
 #define HL(t) smoothstep(-sqrt((t)*uH/4.)-fs,-sqrt((t)*uH/4.)+fs,s)
 vec3 c=vec3(.118,.302,.733);c=mix(c,vec3(.145,.369,.816),HL(3.2));c=mix(c,vec3(.180,.478,.886),HL(1.55));c=mix(c,vec3(.263,.655,.941),HL(.62));c=mix(c,vec3(.455,.847,.965),HL(.17));
 float n=sin(lo*1.9+sin(la*1.3)*1.8)*sin(la*2.3+sin(lo*.9)*1.6)*.035;float b=w.g+n,h=w.b+n*.5;
 vec3 g=vec3(.216,.604,.365);g=mix(g,vec3(.357,.729,.380),ad(.20,b));g=mix(g,vec3(.592,.812,.376),ad(.36,b));g=mix(g,vec3(.851,.831,.471),ad(.52,b));g=mix(g,vec3(.953,.792,.478),ad(.67,b));g=mix(g,vec3(.976,.855,.612),ad(.86,b));
 vec3 g2=mix(g*vec3(.86,.80,.80)+vec3(.05,.03,.02),vec3(.773,.620,.494),.35);g=mix(g,g2,ad(.60,h)*.85);g=mix(g,vec3(.706,.604,.573),ad(.78,h)*.8);g=mix(g,vec3(.957,.969,1.),ad(.915,h));
 g=mix(g,vec3(.965,.976,1.),ad(69.,abs(la)+n*60.+(1.-w.b)*-3.)*(1.-uIk));
 if(uYk>.01){vec3 y=textureGrad(tY,vec2(uv.x*1440./2960.,uv.y*720./2400.),dx*.4865,dy*.3).rgb;if(bw>0.)y=mix(y,textureGrad(tY,vec2(u2.x,(u2.y*1679.+720.5)/2400.),dx*k,dy*k*.7).rgb,smoothstep(0.,.03,min(m2.x,m2.y)));
  float v=y.r*y.r*9000.-430.;vec3 q=vec3(.24,.58,.49);
  q=mix(q,vec3(.40,.74,.44),ad(0.,v));q=mix(q,vec3(.66,.84,.42),ad(200.,v));q=mix(q,vec3(.97,.88,.47),ad(500.,v));q=mix(q,vec3(.96,.70,.36),ad(1000.,v));q=mix(q,vec3(.85,.50,.30),ad(1500.,v));q=mix(q,vec3(.64,.34,.27),ad(2000.,v));q=mix(q,vec3(.50,.36,.45),ad(3000.,v));q=mix(q,vec3(.95,.96,1.),ad(4000.,v));
  q*=.52+.50*y.g*2.;g=mix(g,min(q,1.),uYk);}
 if(uIk>.01){vec4 a=textureGrad(iA,vec2(uv.x*720./740.,uv.y*360./780.),dx*.973,dy*.4615),b=textureGrad(iB,vec2(uv.x*720./740.,uv.y*360./780.),dx*.973,dy*.4615);
  if(bw>0.){float z=smoothstep(0.,.03,min(m2.x,m2.y));vec2 q=vec2(u2.x,(u2.y*420.+360.)/780.);a=mix(a,textureGrad(iA,q,dx*k,dy*k*.5385),z);b=mix(b,textureGrad(iB,q,dx*k,dy*k*.5385),z);}
  a=mix(a,b,uIf);vec3 q=mix(vec3(1.),a.rgb,.25+.75*a.a);g=mix(g,q,uIk*.94);}
 g=mix(g,mix(vec3(.90,.89,.95),vec3(1.),ad(.4,b)),uSu*.28);
 #define KY(t) (1.-smoothstep(sqrt((t)*uH/4.)-fs,sqrt((t)*uH/4.)+fs,s))
 g=mix(g,vec3(.988,.918,.733),KY(.035)*.9);
 c=mix(c,g,smoothstep(-fs,fs,s));
 if(uSk>.5){float z=bz*2.-1.,fz=fwidth(z)*.8+1e-5;c=mix(c,vec3(.62,.84,.98),smoothstep(-.08-fz,-.08+fz,z)*(1.-uIk));c=mix(c,mix(vec3(.95,.97,1.),vec3(.86,.91,1.),ad(.32,z)),smoothstep(-fz,fz,z)*(1.-uIk*.85));}
 float nl=dot(P,uL);vec3 ko=c*vec3(.30,.33,.66)+vec3(.02,.015,.09);
 float sh=.30*ad(-.42,nl)+.28*ad(-.12,nl)+.42*ad(.18,nl);c=mix(c,mix(ko,c,sh),uFar);
 c=mix(c,c*1.07+.02,ad(.72,nl)*uFar);
 vec3 V=normalize(uCam-P);float fr=pow(1.-max(dot(P,V),0.),3.);c=mix(c,vec3(.52,.86,1.),fr*.75);
 gl_FragColor=vec4(c,1.);}`});
s1.add(new T.Mesh(new T.SphereGeometry(1,256,160),kureM));
const atm=new T.Mesh(new T.SphereGeometry(2.2,64,40),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`precision highp float;varying vec3 vP;uniform vec3 uCam,uL;uniform float uFar;float bd(float t,float v){float f=fwidth(v)*.8+1e-5;return 1.-smoothstep(t-f,t+f,v);}
void main(){vec3 d=normalize(vP-uCam);vec3 q=uCam-d*dot(uCam,d);float a=length(q)-1.;float y=.55+.45*dot(normalize(q),uL);
 float g=exp(-a*11.)*.85*(.45+.55*y)+bd(.016,a)*.55+bd(.075,a)*.16+bd(.17,a)*.10+bd(.30,a)*.06;
 vec3 c=mix(vec3(.20,.42,.98),vec3(.55,.92,1.),clamp(exp(-a*22.)+bd(.016,a)*.5,0.,1.));gl_FragColor=vec4(c,clamp(g,0.,1.));
 #include <premultiplied_alpha_fragment>
}`}));s1.add(atm);
/* yıldızlar */
{const n=850,p=[],r=[];const C=['#c96bb8','#ff8fc2','#ffd9a0','#b48cf5','#ffffff'];const co=[];let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const z=rn()*2-1,a=rn()*6.283,q=Math.sqrt(1-z*z);p.push(q*Math.cos(a)*50,z*50,q*Math.sin(a)*50);const c=new T.Color(C[Math.floor(rn()*rn()*5)]).convertLinearToSRGB();co.push(c.r,c.g,c.b);{const t=rn(),b=rn();r.push(t<.13?2:t<.30?1:0,t<.30?9+b*b*13:2+b*b*5,rn()*6.28)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('renk',new T.Float32BufferAttribute(co,3));g.setAttribute('o',new T.Float32BufferAttribute(r,3));
 s1.add(new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uP:{value:1}},vertexShader:'attribute vec3 renk,o;uniform float uT,uP;varying vec3 vR;varying float vO,vA;void main(){vR=renk;vO=o.x;vA=.55+.45*sin(uT*1.4+o.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=o.y*uP;}',
 fragmentShader:'varying vec3 vR;varying float vO,vA;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float a;if(vO>1.5){q=q*1.15+vec2(0.,.19);float y=q.y-.75*sqrt(abs(q.x));a=1.-smoothstep(.66,.84,q.x*q.x+y*y);}else if(vO>.5){float w=mod(atan(q.x,q.y)+.62832,1.25664)-.62832;a=1.-smoothstep(.80,.98,length(q)*(cos(w)+1.7*sin(abs(w))));}else a=1.-smoothstep(.75,1.,length(q));if(a<.05)discard;gl_FragColor=vec4(vR,a*vA);}'})));
}
/* ay */
const ay=new T.Group;{const m=c=>new T.MeshLambertMaterial({color:c,flatShading:true});ay.add(new T.Mesh(new T.IcosahedronGeometry(.085,2),m('#cfc8ec')));for(const[x,y,z,r]of[[.05,.04,.055,.022],[-.03,-.02,.075,.03],[.02,-.055,.055,.016],[-.055,.045,.045,.018]]){const k=new T.Mesh(new T.SphereGeometry(r,10,8),m('#a79fd0'));k.position.set(x,y,z);k.scale.setScalar(1);k.position.multiplyScalar(.92);ay.add(k)}ay.position.set(-1.1,.95,1.3);s1.add(ay)}
/* bulutlar */
const mL=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const cerceve=(n,m,egim=0)=>{ // yerel eksenler: x doğu, y yukarı, z güney
  const d=new T.Vector3(0,1,0).cross(n).normalize(),k=n.clone().cross(d).normalize();
  const y=n.clone().multiplyScalar(Math.cos(egim)).addScaledVector(k,Math.sin(egim)),z=d.clone().cross(y);return m.makeBasis(d,y,z)};
const _m=new T.Matrix4,_q=new T.Quaternion,_v=new T.Vector3,_s=new T.Vector3;
const bulutlar=[];{const g=Modeller.bulut();const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:false,emissive:'#3a3560',emissiveIntensity:.35});
 for(const[a,o,b]of[[52,-28,.34],[30,-44,.28],[8,-22,.38],[-14,12,.3],[20,62,.36],[58,58,.3],[-30,46,.34],[44,100,.34],[10,100,.3],[-38,-50,.36],[14,-88,.34],[48,-104,.3],[-10,150,.34],[36,150,.3],[-42,120,.34]]){const o3=new T.Mesh(g,m);o3.userData={a,o,b,h:.35+Math.random()*.4};bulutlar.push(o3);s1.add(o3)}}

/* büyük şehirler: üç boy, üç işaret */
let adAcik=true,SH=[],shK=new Map(),kutuD=null;const SMAX=6000,shG=new T.BufferGeometry;shG.setAttribute('position',new T.BufferAttribute(new Float32Array(SMAX*3),3));shG.setAttribute('b',new T.BufferAttribute(new Float32Array(SMAX),1));shG.setDrawRange(0,0);
const shN=new T.Points(shG,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:1},uS:{value:1},uM:{value:.55}},vertexShader:'attribute float b;uniform float uP,uS,uM;varying float vB,vS;void main(){vB=b;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vS=(b>2.5?20.:b>1.5?13.:9.)*(b>2.5?mix(1.,uS,uM):uS);gl_PointSize=vS*uP;}',
 fragmentShader:'varying float vB,vS;void main(){float r=length(gl_PointCoord*2.-1.),e=1.6/vS;float a=1.-smoothstep(1.-e,1.,r);if(a<.02)discard;vec3 dis=vec3(.20,.01,.14),c=vB>2.5?vec3(1.,.24,.58):vB>1.5?vec3(1.,.76,.30):vec3(1.);float k=2.6/vS;if(vB>2.5)c=mix(c,vec3(1.),smoothstep(.56-e,.56+e,r));c=mix(c,dis,smoothstep(1.-k-e,1.-k+e*.5,r));gl_FragColor=vec4(c,a);}'}));
shN.frustumCulled=false;shN.renderOrder=6;s1.add(shN);
function sehirler(l){SH=l;shN.material.uniforms.uM.value=l.length>700?.9:.55;const p=shG.attributes.position,b=shG.attributes.b,n=Math.min(l.length,SMAX);for(let i=0;i<n;i++){const s=l[n-1-i],h=1.002+.0006*s.b;p.setXYZ(i,s.n.x*h,s.n.y*h,s.n.z*h);b.setX(i,s.b)}shG.setDrawRange(0,n);p.needsUpdate=b.needsUpdate=true;sonKume=0;kirli=true}
// etiket: 1 milyon üstü her yakınlıkta, 500 bin üstü ortada, 100 bin üstü yakında
function sehirSec(){const k=G.k,az=SH.length<70,is=new Set;let n=0;const en=W<820?16:34;
  for(const s of SH){if(n>=en)break;if(s.sira>3&&(s.b===2&&k<(az?7:12)||s.b===1&&k<(az?10:30)))continue;const p=ekran(s.n);if(!p[2]||p[0]<6||p[0]>W-20||p[1]<54||p[1]>H-8)continue;n++;is.add(s.id);let d=shK.get(s.id);
   if(!d){const e=document.createElement('div');e.innerHTML='<button></button>';kat.append(e);d={el:e,bt:e.firstChild};d.bt.addEventListener('click',()=>{if(!surukledi)olay.sehir(d.s)});shK.set(s.id,d)}
   if(d.y!==s.ad+s.b){d.y=s.ad+s.b;d.el.className='sh b'+s.b;d.bt.textContent=s.ad;d.w=0}d.s=s}
  for(const[q,d]of shK)if(!is.has(q)){d.el.remove();shK.delete(q)}
  const kt=document.getElementById('kutu');kutuD=kt&&!kt.hidden&&kt.offsetHeight?[0,56,kt.offsetLeft+kt.offsetWidth,kt.offsetTop+kt.offsetHeight]:null}

/* ağaçlar, dağlar */
const orman=[];
function bitki(v){const G=Modeller.agac(),B={cam:.0034,yaprak:.0036,palmiye:.0036,dag:.0078,kar:.0092};
 for(const k in v){const l=v[k],im=new T.InstancedMesh(G[k],mL,l.length);im.frustumCulled=false;im.userData={l:l.map(([a,o,s])=>{const n=yon(a,o);return{n,a,o,s:s*B[k],r:a*37+o*11}}),agac:!(k==='dag'||k==='kar')};orman.push(im);s1.add(im)}ormanOlc=-1;kirli=true}
let ormanOlc=-1,ormanMaske=null,ormanKat=[1,1];const _y=new T.Quaternion,_up=new T.Vector3(0,1,0);
function ormanGuncelle(k){const a=yum(13,34,k),c=a>0?clamp(Math.pow(110/Math.max(k,20),.35),.75,1.75):0;const o=Math.round(a*c*30)/30;if(o===ormanOlc)return;ormanOlc=o;const mk=ormanMaske;
 for(const im of orman){const kt=ormanKat[im.userData.agac?0:1];im.visible=o>0&&kt>0;if(!im.visible)continue;im.userData.l.forEach((e,i)=>{cerceve(e.n,_m);_q.setFromRotationMatrix(_m).multiply(_y.setFromAxisAngle(_up,e.r));_s.setScalar(mk&&!mk(e)?0:e.s*o*kt);_v.copy(e.n).multiplyScalar(.9995);im.setMatrixAt(i,_m.compose(_v,_q,_s))});im.instanceMatrix.needsUpdate=true}}

/* ekran genişlikli şerit (nehir ve yay) */
function serit(hatlar){const p=[],a=[],b=[],y=[],t=[],zm=[],ix=[];let o=0;
 hatlar.forEach((h,hi)=>{const L=h.p,N=L.length;let u=0;for(let i=0;i<N;i++){const x=L[Math.max(0,i-1)],z=L[Math.min(N-1,i+1)];for(const s of[-1,1]){p.push(L[i].x,L[i].y,L[i].z);a.push(x.x,x.y,x.z);b.push(z.x,z.y,z.z);y.push(s);t.push(i/(N-1),h.u||1,h.g||1);zm.push(h.z?.[0]??-1e6,h.z?.[1]??1e6)}if(i<N-1){const q=o+i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}o+=N*2});
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('once',new T.Float32BufferAttribute(a,3));g.setAttribute('sonra',new T.Float32BufferAttribute(b,3));g.setAttribute('yan',new T.Float32BufferAttribute(y,1));g.setAttribute('t',new T.Float32BufferAttribute(t,3));if(hatlar.some(h=>h.z))g.setAttribute('zmn',new T.Float32BufferAttribute(zm,2));g.setIndex(ix);return g}
const ekr={value:new T.Vector2(1,1)};
const seritV='attribute vec3 once,sonra,t;attribute float yan;uniform vec2 uE;uniform float uW;varying vec3 vT;varying float vY;void main(){mat4 m=projectionMatrix*modelViewMatrix;vec4 c=m*vec4(position,1.),p=m*vec4(once,1.),n=m*vec4(sonra,1.);vec2 d=n.xy/max(n.w,1e-4)*uE-p.xy/max(p.w,1e-4)*uE;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);c.xy+=vec2(-d.y,d.x)*yan*uW*t.z/uE*c.w;vT=t;vY=yan;gl_Position=c;}';
let nehir=null,izM=null,IZ=[],izYil=NaN;
const nehirU={uE:ekr,uW:{value:2},uA:{value:1},uYil:{value:0},uSu:U.uSu,tW:U.tW,tB:U.tB,uB:U.uB,sA:U.sA,sB:U.sB,uSf:U.uSf,uSk:U.uSk};
// nehir, o tarihteki denizin ve buzun üstünde çizilmez; ağzı kıyıyla birlikte ilerleyip geri çekilir
const nehirMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:nehirU,vertexShader:seritV.replace('attribute float yan;','attribute float yan;attribute vec2 zmn;varying vec2 vZ;varying vec3 vP;').replace('vT=t;','vT=t;vZ=zmn;vP=position;'),
 fragmentShader:`precision highp float;uniform float uA,uYil,uSu,uB,uSf,uSk;uniform sampler2D tW,tB,sA,sB;varying vec3 vT;varying float vY;varying vec2 vZ;varying vec3 vP;
${kiyiGL}
void main(){if(uYil<vZ.x||uYil>=vZ.y)discard;vec3 P=normalize(vP);float la=degrees(asin(clamp(P.y,-1.,1.))),lo=degrees(atan(-P.z,P.x));
 float e=textureLod(tW,vec2((lo+180.)/360.,(la+90.)/180.),0.).r;vec2 u=vec2((lo+12.)/74.,(la-18.)/42.),m=min(u,1.-u);if(uB>.5&&min(m.x,m.y)>0.)e=mix(e,textureLod(tB,u,0.).r,smoothstep(0.,.03,min(m.x,m.y)));
 float bz=0.;if(uSk>.5){vec2 a=mix(kiyi(sA,lo,la,e),kiyi(sB,lo,la,e),uSf);e=a.x;bz=a.y;}
 float a=smoothstep(.47,.52,e)*(1.-smoothstep(.49,.52,bz));if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.30,.68,.95),vec3(.10,.46,.93),uSu),a*uA*(1.-uSu*.15*abs(vY)));}`});
function nehirKur(v){const H=v.nehir.map(a=>{let p=[];for(let i=4;i<a.length;i+=2)p.push(new T.Vector3(a[i]/v.olcek,a[i+1]/v.olcek,0));if(p.length>2)p=new T.CatmullRomCurve3(p,false,'catmullrom',.5).getPoints((p.length-1)*3);p=p.map(q=>yon(q.y,q.x).multiplyScalar(1.0006));return{p,g:a[0]<4?1.5:a[0]<5?1.1:.8,z:[a[1],a[2]]}}).filter(h=>h.p.length>1);
 nehir=new T.Group;const m=new T.Mesh(serit(H),nehirMat());izM=new T.Mesh(new T.BufferGeometry,m.material);for(const q of[m,izM]){q.frustumCulled=false;nehir.add(q)}s1.add(nehir);IZ=v.iz;izYil=NaN;kirli=true}
// yatak değiştiren kollar: iki tarihin çizgisi arasında yıl oranında kayar
function izCiz(y){if(!izM||y===izYil)return;izYil=y;const H=[];
 for(const{k}of IZ){let i=0;while(i<k.length-1&&y>=k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)],f=a===b?0:yum(a[0],b[0],y),g=a[1]+(b[1]-a[1])*f;if(g<.03)continue;
  const p=[];for(let j=0;j<a[2].length;j+=2)p.push(yon((a[2][j+1]+(b[2][j+1]-a[2][j+1])*f)/1000,(a[2][j]+(b[2][j]-a[2][j])*f)/1000).multiplyScalar(1.0006));H.push({p,g,z:[-1e6,1e6]})}
 izM.geometry.dispose();izM.visible=H.length>0;if(H.length)izM.geometry=serit(H);kirli=true}
const yayU={uE:ekr,uW:{value:5},uT:U.uT,uG:{value:1},uK:{value:0}};let yaylar=new T.Group;s1.add(yaylar);let uclar=[],buyume=1;
const yayM=k=>new T.ShaderMaterial({transparent:true,depthWrite:!k,side:T.DoubleSide,uniforms:{...yayU,uW:{value:5},uK:{value:k}},vertexShader:seritV,
 fragmentShader:'uniform float uT,uG,uK;varying vec3 vT;varying float vY;void main(){if(vT.x>uG)discard;if(uK>.5){gl_FragColor=vec4(1.,.97,.93,.95);return;}float q=fract(vT.x*max(2.,vT.y*5.)-uT*.55);float p=smoothstep(.0,.03,q)-smoothstep(.16,.19,q);gl_FragColor=vec4(mix(vec3(1.,.36,.33),vec3(1.,.90,.62),p),1.);}'});
const koni=Modeller.yap([[new T.ConeGeometry(.5,1,12),'#ff5c54',0,-.5,0]]);
function yayKur(l,canli){for(const m of yaylar.children)if(m.material!==mL){m.geometry.dispose();m.material.dispose()}yaylar.clear();uclar=[];
 if(!l.length){kirli=true;return}
 const H=l.map(({a,b})=>{const w=a.angleTo(b),N=Math.max(18,Math.ceil(w*60)),h=Math.min(.34,w*.30)+.004,p=[],yn=a.clone().cross(b).normalize().multiplyScalar((a.z>b.z?1:-1)*w*.13);for(let i=0;i<=N;i++){const t=i/N,v=w<1e-5?a.clone():a.clone().multiplyScalar(Math.sin((1-t)*w)).addScaledVector(b,Math.sin(t*w)).divideScalar(Math.sin(w));p.push(v.addScaledVector(yn,Math.sin(Math.PI*t)).normalize().multiplyScalar(1.001+h*Math.sin(Math.PI*t)))}return{p,u:clamp(w*2,.3,2.5)}});
 const g=serit(H);const dis=new T.Mesh(g,yayM(1)),ic=new T.Mesh(g,yayM(0));dis.renderOrder=3;ic.renderOrder=4;for(const m of[dis,ic])m.frustumCulled=false;yaylar.add(dis,ic);yaylar.userData={dis,ic};
 for(const h of H){const m=new T.Mesh(koni,mL),n=h.p.length;m.userData={p:h.p[n-1],d:h.p[n-1].clone().sub(h.p[n-4]).normalize()};m.quaternion.setFromUnitVectors(_up,m.userData.d);uclar.push(m);yaylar.add(m)}
 buyume=sakin||!canli?1:0;kirli=true}

/* parıltı noktaları */
const MAXN=160,nk=new T.BufferGeometry;nk.setAttribute('position',new T.BufferAttribute(new Float32Array(MAXN*3),3));nk.setAttribute('a',new T.BufferAttribute(new Float32Array(MAXN*2),2));nk.setDrawRange(0,0);
const nokta=new T.Points(nk,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uP:{value:1},uS:{value:1}},vertexShader:'attribute vec2 a;uniform float uT,uP,uS;varying float vA,vF;void main(){vA=a.x;vF=fract(uT*.45+a.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=26.*uP*uS;}',
 fragmentShader:'varying float vA,vF;void main(){float r=length(gl_PointCoord*2.-1.);float c=1.-smoothstep(.20,.27,r);float h=(1.-smoothstep(0.,.05,abs(r-.25-vF*.7)))*(1.-vF)*.8;float g=(1.-smoothstep(.0,.9,r))*.35;float a=max(c,max(h,g))*vA;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.80,.30),vec3(1.,.98,.86),c),a);}'}));nokta.frustumCulled=false;nokta.renderOrder=5;s1.add(nokta);

/* ---------- kamera ---------- */
const G={la:34,lo:22,k:3};let W=1,H=1,HC=1,f=1,uzakK=3,kirli=true,ox=0,oy=0,hox=0,hoy=0;const enK=560;
const esik=()=>clamp(Math.min(W,H)/24,16,25),YAY=125;
const egim=k=>44*RAD*yum(Math.log(13),Math.log(105),Math.log(k));
const P=new T.Vector3,hedefY=new T.Vector3,kz=new T.Vector3,dg=new T.Vector3;
function kamera(){
  G.k=clamp(G.k,uzakK*.82,enK);G.la=clamp(G.la,-78,82);G.lo=((G.lo+540)%360)-180;
  const a=f*RAD/G.k,t=egim(G.k);yon(G.la,G.lo,P);dg.set(0,1,0).cross(P).normalize();kz.copy(P).cross(dg).normalize();
  cam.position.copy(P).addScaledVector(P,a*Math.cos(t)).addScaledVector(kz,-a*Math.sin(t));
  cam.up.copy(kz);cam.near=clamp(a*.25,.002,1);cam.updateProjectionMatrix();cam.lookAt(P);cam.updateMatrixWorld();
  isik.copy(P).multiplyScalar(.62).addScaledVector(dg,-.72).addScaledVector(kz,.55).normalize();
  for(const g of[gun1,gun2])g.position.copy(P).multiplyScalar(.9).addScaledVector(dg,-.9).addScaledVector(kz,-.15).multiplyScalar(5);
  U.uFar.value=1-yum(7,26,G.k);U.uH.value=clamp(Math.pow(9/G.k,.62),.05,1.15);
}
function boyut(){const r=el.parentElement.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);HC=H+(document.getElementById('zaman')?.offsetHeight||0);el.style.height=HC+'px';const o=uzakK;
  rd.setPixelRatio(oran);rd.setSize(W,HC,false);cam.aspect=W/H;f=H/2/Math.tan(17.5*RAD);
  const R=Math.min(W*.43,H*.33);const a=Math.sqrt((f/R)**2+1)-1;uzakK=f*RAD/a;if(G.k<=o*1.05||G.k<uzakK)G.k=uzakK;ekr.value.set(W,HC);cam.setViewOffset(W,H,ox,oy,W,HC);
  for(const m of s1.children)if(m.material?.uniforms?.uP)m.material.uniforms.uP.value=oran;kirli=true;sonKume=0}
let oran=Math.min(devicePixelRatio||1,2);
const px=new T.Vector3;
function ekran(n,c){px.copy(n).project(cam);const g=n.dot(cam.position);return[(px.x+1)/2*W,(1-px.y)/2*HC,g>1.0005&&px.z<1]}

/* ---------- düğümler (yapı modelleri + etiketler) ---------- */
let yilHam=0,eserAcik=true,etkin=[],grup=[],secili=null,rota=false,UYG=[],yilSimdi=0;
const dug=new Map(),uyE=new Map(),mzE=new Map();
const golge=new T.Mesh(new T.CircleGeometry(.68,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#1a1a4a',transparent:true,opacity:.28,depthWrite:false}));
let kucukDoku=null;
const modelSil=g=>{s2.remove(g);for(const q of g.children)if(q.userData.tek){q.geometry.dispose();q.material.dispose()}};
const onem=e=>(e.final?8:0)+(e.hoca?4:0)+(e.slayt?-2:0)+(e.img.length?1:0);
function model(e){const g=new T.Group;let m;
  if(['resim','mozaik','hali'].includes(e.ikon)){m=new T.Mesh(Modeller.panel(e.ikon),mL);g.add(m);
    if(e.k>=0&&kucukDoku){const p=new T.PlaneGeometry(.66,e.ikon==='hali'?.74:.66),uv=p.attributes.uv,c=e.k%16,r=Math.floor(e.k/16);for(let i=0;i<4;i++)uv.setXY(i,(c+uv.getX(i)*.96+.02)/16,1-(r+1-uv.getY(i)*.96-.02)/20);
      const q=new T.Mesh(p,new T.MeshBasicMaterial({map:kucukDoku,toneMapped:false}));q.userData.tek=1;q.position.set(0,e.ikon==='hali'?.45:e.ikon==='mozaik'?.46:.52,e.ikon==='hali'?0:.005);g.add(q)}}
  else{m=new T.Mesh(Modeller.al(e.ikon),mL);g.add(m)}
  const s=golge.clone();s.position.y=.002;s.renderOrder=-1;g.add(s);return g}
function dugumAl(key){let d=dug.get(key);if(!d){const e=document.createElement('div');e.className='dg';e.style.opacity=0;e.innerHTML='<button></button><span class="say" hidden></span><span class="ad" aria-hidden="true"></span>';kat.append(e);
  d={key,el:e,bt:e.children[0],say:e.children[1],ad:e.children[2],s:0,h:0,n:new T.Vector3,im:''};d.bt.addEventListener('click',()=>{if(!surukledi)olay.tikla(d.es,d.yer)});dug.set(key,d)}return d}
// Yakınlaşınca aynı yerdeki eserler yan yana açılır. Aralık ekranda sabit (~50 px) olduğundan yaklaştıkça
// gerçek yerlerine toplanırlar. Önemliler yerinde kalır, ötekiler karada en yakın boş noktaya konur.
let yayK=0,bM=null;
const karada=(la,lo)=>{if(!bM){const g=U.tB.value.image;if(!(g?.width>1000))return true;const c=document.createElement('canvas');c.width=1480;c.height=840;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g,0,0,1480,840);const d=x.getImageData(0,0,1480,840).data;bM=new Uint8Array(1480*840);for(let i=0;i<bM.length;i++)bM[i]=d[i*4]}
  if(lo<=-12||lo>=62||la<=18||la>=60)return true;return bM[Math.floor((60-la)*20)*1480+Math.floor((lo+12)*20)]>133};
function yayil(k=Math.max(YAY,G.k)){yayK=k;const D=50/k,kon=[];
  for(const e of[...etkin].sort((a,b)=>(b===secili)-(a===secili)||onem(b)-onem(a))){const p=e._p,c=Math.cos(p.la*RAD),x0=p.lo*c,y0=p.la*.74;let iyi=null,yedek=null;
    for(let h=0;h<26&&!iyi;h++){const R=h*D*.5,n=h?Math.ceil(h*3.2):1;for(let i=0;i<n;i++){const t=(i/n+h*.13)*6.283,x=x0+R*Math.cos(t),y=y0+R*Math.sin(t);if(kon.some(q=>{const u=x-q[0],v=y-q[1];return u*u+v*v<D*D*.96}))continue;yedek??=[x,y];if(!h||karada(y/.74,x/c)){iyi=[x,y];break}}}
    const q=iyi||yedek||[x0,y0];kon.push(q);e._n=yon(q[1]/.74,q[0]/c)}}
function kumele(){
  if(G.k>=YAY*.85&&Math.abs(Math.log(G.k/yayK))>.10)yayil(Math.max(YAY*.9,G.k));
  sehirSec();const e0=esik(),k=G.k,istek=new Set,aday=[];
  const mrk=i=>{const p=ekran(i.n);return p[2]&&p[0]>-50&&p[0]<W+50&&p[1]>-40&&p[1]<HC+40?p:null};
  if(!eserAcik){for(const d of dug.values())d.h=0;nk.setDrawRange(0,0);for(const d of uyE.values())d.el.remove();uyE.clear();kirli=true;return}
  const once=secili&&k<e0*.92?[{key:'y:'+secili.yer,es:[secili],n:secili._p.n,pr:999,yer:secili.yer}]:[];aday.push(...once);
  if(k>=e0*.92){
    if(k>=YAY*.9)for(const e of etkin)aday.push({key:e.id,es:[e],n:e._n,pr:onem(e)+(e===secili?99:0),yer:e.yer});
    else for(const g of grup)aday.push({key:'y:'+g.yer,es:g.es,n:g.n,pr:g.pr+(secili&&g.es.includes(secili)?99:0),yer:g.yer});
  }
  aday.sort((a,b)=>b.pr-a.pr);const kon=[];
  for(const a of aday){const p=mrk(a);if(!p)continue;const ara=k>=YAY*.9?36:70;if(kon.some(q=>Math.abs(q[0]-p[0])<ara&&Math.abs(q[1]-p[1])<ara*.92))continue;kon.push(p);istek.add(a.key);
    const d=dugumAl(a.key);d.es=a.es;d.yer=a.yer;if(!d.g||!d.hn)d.n.copy(a.n);d.hn=a.n;d.h=1;const on=secili&&a.es.includes(secili)?secili:a.es[0];const im=on.id+'|'+a.es.length+(on===secili);
    if(d.im!==im){d.im=im;if(d.g)modelSil(d.g);d.g=model(on);s2.add(d.g);const c=a.es.length>1,ad=c?on._p.kisa:on.ad;d.ad.textContent=ad;d.ag=0;d.say.hidden=!c;d.say.textContent=a.es.length;d.el.classList.toggle('sec',on===secili);d.el.classList.toggle('yl',!c&&!!on.final);d.bt.setAttribute('aria-label',c?`${ad}, ${a.es.length} eser`:on.ad)}}
  for(const[q,d]of dug)if(!istek.has(q))d.h=0;
  // parıltılar
  const po=nk.attributes.position,an=nk.attributes.a;let i=0;const gor=new Set([...dug.values()].filter(d=>d.h).map(d=>d.yer));
  for(const g of grup){if(i>=MAXN)break;po.setXYZ(i,g.n.x*1.004,g.n.y*1.004,g.n.z*1.004);an.setXY(i,gor.has(g.yer)?0:1,(g.p.la*7.3+g.p.lo*3.1)%1);i++}
  nk.setDrawRange(0,i);po.needsUpdate=an.needsUpdate=true;
  // uygarlık adları
  const ug=adAcik&&k>=10&&k<e0*1.35?UYG.filter(u=>u.t0<=yilSimdi&&u.t1>=yilSimdi):[];const us=new Set(ug.map(u=>u.id));
  for(const[q,d]of uyE)if(!us.has(q)){d.el.remove();uyE.delete(q)}
  for(const u of ug)if(!uyE.has(u.id)){const d=document.createElement('div');d.className='uy';d.style.opacity=0;d.innerHTML='<button></button>';d.firstChild.textContent=u.ad;d.firstChild.addEventListener('click',()=>{if(!surukledi)olay.uygarlik(u)});kat.append(d);uyE.set(u.id,{el:d,n:yon(u.en,u.boy),u})}
  kirli=true}
// yazı tipi sonradan gelince etiket genişlikleri yeniden ölçülür
document.fonts?.addEventListener('loadingdone',()=>{for(const d of dug.values())d.ag=0;for(const d of mzE.values())d.g=undefined;for(const d of uyE.values())d.g=undefined;for(const d of shK.values())d.w=0;kirli=true});
const _e=new T.Vector3;
function yerlestir(dt){let can=false;const t=egim(G.k),eg=Math.max(0,50*RAD-t),sx=W-2*hox,dolu=[[0,0,176,56],[sx-116,0,W,56],[sx-60,H/2-80,sx,H/2+80],[sx/2-150,H-58,sx/2+150,H]];if(kutuD)dolu.push(kutuD);if(W>=820&&SH.length)dolu.push([0,H-100,125,H]);const s=[...dug.values()].sort((a,b)=>b.h-a.h||(b.es.includes(secili)-a.es.includes(secili))||b.es.length-a.es.length||onem(b.es[0])-onem(a.es[0]));
  const yk=yum(YAY*.9,YAY*1.25,G.k);
  for(const d of s){const fark=d.h-d.s;if(Math.abs(fark)>.004){d.s+=fark*Math.min(1,dt*(d.h?7:12));can=true}else d.s=d.h;
    if(d.hn&&d.n.distanceToSquared(d.hn)>1e-12){d.n.lerp(d.hn,Math.min(1,dt*9)).normalize();can=true}
    if(!d.h&&d.s<.02){if(d.g)modelSil(d.g);d.el.remove();dug.delete(d.key);continue}
    const p=ekran(d.n),gz=!p[2]||p[0]<-60||p[0]>W+60||p[1]<-60||p[1]>HC+60;d.g.visible=!gz;d.el.style.visibility=gz?'hidden':'';if(gz)continue;
    const sc=d.es.includes(secili);d.b??=1;const hb=sc?1.35:1;if(Math.abs(hb-d.b)>.01){d.b+=(hb-d.b)*Math.min(1,dt*8);can=true}
    const z=_e.copy(d.n).sub(cam.position).dot(_v.copy(P).sub(cam.position).normalize());const o=(d.es.length>1?60:54)*d.b*(1-.12*yk)*z/f;
    cerceve(d.n,_m,eg);d.g.quaternion.setFromRotationMatrix(_m);d.g.position.copy(d.n);const e=d.s*(1+.35*Math.sin(Math.PI*d.s)*(d.h?1:0));d.g.scale.setScalar(o*e);
    d.el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;d.el.style.opacity=d.s.toFixed(2);d.el.style.zIndex=sc?3:1;d.p=p;dolu.push([p[0]-19,p[1]-33,p[0]+19,p[1]+8,d])}
  const cak=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  for(const[sh,d]of mzE){const p=ekran(d.n);d.g??=d.el.firstChild.offsetWidth/2+3;let ok=false,x,y;if(p[2])for(const[a,b]of[[0,0],[0,-34],[0,34],[-d.g-12,0],[d.g+12,0]]){x=p[0]+a;y=p[1]+b;const q=[x-d.g,y-18,x+d.g,y+18];if(!dolu.some(z=>cak(q,z))){dolu.push(q);ok=true;break}}d.el.style.visibility=ok&&x>-40&&x<W+40&&y>-20&&y<H+20?'':'hidden';if(ok)d.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
  s.sort((a,b)=>b.es.includes(secili)-a.es.includes(secili));
  for(const d of s){if(!d.p||!dug.has(d.key)||d.el.style.visibility)continue;if(!d.ag){d.ag=d.ad.offsetWidth/2+1;d.ah=d.ad.offsetHeight}const q=[d.p[0]-d.ag+5,d.p[1]+13,d.p[0]+d.ag-5,d.p[1]+9+d.ah],v=dolu.some(z=>z[4]!==d&&cak(q,z))||q[0]<-14||q[2]>W+14;if(!v||d.es.includes(secili))dolu.push(q);d.ad.classList.toggle('gz',v&&!d.es.includes(secili))}
  for(const d of [...shK.values()].sort((a,b)=>b.s.p-a.s.p)){const p=ekran(d.s.n);if(!d.w){d.w=d.bt.offsetWidth;d.h=d.bt.offsetHeight/2;d.x=d.bt.offsetLeft}const q=[p[0]-6,p[1]-d.h+3,p[0]+d.x+d.w,p[1]+d.h-3],v=!p[2]||q[0]<2||q[2]>sx-2||dolu.some(z=>cak(q,z));if(!v)dolu.push(q);d.el.style.visibility=v?'hidden':'';if(!v)d.el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}
  for(const d of uyE.values()){const p=ekran(d.n);d.g??=d.el.firstChild.offsetWidth/2;const q=[p[0]-d.g,p[1]-14,p[0]+d.g,p[1]+14],v=!p[2]||q[1]<4||q[0]<4||q[2]>sx-4||dolu.some(z=>cak(q,z));if(!v)dolu.push(q);d.el.style.opacity=v?0:1;d.el.style.visibility=v||p[0]<-60||p[0]>W+60||p[1]<-20||p[1]>H+20?'hidden':'';d.el.style.pointerEvents='none';d.el.firstChild.style.pointerEvents=v?'none':'';d.el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}
  const kk=G.k;let yeni=0;for(const g of cogr){const gor=g.acik&&kk>=g.k0&&kk<(g.ust??g.k1)&&yilSimdi>=g.t0&&yilSimdi<g.t1;let p=null,v=true;if(gor){p=ekran(g.n);v=!p[2]||p[0]<10||p[0]>W-10||p[1]<50||p[1]>H-20}
    if(v){if(g.el){g.el.remove();g.el=null}continue}
    if(!g.el){if(++yeni>14){can=true;continue}const d=g.el=document.createElement('div');d.className='ge '+g.c;d.innerHTML=(g.sim?`<i>${g.sim}</i>`:'')+'<button></button>';const b=d.querySelector('button');b.textContent=g.ad;if(g.alt){const q=document.createElement('small');q.textContent=g.alt;b.append(q)}if(g.tik)b.addEventListener('click',()=>{if(!surukledi)g.tik()});else b.disabled=true;kat.append(d);g.w=b.offsetWidth/2+1;g.h=b.offsetHeight/2;if(kk<10&&!g.sim){g.w-=4;g.h-=6.5}}
    let ok=false,y;for(const a of g.sim?[g.h+9,-g.h-12]:kk<10?[0]:[0,-22,22]){y=a;const q=[p[0]-g.w,p[1]+y-g.h,p[0]+g.w,p[1]+y+g.h];if(q[0]>2&&q[2]<sx-2&&!dolu.some(z=>cak(q,z))){dolu.push(q);if(g.sim)dolu.push([p[0]-8,p[1]-8,p[0]+8,p[1]+8]);ok=true;break}}
    const nk2=g.c==='olay';if(!ok&&g.id&&g.id===secYer){y=g.h+9;ok=true}g.el.classList.toggle('gz',!ok);g.el.style.visibility=ok||nk2?'':'hidden';if(ok||nk2){y??=0;g.el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;g.el.style.setProperty('--y',y+'px')}}
  return can}
let secYer=null,cogr=[],yukH=null,sonKat=null;
let kaD=null;const karaMi=(la,lo)=>{if(!kaD){const r=U.tW.value.image;if(!r?.width)return true;const c=document.createElement('canvas');c.width=1440;c.height=720;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(r,0,0,1440,720);kaD=x.getImageData(0,0,1440,720).data}return kaD[(Math.min(719,Math.floor((90-la)*4))*1440+Math.min(1439,Math.floor((lo+180)*4)))*4]>124};

/* ---------- katmanlar: kıyı, iklim, yükseklik ---------- */
const hedef={uIk:0,uYk:0,uSu:0};
function katmanAdim(dt){let c=false;for(const q in hedef){const u=U[q],f=hedef[q]-u.value;if(Math.abs(f)>.004){u.value+=f*Math.min(1,sakin?1:dt*7);c=true;if(q==='uSu')sonKume=0}else u.value=hedef[q]}
  if(U.uIf.value<1){U.uIf.value=Math.min(1,U.uIf.value+(sakin?1:dt*2.4));c=true}return c}
const duz=t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t};
let KE=[],kNo=0,kSay=0;const kD=new Map;
const kAl=i=>{let d=kD.get(i);if(!d){d={s:0,p:resimAl(`c/s${i}.webp`).then(t=>d.t=duz(t)).catch(e=>{kD.delete(i);throw e})};kD.set(i,d)}d.s=++kSay;return d.p};
function kiyiYil(y){if(!KE.length)return;let i=0;while(i<KE.length-2&&y>=KE[i+1])i++;const f=clamp((y-KE[i])/(KE[i+1]-KE[i]),0,1),no=++kNo;
  const koy=(a,b)=>{U.sA.value=a;U.sB.value=b;U.uSf.value=f;U.uSk.value=1;kirli=true;while(kD.size>4){let en=null;for(const[z,e]of kD)if(e.t&&e.t!==a&&e.t!==b&&(en===null||e.s<kD.get(en).s))en=z;if(en===null)break;kD.get(en).t.dispose();kD.delete(en)}};
  const a=kD.get(i)?.t,b=kD.get(i+1)?.t;if(a&&b){kD.get(i).s=kD.get(i+1).s=++kSay;koy(a,b);maskeYap(a,b,f);return}
  setTimeout(()=>{if(no===kNo)Promise.all([kAl(i),kAl(i+1)]).then(([a,b])=>{if(no===kNo){koy(a,b);maskeYap(a,b,f)}}).catch(()=>{})},160)}
// ağaç ve dağlar o tarihte denizde ya da buz altındaysa gizlenir
let mNo=0,kiyiD=null;function maskeYap(a,b,f){const no=++mNo;setTimeout(()=>{if(no!==mNo)return;const t=f<.5?a:b,c=document.createElement('canvas');c.width=740;c.height=420;const x=c.getContext('2d',{willReadFrequently:true});try{x.drawImage(t.image,0,0,2048,1162,0,0,740,420);const d=kiyiD=x.getImageData(0,0,740,420).data;
   ormanMaske=e=>{if(e.o<-12||e.o>=62||e.a>60||e.a<=18)return!(yilHam<-8000&&e.a>57);const i=(Math.floor((60-e.a)*10)*740+Math.floor((e.o+12)*10))*4;return!(d[i+2]>118||d[i+1]>110&&d[i]<132)};ormanOlc=-1;kirli=true}catch{}},260)}
/* iklim: seçilen adımın sınıf haritası yumuşatılıp dokuya basılır */
const buyu=Math.min(innerWidth,innerHeight)<700?2:3,iRT=[0,1].map(()=>null);let iSira=0,iSinif=null,iNo=0,iPal=null;const iRes=new Map;
const iM=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},p:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D t,p;
void main(){vec2 q=vec2(u.x,1.-u.y)*vec2(740.,780.)-.5,i=floor(q),f=q-i;float ust=(q.y+.5<420.)?1.:0.;float z[32];for(int n=0;n<32;n++)z[n]=0.;
 for(int y=-2;y<4;y++)for(int x=-2;x<4;x++){vec2 o=vec2(float(x),float(y));float r=i.y+o.y;r=ust>.5?clamp(r,0.,419.):clamp(r,420.,779.);float c=clamp(i.x+o.x,0.,739.);vec2 e=o-f;
  z[int(texelFetch(t,ivec2(int(c),779-int(r)),0).r*255./8.+.5)&31]+=exp(-dot(e,e)*.42);}
 float en=0.,ik=0.;int ek=0;for(int n=0;n<32;n++){if(z[n]>en){ik=en;en=z[n];ek=n;}else ik=max(ik,z[n]);}
 gl_FragColor=vec4(texelFetch(p,ivec2(ek,0),0).rgb,smoothstep(.0,1.1,en-ik));}`});
const iS=new T.Scene,iC=new T.OrthographicCamera(-1,1,1,-1,0,1);iS.add(new T.Mesh(new T.PlaneGeometry(2,2),iM));
const iAl=n=>{let d=iRes.get(n);if(!d){d=new Promise((ok,no)=>{const r=new Image;r.onload=()=>ok(r);r.onerror=no;r.src=`c/k${n}.webp`});d.catch(()=>iRes.delete(n));iRes.set(n,d);if(iRes.size>2)iRes.delete(iRes.keys().next().value)}return d};
function iklimAdim(i,bit){const no=++iNo;iAl(i>>4).then(r=>{if(no!==iNo)return;const c=document.createElement('canvas');c.width=740;c.height=780;const x=c.getContext('2d',{willReadFrequently:true});const j=i&15;x.drawImage(r,(j&3)*740,(j>>2)*780,740,780,0,0,740,780);
   const d=x.getImageData(0,0,740,780).data;iSinif=new Uint8Array(740*780);for(let n=0;n<iSinif.length;n++)iSinif[n]=Math.round(d[n*4]/8);
   const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.NearestFilter;iM.uniforms.t.value=t;iM.uniforms.p.value=iPal;
   const yeni=1-iSira;iRT[yeni]??=new T.WebGLRenderTarget(740*buyu,780*buyu,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
   rd.setRenderTarget(iRT[yeni]);rd.render(iS,iC);rd.setRenderTarget(null);t.dispose();
   U.iA.value=U.iB.value===bosDoku?iRT[yeni].texture:iRT[iSira].texture;U.iB.value=iRT[yeni].texture;U.uIf.value=U.iA.value===U.iB.value?1:0;iSira=yeni;kirli=true;bit?.()}).catch(()=>{if(no===iNo)bit?.(true)})}
const iklimKodu=(la,lo)=>{if(!iSinif)return 0;return la<60&&la>18&&lo>-12&&lo<62?iSinif[Math.floor((60-la)*10)*740+Math.floor((lo+12)*10)]:iSinif[(420+Math.min(359,Math.floor((90-la)*2)))*740+Math.min(719,Math.floor((lo+180)*2))]};
const isn=new T.Raycaster,kr=new T.Sphere(new T.Vector3,1);
function yerBul(x,y){isn.setFromCamera({x:x/W*2-1,y:1-y/HC*2},cam);const v=isn.ray.intersectSphere(kr,_e);return v?enboy(v):null}

/* ---------- rotalar ---------- */
function rotaKur(canli){const l=(secili?[secili]:rota?etkin:[]),h=[],sh=new Map,gr=new Set;
  for(const e of l){const a=(G.k>=YAY*.9||e===secili?e._n:e._p.n)||e._p.n;
    if(e._geldi)h.push({a:e._geldi.n,b:a});
    if(e._via){h.push({a,b:e._via.n},{a:e._via.n,b:a});sh.set(e._via.sehir,e._via.n)}
    for(const m of e._m){if(m.n.angleTo(e._p.n)<.0035||e.oksuz)continue;const q=e.yer+m.sehir;if(!gr.has(q)||e===secili){h.push({a:e===secili?a:e._p.n,b:m.n});gr.add(q)}sh.set(m.sehir,m.n)}}
  yayKur(h,canli);
  for(const[q,d]of mzE)if(!sh.has(q)){d.el.remove();mzE.delete(q)}
  for(const[q,n]of sh)if(!mzE.has(q)){const d=document.createElement('div');d.className='mz';d.innerHTML='<button><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 1 5v1.5h14V5zM2.5 7.5h2V12h-2zM7 7.500h2V12H7zm4.500 0h2V12h-2zM1 13h14v2H1z"/></svg><span></span></button>';d.querySelector('span').textContent=q;d.firstChild.setAttribute('aria-label',q+' müzelerindeki eserler');d.firstChild.addEventListener('click',()=>{if(!surukledi)olay.muze(q)});kat.append(d);mzE.set(q,{el:d,n})}
  kirli=true}

/* ---------- döngü ---------- */
let don=!sakin,son=performance.now(),sonKume=0,uNo=0,sonK=0,yavas=0,say=0;
function kare(t){requestAnimationFrame(kare);if(document.hidden)return;const dt=Math.min(.06,(t-son)/1000);
  const uz=G.k<esik()*1.1;
  if(hox!==ox||hoy!==oy){ox+=(hox-ox)*Math.min(1,dt*9);oy+=(hoy-oy)*Math.min(1,dt*9);if(Math.abs(hox-ox)+Math.abs(hoy-oy)<.5){ox=hox;oy=hoy}cam.setViewOffset(W,H,ox,oy,W,HC);kirli=true}
  if(don&&!par.size){G.lo+=dt*4.2;kirli=true}
  const surekli=!sakin&&(uz||yaylar.children.length||true&&nk.drawRange.count&&G.k<60);
  if(!kirli&&!surekli){son=t;return}
  if(!kirli&&!uz&&t-son<30)return;
  son=t;kirli=false;
  U.uT.value=(t/1000)%1000;kamera();
  if(t-sonKume>140||sonKume===0){if(sonKume===0||Math.abs(G.k-sonK)>sonK*.01||hareket){sonKume=t;sonK=G.k;hareket=false;kumele();kirli=false}}
  const c=1-yum(7,13,G.k);for(const b of bulutlar){const u=b.userData;b.visible=c>.01;if(!b.visible)continue;const n=yon(u.a,u.o+t/1000*u.h*(sakin?0:1),_v).clone();cerceve(n,_m,38*RAD);b.quaternion.setFromRotationMatrix(_m);b.position.copy(n).multiplyScalar(1.07);b.scale.setScalar(u.b*c*.9)}
  ay.visible=c>.01&&W>H*.9||c>.01&&H>560;ay.position.copy(P).multiplyScalar(.75).addScaledVector(dg,-.93).addScaledVector(kz,-.98);ay.rotation.y=t/9000;
  ormanGuncelle(G.k);if(nehir){izCiz(yilHam);nehir.visible=G.k>9-U.uSu.value*4;nehirU.uW.value=clamp(G.k/18,1.2,5)*(1+U.uSu.value*.3);nehirU.uA.value=yum(9-U.uSu.value*4,18-U.uSu.value*8,G.k)}
  nokta.material.uniforms.uS.value=clamp(.55+G.k/26,.75,1.1);nokta.visible=G.k>=10;shN.material.uniforms.uS.value=clamp(.3+G.k/42,.34,1.25)*(SH.length<700?clamp(1.5-G.k/60,1,1.5):1);
  if(yaylar.children.length){if(buyume<1){buyume=Math.min(1,buyume+dt/1.1);kirli=true}const{dis,ic}=yaylar.userData;for(const m of[dis,ic])m.material.uniforms.uG.value=buyume;dis.material.uniforms.uW.value=secili?8:6;ic.material.uniforms.uW.value=secili?5:3.4;
    for(const u of uclar){const z=Math.max(.001,_e.copy(u.userData.p).sub(cam.position).length());u.visible=buyume>.97;u.scale.setScalar((secili?17:13)*z/f);u.position.copy(u.userData.p)}}
  if(katmanAdim(dt||.016))kirli=true;
  if(yerlestir(dt||.016))kirli=true;
  rd.clear();rd.render(s1,cam);rd.clearDepth();rd.render(s2,cam);
  olay.kare?.(G.k,esik(),YAY);
  const g=performance.now()-t;if(g>45){if(++yavas>20&&oran>1.3){oran=1.25;yavas=0;boyut()}}else if(yavas)yavas--;
}
let hareket=true;
/* ---------- uçuş ---------- */
function uc(la,lo,k,sure=1100,bit){const no=++uNo;don=false;k=clamp(k,uzakK,enK);const a=yon(G.la,G.lo),b=yon(la,lo),w=a.angleTo(b),k0=G.k,t0=performance.now();if(sakin)sure=0;
  const px=w/RAD*Math.min(k0,k),dip=clamp(Math.log(Math.max(1,px/(Math.min(W,H)*.9))),0,2.6);
  const git=t=>{if(no!==uNo)return;const u=sure?clamp((t-t0)/sure,0,1):1,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
    G.k=Math.exp(Math.log(k0)+(Math.log(k)-Math.log(k0))*e-dip*Math.sin(Math.PI*e));
    const r=w<1e-6?0:dip>.05?e:(Math.abs(k/k0-1)<.05?e:(1-Math.pow(k0/k,e))/(1-k0/k));
    if(w>1e-6){const q=clamp(r,0,1);_v.copy(a).multiplyScalar(Math.sin((1-q)*w)).addScaledVector(b,Math.sin(q*w)).divideScalar(Math.sin(w));[G.la,G.lo]=enboy(_v.normalize())}
    hareket=kirli=true;if(u<1)requestAnimationFrame(git);else{sonKume=0;bit?.()}};requestAnimationFrame(git)}
function sigdir(ns,en=40,sure,bit){if(!ns.length)return;const m=new T.Vector3;ns.forEach(n=>m.add(n));if(ns.length===2)m.copy(ns[0]).add(ns[1]);if(m.length()<.1)m.copy(ns[0]);m.normalize();let w=0;for(const n of ns)w=Math.max(w,n.angleTo(m));const[la,lo]=enboy(m);
  const gw=Math.max(140,W-hox*2-90),gh=Math.max(120,H-hoy*2-130);uc(la,lo,Math.min(en,Math.min(gw,gh*1.15)/Math.max(.4,2*Math.sin(Math.min(w,1.5))/RAD)),sure,bit)}

/* ---------- dokunma ---------- */
let tikB=0;const par=new Map();let surukledi=false,ilk=null,hiz=[0,0],sonT=0,sonTik=0;const S=el.parentElement,UI='#ust,#sagda,#altta,#kutu,#katmenu';
const orta=()=>{const a=[...par.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:{x:a[0].x,y:a[0].y,d:0}};
function kaydir(dx,dy){const c=Math.max(.25,Math.cos(G.la*RAD)),q=Math.max(G.k,uzakK*.9);G.lo-=dx/q/c;G.la+=dy/q/Math.cos(egim(G.k));hareket=kirli=true}
function yakinlas(z,x,y){const k0=G.k;G.k=clamp(G.k*z,uzakK*.82,enK);if(k0>8){const cx=x-W/2+ox,cy=y-H/2+oy,c=Math.max(.25,Math.cos(G.la*RAD));G.lo+=cx*(1/k0-1/G.k)/c;G.la-=cy*(1/k0-1/G.k)/Math.cos(egim(G.k))}hareket=kirli=true}
const yerel=e=>{const r=S.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
S.addEventListener('pointerdown',e=>{if(e.target.closest(UI)&&!par.size||e.button>0)return;uNo++;don=false;olay.dokundu?.();if(!par.size)surukledi=false;par.set(e.pointerId,yerel(e));const o=orta();ilk={x:o.x,y:o.y};hiz=[0,0];sonT=e.timeStamp});
addEventListener('pointermove',e=>{if(!par.has(e.pointerId))return;const a=orta();par.set(e.pointerId,yerel(e));const b=orta();if(!surukledi&&par.size===1&&Math.hypot(b.x-ilk.x,b.y-ilk.y)<7)return;if(!surukledi){surukledi=true;S.classList.add('tut')}
  kaydir(b.x-a.x,b.y-a.y);const dt=Math.max(1,e.timeStamp-sonT);sonT=e.timeStamp;hiz=[.6*hiz[0]+.4*(b.x-a.x)/dt,.6*hiz[1]+.4*(b.y-a.y)/dt];if(par.size>1&&a.d>0){yakinlas(b.d/a.d,b.x,b.y);hiz=[0,0]}});
const birak=e=>{if(!par.delete(e.pointerId))return;if(par.size){ilk={x:-99,y:-99};return}S.classList.remove('tut');
  if(surukledi){setTimeout(()=>surukledi=false,0);sonKume=0;kirli=true;if(e.timeStamp-sonT<60&&Math.hypot(...hiz)>.12&&!sakin){const no=++uNo;let t0=performance.now();const g=t=>{if(no!==uNo)return;const d=t-t0;t0=t;const s=Math.exp(-d/330);kaydir(hiz[0]*d,hiz[1]*d);hiz=[hiz[0]*s,hiz[1]*s];if(Math.hypot(...hiz)>.02)requestAnimationFrame(g);else sonKume=0};requestAnimationFrame(g)}}
  else if(!e.target.closest?.('button')&&e.type==='pointerup'){const p=yerel(e);if(e.timeStamp-sonTik<330){clearTimeout(tikB);adim(2.4,p.x,p.y);sonTik=0}else{sonTik=e.timeStamp;clearTimeout(tikB);tikB=setTimeout(()=>{const q=yerBul(p.x,p.y);if(q)olay.yer?.(q[0],q[1])},340)}}};
addEventListener('pointerup',birak);addEventListener('pointercancel',birak);
function adim(z,x=W/2-ox,y=H/2-oy){const no=++uNo;don=false;let n=0;const N=16,g=Math.pow(z,1/N);const s=()=>{if(no!==uNo)return;yakinlas(g,x,y);if(++n<N)requestAnimationFrame(s);else sonKume=0};s()}
S.addEventListener('wheel',e=>{if(e.target.closest(UI))return;e.preventDefault();uNo++;don=false;olay.dokundu?.();const p=yerel(e);yakinlas(Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1),-240,240)*(e.ctrlKey?.01:.0024)),p.x,p.y)},{passive:false});

const resimAl=u=>new Promise((ok,no)=>new T.TextureLoader().load(u,ok,undefined,no));
const veriDoku=t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};
el.addEventListener('webglcontextlost',e=>{e.preventDefault();olay.baglam?.(true)});el.addEventListener('webglcontextrestored',()=>{sonKume=0;hareket=kirli=true;olay.baglam?.(false)});
new ResizeObserver(()=>{boyut();olay.boyut?.()}).observe(el.parentElement);boyut();
return{yon,G,uc,sigdir,adim,boyut,
 async yukle(){U.tW.value=veriDoku(await resimAl('dunya.webp'));kirli=true;requestAnimationFrame(kare);
   resimAl('bolge.webp').then(t=>{veriDoku(t).wrapS=T.ClampToEdgeWrapping;U.tB.value=t;U.uB.value=1;yayK=.001;sonKume=0;kirli=true}).catch(()=>{});
   resimAl('thumbs.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;kucukDoku=t;for(const d of dug.values())d.im='';sonKume=0;kirli=true}).catch(()=>{})},
 bitki,nehirKur,
 kiyilar(l){KE=l;kiyiYil(yilHam)},
 palet(r){iPal=new T.DataTexture(new Uint8Array(r.flatMap(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(255))),r.length,1);iPal.needsUpdate=true},
 iklimAdim,iklimKodu,yerBul,secYer(i){secYer=i;kirli=true},
 esereUc(e,k,sure){yayil(Math.max(YAY*.9,k));const[a,b]=enboy(e._n);uc(a,b,k,sure)},
 denizMi(la,lo){return kiyiD&&la>18&&la<60&&lo>-12&&lo<62&&kiyiD[(Math.floor((60-la)*10)*740+Math.floor((lo+12)*10))*4+1]>110?kiyiD[(Math.floor((60-la)*10)*740+Math.floor((lo+12)*10))*4]<126:la>18&&la<60&&lo>-12&&lo<62?!karada(la,lo):!karaMi(la,lo)},
 katman(o){adAcik=o.adlar!==false;hedef.uIk=o.zemin==='iklim'?1:0;hedef.uYk=o.zemin==='yuk'?1:0;hedef.uSu=o.su?1:0;ormanKat=o.zemin==='iklim'?[0,0]:o.zemin==='yuk'?[0,1.35]:[1,1];ormanOlc=-1;eserAcik=o.eser;
   if(o.zemin==='yuk'&&U.tY.value===bosDoku){hedef.uYk=0;resimAl('c/yuk.webp').then(t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;U.tY.value=t;yukH?.();kirli=true}).catch(()=>olay.olmadi?.('Yükseklik haritası yüklenemedi. Sayfayı yenile.'));yukH=()=>{if(o===sonKat)hedef.uYk=1}}sonKat=o;sonKume=0;hareket=kirli=true},
 yerler(l){for(const g of cogr)g.el?.remove();cogr=l.map(g=>({t0:-1e6,t1:1e6,k0:0,k1:1e9,acik:false,...g,n:yon(g.la,g.lo)}));kirli=true},
 yerAc(f,u){for(const g of cogr){g.acik=f(g);g.ust=u?.(g)}kirli=true},
 gorus(n=13){const s=new Map;if(!iSinif)return s;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=yerBul((i+.5)/n*W,60+(j+.5)/n*(H-110));if(!q)continue;const k=iklimKodu(...q);if(karaMi(...q))s.set(k,(s.get(k)||0)+1)}return s},
 uygarliklar(u){UYG=u},bos:(x,y)=>!yerBul(x,y),sehirler,sehirListe:()=>SH,
 goster(l,yil,ham=yil){yilHam=ham;etkin=l;yilSimdi=yil;nehirU.uYil.value=ham;kiyiYil(ham);const m=new Map;for(const e of l){if(!m.has(e.yer))m.set(e.yer,[]);m.get(e.yer).push(e)}grup=[...m].map(([yer,es])=>{es.sort((a,b)=>onem(b)-onem(a)||a.t0-b.t0);return{yer,es,p:es[0]._p,n:es[0]._p.n,pr:onem(es[0])+Math.min(es.length,8)}});yayil();sonKume=0;hareket=kirli=true;if(rota&&!secili)rotaKur()},
 sec(e){if(e===secili&&!e)return;secili=e;sonKume=0;hareket=true;rotaKur(true)},
 rota(a){rota=a;rotaKur(true)},
 kaydirma(x,y){hox=x;hoy=y;kirli=true},
 dunya(){uc(34,22,uzakK,1400,()=>{don=!sakin})},
 dur(){don=false},
 get uzak(){return G.k<esik()*.6},get yayik(){return G.k>=YAY*.9},
 get orta(){return yon(G.la,G.lo)},YAY,esik,
 tani:()=>({k:G.k,la:G.la,lo:G.lo,oran,ucgen:rd.info.render.triangles,dug:dug.size})};
};
