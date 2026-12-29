/* 3D sahne: bardak, shaker, şişe, buz ve sıvılar three.js ile çizilir.
   Koordinatlar tasarım düzleminde düşünülür (400 birim genişlik, tezgâh y=372, y aşağı doğru);
   px/py bunları 3D dünyaya çevirir. Bütün hareketler kare(k, adım, t) içinde t: 0–1 ile hesaplanır. */
window.SAHNE=(()=>{
'use strict';
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sg=(t,a,b)=>cl((t-a)/(b-a));
const io=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),out=t=>1-(1-t)*(1-t)*(1-t);
const dus=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
const rn=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const say=n=>String(Math.round(n*10)/10).replace('.',',');
const PI=Math.PI,RAD=PI/180;

/* ───────── Kaplar: iç profil [y, yarıçap]; hacim profilden hesaplanır ───────── */
const kap=o=>{
 const p=o.p,D=p[p.length-1][0],N=60;
 const w=y=>{y=cl(y,0,D);let i=0;while(i<p.length-2&&y>p[i+1][0])i++;
  const[a,A]=p[i],[b,B]=p[i+1],h=b-a,u=(y-a)/h,q=(B-A)/h,m=i?(B-p[i-1][1])/(b-p[i-1][0]):q,n=p[i+2]?(p[i+2][1]-A)/(p[i+2][0]-a):q,v=u*u,z=v*u;
  return Math.max(0,(2*z-3*v+1)*A+(z-2*v+u)*h*m+(3*v-2*z)*B+(z-v)*h*n)};
 const V=[0];for(let k=1;k<=N;k++){const y=D-(k-.5)*D/N;V.push(V[k-1]+w(y)*w(y))}
 const f=y=>{const k=cl((D-y)/D*N,0,N),i=Math.min(N-1,Math.floor(k));return lerp(V[i],V[i+1],k-i)/V[N]};
 const y=q=>{q=cl(q)*V[N];let i=0;while(i<N-1&&V[i+1]<q)i++;return D-(i+(q-V[i])/(V[i+1]-V[i]))*D/N};
 return{...o,D,w,f,y}};
const G={
 margarita:kap({ad:'Margarita kadehi',h:166,s:1.42,ayak:38,p:[[0,70],[12,69],[23,63],[31,50],[37,36],[44,29],[54,26],[63,20],[69,11],[72,0]]}),
 coupe:kap({ad:'Kup kadeh (coupe)',h:158,s:1.46,ayak:36,p:[[0,64],[14,63],[30,56],[43,41],[51,23],[55,9],[56,0]]}),
 martini:kap({ad:'Martini kadehi',h:168,s:1.4,ayak:37,p:[[0,70],[35,37],[66,6],[70,0]]}),
 rocks:kap({ad:'Kısa bardak (viski)',h:104,s:1.72,p:[[0,50],[90,45]]}),
 highball:kap({ad:'Uzun bardak (highball)',h:166,s:1.42,p:[[0,37],[154,33]]}),
 sarap:kap({ad:'Büyük şarap kadehi',h:190,s:1.28,ayak:37,p:[[0,44],[30,55],[54,58],[80,50],[101,30],[110,12],[113,0]]}),
 flute:kap({ad:'Şampanya kadehi (flüt)',h:200,s:1.24,ayak:30,p:[[0,23],[40,27],[80,24],[108,14],[122,5],[126,0]]}),
 hurricane:kap({ad:'Hurricane bardağı',h:188,s:1.3,ayak:33,p:[[0,41],[30,34],[62,33],[96,43],[126,40],[148,22],[156,0]]}),
 kupa:kap({ad:'Bakır kupa',h:104,s:1.66,p:[[0,48],[96,46]]}),
 irish:kap({ad:'Kulplu cam bardak (ısıya dayanıklı)',h:150,s:1.5,ayak:34,kulp:1,p:[[0,37],[62,36],[92,31],[108,19],[116,7],[118,0]]}),
 bira:kap({ad:'Bira bardağı',h:178,s:1.36,p:[[0,42],[60,40],[120,34],[166,30]]}),
 shot:kap({ad:'Shot bardağı',h:74,s:2,p:[[0,24],[60,19]]}),
 raki:kap({ad:'Rakı bardağı (ince, uzun)',h:158,s:1.44,p:[[0,29],[148,27]]}),
 blender:kap({h:196,s:.98,p:[[0,51],[136,37],[142,34]]}),
 tencere:kap({h:96,s:1.2,p:[[0,68],[80,66],[88,62]]}),
 shaker:kap({h:152,s:1.1,p:[[0,43],[60,41.5],[118,36],[140,32],[146,27]]}),
 mix:kap({h:144,s:1.12,p:[[0,42],[70,41.5],[126,40],[134,34]]})
};
const BAR=372;
/* karıştırma kabı: shaker, karıştırma bardağı ya da ocaktaki tencere */
const kapAd=k=>({shaker:'shaker',ocak:'tencere',blender:'blender'}[k.y]||'mix');

/* ───────── Durum: her adımın öncesi ve sonrası ───────── */
const KATI={nane:'nane',dilim:'dilim',kup:'kup',kasik:'seker',zencefil:'zencefil',biber:'biber',meyve:'meyve',portakal:'portakal'};
/* m[7]: süt, krema, domates suyu gibi arkasını göstermeyen sıvı */
const kt=m=>({c:m[4],ml:hac(m),o:m[7]});
const hac=m=>m[2]=='ml'?m[1]:m[3]=='yumurta'?25:KATI[m[3]]?0:3;
const topla=v=>v.kat.reduce((a,k)=>a+k.ml,0);
const bosluk=v=>1-(v.buz?(v.buz=='kirik'?.5:v.buz=='az'?.08:.4):0)*(v.bp??1);
const seviye=(g,v)=>{const m=topla(v);return m<=0?g.D:g.y(m*v.K/bosluk(v))};
const mixC=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
const kur=k=>{if(k.dur)return k.dur;
 const g=G[k.bar],al=q=>k.adim.filter(a=>a.op=='pour'&&a.to==q).flatMap(a=>a.i).reduce((s,i)=>s+hac(k.mal[i]),0);
 const Vs=al('s'),Vg=Vs*1.22+al('g'),B=k.adim.find(a=>a.op=='ice'&&a.to=='g'),ka=kapAd(k),f0=k.fin[0][0];
 const L=[{g:{kat:[],kati:[],sus:[],K:g.f(g.D*(1-k.dolu))*(B?(B.tip=='kirik'?.5:B.tip=='az'?.92:.6):1)/Vg,ust:g.D*(1-k.dolu)-3,fin:f0},s:{kat:[],kati:[],sus:[],K:G[ka].f(G[ka].D*.6)/(Vs||1),ust:G[ka].D*.3,fin:f0},gp:'wait',sp:'off'}];
 k.adim.forEach((a,j)=>{const n=structuredClone(L[L.length-1]),v=n[a.to||'g'];
  if(a.to=='s'||a.op=='shake'||a.op=='ice'&&k.adim[j+1]?.op=='strain'){n.gp='wait';n.sp='work'}else{n.sp='off';n.gp=a.op=='strain'?'pour':a.op=='garnish'?'son':'work'}
  if(a.op=='rim')n.g.tuz=a.kenar||'tuz';
  if(a.op=='ice'){v.buz=a.tip||'kup';if(a.yari)v.ust=g.D*.5}
  if(a.op=='pour'){a.i.forEach(i=>{const m=k.mal[i];if(KATI[m[3]]){v.kati.push(KATI[m[3]]);if(m[3]=='kasik')v.sekerC=m[4]}else if(a.nokta)v.sus.push('bitter');else if(a.sink){v.kat[0].ml+=hac(m);v.cokC=m[4]}else v.kat.push(kt(m))});
   if(a.sink)v.cok=1;if(a.fizz)v.fizz=1;if(a.sicak)v.sicak=1;if(a.mix)v.kat=[{o:a.mix>1?k.fin[0][2]:0,c:a.mix>1||k.id=='tequila-sunrise'?f0:mixC(k.mal[a.i[0]][4],k.mal[a.i[a.i.length-1]][4],.3),ml:topla(v)}];if(a.kopuk)v.kat.push({c:'#fff8e6',ml:a.kopuk,o:1});if(a.dok)v.kat=[]}
  if(a.op=='muddle')v.ez=1;
  if(a.op=='isit')n.s.sicak=n.s.ocak=1;if(a.op=='karis')n.s.buz=0;
  if(a.op=='karis'||a.op=='stir'||a.op=='shake'||a.op=='isit'){const w=n[a.op=='shake'?'s':a.to],T=topla(w);w.kat=a.to=='s'&&!w.buz&&a.op!='isit'&&a.op!='karis'?[{c:mixC(f0,'#ffffff',.1),ml:T}]:k.fin.map(f=>({c:f[0],ml:T*f[1],o:f[2]}));w.yay=1;w.erik=1}
  if(a.op=='strain'){n.g.kat=k.fin.map(f=>({c:f[0],ml:Vs*1.22*f[1],o:f[2]}));n.s.kat=[];n.s.buz=0;if(n.s.sicak)n.g.sicak=1}
  if(a.op=='garnish')n.g.sus=a.g;
  L.push(n)});
 L[0].gp=L[1].gp;L[0].sp=L[1].sp;return k.dur=L};
const YER=(k,p)=>{const g=G[k.bar],b=g.h*g.s;return{wait:[318,.56],work:[172,Math.min(1,186/b)],pour:[240,Math.min(1,162/b)],son:[200,1]}[p]};
const olc=m=>m[2]=='ml'&&m[1]<=60&&!['fincan','yumurta','kopuklu','soda','bira'].includes(m[3]);
const sureI=(k,a,i)=>KATI[k.mal[i][3]]?1300:olc(k.mal[i])?(a.i.length>4?1900:2700):2300;
const sure=(k,a)=>({rim:4800,ice:1600,shake:4800,isit:4800,karis:4800,stir:3200,muddle:2800,strain:3400,garnish:1600}[a.op]||a.i.reduce((s,i)=>s+sureI(k,a,i),0));
/* dil: ingilizce.js yoksa Türkçe */
const DIL=window.DIL||{en:false,y:t=>t,mal:a=>a,birim:b=>b};
const mik=(m,n=1)=>{const b=DIL.birim(m[2],m[1]*n);return m[1]==null?b:((DIL.en?say(m[1]*n).replace(',','.'):say(m[1]*n))+' '+b).trim()};
const disa={G,kur,sure,mik,hac,var:false};

const T3=window.THREE;if(!T3)return disa;
/* ───────── Çizici ───────── */
let R;try{R=new T3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:false})}catch(e){return disa}
R.setClearColor(0,0);R.outputColorSpace=T3.SRGBColorSpace;R.toneMapping=T3.NoToneMapping;
const S=new T3.Scene(),C=new T3.PerspectiveCamera(20,1,200,4000);
/* stüdyo ışığı: yumuşak kutular, cam ve metalde yansır */
const isik=()=>{const e=new T3.Scene(),kutu=(w,h,x,y,z,g)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(g,g,g),side:T3.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.add(new T3.Mesh(new T3.SphereGeometry(60,24,16),new T3.ShaderMaterial({side:T3.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(.10,.09,.12),vec3(.62,.62,.68),smoothstep(-.5,.9,p.y)),1.);}'})));
 kutu(9,34,-26,8,14,7);kutu(4,30,25,6,16,5);kutu(26,12,0,32,6,4.5);kutu(16,16,20,10,-24,2.5);kutu(10,26,-22,4,-22,1.6);kutu(14,20,3,5,34,1.15);
 const P=new T3.PMREMGenerator(R);S.environment=P.fromScene(e,.02).texture;P.dispose()};
isik();R.domElement.addEventListener('webglcontextrestored',isik); /* bağlam geri gelince yansımalar yeniden üretilir */
const gun=new T3.DirectionalLight(0xffffff,1.25);gun.position.set(-260,520,420);S.add(gun,new T3.HemisphereLight(0xffffff,0x8d7f9c,.75));

const V2=(x,y)=>new T3.Vector2(x,y),torna=(p,n=56)=>new T3.LatheGeometry(p.map(q=>V2(q[0],q[1])),n);
const ag=(g,m,ro)=>{const o=new T3.Mesh(g,m);if(ro!=null)o.renderOrder=ro;return o};
const std=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.45,metalness:0,...o});
const yama=(m,ad,u,vs,fs)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=fs(s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vW;\n'+vs))};m.customProgramCacheKey=()=>ad;return m};
/* cam: kenarda parlar, ortada görünmez */
const camM=(side,taban,kenar=.62,parla=.85,o={})=>yama(std(0xffffff,{roughness:.05,transparent:true,depthWrite:false,side,...o}),`cam${taban}${kenar}${parla}`,{},'',f=>f.replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normalize(normal))),2.7);
 diffuseColor.a=clamp(${taban.toFixed(3)}+fr*${kenar.toFixed(3)}+dot(totalSpecular,vec3(.333))*${parla.toFixed(3)},0.,1.);outgoingLight=vec3(1.);
#include <opaque_fragment>`));
/* kesit: metal kabın ön yüzü açılır, içi görünür */
const YON={value:0};
const kesit=(m,u,ky=5)=>yama(m,'kesit',{uKes:u,uYon:YON,uKy:{value:ky}},'uniform float uKes;uniform float uYon;uniform float uKy;',f=>f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uKes>0.&&vP.y>uKy){float an=atan(vP.x,vP.z)-uYon;an=mod(an+3.14159,6.28318)-3.14159;if(abs(an)<uKes)discard;}'));
const CELIK=0xdde3ea,celikM=(u,ky)=>kesit(std(CELIK,{metalness:1,roughness:.2,side:T3.DoubleSide}),u,ky);
const celik=std(CELIK,{metalness:1,roughness:.2,side:T3.DoubleSide});

/* ───────── Sıvı: katmanlar gölgelendiricide, seviye kesmesiyle ───────── */
const NK=9,siviU=()=>({uN:{value:1},uY:{value:new Array(NK).fill(0)},uC:{value:Array.from({length:NK},()=>new T3.Color())},uA:{value:new Array(NK).fill(1)},uT:{value:-1e3},uDW:{value:0},uCok:{value:0},uCb:{value:0},uCc:{value:new T3.Color()}});
const siviFS=on=>[`uniform int uN;uniform float uY[${NK}];uniform vec3 uC[${NK}];uniform float uA[${NK}];uniform float uT;uniform float uDW;uniform float uCok;uniform float uCb;uniform vec3 uCc;
vec4 siv(float y){vec4 c=vec4(uC[0],uA[0]);for(int i=1;i<${NK};i++){if(i>=uN)break;c=mix(c,vec4(uC[i],uA[i]),smoothstep(uY[i-1]-1.3,uY[i-1]+1.3,y));}if(uCok>0.){float q=1.-smoothstep(uCb+uCok*.12,uCb+uCok,y);c=mix(c,vec4(uCc,.95),q);}return c;}`,
 f=>f.replace('#include <color_fragment>',`if((uDW>.5?vW.y:vP.y)>uT)discard;vec4 sv=siv(vP.y);diffuseColor=vec4(sv.rgb,${on?'sv.a>.985?.97:sv.a*sv.a*.62':'sv.a'});`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=sv.rgb*.34;')];
const siviM=(u,on)=>{const[a,b]=siviFS(on);return yama(std(0xffffff,{roughness:.18,transparent:true,depthWrite:false,side:on?T3.FrontSide:T3.BackSide,envMapIntensity:on?.45:.2}),'sivi'+on,u,a,b)};
const berrak=(c,o)=>{if(o)return 1;const q=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),M=Math.max(...q),m=Math.min(...q);return lerp(.4,.94,cl((M-m)/M*1.9+(1-M)*1.7))};
const siviYap=p=>{const u=siviU(),g=torna(p);const ar=ag(g,siviM(u,0),2),on=ag(g,siviM(u,1),6),yuz=ag(new T3.CircleGeometry(1,56).rotateX(-PI/2),std(0xffffff,{roughness:.16,transparent:true,depthWrite:false,side:T3.DoubleSide,envMapIntensity:.45}),5);const o=new T3.Group();o.add(ar,on,yuz);o.u=u;o.yuz=yuz;return o};

/* ───────── Buz ───────── */
const yuvKutu=(b=1,r=.2,n=5)=>{const g=new T3.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,N=g.attributes.normal,v=new T3.Vector3(),k=new T3.Vector3(),h=.5-r;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);k.set(cl(v.x,-h,h),cl(v.y,-h,h),cl(v.z,-h,h));v.sub(k).normalize();N.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,(k.x+v.x*r)*b,(k.y+v.y*r)*b,(k.z+v.z*r)*b)}return g};
const buzG=yuvKutu(),paket={};
const buzlar=(ad,tip,ust)=>paket[ad+tip+Math.round(ust)]??=(()=>{const g=G[ad],z=tip=='kirik'?15:25,o=[];let n=0;
 for(let y=g.D-z*.55,kt=0;y>ust;y-=z*.86,kt++){const w=Math.min(g.w(y-z*.35),g.w(y+z*.42)),r=w-z*.62;const ko=(a,q)=>{n++;o.push({x:Math.sin(a)*q,z:Math.cos(a)*q,y:g.h-y+(rn(n+40)-.5)*4,a:rn(n)*6,b:(rn(n+80)-.5)*(tip=='kirik'?2:.55),c:(rn(n+90)-.5)*(tip=='kirik'?2:.5),s:z*(.9+rn(n+9)*.14)})};
  if(w<z*.62)continue;if(r<z*.34){ko(0,0);continue}const m=Math.max(2,Math.floor(2*PI*r/(z*1.16)));for(let i=0;i<m;i++)ko(i/m*2*PI+kt*.7,r);if(r>z*.98){const m2=r>z*1.7?4:1;for(let i=0;i<m2;i++)ko(i/m2*2*PI+kt,m2>1?r-z:0)}}
 return o.slice(0,110)})();

/* ───────── Dokular ───────── */
const tuval=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t};
const narenciye={};
const narDoku=(ad)=>narenciye[ad]??=tuval(256,256,(x)=>{const[a,b,d]={lime:['#4f9a30','#b9dc6c','#dff0a4'],limon:['#f0bd16','#fbe263','#fff2a8'],port:['#ee8415','#fbab35','#ffd27a'],grey:['#f0a04a','#f0697a','#ffb3b8']}[ad];x.fillStyle=a;x.fillRect(0,0,256,256);x.beginPath();x.arc(128,128,112,0,7);x.fillStyle='#fff8e2';x.fill();
 for(let i=0;i<9;i++){const u=i/9*2*PI+.07,v=(i+1)/9*2*PI-.07,m=(u+v)/2,g=x.createRadialGradient(128,128,10,128,128,104);g.addColorStop(0,d);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.moveTo(128+Math.cos(m)*16,128+Math.sin(m)*16);x.lineTo(128+Math.cos(u)*98,128+Math.sin(u)*98);x.arc(128,128,101,u,v);x.closePath();x.fill();x.strokeStyle='#ffffff66';x.lineWidth=1.5;for(let j=0;j<5;j++){const q=lerp(u,v,.15+j*.17);x.beginPath();x.moveTo(128+Math.cos(q)*34,128+Math.sin(q)*34);x.lineTo(128+Math.cos(q)*88,128+Math.sin(q)*88);x.stroke()}}});
const RIND={lime:'#4f9a30',limon:'#f2c019',port:'#f08a18',grey:'#f2a552'};
const yaprakDoku=tuval(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#2f8a45');g.addColorStop(.5,'#55bb6c');g.addColorStop(1,'#37964e');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#c9efbe';x.lineWidth=4;x.beginPath();x.moveTo(64,0);x.lineTo(64,h);x.stroke();x.lineWidth=2;for(let i=1;i<8;i++){x.beginPath();x.moveTo(64,h-i*30);x.lineTo(8,h-i*30-34);x.moveTo(64,h-i*30);x.lineTo(120,h-i*30-34);x.stroke()}});
const golgeD=tuval(128,128,x=>{const g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const golgeM=(c,o)=>new T3.MeshBasicMaterial({map:golgeD,color:c,transparent:true,opacity:o,depthWrite:false});
const golgeYap=(c,o,kisit=1)=>ag(new T3.PlaneGeometry(2,2).rotateX(-PI/2),kisit?yama(golgeM(c,o),'golge',{},'',f=>f.replace('#include <color_fragment>','diffuseColor.a*=1.-smoothstep(150.,177.,length(vW.xz));')):golgeM(c,o),0);

/* ───────── Süsler ve katı malzemeler ───────── */
const yaprakG=(()=>{const g=new T3.PlaneGeometry(1,1,6,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)+.5,u=p.getX(i)*2,w=Math.pow(Math.sin(PI*Math.pow(v,.75)),.8)*.36*(1+.06*Math.sin(v*40));p.setXYZ(i,u*w,v,-Math.abs(u)*.1+Math.sin(v*2.2)*.16-v*.05)}g.computeVertexNormals();return g})();
const yaprakM=std(0xffffff,{map:yaprakDoku,emissiveMap:yaprakDoku,emissive:0x4a4a4a,side:T3.DoubleSide,roughness:.55});
const yaprak=(s,rx,ry)=>{const m=ag(yaprakG,yaprakM),o=new T3.Group();m.scale.setScalar(s);m.rotation.x=rx;o.add(m);o.rotation.y=ry;return o};
const dokuM=(d,o={})=>std(0xffffff,{map:d,emissiveMap:d,emissive:0x2c2c2c,roughness:.3,...o});
const teker=(ad,r=18,e=5)=>{const m=ag(new T3.CylinderGeometry(r,r,e,40),[std(RIND[ad],{roughness:.4}),dokuM(narDoku(ad)),dokuM(narDoku(ad))]);m.rotation.x=PI/2;const o=new T3.Group();o.add(m);return o};
const yarim=(ad,r=21,e=6)=>{const f=dokuM(narDoku(ad)),m=ag(new T3.CylinderGeometry(r,r,e,28,1,false,-PI/2,PI),[std(RIND[ad],{roughness:.4}),f,f]);m.rotation.x=PI/2;const k=ag(new T3.PlaneGeometry(2*r,e),std('#fff0c4',{side:T3.DoubleSide}));k.rotation.x=-PI/2;const o=new T3.Group();o.add(m,k);return o};
const kirazM=std('#b0102a',{roughness:.12}),sapM=std('#6d8b34',{roughness:.6});
const tup=(p,r,m)=>ag(new T3.TubeGeometry(new T3.CatmullRomCurve3(p.map(q=>new T3.Vector3(...q))),20,r,8),m);
const kiraz=()=>{const o=new T3.Group(),t=ag(new T3.SphereGeometry(9.5,28,20),kirazM);t.scale.y=.94;o.add(t,tup([[0,8,0],[3,18,1],[10,27,2],[17,31,2]],.9,sapM));return o};
const tane=(c,n)=>{const o=new T3.Group(),m=std(c,{roughness:.22}),g=new T3.SphereGeometry(3.7,12,10);for(let j=0;j<5;j++){const a=-.9+j*.5,r=8.6*Math.cos(a*.92),q=Math.max(1,Math.round(r*.95));for(let i=0;i<q;i++){const s=ag(g,m),u=i/q*2*PI+j*.5;s.position.set(Math.sin(u)*r*.86,a*8.6,Math.cos(u)*r*.86);o.add(s)}}if(n){for(let i=0;i<5;i++){const y=yaprak(9,1.9,i*1.256);y.position.y=8;o.add(y)}}return o};
const kivrim=ad=>{const n=44,p=[],q=[],W=4.4;for(let i=0;i<=n;i++){const t=i/n,a=t*PI*3.3,r=8.5-2*t,x=Math.sin(a)*r,z=Math.cos(a)*r,y=22-t*48;p.push(x,y+W,z,x*.8,y-W,z*.8);if(i<n){const j=i*2;q.push(j,j+1,j+2,j+1,j+3,j+2)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(q);g.computeVertexNormals();const o=new T3.Group();o.add(ag(g,std(RIND[ad],{side:T3.BackSide,roughness:.42})),ag(g,std('#fff3d2',{side:T3.FrontSide,roughness:.7})));return o};
const naneDal=()=>{const o=new T3.Group();for(let i=0;i<10;i++){const k=i/9,y=yaprak(lerp(36,24,k),lerp(1.05,.1,k*k),i*2.4);y.position.y=k*20-4;y.children[0].scale.x*=1.25;o.add(y)}o.add(tup([[0,-26,0],[1,-10,0],[0,8,0]],1.5,sapM));return o};
const zeytin=()=>{const o=new T3.Group(),m=std('#8d9c34',{roughness:.25}),k=std('#cf3a26',{roughness:.3}),c=ag(new T3.CylinderGeometry(1.2,1.2,108,8),std('#e9d3a2',{roughness:.5}));c.rotation.z=PI/2;c.position.x=4;o.add(c);[-20,2,24].forEach(x=>{const z=ag(new T3.SphereGeometry(9,24,18),m),b=ag(new T3.SphereGeometry(3.6,14,10),k);z.scale.set(1.18,1,1);z.position.x=x;b.position.x=x+8.6;o.add(z,b)});return o};
const cekirdek=()=>{const o=new T3.Group(),m=std('#3a1a0f',{roughness:.35}),k=std('#120503',{roughness:.8});[[-11,9,.5],[11,9,-.5],[0,-11,1.57]].forEach(p=>{const b=new T3.Group(),a=ag(new T3.SphereGeometry(7.5,22,14),m);a.scale.set(1,.42,.66);const c=ag(new T3.CapsuleGeometry(.75,10,4,8),k);c.rotation.z=PI/2;c.position.y=2.9;b.add(a,c);b.position.set(p[0],2.4,p[1]);b.rotation.set(.35,p[2],0,'XYZ');o.add(b)});return o};
const ananas=()=>{const s=new T3.Shape();s.moveTo(-17,0);s.quadraticCurveTo(0,-9,17,0);s.lineTo(4,36);s.quadraticCurveTo(0,38,-4,36);s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:8,bevelEnabled:true,bevelSize:1.5,bevelThickness:1.5,bevelSegments:3}),o=new T3.Group(),m=ag(g,std('#f7c22e',{roughness:.42}));m.position.z=-4;o.add(m);const kb=ag(new T3.TorusGeometry(19,3.4,10,20,PI*.62),std('#a8651d',{roughness:.8}));kb.rotation.z=PI*1.19;kb.position.y=13.5;kb.scale.set(1,1,1.8);o.add(kb);for(let i=0;i<5;i++){const y=yaprak(34-Math.abs(i-2)*5,.1,0);y.children[0].scale.x*=.55;y.position.set((i-2)*2.5,34,0);y.rotation.z=(2-i)*.3;o.add(y)}return o};
const dilimLime=(ad='lime')=>{const o=new T3.Group(),r=14,a=1.05,k=ag(new T3.SphereGeometry(r,16,14,0,a),std(RIND[ad],{roughness:.4})),f=dokuM(narDoku(ad),{side:T3.DoubleSide});const y=q=>{const m=ag(new T3.CircleGeometry(r,18,-PI/2,PI),f);m.rotation.y=q;return m};k.rotation.y=0;o.add(k,y(PI),y(PI-a));return o};
const kereviz=()=>{const o=new T3.Group(),m=std('#a9d36a',{roughness:.45}),m2=std('#8fc152',{roughness:.5});for(let i=0;i<3;i++)o.add(tup([[(i-1)*4.2,-70,-Math.abs(i-1)*2],[(i-1)*4.6,0,-Math.abs(i-1)*2.4],[(i-1)*5.6,46,-Math.abs(i-1)*2]],3.9,i==1?m:m2));for(let i=0;i<7;i++){const y=yaprak(30-Math.abs(i-3)*3,.35,(i-3)*.5);y.position.set((i-3)*3.4,44+(3-Math.abs(i-3))*3,0);y.rotation.z=(3-i)*.24;o.add(y)}return o};
const toz=c=>()=>{const o=new T3.Group(),m=std(c,{roughness:1}),t=new T3.InstancedMesh(yuvKutu(1,.1,1),m,90);for(let i=0;i<90;i++){const a=rn(i)*2*PI,r=Math.sqrt(rn(i+91))*20;E.set(rn(i+3)*3,rn(i+5)*3,0);M4.compose(v1.set(Math.sin(a)*r,.5,Math.cos(a)*r),Q.setFromEuler(E),v2.setScalar(.7+rn(i+7)*1.3));t.setMatrixAt(i,M4)}t.frustumCulled=false;t.renderOrder=9;o.add(t);return o};
const bitterD=()=>{const o=new T3.Group(),m=std('#7a2413',{roughness:.5});[[-13,4],[1,-5],[14,6]].forEach(([x,z],i)=>{const b=ag(new T3.CylinderGeometry(4.6-i%2,4.6-i%2,.8,20),m);b.position.set(x,.5,z);b.renderOrder=9;o.add(b)});return o};
const tarcinC=()=>{const o=new T3.Group(),m=std('#9a5a2c',{roughness:.7,side:T3.DoubleSide});for(const q of[-1,1]){const s=ag(new T3.CylinderGeometry(4.6,4.6,96,20,1,true,q>0?.4:3.5,5),m);s.position.x=q*4.2;o.add(s)}return o};
const carki=()=>{const o=new T3.Group(),k=ag(new T3.SphereGeometry(19,32,16,0,2*PI,PI/2,PI/2),std('#5a2140',{roughness:.5}));k.scale.y=.8;const b=ag(new T3.RingGeometry(14.5,19,40).rotateX(-PI/2),std('#f4e3d2',{roughness:.8,side:T3.DoubleSide})),i=ag(new T3.SphereGeometry(14.8,28,12,0,2*PI,0,PI/2),std('#f5a614',{roughness:.12}));i.scale.y=.22;const cm=std('#1d0f12',{roughness:.2});o.add(k,b,i);for(let j=0;j<13;j++){const a=j*2.4,r=12*Math.sqrt(j/13),c=ag(new T3.SphereGeometry(1.9,10,8),cm);c.scale.set(.75,.6,1.15);c.rotation.y=a;c.position.set(Math.sin(a)*r,3.1-r*.09,Math.cos(a)*r);o.add(c)}return o};
const sekerZ=()=>{const o=new T3.Group(),c=ag(new T3.CylinderGeometry(1.1,1.1,96,8),std('#e9d3a2',{roughness:.5}));c.rotation.z=PI/2;o.add(c);[-9,9].forEach((x,i)=>{const b=ag(yuvKutu(17,.2,4),std('#dd9a35',{roughness:.35}));b.position.x=x;b.rotation.set(i*.6,.3,.2);o.add(b)});return o};
const biberS=()=>{const o=new T3.Group(),m=std('#c81e1e',{roughness:.2});const g=tup([[-22,0,0],[-8,4,0],[8,4,0],[24,-3,0]],4.4,m);const u=ag(new T3.ConeGeometry(4.4,14,14).rotateZ(-PI/2-.45),m);u.position.set(29.6,-6,0);const s=tup([[-22,0,0],[-28,-1,0],[-34,3,0]],1.6,sapM),k=ag(new T3.SphereGeometry(5,14,10),std('#4f9e2f'));k.position.x=-22;o.add(g,u,k,s);return o};
const salataL=()=>{const o=new T3.Group();for(let i=0;i<3;i++){const d=ag(new T3.CylinderGeometry(15,15,2.4,32),[std('#3f8a3a'),std('#d9efb4',{roughness:.4}),std('#d9efb4',{roughness:.4})]);d.rotation.set(PI/2,0,0);const g=new T3.Group();g.add(d);for(let j=0;j<8;j++){const c=ag(new T3.SphereGeometry(1.5,8,6),std('#f3f9dc'));c.scale.set(.6,1.4,.5);c.position.set(Math.sin(j*.785)*6.5,Math.cos(j*.785)*6.5,1.2);c.rotation.z=-j*.785;g.add(c)}g.position.set(i*9-9,i*3,i*2.5);g.rotation.y=.35;o.add(g)}return o};
const elmaD=()=>{const o=new T3.Group();for(let i=0;i<3;i++){const e=ag(new T3.CylinderGeometry(20,20,3,28,1,false,-1.05,2.1),[std('#c8202c',{roughness:.3}),std('#fbf1cf',{roughness:.6}),std('#fbf1cf',{roughness:.6})]);const g=new T3.Group();e.rotation.x=PI/2;e.position.y=-12;const kb=ag(new T3.TorusGeometry(19.6,2.6,10,30,2.1).rotateZ(PI/2-1.05),std('#c8202c',{roughness:.3}));kb.position.y=-12;g.add(e,kb);g.rotation.z=(i-1)*.36;g.position.set((i-1)*7,0,i*3);o.add(g)}return o};
/* [ad, çizim(), yer(g, yüzeyY) → konum/dönüş; koordinat: bardak içi, y yukarı, tezgâh 0] */
const SUS={
 limeW:['Misket limonu',()=>teker('lime'),g=>[g.w(0)*.93,g.h+5,6,0,.62,-.2]],
 lemonW:['Limon dilimi',()=>teker('limon'),g=>[g.w(0)*.9,g.h+5,6,0,.62,-.2]],
 orangeH:['Portakal dilimi',()=>yarim('port'),g=>[g.w(0)*.86,g.h+9,8,0,.5,.75]],
 orangeI:['Portakal dilimi',()=>teker('port',24,5),(g,y)=>[g.w(g.h-y)*.3,y+5,g.w(g.h-y)*.3,-.35,.28,.2]],
 lemonT:['Limon kabuğu',()=>kivrim('limon'),g=>[g.w(0)*1.02,g.h-2,6,0,0,-.12]],
 orangeT:['Portakal kabuğu',()=>kivrim('port'),g=>[g.w(0)*.98,g.h-2,8,0,.6,-.12]],
 cherryR:['Kokteyl kirazı',kiraz,(g,y)=>[-g.w(g.h-y)*.42,y+4,g.w(g.h-y)*.45,0,0,.1]],
 cherryI:['Kokteyl kirazı',kiraz,(g,y)=>[-3,y-7,20,0,.4,.15]],
 rasp:['Ahududu',()=>tane('#cc1d42',1),(g,y)=>[0,y+6,12,.5,0,.3]],
 black:['Böğürtlen',()=>tane('#35103c',0),(g,y)=>[-g.w(0)*.42,y+12,18,.2,0,.2]],
 mint:['Nane',naneDal,(g,y)=>[-g.w(0)*.4,g.h+2,0,0,0,.16]],
 beans:['Kahve çekirdeği',cekirdek,(g,y)=>[0,y+.5,10,0,0,0]],
 olive:['Yeşil zeytin',zeytin,(g,y)=>[2,y+6,14,0,.35,.42]],
 pine:['Ananas',ananas,g=>[g.w(0)*.84,g.h-7,2,0,.3,-.26]],
 greyH:['Greyfurt dilimi',()=>yarim('grey',24),g=>[g.w(0)*.86,g.h+10,8,0,.5,.75]],
 greyI:['Greyfurt dilimi',()=>teker('grey',24,5),(g,y)=>[g.w(g.h-y)*.3,y+5,g.w(g.h-y)*.3,-.35,.28,.2]],
 limeI:['Misket limonu',()=>teker('lime',17,5),(g,y)=>[g.w(g.h-y)*.32,y+4,g.w(g.h-y)*.35,-.35,.28,.2]],
 lemonI:['Limon dilimi',()=>teker('limon',20,5),(g,y)=>[-g.w(g.h-y)*.25,y+4,g.w(g.h-y)*.35,-.35,-.2,.15]],
 celery:['Kereviz sapı',kereviz,g=>[-g.w(0)*.4,g.h-26,-6,.05,.2,.16]],
 bitter:['Bitter',bitterD,(g,y)=>[0,y+.3,0,0,0,0]],
 nutmeg:['Muskat',toz('#7a4a22'),(g,y)=>[0,y+.4,0,0,0,0]],
 cocoa:['Kakao',toz('#3a1a0f'),(g,y)=>[0,y+.4,0,0,0,0]],
 cinn:['Tarçın çubuğu',tarcinC,g=>[g.w(0)*.5,g.h-4,-4,0,.4,-.3]],
 passion:['Çarkıfelek',carki,(g,y)=>[0,y+3,6,.32,0,-.08]],
 ginger:['Zencefil şekerlemesi',sekerZ,(g,y)=>[2,g.h+3,8,0,.35,.08]],
 chili:['Acı biber',biberS,g=>[g.w(0)*.86,g.h+3,4,0,.35,-1.05]],
 cucumber:['Salatalık',salataL,(g,y)=>[g.w(g.h-y)*.2,y+7,g.w(g.h-y)*.35,-.25,.2,.2]],
 apple:['Elma dilimi',elmaD,(g,y)=>[-g.w(g.h-y)*.35,y+12,g.w(g.h-y)*.3,-.15,.2,.35]],
 basil:['Fesleğen',()=>{const o=new T3.Group();for(let i=0;i<5;i++){const y=yaprak(i?30:34,i?.95:.25,i*1.6);y.children[0].scale.x*=1.5;y.position.y=i?0:4;o.add(y)}return o},(g,y)=>[g.w(g.h-y)*.15,y+4,g.w(g.h-y)*.3,.2,0,-.15]]
};
const SUSEN={limeW:'Lime wheel',lemonW:'Lemon wheel',orangeH:'Orange slice',orangeI:'Orange slice',lemonT:'Lemon peel',orangeT:'Orange peel',cherryR:'Cocktail cherry',cherryI:'Cocktail cherry',rasp:'Raspberries',black:'Blackberries',mint:'Mint',beans:'Coffee beans',olive:'Green olive',pine:'Pineapple',greyH:'Grapefruit slice',greyI:'Grapefruit slice',limeI:'Lime wheel',lemonI:'Lemon wheel',celery:'Celery stalk',bitter:'Bitters',nutmeg:'Nutmeg',cocoa:'Cocoa',cinn:'Cinnamon stick',passion:'Passion fruit',ginger:'Candied ginger',chili:'Chili pepper',cucumber:'Cucumber',apple:'Apple slices',basil:'Basil'};
const katiYap=t=>{const o=new T3.Group();if(t=='nane')for(let i=0;i<9;i++)o.add(yaprak(24,1.2,i*.7));if(t=='dilim')for(let i=0;i<6;i++)o.add(dilimLime());if(t=='zencefil')for(let i=0;i<5;i++){const z=new T3.Group(),k=std('#c99a5a',{roughness:.7}),c=std('#f3dc8a',{roughness:.6});z.add(ag(new T3.CylinderGeometry(9,9,3,18),[k,c,c]));o.add(z)}if(t=='biber')for(let i=0;i<6;i++)o.add(ag(new T3.TorusGeometry(4.4,1.7,8,18),std('#c81e1e',{roughness:.25})));if(t=='meyve')for(let i=0;i<6;i++)o.add(i%2?elmaD():teker(i%4?'limon':'port',17,4));if(t=='portakal')for(let i=0;i<4;i++)o.add(teker('port',17,4));if(t=='kup')o.add(ag(yuvKutu(1,.12,3),std('#ffffff',{roughness:.95})));if(t=='seker'){o.add(ag(new T3.SphereGeometry(1,28,10,0,2*PI,0,PI/2),std('#ffffff',{roughness:1})))}return o};
const katiYer=(o,t,g,v)=>{const e=v.ez||0,u=v.yay||0,d=g.h-g.D,w=g.w(g.D-6);
 if(t=='nane')o.children.forEach((c,i)=>{const a=i*2.4,yk=Math.max(27,g.D*(.14+.07*i)),r=lerp(w*.45*Math.sqrt(i/8),Math.max(0,g.w(g.D-yk)-11),u*.8);c.position.set(Math.sin(a)*r,d+lerp(2+i%3*3,yk,u),Math.cos(a)*r);c.rotation.set(lerp(.1-e*.3,rn(i)*2,u),i*1.9,lerp(.2,rn(i+5)*2,u));c.scale.setScalar(lerp(1,.86,e))});
 if(t=='dilim')o.children.forEach((c,i)=>{const a=i/6*2*PI+.3;c.position.set(Math.sin(a)*w*.55,d+7-e*2+(i%2)*5,Math.cos(a)*w*.55);c.rotation.set(i*.9,a+i,.6*i);c.scale.set(1,1-e*.3,1)});
 if(t=='zencefil'||t=='biber')o.children.forEach((c,i)=>{const a=i*2.4,r=w*.5*Math.sqrt(i/5);c.position.set(Math.sin(a)*r,d+3+i*2.2*(1-e*.5)+u*g.D*.09*i,Math.cos(a)*r);c.rotation.set(i*.5+u*i,a,.4*i);c.scale.set(1,1-e*.45,1)});
 if(t=='meyve'||t=='portakal')o.children.forEach((c,i)=>{const a=i*2.2+.4,yk=17+i*g.D*.075,r=Math.max(0,Math.min(g.w(g.D-yk)-15,w*.9));c.position.set(Math.sin(a)*r,d+yk,Math.cos(a)*r);c.rotation.set(-.9+rn(i)*.7,a*.6,rn(i+4)*2);c.scale.setScalar(.8)});
 if(t=='kup'){const s=lerp(19,26,e);o.children[0].position.set(0,d+lerp(9.5,1,e),4);o.children[0].scale.set(s,lerp(19,2,e),s);o.children[0].rotation.y=.5;o.visible=e<.97}
 if(t=='seker'){const q=(v.sekerP??1)*(1-e)*(v.erik?0:1);const gn=Math.min(w*.82,g.w(g.D-3)*.8,24)*Math.sqrt(q);o.children[0].material.color.set(v.sekerC||'#fff');o.children[0].position.set(0,d+2,0);o.children[0].scale.set(gn,12*q+.01,gn);o.visible=q>.03}};

/* ───────── Kap nesnesi ───────── */
const M4=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),v1=new T3.Vector3(),v2=new T3.Vector3();
class Kap{
 constructor(ad){const g=this.g=G[ad],h=g.h,D=g.D;this.ad=ad;this.kok=new T3.Group();this.ic=new T3.Group();this.kok.add(this.ic);this.kes={value:1.05};
  const pr=(e,n=30)=>Array.from({length:n+1},(_,i)=>{const y=D-i*D/n;return[Math.max(.01,g.w(y)-e),h-y]});
  this.golge=golgeYap(0x12061a,.42);this.golge.position.y=.6;this.isi=golgeYap(0xffffff,0);this.isi.position.y=.8;this.kok.add(this.golge,this.isi);
  if(ad=='shaker'||ad=='kupa'||ad=='tencere'){const kl=ad=='shaker'?5:3.4,dis=[[0,0],[g.w(D)+kl-5,0],[g.w(D)+kl-1,2]];for(let i=1;i<=24;i++){const y=D-i*D/24;dis.push([g.w(y)+kl,h-y])}dis.push([g.w(0)+kl*.4,h+1.6]);const icp=[...pr(0).reverse(),[.01,h-D]];
   const M=ad=='shaker'?celikM(this.kes):kesit(ad=='tencere'?std('#3f7f8c',{roughness:.28,side:T3.DoubleSide}):std('#e08a58',{metalness:1,roughness:.24,side:T3.DoubleSide}),this.kes);this.ic.add(ag(torna([...dis,...icp]),M));
   if(ad=='tencere'){for(const q of[-1,1])this.ic.add(tup([[q*(g.w(8)+3),h-14,-16],[q*(g.w(8)+20),h-14,-14],[q*(g.w(8)+20),h-14,14],[q*(g.w(8)+3),h-14,16]],4.4,std('#26333a',{roughness:.5})));const cz=ag(new T3.TorusGeometry(g.w(0)+2.6,1.7,10,60).rotateX(PI/2),celik);cz.position.y=h+.5;this.ic.add(cz);const oc=this.oc=ag(new T3.TorusGeometry(g.w(D)-14,5,10,60).rotateX(PI/2),new T3.MeshBasicMaterial({color:0xff5a1f,transparent:true}));oc.scale.y=.3;oc.position.y=-1.5;this.ic.add(oc)}
   if(ad=='kupa'){const kp=tup([[g.w(0)+2,h-20,0],[g.w(0)+26,h-20,0],[g.w(0)+33,h-46,0],[g.w(0)+24,h-72,0],[g.w(D)+3,h-74,0]],4.6,std('#e08a58',{metalness:1,roughness:.24}));this.ic.add(kp);const cz=ag(new T3.TorusGeometry(g.w(0)+3.2,1.5,10,60).rotateX(PI/2),std('#f0a274',{metalness:1,roughness:.2}));cz.position.y=h+.5;this.ic.add(cz)}
  }else{const st=ad=='mix'?2.6:1.9,p=[];if(g.ayak){p.push([g.ayak-3,0],[g.ayak,.2],[g.ayak+.6,1.2],[g.ayak-1,2.4],[g.ayak*.6,4.6],[g.ayak*.25,8.5],[4,15],[2.7,26],[2.5,(h-D)*.62],[2.9,h-D-9],[4.4,h-D-2])}else{const tb=ad=='blender'?h-D-4:0;p.push([0,tb],[g.w(D)-2,tb],[g.w(D)+st,tb+3])}
   for(let i=g.ayak?1:0;i<=30;i++){const y=D-i*D/30,r=g.w(y)+st;if(r>4.5)p.push([r,h-y])}p.push([g.w(0)+st*.5,h+1.4]);const icp=pr(0).reverse();const gg=torna([...p,...icp],72);
   this.ic.add(ag(gg,camM(T3.BackSide,.05,.34,.55),1),ag(gg,camM(T3.FrontSide,.03,.66,.9),8));
   if(g.kulp)for(const[sd,ro]of[[T3.BackSide,1],[T3.FrontSide,8]])this.ic.add(ag(new T3.TubeGeometry(new T3.CatmullRomCurve3([[g.w(12)+1,h-14,0],[g.w(0)+17,h-16,0],[g.w(0)+25,h-36,0],[g.w(0)+17,h-60,0],[g.w(74)+1,h-72,0]].map(q=>new T3.Vector3(...q))),30,3.6,12),camM(sd,.1,.55,.9),ro));
   if(ad=='blender'){const kr=std('#f4efe6',{roughness:.3}),ko=std('#2b3138',{roughness:.5}),tb=this.tb=new T3.Group();tb.add(ag(torna([[0,0],[52,0],[56,3],[54,30],[46,46],[41,49],[0,49]]),kr),ag(torna([[0,49],[40,49],[40,54],[0,54]]),ko));const dg=ag(new T3.CylinderGeometry(8,8,5,28).rotateX(PI/2),celik);dg.position.set(0,20,56);tb.add(dg);this.ic.add(tb);
    const kp=this.bk=new T3.Group();kp.add(ag(torna([[0,-4],[48,-4],[53,0],[53,6],[49,10],[20,12],[19,20],[0,21]]),ko));kp.position.y=h;this.ic.add(kp);
    for(const[sd,ro]of[[T3.BackSide,1],[T3.FrontSide,8]])this.ic.add(ag(new T3.TubeGeometry(new T3.CatmullRomCurve3([[50,h-14,0],[74,h-18,0],[80,h-50,0],[72,h-88,0],[43,h-100,0]].map(q=>new T3.Vector3(...q))),30,4.6,12),camM(sd,.1,.55,.9),ro))}
   else if(!g.ayak){const dip=ag(new T3.CylinderGeometry(g.w(D)-1,g.w(D)-2,h-D-3,48),camM(T3.FrontSide,.2,.45,.8),1);dip.position.y=(h-D)/2;this.ic.add(dip)}}
  this.sv=siviYap([[.01,h-D+.2],...pr(.7).slice(1)]);this.ic.add(this.sv);
  this.buz=new T3.InstancedMesh(buzG,camM(T3.FrontSide,.09,.46,.3,{depthWrite:true,roughness:.2}),110);this.buz.renderOrder=4;this.buz.frustumCulled=false;this.ic.add(this.buz);
  this.fz=new T3.InstancedMesh(new T3.SphereGeometry(1,8,6),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),26);this.fz.renderOrder=7;this.fz.frustumCulled=false;this.ic.add(this.fz);
  this.kt={};this.ss={};this.ek=new T3.Group();this.ic.add(this.ek);
  if(ad=='shaker'){ /* kapak, tepe, buğu */
   this.kpk=new T3.Group();this.kpk.add(ag(torna([[48,-5],[51,-5],[51.5,2],[50,10],[44,20],[34,28],[25,35],[21,40],[19.5,42],[19.5,53],[17,55],[0,55]]),celik));const dl=std('#2b3138',{roughness:.9}),dg=new T3.CircleGeometry(2,12).rotateX(-PI/2);for(let i=0;i<7;i++){const m=ag(dg,dl);m.position.set(i?Math.sin(i*1.047)*9:0,55.4,i?Math.cos(i*1.047)*9:0);this.kpk.add(m)}
   this.tepe=ag(torna([[22,39],[24,40],[24,46],[22,62],[19,71],[12,77],[0,78.5]]),celik);
   const yz=[];for(let i=0;i<=14;i++){const y=D-i*D/14*.8;yz.push([g.w(y)+5.35,h-y])}this.bugu=ag(torna(yz),yama(std(0xf4fbff,{roughness:1,transparent:true,opacity:0,depthWrite:false,envMapIntensity:.6,emissive:0x8fa0ad}),'bugu',{},'',f=>f.replace('#include <color_fragment>','diffuseColor.a*=1.-smoothstep(60.,112.,vP.y);')),3);
   this.dam=new T3.InstancedMesh(new T3.SphereGeometry(1,10,8),std(0xf2fbff,{roughness:.05,transparent:true,opacity:.75}),70);this.dam.renderOrder=4;this.dam.frustumCulled=false;this.kpk.position.y=this.tepe.position.y=h;this.ic.add(this.kpk,this.tepe,this.bugu,this.dam)}
  if(ad=='mix'){const s=this.suz=new T3.Group();s.add(ag(new T3.CylinderGeometry(41,39,2.4,48),celik));for(let i=0;i<3;i++){const t=ag(new T3.TorusGeometry(41-i*.4,1.5,8,48).rotateX(PI/2),celik);t.position.y=-3-i*3.4;s.add(t)}const kl=ag(new T3.BoxGeometry(46,2.2,11),celik);kl.position.set(-60,5,0);kl.rotation.z=-.2;s.add(kl);const dk=std('#2b3138',{roughness:.9}),dc=new T3.CircleGeometry(2.6,14).rotateX(-PI/2);for(let i=0;i<19;i++){const m=ag(dc,dk),q=i<1?0:i<7?11:22,a=i<7?i*1.047:i*.5236;m.position.set(Math.sin(a)*q,1.4,Math.cos(a)*q);s.add(m)}s.position.y=h+2;s.visible=false;this.ic.add(s);const ag1=ag(new T3.TorusGeometry(7,1.8,8,16,PI),camM(T3.FrontSide,.3,.6,.8),8);ag1.rotation.x=-PI/2;ag1.rotation.z=PI/2;ag1.position.set(-42,h,0);this.ic.add(ag1)}
 }
 ciz(v,o={}){const g=this.g,h=g.h,s=g.s*(o.k??1);this.kok.visible=true;this.kok.position.set((o.x??200)-200,o.y??0,o.z??0);this.kok.scale.setScalar(s);
  const pv=o.pv??0;this.ic.position.set(0,pv,0);this.ic.rotation.set(o.rx||0,0,o.rz||0);for(const c of this.ic.children)c.userData.b??=c.position.y;for(const c of this.ic.children)c.position.y=c.userData.b-pv;
  this.kes.value=lerp(1.08,0,o.on||0);
  const Y=h-seviye(g,v),ml=topla(v),u=this.sv.u;this.sv.visible=ml>.01;
  if(ml>.01){const F=v.K/bosluk(v);let a=0;const n=Math.min(NK,v.kat.length);u.uN.value=n;
   v.kat.slice(0,NK).forEach((k,i)=>{a+=k.ml;u.uY.value[i]=h-g.y(a*F);const c=v.m&&!k.kp?mixC(k.c,v.fin||k.c,v.m):k.c;u.uC.value[i].set(c);u.uA.value[i]=lerp(berrak(c,k.o),1,v.finO?v.m||0:0)});
   if(o.egik!=null){u.uDW.value=1;u.uT.value=o.egik}else{u.uDW.value=0;u.uT.value=Y}
   u.uCb.value=h-g.D;u.uCok.value=v.cok?(Y-h+g.D)*.72*v.cok:0;if(v.cokC)u.uCc.value.set(v.cokC);
   const yz=this.sv.yuz,w=Math.max(.1,g.w(h-Y)-.8),t=v.kat[v.kat.length-1],tc=v.m&&!t.kp?mixC(t.c,v.fin||t.c,v.m):t.c;yz.visible=o.egik==null;yz.position.y=Y;yz.scale.set(w,1,w);yz.material.color.set(mixC(tc,'#ffffff',.14));yz.material.opacity=lerp(.45,.97,lerp(berrak(tc,t.o),1,v.finO?v.m||0:0));yz.material.roughness=t.o?.75:.12;
   const it=v.kat[0].c;this.isi.visible=!o.havada;this.isi.material.color.set(v.m?mixC(it,v.fin||it,v.m):it);this.isi.material.opacity=.5}else this.isi.visible=false;
  const ay=(g.ayak||g.w(g.D)+4);this.golge.visible=!o.havada;this.golge.scale.setScalar(ay*1.75);this.golge.scale.y=1;this.isi.scale.set(ay*1.9,1,ay*1.35);this.isi.position.set(ay*.55,.8,ay*.5);
  /* buz */
  let L=v.buz?buzlar(this.ad,v.buz,v.ust??g.D*.3):[];if(v.buz=='az')L=L.slice(-2);let n=0;if(L.length){const N=L.length,sl=o.sal||0,A=L.map((c,i)=>{const sr=v.buz=='kirik'?cl(i/N+(rn(i+200)-.5)*.34):i/N,p=o.buzT==null?1:sg(o.buzT,sr*.62,sr*.62+.38);return{c,p,i}}).filter(q=>q.p>0).map(q=>{const{c,p,i}=q;q.x=c.x+sl*Math.sin(i*2.1)*1.2;q.z=c.z+sl*Math.cos(i*1.7)*1.2;q.y=o.ters?h-(c.y-(h-g.D))-4:c.y+(1-dus(p))*(330/s*.9);return q}).sort((a,b)=>a.z-b.z);
   for(const q of A){E.set(q.c.b+(1-q.p)*3,q.c.a+sl*.12*q.i%1,q.c.c+(1-q.p)*2);M4.compose(v1.set(q.x,q.y,q.z),Q.setFromEuler(E),v2.setScalar(q.c.s));this.buz.setMatrixAt(n++,M4)}this.buz.instanceMatrix.needsUpdate=true}this.buz.count=n;this.buz.visible=n>0;
  /* gaz */
  let f=0;if(v.fizz&&ml>0){for(let i=0;i<26;i++){const q=(rn(i+5)+(o.T||0)*(.3+rn(i)*.3))%1,y=lerp(h-g.D+3,Y-2,q),r=g.w(h-y)*(.55+.4*rn(i+30)),a=rn(i+60)*2*PI;M4.makeScale(1,1,1).setPosition(Math.sin(a)*r,y,Math.cos(a)*r);const z=.6+rn(i+8)*1;M4.scale(v2.setScalar(z));this.fz.setMatrixAt(f++,M4)}this.fz.instanceMatrix.needsUpdate=true}this.fz.count=f;this.fz.visible=f>0;
  if(this.tb){this.tb.visible=!o.havada;this.bk.visible=(v.kapak||0)>0;this.bk.position.y=h-pv+(1-(v.kapak||0))*120}
  if(this.oc){this.oc.visible=v.ocak>0&&!o.havada;this.oc.material.opacity=Math.min(1,v.ocak||0)}
  /* sıcak içkinin buharı */
  if(v.sicak&&ml>0){if(!this.bh){this.bh=[0,1,2,3].map(()=>{const m=ag(new T3.PlaneGeometry(1,1),golgeM(0xffffff,0),9);m.userData.b=0;this.ic.add(m);return m})}this.bh.forEach((m,i)=>{const q=((o.T||0)*.16+i*.25)%1;m.visible=true;m.position.set(Math.sin(q*5+i*2)*8,h-pv+q*70-4,Math.cos(i*3)*6);m.scale.set(26+q*26,46+q*30,1);m.material.opacity=.2*Math.min(1,v.sicak)*Math.sin(q*PI)})}else if(this.bh)for(const m of this.bh)m.visible=false;
  /* katılar */
  for(const t in this.kt)this.kt[t].visible=false;v.kati.forEach(t=>{let k=this.kt[t];if(!k){k=this.kt[t]=katiYap(t);k.userData.b=0;this.ic.add(k)}k.visible=true;k.position.y=-pv+(o.katiD?.[t]||0);katiYer(k,t,g,v)});
  /* süs */
  for(const t in this.ss)this.ss[t].visible=false;v.sus.forEach((t,i)=>{const p=o.susT==null?1:sg(o.susT,i*.3,i*.3+.55);if(p<=0)return;let k=this.ss[t];if(!k){k=this.ss[t]=SUS[t][1]();k.userData.b=0;this.ic.add(k)}k.visible=true;const q=SUS[t][2](g,Y);k.position.set(q[0],q[1]-pv+(1-dus(p))*290/s*1.2,q[2]);k.rotation.set(q[3]+(1-out(p))*2,q[4],q[5])});
  /* tuz */
  if(v.tuz){if(!this.tz){const o=this.tz=new T3.Group(),W=g.w(0)+1,m=std('#ffffff',{roughness:1});const t=ag(new T3.TorusGeometry(W,2.5,8,72).rotateX(PI/2),m);const b=new T3.InstancedMesh(yuvKutu(1,.1,1),m,260);for(let i=0;i<260;i++){const a=rn(i)*2*PI,d=(rn(i+300)-.5)*5+W,s=1.4+rn(i+700)*1.9;E.set(rn(i+1)*3,rn(i+2)*3,0);M4.compose(v1.set(Math.sin(a)*d,-Math.pow(rn(i+500),1.6)*9+2,Math.cos(a)*d),Q.setFromEuler(E),v2.setScalar(s));b.setMatrixAt(i,M4)}o.add(t,b);o.userData.b=h;this.ic.add(o);this.tzM=m}this.tzM.color.set({kereviz:'#e9d9b8',baharat:'#d9704a'}[v.tuz]||'#ffffff');this.tz.visible=true;this.tz.position.y=h-pv}else if(this.tz)this.tz.visible=false;
  /* shaker parçaları */
  if(this.kpk){const kp=o.kapak??1,tp=o.tepe??1,b=o.bugu||0;this.kpk.visible=kp<.98;this.kpk.position.y=h-pv+kp*120;this.tepe.visible=tp<.98;this.tepe.position.y=h-pv+tp*110;this.bugu.visible=b>.01;this.bugu.material.opacity=b*.34;let d=0;if(b>.01){for(let i=0;i<70;i++){const y=g.D*(.28+.7*rn(i+11)),a=rn(i+23)*2*PI,r=g.w(y)+5.2;M4.makeTranslation(Math.sin(a)*r,h-y-pv*0,Math.cos(a)*r);const z=cl(b*1.6-rn(i+3)*.6)*(1.1+rn(i+31)*1.6);if(z<=0)continue;M4.scale(v2.set(z*.8,z*1.25,z*.8));this.dam.setMatrixAt(d++,M4)}this.dam.instanceMatrix.needsUpdate=true}this.dam.count=d;this.dam.visible=d>0}
  if(this.suz){this.suz.visible=o.suz>0;this.suz.position.y=h+2-pv+(1-(o.suz||0))*70}
 }
}
const kaplar={};const kapAl=ad=>{if(!kaplar[ad]){kaplar[ad]=new Kap(ad);S.add(kaplar[ad].kok)}return kaplar[ad]};

/* ───────── Aletler ve şişeler: ağız (0,0), gövde aşağı ───────── */
const PR={sise:[[6,0],[6.6,2],[6,5],[6,28],[8,35],[16,42],[22,50],[23,58],[23,131],[21,136],[0,138]],yuvarlak:[[6,0],[6.6,2],[6,5],[6,31],[9,40],[19,52],[27,68],[30,87],[28,105],[20,119],[10,125],[0,126]],sarap:[[6,0],[6.8,2],[6,6],[6,35],[8,46],[15,58],[19.5,70],[20,80],[20,136],[17,141],[0,142]],kopuklu:[[7,0],[8,3],[7,8],[7.5,30],[11,48],[19,64],[23,80],[23,135],[18,141],[0,142]],surup:[[7,0],[7.6,2],[7,4],[7,14],[11,21],[19,28],[21,37],[21,93],[18,98],[0,98]],surahi:[[13,0],[13.6,2],[13,5],[14,23],[22,35],[27,48],[28,60],[28,106],[23,113],[0,114]],soda:[[7,0],[7.6,2],[7,5],[7,20],[10,33],[16,46],[18,58],[18,112],[15,117],[0,118]],bira:[[5.6,0],[6.4,1],[6.4,5],[5.8,7],[6,30],[9,44],[15,56],[17.5,66],[17.5,122],[15.5,127],[0,128]],damla:[[4,0],[4,11],[10,20],[14,29],[14,80],[11,85],[0,85]]};
const ET={sise:[64,114,23],yuvarlak:[76,100,30.2],sarap:[84,126,20],kopuklu:[90,124,23],surup:[46,80,21],soda:[62,94,18],damla:[27,79,14],bira:[70,108,17.5],surahi:null};
const siseler={};
const KISA=s=>{s=s.replace(/\s*\(.*\)/,'').replace(/ ya da .*/,'');const w=s.split(' ');return(w.length>2?w.slice(0,2):w).map(x=>x.toLocaleUpperCase('tr'))};
const sise=(t,c,ad)=>siseler[t+c+ad]??=(()=>{const o=new T3.Group(),g=torna(PR[t].map(p=>[p[0],-p[1]]).reverse()),koyu={sarap:'#28472c',kopuklu:'#2f5038',bira:'#6b3a14'}[t],b=berrak(koyu||c);
 o.add(ag(g,std(koyu||mixC(c,'#ffffff',b<.5?.3:.05),{roughness:.08,transparent:true,opacity:b<.5?.62:.93,side:T3.FrontSide}),2),ag(g,camM(T3.FrontSide,0,.5,.8),3));
 const e=ET[t];if(e){const w=KISA(ad),d=tuval(512,Math.round(512*(e[1]-e[0])/(e[2]*3)),(x,W,H)=>{x.fillStyle='#fffaf1';x.fillRect(0,0,W,H);x.fillStyle=mixC(c,'#26122b',b<.5?.75:.35);x.fillRect(0,0,W,H*.1);x.fillRect(0,H*.9,W,H*.1);x.fillStyle='#26122b';x.textAlign='center';x.textBaseline='middle';let f=H*.5/w.length;x.font=`800 ${f}px Gabarito,Figtree,sans-serif`;const mw=Math.max(...w.map(q=>x.measureText(q).width));if(mw>W*.8)f*=W*.8/mw;x.font=`800 ${f}px Gabarito,Figtree,sans-serif`;w.forEach((q,i)=>x.fillText(q,W/2,H/2+(i-(w.length-1)/2)*f*1.05))});
  const m=ag(new T3.CylinderGeometry(e[2]+.5,e[2]+.5,e[1]-e[0],36,1,true,-1.5,3),std(0xffffff,{map:d,roughness:.6}));m.position.y=-(e[0]+e[1])/2;o.add(m)}
 if(t=='kopuklu')o.add(ag(torna([[8.4,-34],[8.4,-6],[7.6,-1]].map(p=>p)),std('#e6bf4e',{metalness:1,roughness:.35})));
 S.add(o);gecici.push(o);return o})();
const gecici=[];
const yeni=o=>{S.add(o);gecici.push(o);return o};
const olcekU={value:.95},olcek=yeni(new T3.Group());olcek.add(ag(torna([[0,-33],[6.4,-34],[18,-1],[19.4,0],[19.4,-1.4],[8,-36],[15.4,-61],[14,-62],[6,-38],[0,-37]]),celikM(olcekU,-1e3)));
const olcekS=siviYap([[.01,-33],[6,-33],[17.6,-1]]);olcek.add(olcekS);
const narYari=ad=>{const o=yeni(new T3.Group()),a=ag(new T3.SphereGeometry(26,32,16,0,2*PI,0,PI/2),std(RIND[ad],{roughness:.42})),b=ag(new T3.CircleGeometry(25.6,40).rotateX(PI/2),dokuM(narDoku(ad)));a.scale.y=.86;o.add(a,b);return o},NAR={lime:narYari('lime'),limon:narYari('limon')};
const fincan=yeni(new T3.Group());{const p=std('#ffffff',{roughness:.18,side:T3.DoubleSide});fincan.add(ag(torna([[0,-38],[13,-38],[15,-36],[22,-24],[26,-6],[27,0],[25.4,0],[24,-7],[20,-23],[0,-33]]),p));const k=ag(new T3.TorusGeometry(10,3,10,24,PI*1.2),p);k.position.set(28,-16,0);k.rotation.z=-1.9;fincan.add(k);const s=ag(new T3.CircleGeometry(24.4,36).rotateX(-PI/2),std('#2c140d',{roughness:.2}));s.position.y=-4;fincan.add(s);fincan.sivi=s}
const yumurta=yeni(new T3.Group());{const k=std('#f3dcc4',{roughness:.6,side:T3.DoubleSide});const a=ag(new T3.SphereGeometry(17,28,16,0,2*PI,PI*.42,PI*.58),k),b=ag(new T3.SphereGeometry(17,28,16,0,2*PI,0,PI*.42),k);a.scale.y=1.2;b.scale.y=1.45;a.rotation.z=.85;a.position.set(20,8,0);b.position.set(-9,30,0);b.rotation.z=.6;const s=ag(new T3.SphereGeometry(9.5,22,16),std('#f5a81c',{roughness:.25}));s.position.set(17,12,2);yumurta.add(a,b,s)}
const kasik=yeni(new T3.Group());{const b=ag(new T3.SphereGeometry(13,24,14,0,2*PI,PI/2,PI/2),celik);b.scale.set(1.15,.5,.8);const s=tup([[13,1,0],[40,8,0],[128,26,0]],1.9,celik),y=ag(new T3.SphereGeometry(12.4,22,12,0,2*PI,0,PI/2),std('#ffffff',{roughness:1}));kasik.add(b,s,y);kasik.sk=y}
const barK=yeni(new T3.Group());{const b=ag(new T3.SphereGeometry(9,20,14),celik);b.scale.set(.95,1.35,.4);const s=ag(new T3.CylinderGeometry(1.7,1.7,1,10).translate(0,.5,0),celik);const n=260,p=[],hx=new T3.CatmullRomCurve3(Array.from({length:60},(_,i)=>new T3.Vector3(Math.sin(i*1.05)*1.5,i*2.6,Math.cos(i*1.05)*1.5))),t=ag(new T3.TubeGeometry(hx,n,.9,6),celik),u=ag(new T3.SphereGeometry(5,18,14),celik);barK.add(b,s,t,u);barK.p=[b,s,t,u]}
const barKBoy=h=>{const[b,s,t,u]=barK.p;s.position.y=8;s.scale.y=h-8;t.position.y=26;t.scale.y=(h-44)/153.4;u.position.y=h};barKBoy(200);
const tokmak=yeni(new T3.Group());{const m=std('#b98a62',{roughness:.5,map:tuval(64,256,(x,w,h)=>{x.fillStyle='#f3dcc0';x.fillRect(0,0,w,h);for(let i=0;i<26;i++){x.strokeStyle=`rgba(150,90,45,${.1+rn(i)*.25})`;x.lineWidth=1+rn(i+3)*2;x.beginPath();x.moveTo(rn(i+7)*w,0);x.bezierCurveTo(rn(i+8)*w,80,rn(i+7)*w,170,rn(i+7)*w,h);x.stroke()}})});tokmak.add(ag(torna([[0,0],[11,0],[14,3],[14,12],[11,20],[7.5,30],[6.8,60],[7.6,160],[8,184],[6,191],[0,193]]),m))}
const tabak=yeni(new T3.Group());{tabak.add(ag(torna([[0,0],[88,0],[104,7],[106,8.5],[103,9],[86,3],[0,3]]),std('#ffffff',{roughness:.3})),ag(torna([[0,8],[60,7.6],[78,5.4],[86,3]]),std('#ffffff',{roughness:1})));tabak.children[1].material.bumpScale=1}
const limeD=yeni(dilimLime()),limonD=yeni(dilimLime('limon'));
const akislar=[0,1].map(()=>yeni(ag(new T3.CylinderGeometry(1,.72,1,14,1),std(0xffffff,{roughness:.08,transparent:true,opacity:.92}),7)));
const damlalar=Array.from({length:4},()=>yeni(ag(new T3.SphereGeometry(3.6,14,12),std(0xffffff,{roughness:.1}))));
const tanecik=yeni(new T3.InstancedMesh(yuvKutu(1,.1,1),std('#ffffff',{roughness:1}),40));tanecik.frustumCulled=false;
const halka=yeni(ag(new T3.TorusGeometry(1,.09,6,40).rotateX(PI/2),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}),7));
/* kaide */
const kaide=new T3.Group(),kaideM=std(0xffffff,{roughness:.62,envMapIntensity:.55});kaide.add(ag(torna([[0,-26],[176,-26],[181,-24],[183,-20],[183,-6],[181,-2],[176,0],[0,0]],110),kaideM));const kGol=golgeYap(0x12061a,.4,0);kGol.position.y=-27;kGol.scale.set(214,1,214);kaide.add(kGol);S.add(kaide);

const px=x=>x-200,py=y=>BAR-y;
const koy=(o,x,y,a=0,s=1,z=0)=>{o.visible=true;o.position.set(px(x),py(y),z);o.rotation.set(0,0,-a*RAD);o.scale.setScalar(s);return o};
const akis=(n,x,y0,y1,a,b,c,w=5,z=0)=>{if(a<=b)return;const u=lerp(y0,y1,a),v=lerp(y0,y1,b),o=akislar[n];if(u-v<.5)return;o.visible=true;o.position.set(px(x),py((u+v)/2),z);o.scale.set(w*.55,u-v,w*.55);o.material.color.set(c);o.material.opacity=lerp(.6,.95,berrak(c));if(a>=1&&b<1&&n==0){halka.visible=true;const q=(performance.now()/420)%1;halka.position.set(px(x),py(y1)+.6,z);halka.scale.setScalar(5+q*13);halka.material.opacity=(1-q)*.7}};
const EK=-127;

/* ───────── Bir kare ───────── */
const kare=(k,i,t,o={})=>{
 for(const g of gecici)g.visible=false;for(const a in kaplar)kaplar[a].kok.visible=false;
 const L=kur(k),kp=o.kisi||1,B0=kapAl(k.bar),T=o.T||0,sn=q=>t*sure(k,q)/1000/(o.hiz||1); /* sn: adımın gerçek saniyesi; sallama ritmi oynatma hızından etkilenmez */
 if(i>=k.adim.length){B0.ciz(L[L.length-1].g,{x:200,on:1,T});return null}
 const a=k.adim[i],A=L[i],B=L[i+1],e=io(sg(t,0,a.op=='strain'?.14:Math.min(.2,600/sure(k,a))));
 const p=YER(k,A.gp),q=YER(k,B.gp),gx=lerp(p[0],q[0],e),gk=lerp(p[1],q[1],e),g=G[k.bar],gs=g.s*gk,gy=BAR-g.h*gs,gz=lerp(A.gp=='wait'?-22:0,B.gp=='wait'?-22:0,e);
 const sx=lerp(A.sp=='off'?-190:160,B.sp=='off'?-190:160,e),svar=A.sp!='off'||B.sp!='off';
 const ad=kapAd(k),Z=G[ad],sy=BAR-Z.h*Z.s,K2=svar||a.op=='strain'?kapAl(ad):null;
 const inS=a.to=='s',V=structuredClone(inS?A.s:A.g),vx=inS?sx:gx,vs=inS?Z.s:gs,vy=inS?sy:gy,vg=inS?Z:g;
 const go={x:gx,k:gk,z:gz,T,on:0},so={x:sx,T,on:0,kapak:1,tepe:1};let gv=inS?A.g:V,sv=inS?V:A.s,et=null;const vo=inS?so:go;
 const etk=(x,y,z)=>{if(z>0)et={a:x,b:y,o:z}};
 const bk=(z,w,boy)=>{barKBoy(boy);koy(barK,vx-w*vg.w(vg.D-12)*vs*.5,vy+(vg.D-12)*vs-(1-z)*430,7+w*5,1,Math.cos(w*3)*6)};

 if(a.op=='pour'){const TT=sure(k,a),tx=inS?160:q[0];let c=0;
  a.i.forEach(x=>{const m=k.mal[x],d=sureI(k,a,x),u=sg(t,c/TT,(c+d)/TT);c+=d;if(u<=0)return;const su=u<1,hz=hac(m),tur=m[3];
   const ekle=f=>{if(a.nokta){if(f>.55)V.sus.push('bitter')}else if(a.sink){V.kat[0].ml+=hz*f;V.cok=f;V.cokC=m[4]}else if(f>0)V.kat.push({...kt(m),ml:hz*f})};
   if(su)etk(mik(m,inS?kp:1),DIL.mal(m[0]),sg(u,.02,.12)*(1-sg(u,.93,1)));
   if(tur=='kasik'){const f=sg(u,.34,.82);if(f>0){V.kati.push('seker');V.sekerC=m[4];if(su)V.sekerP=f}if(su){const z=io(sg(u,0,.22))-io(sg(u,.88,1)),X=tx+12+(1-z)*190,Y=vy-36-(1-z)*40;koy(kasik,X,Y,-4+io(sg(u,.24,.42))*-34,1.05);kasik.sk.material.color.set(m[4]);kasik.sk.scale.set(1.05,Math.max(.01,.75*(1-f)),.75);
     if(f>0&&f<1){let n=0;const yb=vy+(vg.D-4)*vs;for(let j=0;j<40;j++){const h=(rn(j)+u*6)%1;M4.compose(v1.set(px(X-9+(rn(j+9)-.5)*14),py(lerp(Y+4,yb,h*h)),(rn(j+19)-.5)*12),Q.setFromEuler(E.set(j,j*2+u*9,0)),v2.setScalar(2.1));tanecik.setMatrixAt(n++,M4)}tanecik.material.color.set(m[4]);tanecik.count=n;tanecik.instanceMatrix.needsUpdate=true;tanecik.visible=true;tanecik.position.set(0,0,0);tanecik.rotation.set(0,0,0);tanecik.scale.setScalar(1)}}return}
   if(KATI[tur]){const w=KATI[tur];V.kati.push(w);if(su)vo.katiD={...vo.katiD,[w]:(1-dus(sg(u,.12,.78)))*(vg.D+190/vs)};return}
   if(olc(m)){const dol=sg(u,.18,.42),ak=sg(u,.54,.84),dv=io(sg(u,.45,.55))-io(sg(u,.88,1)),gir=io(sg(u,0,.14)),cik=io(sg(u,.9,1));ekle(ak);if(!su)return;
    const Jx=lerp(tx+46,tx+4,dv)+(1-gir)*210+cik*230,Jy=lerp(vy-74,vy-32,dv)-(1-gir)*30-cik*30,mr=tur=='lime'||tur=='limon',sc=io(sg(u,.42,.52)),bx=Jx+19+(1-gir)*80+sc*250,by=Jy-(mr?16:13)-(1-gir)*40-sc*50,dl=cl(.24+m[1]/64)*dol*(1-ak);
    if(u<.54){akis(1,Jx+19,by+3,Jy+lerp(31,6,dol),sg(u,.15,.19),sg(u,.41,.44),m[4],mr?3.4:5);if(mr){const n=koy(NAR[tur],bx,by,0,.92);n.rotation.set(-.75,0,0);const s=1+Math.sin(dol*24)*.06;n.scale.set(.92/s,.92*s,.92/s)}else koy(sise(tur,m[4],m[0]),bx,by,lerp(-80,EK,gir)+sc*50,.86)}
    akis(0,Jx,Jy+3,vy+seviye(vg,V)*vs,sg(u,.53,.58),sg(u,.84,.88),m[4]);
    /* ölçek sol dudağından devrilir */
    const an=-104*dv*RAD;olcek.visible=true;olcek.rotation.set(0,0,-an);olcek.position.set(px(Jx)+Math.cos(-an)*19,py(Jy)+Math.sin(-an)*19,0);olcek.scale.setScalar(1);
    const U=olcekS.u;olcekS.visible=dl>.01;U.uN.value=1;U.uC.value[0].set(m[4]);U.uA.value[0]=Math.max(.75,berrak(m[4]));U.uT.value=lerp(-33,-2,dl);olcekS.yuz.visible=dl>.01;olcekS.yuz.position.y=U.uT.value;const wr=lerp(6,17.4,dl);olcekS.yuz.scale.set(wr,1,wr);olcekS.yuz.material.color.set(m[4]);olcekS.yuz.material.opacity=.9;return}
   const gir=io(sg(u,0,.18)),cik=io(sg(u,.86,1)),ak=sg(u,.24,.8),X=tx+14+(1-gir)*220+cik*220,Y=vy-32-(1-gir)*50-cik*50;ekle(ak);if(!su)return;const yl=vy+seviye(vg,V)*vs;
   if(tur=='damla'||m[1]==null){const n=m[1]==1?3:4;for(let d=0;d<n;d++){const h=sg(u,.26+d*.13,.42+d*.13);if(h>0&&h<1){const q=koy(damlalar[d],vx+14,lerp(Y+6,yl,h*h));q.scale.set(.8,1.25,.8);q.material.color.set(m[4])}}koy(sise(tur,m[4],m[0]),X,Y+Math.sin(u*70)*4*(ak>0&&ak<1),EK-22,.98);return}
   akis(0,vx+14,Y+3,yl,sg(u,.2,.26),sg(u,.8,.85),m[4],tur=='yumurta'?7:8);
   if(tur=='fincan'){const q=-lerp(14,72,io(sg(u,.12,.24))),aa=q*RAD;fincan.visible=true;fincan.rotation.set(0,0,-aa);fincan.position.set(px(X)+Math.cos(-aa)*26,py(Y)+Math.sin(-aa)*26,0);fincan.scale.setScalar(1);fincan.sivi.visible=ak<.9}
   else if(tur=='yumurta')koy(yumurta,X-4,Y-6,0,1.05);
   else koy(sise(tur,m[4],m[0]),X,Y,lerp(-85,EK,gir)+cik*30,1)});
  if(a.kopuk&&t>.3)V.kat.push({c:'#fff8e6',ml:a.kopuk*sg(t,.3,.9),o:1,kp:1});
  if(a.mix>1){const n=a.i.length>1?.5:.3;if(t>n){V.m=sg(t,n,.9);V.fin=k.fin[0][0];V.finO=k.fin[0][2]}}else if(a.mix&&t>.9){V.m=sg(t,.9,1);V.fin=B[a.to].kat[0].c}if(a.fizz)V.fizz=1;if(a.sicak)V.sicak=1;if(a.dok)for(const q of V.kat)q.ml*=1-sg(t,.9,1)}
 const kpl=a.op=='ice'&&ad=='shaker'&&k.adim.slice(0,i).filter(x=>x.to=='s'||x.op=='shake'||x.op=='strain').pop()?.op=='shake';/* son sallamadan beri kapalı */
 if(kpl){const ac=inS?io(sg(t,0,.16)):0;so.on=1-ac;so.kapak=so.tepe=ac;so.bugu=inS?0:1}
 if(a.op=='ice'){V.buz=a.tip||'kup';V.ust=B[a.to].ust;V.bp=sg(t,.2,.9);vo.buzT=kpl&&inS?sg(t,.14,1):t;etk(DIL.y('Buz','Ice'),a.tip=='kirik'?DIL.y('kırılmış','crushed'):a.tip=='az'?DIL.y('bir iki tane','one or two'):a.yari?DIL.y('yarısına kadar','half full'):DIL.y('bol olsun','plenty of it'),sg(t,0,.15)*(1-sg(t,.9,1)))}
 if(a.op=='karis'){const c=sg(t,.2,.26)-sg(t,.84,.9),f=sn(a)*60;V.kapak=out(sg(t,.02,.12))-sg(t,.92,1);V.buz=t<.3?'kup':t<.6?'kirik':0;V.bp=t<.3?1:.8*(1-sg(t,.3,.6));V.m=sg(t,.25,.6);V.finO=k.fin[0][2];V.fizz=c>.1;vo.sal=c*9*Math.sin(f*.21);so.x=sx+Math.sin(f)*1.1*c;etk(`${Math.max(1,Math.round(a.sn*sg(t,.2,.85)))} ${DIL.y('sn','sec')}`,DIL.y('blender’da çek','blend'),sg(t,.18,.24)*(1-sg(t,.9,.96)))}
 if(a.op=='isit'){V.sicak=sg(t,.25,.6);V.ocak=sg(t,0,.2);V.m=V.yay=sg(t,.1,.7);V.ez=sg(t,.1,.6);etk(DIL.y('Kısık ateş','Low heat'),DIL.y('kaynatma','don’t let it boil'),sg(t,.04,.14)*(1-sg(t,.92,1)))}
 if(a.op=='muddle'){V.ez=(A.g.ez||0)+sg(t,.2,.9);const z=io(sg(t,0,.14))-io(sg(t,.9,1)),b=Math.abs(Math.sin(sg(t,.14,.9)*PI*4.5));if(a.kasik){bk(z,Math.sin(t*9)*.5,(vg.D+84)*vs);barK.position.y+=(1-b)*22*vs}else koy(tokmak,vx+Math.sin(t*9)*8,vy+(vg.D-3-(1-b)*26)*vs-(1-z)*430,Math.sin(t*9)*3,vs*.92,Math.cos(t*9)*6)}
 if(a.op=='stir'){const z=io(sg(t,0,.14))-io(sg(t,.9,1)),w=Math.sin(sn(a)*5)*sg(t,.1,.2)*(1-sg(t,.85,.95));V.m=sg(t,.2,.85);V.yay=sg(t,.2,.85);V.finO=k.fin[0][2];if(!V.buz){if(inS)V.fin=B.s.kat[0].c;V.ez=sg(t,.2,.75)}vo.sal=w*2.6;bk(z,w,(vg.D+84)*vs);etk(`${Math.max(1,Math.round(a.sn*sg(t,.12,.88)))} ${DIL.y('sn','sec')}`,DIL.y('karıştır','stir'),sg(t,.08,.16)*(1-sg(t,.92,1)))}
 if(a.op=='rim'){const d1=io(sg(t,.3,.44)),d2=io(sg(t,.78,.94)),f=d1-d2,dp=io(sg(t,.46,.54))-io(sg(t,.7,.78)),W=g.w(0)*gs;go.pv=g.h/2;go.rz=-(180*f+Math.sin(sg(t,.54,.7)*PI*4)*5)*RAD;go.havada=f>.05;go.y=f*46-dp*39;V.tuz=t>.58?a.kenar||'tuz':0;
  const ta=sg(t,.3,.42)-sg(t,.86,.98);if(ta>0){koy(tabak,gx,BAR,0,W/80*lerp(.7,1,io(cl(ta))));}
  const l=sg(t,.04,.28);if(l>0&&l<1)koy(a.limon?limonD:limeD,lerp(gx-W*.95,gx+W*.95,io(l)),gy-6,0,1.15,Math.sin(l*PI)*W*.92).rotation.set(2.4,l*3,0);
  if(t<.3)etk(a.limon?DIL.y('Limon','Lemon'):DIL.y('Misket limonu','Lime'),DIL.y('kenara sür','rub the rim'),sg(t,.02,.08)*(1-sg(t,.26,.3)));else etk({seker:DIL.y('Şeker','Sugar'),kereviz:DIL.y('Kereviz tuzu','Celery salt'),baharat:DIL.y('Baharatlı tuz','Spiced salt')}[a.kenar]||DIL.y('Tuz','Salt'),DIL.y('ağzını batır','dip the rim'),sg(t,.34,.42)*(1-sg(t,.92,.99)))}
 if(a.op=='shake'){const up=io(sg(t,.24,.33))-io(sg(t,.88,.97)),f=sn(a)*15,w=Math.sin(f)*up,an=-38*up*RAD;so.on=sg(t,.05,.16);so.kapak=1-out(sg(t,.02,.12));so.tepe=1-out(sg(t,.12,.22));so.bugu=A.s.buz?sg(t,.45,.85):0;
  const ax=w*26;so.pv=78;so.rz=an+Math.cos(f)*.05*up;so.rx=.18*up+Math.cos(f)*.06*up;so.x=lerp(sx,214,up)+Math.sin(-an)*ax;so.y=lerp(78*Z.s,212,up)-78*Z.s+Math.cos(an)*ax;so.z=60*up;so.havada=up>.15;sv=t>.5?B.s:A.s;
  /* pv: gövde ortasından döner; ciz konumu tabana göre alır */
  so.y+=0;etk(`${Math.max(1,Math.round(a.sn*sg(t,.3,.88)))} ${DIL.y('sn','sec')}`,A.s.buz?DIL.y('sertçe salla','shake hard'):DIL.y('buzsuz salla','shake without ice'),sg(t,.28,.34)*(1-sg(t,.9,.96)))}
 if(a.op=='strain'){const f=sg(t,.36,.84),dn=io(sg(t,.12,.32))-io(sg(t,.88,1)),sF=ad=='shaker',T1=topla(B.g)*f;
  if(k.fin[1]){const fo=B.g.kat[1].ml*sg(f,.4,1);V.kat=[{c:B.g.kat[0].c,ml:T1-fo,o:B.g.kat[0].o},{c:B.g.kat[1].c,ml:fo,o:B.g.kat[1].o}]}else V.kat=[{c:B.g.kat[0].c,ml:T1,o:B.g.kat[0].o}];
  if(A.s.sicak)V.sicak=f;gv=V;const s=Z.s*.94,agz=Z.h+(sF?54:3),mx=gx-4,my=Math.max(100,gy-42),git=io(sg(t,.9,1)),X=lerp(160,mx,dn)-git*360,Y=lerp(BAR-agz*Z.s,my,dn),rz=-112*dn*RAD;
  so.k=lerp(1,.84,dn);so.pv=agz;so.rz=rz;so.x=X;so.y=py(Y)-agz*Z.s*so.k;so.z=dn*4;so.havada=dn>.05;so.on=ad=='tencere'?sg(t,0,.12):1;so.kapak=0;so.tepe=out(sg(t,.02,.12));so.bugu=sF?.8:0;sv=A.s;
  if(!sF){so.suz=out(sg(t,.02,.12));so.kapak=1;if(dn>.35){so.ters=1;so.egik=py(my)+lerp(62,-10,f);sv={...A.s,kat:[{c:k.fin[0][0],ml:100}]}}}
  akis(0,mx+2,my+4,gy+seviye(g,V)*gs,sg(t,.32,.38),sg(t,.84,.88),k.fin[0][0],7)}
 if(a.op=='garnish'){go.susT=t;go.on=sg(t,0,.3);gv={...A.g,sus:a.g};etk(a.g.map(x=>DIL.y(SUS[x][0],SUSEN[x])),'',sg(t,.05,.2)*(1-sg(t,.85,.98)))}
 B0.ciz(gv,go);if(K2)K2.ciz(sv,so);
 return et};

/* ───────── Kamera ve boyut ───────── */
let az=0,eW=1,eH=1,enOran=2,cer={};
const kadraj=(w,h,o={})=>{C.aspect=w/h;const H=o.h||440,W=o.w||392,t=Math.tan(C.fov/2*RAD),d=Math.max(H/2/t,W/2/t/C.aspect),el=(o.el??11)*RAD,cy=o.cy??Math.max(166,d*t-54); /* dar ve uzun sahnede kaide altta kalır, boşluk üste gider */C.position.set(Math.sin(az)*Math.cos(el)*d,cy+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);C.lookAt(0,cy,0);C.updateProjectionMatrix();YON.value=az};
const boyut=(w,h)=>{eW=w;eH=h;R.setPixelRatio(Math.min(enOran,window.devicePixelRatio||1));R.setSize(w,h,false)};
const cerceve=o=>{cer=o};
/* yavaş telefonda çözünürlüğü bir kademe düşürür */
const hafif=()=>{if(enOran<=1)return false;enOran=enOran>1.5?1.5:1;boyut(eW,eH);return true};
const renk=c=>kaideM.color.set(mixC(c,'#ffffff',.1));
const ciz=a=>{az=a||0;kadraj(eW,eH,cer);R.render(S,C)};
/* tek kare görsel (kart resimleri için) */
const foto=(n,w,h,o)=>{az=o.az||0;kaide.visible=!!o.kaide;R.setPixelRatio(1);R.setSize(w,h,false);kadraj(w,h,o);n();if(!o.kaide)for(const a in kaplar){kaplar[a].isi.visible=false;kaplar[a].golge.scale.multiplyScalar(.7)}R.render(S,C);const u=R.domElement.toDataURL(o.tip||'image/webp',.86);kaide.visible=true;return u};
const temiz=()=>{for(const g of gecici)g.visible=false;for(const a in kaplar)kaplar[a].kok.visible=false};
const bos={kat:[],kati:[],sus:[],K:1};
const alet={shaker(){temiz();kapAl('shaker').ciz(bos,{x:200,on:1,kapak:0,tepe:0})},
 olcek(){temiz();olcek.visible=true;olcek.position.set(0,62*2.5,0);olcek.rotation.set(0,0,0);olcek.scale.setScalar(2.5);const U=olcekS.u;olcekU.value=0;olcekS.visible=false},
 suzgec(){temiz();const m=kapAl('mix');m.ciz(bos,{x:200,suz:1,pv:144});for(const c of m.ic.children)c.visible=c===m.suz;m.golge.visible=false;m.kok.position.set(22,-62,0);m.ic.rotation.set(.95,0,-.5)},
 kasik(){temiz();barKBoy(215);koy(barK,176,360,13,1.05)},
 tokmak(){temiz();koy(tokmak,176,362,13,1.15)},
 mix(){temiz();kapAl('mix').ciz({...bos,kat:[{c:'#c8551f',ml:1}],K:.36,buz:'kup',ust:46},{x:200})}};
const oku=()=>{olcekU.value=.95;const m=kaplar.mix;if(m)for(const c of m.ic.children)c.visible=true};
return{...disa,var:true,tuval:R.domElement,kare,boyut,cerceve,hafif,renk,ciz,foto,alet,oku,sahne:S,cizici:R};
})();
(self.PARCA=self.PARCA||[]).push(4);
