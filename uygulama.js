/* Arayüz: liste, favoriler, set, tarif sayfası ve 3D sahnenin oynatıcısı */
{
'use strict';
const{K,YON,BAZ}=window.TARIF,DIL=window.DIL,y=DIL.y,S3=window.SAHNE,G=S3.G,$=i=>document.getElementById(i);
const RM=matchMedia('(prefers-reduced-motion:reduce)'),VAR=S3.var;
const depo={al(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},yaz(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const kucuk=s=>s.toLocaleLowerCase(DIL.en?'en':'tr');
const nrm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const D={q:'',y:'',b:'',kisi:1};
let favori=depo.al('kokteyl-favori',[]);if(!Array.isArray(favori))favori=[];
const I={dur:'<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="4.500" height="14" rx="1.400"/><rect x="10.500" y="2" width="4.500" height="14" rx="1.400"/></svg>',oyna:'<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 2.200v13.600a.8.8 0 0 0 1.200.7l11-6.800a.8.8 0 0 0 0-1.400l-11-6.800A.8.8 0 0 0 4 2.200Z"/></svg>',geri:'<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.500 4 6.500 10l6 6"/></svg>',tekrar:'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 9a5.700 5.700 0 1 0 1.700-4.100L3 7M3 2.800V7h4.200"/></svg>',kalp:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 20.300S3.500 15.200 3.500 9.200A4.700 4.700 0 0 1 12 6.400a4.700 4.700 0 0 1 8.500 2.800c0 6-8.500 11.100-8.500 11.100Z"/></svg>'};

/* oynatma hızları: [çarpan, ad, adım arası bekleme çarpanı] */
const HIZ={normal:[.45,['Normal','Normal'],1],yavas:[.27,['Yavaş','Slow'],1.6],hizli:[.85,['Hızlı','Fast'],.55]};
let hiz=depo.al('kokteyl-hiz','normal');if(!HIZ[hiz])hiz='normal';

/* ───────── Oynatıcı: tek tuval, iki yuva (giriş ve tarif) ───────── */
const oyn=(()=>{
 let ev=null,k=null,i=0,t=0,oto=false,bek=0,raf=0,son=0,T=0,az=0,sur=false,birak=0,bos=0,gor=true,cb=()=>{},kisi=1,imge=null,yav=16,kare=0,durdu=false,kayip=false;
 const cz=VAR&&S3.tuval;if(cz)cz.setAttribute('aria-hidden','true');
 const etiket=e=>{const o=ev.querySelector('.etk');if(!o)return;if(!e||e.o<=0){o.style.opacity=0;return}const m=[].concat(e.a).map(x=>`<b>${x}</b>`).join('')+(e.b?`<span>${e.b}</span>`:'');if(o._m!=m){o.innerHTML=m;o._m=m;o.classList.toggle('iki',Array.isArray(e.a))}o.style.opacity=e.o};
 /* 3D yoksa ya da bağlam düştüyse hazır görsel gösterilir */
 const resim=()=>{imge??=Object.assign(new Image,{alt:''});if(k)imge.src=`gorsel/${k.id}.webp`;if(ev){ev.prepend(imge);const o=ev.querySelector('.etk');if(o)o.style.opacity=0}};
 const ciz=()=>{if(!k||!ev||!VAR||kayip)return;const s=RM.matches?0:Math.sin(T*.55)*.13;etiket(S3.kare(k,i,t,{T,kisi,hiz:HIZ[hiz][0]}));S3.ciz(az+s)};
 const olc=()=>{if(!ev||!VAR)return;const w=ev.clientWidth,h=ev.clientHeight;if(w&&h){S3.boyut(w,h);ciz()}};
 const dur=()=>{cancelAnimationFrame(raf);raf=0};
 const kos=()=>{if(!raf&&gor&&k&&!RM.matches&&!durdu&&!kayip){son=performance.now();raf=requestAnimationFrame(tik)}};
 const tik=n=>{raf=0;if(son&&n-son<250){yav+=(n-son-yav)*.04;if(++kare>90&&yav>30&&S3.hafif())kare=0}const d=Math.min(120,Math.max(0,n-son));son=n;T+=d/1000;
  if(!sur&&az&&n>birak){az*=Math.pow(.02,d/1000);if(Math.abs(az)<.004)az=0}
  if(t<1){bos=0;t=Math.min(1,t+d*HIZ[hiz][0]/S3.sure(k,k.adim[i]));cb('t',i,t)}
  else if(oto){bek+=d;if(bek>bekle()){bek=0;if(i<k.adim.length-1){i++;t=0;cb('i',i,t)}else{oto=false;cb('son',i,t)}}}
  else bos+=d;
  if(!raf&&k){ciz();if(bos<20000||sur||az)raf=requestAnimationFrame(tik)}};
 /* adım bitince yazıyı okuyacak kadar bekler: karakter başına ~65 ms, en az 2,5 sn */
 const bekle=()=>{const a=k.adim[i],oku=(a.t+(a.d||'')).length*65-S3.sure(k,a)/HIZ[hiz][0];return Math.max(2500,oku)*HIZ[hiz][2]};
 const bas=()=>{t=RM.matches||!VAR||kayip?1:0;bek=bos=0;durdu=false};
 const ro=new ResizeObserver(olc),gz=new IntersectionObserver(e=>{gor=e[e.length-1].isIntersecting;gor?kos():dur()});
 const O={
  yuva(e,f){if(ev&&ev!=e){ro.unobserve(ev);gz.unobserve(ev)}cb=f;if(ev==e)return;ev=e;az=0;gor=true;if(VAR){S3.cerceve(e.id=='evAna'?{h:470,w:440,cy:146}:{});e.prepend(cz)}if(!VAR||kayip)resim();ro.observe(e);gz.observe(e);olc()},
  yukle(z,a=0,o=true){k=z;i=Math.min(a,z.adim.length-1);bas();oto=o&&!RM.matches&&VAR;if(VAR)S3.renk(z.c);if(!VAR||kayip)resim();cb('i',i,t);ciz();dur();kos()},
  git(n){i=Math.max(0,Math.min(k.adim.length-1,n));bas();oto=false;cb('i',i,t);ciz();dur();kos()},
  oyna(){if(RM.matches||!VAR||kayip)return;durdu=false;if(t>=1){i=i<k.adim.length-1?i+1:0;t=0;cb('i',i,0)}oto=true;bek=0;cb('d',i,t);kos()},
  tekrar(){bas();cb('i',i,t);dur();kos()},
  dur(){oto=false;durdu=t<1;dur();cb('d',i,t);if(!durdu)kos()},
  sus(){dur();k=null},kisi(n){kisi=n;ciz()},get oto(){return oto},get i(){return i},get t(){return t},get duz(){return RM.matches||!VAR||kayip},ciz};
 /* parmakla çevirme */
 if(VAR){let x=0;for(const e of[$('evAna'),$('evDet')]){
   e.addEventListener('pointerdown',p=>{sur=true;x=p.clientX;try{e.setPointerCapture(p.pointerId)}catch{}bos=0;if(oto||t>=1||t==0)kos()});
   e.addEventListener('pointermove',p=>{if(!sur)return;const d=p.clientX-x;x=p.clientX;az-=d*.011;if(!raf)ciz();if(Math.abs(az)>.15&&!$('ipucu').hidden){$('ipucu').hidden=true;depo.yaz('kokteyl-ipucu',1)}});
   for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>{if(sur){sur=false;birak=performance.now()+1600;az=Math.atan2(Math.sin(az),Math.cos(az));bos=0;if(RM.matches)ciz()}})}
  cz.addEventListener('webglcontextlost',e=>{e.preventDefault();kayip=true;dur();cz.style.visibility='hidden';resim();cb('d',i,t)});
  cz.addEventListener('webglcontextrestored',()=>{kayip=false;cz.style.visibility='';imge?.remove();ciz();cb('d',i,t);kos()})}
 document.addEventListener('visibilitychange',()=>{document.hidden?dur():kos()});
 return O})();

/* ───────── Liste ───────── */
/* aramada kelime başı eşleşir: “cin” yazınca “için” çıkmasın */
/* iki dilin kelimeleri de aranır: “lime” ile “misket limonu” aynı tarifleri bulur */
for(const e of[false,true]){DIL.sec(e);K.forEach(k=>k.ara=(k.ara||' ')+nrm([k.ad,k.ad.replace(/[’'-]/g,''),k.baz.map(DIL.baz).join(' '),k.baz.includes('Viski')?'whiskey':'',k.ana?.join(' ')||'',YON[k.y][0],...k.mal.map(m=>DIL.mal(m[0])),k.yan||''].join(' ')).replace(/[^a-z0-9]+/g,' ')+' ')}
DIL.sec(depo.al('kokteyl-dil','tr')=='en');
const anaIcki=k=>k.ana?y(...k.ana):kucuk(DIL.baz(k.baz[0]));
const kart=k=>`<li data-id="${k.id}"><a class="kart alan" style="--c:${k.c}" href="#${k.id}"><img src="gorsel/${k.id}.webp" alt="" width="400" height="432" loading="lazy" decoding="async">${favori.includes(k.id)?`<i role="img" aria-label="${y('favori','favourite')}">${I.kalp}</i>`:''}<div><b>${k.ad}</b><span>${YON[k.y][0]}, ${anaIcki(k)}</span></div></a></li>`;
const filtreCiz=()=>{$('yontem').innerHTML=[['',y('Hepsi','All'),'tequila-sunrise'],['shaker',YON.shaker[0],'alet-shaker'],['karistir',YON.karistir[0],'alet-mix'],['bardak',YON.bardak[0],'negroni']].map(([v,a,g])=>`<button type="button" data-y="${v}" aria-pressed="false"><img src="gorsel/${g}.webp" alt="" width="44" height="44"><span>${a}<small>${K.filter(k=>!v||k.y==v).length} ${y('tarif','recipes')}</small></span></button>`).join('');
 $('baz').innerHTML=BAZ.map(b=>`<button type="button" data-b="${b}" aria-pressed="false">${DIL.baz(b)}</button>`).join('');
 $('sayi').textContent=K.length};
const suzgec=()=>{const w=nrm(D.q).split(/[^a-z0-9]+/).filter(Boolean),L=K.filter(k=>(!D.y||k.y==D.y)&&(!D.b||k.baz.includes(D.b))&&w.every(x=>k.ara.includes(' '+x+(x=='cin'||x=='gin'?' ':''))));
 $('duvar').innerHTML=L.map(kart).join('');$('yok').hidden=L.length>0;$('duvar').hidden=!L.length;
 document.querySelectorAll('[data-y]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.y==D.y));document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==D.b));
 $('kural').textContent=[D.y?YON[D.y][1]:'',D.y||D.b||w.length?`${L.length} ${y('tarif',L.length>1?'recipes':'recipe')}.`:y('En çok sevilenler başta.','Most popular first.')].filter(Boolean).join(' ')};
const favCiz=()=>{const L=favori.map(i=>K.find(k=>k.id==i)).filter(Boolean);$('favDuvar').innerHTML=L.map(kart).join('');$('favDuvar').hidden=!L.length;$('favYok').hidden=L.length>0};
$('yontem').onclick=e=>{const b=e.target.closest('[data-y]');if(b){D.y=b.dataset.y;suzgec()}};
$('baz').onclick=e=>{const b=e.target.closest('[data-b]');if(b){D.b=D.b==b.dataset.b?'':b.dataset.b;suzgec()}};
$('ara').oninput=e=>{D.q=e.target.value;suzgec()};
$('ara').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};
$('temizle').onclick=()=>{D.q=D.y=D.b='';$('ara').value='';suzgec();$('ara').focus()};

/* ───────── Set ───────── */
const KIT=[
 ['shaker','#6a2150',['Shaker','Shaker'],['Malzemeyi buzla sallar, soğutur, köpürtür. Üç parçalı modelin süzgeci kapağının içindedir.','Shakes the ingredients with ice to chill them and add foam. Three-piece shakers have a strainer built into the lid.'],['Yoksa: kapağı sıkı kapanan bir kavanoz.','No shaker? Use a jar with a tight lid.']],
 ['olcek','#0b6a70',['Ölçek (jigger)','Jigger'],['İki ucu iki ayrı ölçüdür. Burada çoğunda ons (oz) yazar: 1 oz 30 ml, ½ oz 15 ml eder. Tadı tutturan alet budur.','Each end is a different measure. Many here are marked in ounces: 1 oz is 30 ml, ½ oz is 15 ml. This is the tool that gets the taste right.'],['Yoksa: 1 yemek kaşığı (tbsp) 15 ml, 1 çay kaşığı (tsp) 5 ml.','No jigger? 1 tablespoon is 15 ml, 1 teaspoon is 5 ml.']],
 ['suzgec','#2a49b0',['Süzgeç','Strainer'],['Yaylı kenarı bardağın ağzına oturur, buzu ve posayı tutar. İki parçalı shaker’da ve karıştırma bardağından süzerken gerekir.','The spring edge sits on the rim and holds back ice and pulp. You need it with a two-piece shaker or a mixing glass.'],['Yoksa: küçük bir çay süzgeci.','No strainer? Use a small tea strainer.']],
 ['kasik','#b8432f',['Bar kaşığı','Bar spoon'],['Uzun, burgulu sapı kaşığı bardağın dibinde rahat döndürür. Karıştırılan kokteyller için.','The long twisted handle turns easily at the bottom of the glass. For stirred cocktails.'],['Yoksa: uzun bir tatlı kaşığı ya da yemek çubuğu.','No bar spoon? Use a long dessert spoon or a chopstick.']],
 ['tokmak','#1e6249',['Ezici (muddler)','Muddler'],['Naneyi, misket limonunu ve küp şekeri bardağın dibinde ezer.','Presses mint, lime and sugar cubes at the bottom of the glass.'],['Yoksa: tahta kaşığın sapı ya da ince bir merdane.','No muddler? Use the handle of a wooden spoon or a thin rolling pin.']],
 ['mix','#155a7d',['Karıştırma bardağı','Mixing glass'],['Martini ve Manhattan gibi berrak kokteyller içinde buzla karıştırılır, sonra süzülür.','Clear cocktails like the Martini and Manhattan are stirred with ice in it, then strained.'],['Yoksa: büyük bir su bardağı ya da shaker’ın alt parçası.','No mixing glass? Use a large water glass or the bottom half of a shaker.']]
];
const setCiz=()=>{$('kit').innerHTML=KIT.map(s=>`<li class="alan" style="--c:${s[1]}"><img src="gorsel/alet-${s[0]}.webp" alt="" width="112" height="148" loading="lazy"><div><h3>${y(...s[2])}</h3><p>${y(...s[3])}</p><p>${y(...s[4])}</p></div></li>`).join('');
 $('ne').innerHTML=Object.values(YON).map(v=>`<li><h3>${v[0]}</h3><p>${v[1]}</p></li>`).join('')};

/* ───────── Alışveriş ───────── */
const A=window.ALISVERIS,U=A.U,c2=x=>Array.isArray(x)?y(...x):x,OK='<svg class="ok" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
let liste=depo.al('kokteyl-liste',{});if(!liste||typeof liste!='object'||Array.isArray(liste))liste={};for(const i in liste){const x=liste[i];if(Object.hasOwn(U,i)&&Array.isArray(x?.k)&&(x.k=K.filter(k=>x.k.includes(k.id)).map(k=>k.id)).length)x.ok=!!x.ok;else delete liste[i]}
/* bir tarifin alınacakları: malzemeler, süsler ve buz; evde yapılanın malzemesi de eklenir */
const alinacak=k=>[...new Set([...k.mal.map(m=>A.ES[m[0]]),...(A.SUS[k.id]||[]),k.adim.some(a=>a.op=='ice')&&'buz'].filter(Boolean).flatMap(i=>[i,...(A.EV[i]||[])]))];
const turAd=i=>c2(A.TUR.find(t=>t.id==U[i].tur).ad);
const bilgi=id=>{const u=U[id],v=c2(u.yer),s=[[y('Nereden','Where'),v&&(u.tur=='ev'?v:`${turAd(id)}. ${v}`)],[y('Etikette ara','Look for on the label'),u.marka],[y('Seçerken','When choosing'),u.sec],[y('Bulamazsan','If you can’t find it'),u.yoksa],[y('Evde yap','Make it at home'),u.ev],[y('Saklarken','Storing it'),u.sakla]].filter(x=>x[1]);return`<div class="bil"><p>${c2(u.nedir)}</p><dl>${s.map(x=>`<div><dt>${x[0]}</dt><dd>${c2(x[1])}</dd></div>`).join('')}</dl></div>`};
const kaydet=()=>{depo.yaz('kokteyl-liste',liste);const n=Object.values(liste).filter(x=>!x.ok).length;$('adet').hidden=!n;$('adet').textContent=n;$('adet').setAttribute('aria-label',y(`${n} alınacak`,`${n} to buy`))};
const ekle=L=>{for(const k of L)for(const i of alinacak(k)){const x=liste[i]??={k:[],ok:false};if(!x.k.includes(k.id))x.k.push(k.id)}kaydet()};
const listede=k=>alinacak(k).every(i=>liste[i]?.k.includes(k.id));
const adlar=L=>L.map(i=>K.find(k=>k.id==i)?.ad).filter(Boolean).join(', ');
const ekleCiz=()=>{$('ekleYer').innerHTML=listede(S)?'<a class="btn acik" href="#alisveris">'+y('Listende. Listeyi aç','On your list. Open it')+'</a>':'<button class="btn acik" type="button" id="ekle">'+y('Alışveriş listeme ekle','Add to my shopping list')+'</button>';const b=$('ekle');if(b)b.onclick=()=>{ekle([S]);ekleCiz();$('ekleYer').firstChild.focus({preventScroll:true})}};
const grupla=L=>A.TUR.map(t=>[t,L.filter(i=>U[i].tur==t.id)]).filter(x=>x[1].length);
const kaldi=()=>{const n=Object.values(liste).filter(x=>!x.ok).length;return n?y(`${n} şey kaldı.`,`${n} left to get.`):y('Hepsi tamam. Afiyet olsun.','All done. Enjoy!')};
/* adıyla aynı olan etiketi tekrarlama (İngilizcede “Limes: Limes”) */
const etiket=i=>{const m=U[i].marka?c2(U[i].marka):'';return kucuk(m)==kucuk(c2(U[i].ad))?'':m};
const listeCiz=()=>{const L=Object.keys(liste);
 $('listem').innerHTML=`<h2 id="lb">${y('Listem','My list')}</h2>`+(L.length?`<p class="note bas" aria-live="polite">${kaldi()}</p>${grupla(L).map(([t,I])=>`<h3>${c2(t.ad)}</h3><ul class="alinacak">${I.map(i=>`<li><label><input type="checkbox" data-al="${i}"${liste[i].ok?' checked':''}><span><b>${c2(U[i].ad)}</b><small>${y(`${adlar(liste[i].k)} için`,`For ${adlar(liste[i].k)}`)}${etiket(i)?`. ${y('Etikette','Label')}: ${etiket(i)}`:''}</small></span></label><button type="button" data-sil="${i}" aria-label="${c2(U[i].ad)}: ${y('listeden çıkar','remove from list')}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></li>`).join('')}</ul>`).join('')}<div class="ayar"><button type="button" id="paylas">${y('Listeyi paylaş','Share list')}</button><button type="button" id="bosalt">${y('Listeyi boşalt','Clear list')}</button></div><p class="note" id="payNot" role="status"></p>`:`<p class="giris bos">${y('Listen boş. Bir tarifi açıp “Alışveriş listeme ekle”ye dokun ya da aşağıdaki sırayla başla.','Your list is empty. Open a recipe and tap “Add to my shopping list”, or follow the steps below.')}</p>`)};
const alisCiz=()=>{listeCiz();const sise=new Set;
 $('ilk').innerHTML=A.ILK.map((x,n)=>{const L=x.k.map(i=>K.find(k=>k.id==i)),yan=[...new Set(L.flatMap(alinacak))].filter(i=>U[i].tur!='icki'),var_=L.every(listede);L.flatMap(alinacak).forEach(i=>U[i].tur=='icki'&&sise.add(i));
  const yapar=K.filter(k=>alinacak(k).every(i=>U[i].tur!='icki'||sise.has(i))).length;return`<li><h3><i>${n+1}</i>${c2(x.ad)}</h3><p>${c2(x.d)}</p><ul class="kucuk">${L.map(k=>`<li><a class="alan" style="--c:${k.c}" href="#${k.id}"><img src="gorsel/${k.id}.webp" alt="" width="64" height="69" loading="lazy"><span>${k.ad}</span></a></li>`).join('')}</ul><p class="note"><b>${y('Yanına:','Also get:')}</b> ${yan.map(i=>kucuk(c2(U[i].ad))).join(', ')}.</p><p class="note">${y(`Buraya kadar ${sise.size} şişeyle ${yapar} kokteyl yapılabiliyor.`,`So far: ${sise.size} ${sise.size>1?'bottles':'bottle'}, ${yapar} cocktails you can make.`)}</p><button type="button" class="btn ${var_?'acik':'koyu'}" data-ilk="${n}"${var_?' disabled':''}>${var_?y('Listende','On your list'):y('Listeme ekle','Add to my list')}</button></li>`}).join('');
 $('kurallar').innerHTML=A.KURAL.map(x=>`<li>${c2(x)}</li>`).join('');
 $('rehber').innerHTML=grupla(Object.keys(U)).map(([t,I])=>`<h3>${c2(t.ad)}</h3><ul class="mal">${I.map(i=>`<li><details><summary><span>${c2(U[i].ad)}</span>${U[i].zor?`<em>${y('Zor bulunur','Hard to find')}</em>`:''}${OK}</summary>${bilgi(i)}</details></li>`).join('')}</ul>`).join('')};
$('alis').onclick=e=>{const q=a=>e.target.closest(`[data-${a}]`);let b;
 if(b=q('sil')){const n=[...$('listem').querySelectorAll('[data-sil]')].indexOf(b);delete liste[b.dataset.sil];kaydet();alisCiz();const L=$('listem').querySelectorAll('[data-sil]');(L[Math.min(n,L.length-1)]||$('alis').querySelector('h1')).focus({preventScroll:true})}
 else if(b=q('ilk')){const n=+b.dataset.ilk,y0=b.getBoundingClientRect().top;ekle(A.ILK[n].k.map(i=>K.find(k=>k.id==i)));alisCiz();const c=$('ilk').children[n];scrollBy(0,c.querySelector('[data-ilk]').getBoundingClientRect().top-y0);c.querySelector('a').focus({preventScroll:true})}
 /* yanlış dokunuş listeyi silmesin: ikinci dokunuş onaylar */
 else if(b=e.target.closest('#bosalt')){if(!b.dataset.emin){b.dataset.emin=1;b.textContent=y('Emin misin? Boşalt','Sure? Clear it');return}liste={};kaydet();alisCiz();$('alis').querySelector('h1').focus({preventScroll:true});scrollTo(0,0)}
 else if(e.target.closest('#paylas'))paylas()};
$('alis').onchange=e=>{const i=e.target.dataset.al;if(i&&liste[i]){liste[i].ok=e.target.checked;kaydet();$('listem').querySelector('.note').textContent=kaldi()}};
const paylas=async()=>{const kalan=Object.keys(liste).filter(i=>!liste[i].ok);if(!kalan.length){$('payNot').textContent=y('Paylaşacak bir şey kalmadı, hepsi işaretli.','Nothing left to share, everything is ticked.');return}
 const m=y('Kokteyl alışverişi','Cocktail shopping')+'\n'+grupla(kalan).map(([t,I])=>`\n${c2(t.ad)}\n`+I.map(i=>`- ${c2(U[i].ad)}${etiket(i)?` (${etiket(i)})`:''}`).join('\n')).join('\n');
 try{if(navigator.share){await navigator.share({text:m});return}throw 0}catch(h){if(h?.name=='AbortError')return;try{try{await navigator.clipboard.writeText(m)}catch{const a=document.createElement('textarea');a.value=m;a.style='position:fixed;top:0;opacity:0';document.body.append(a);a.select();const oldu=document.execCommand('copy');a.remove();$('paylas').focus({preventScroll:true});if(!oldu)throw 0}$('payNot').textContent=y('Liste kopyalandı. İstediğin yere yapıştırabilirsin.','List copied. Paste it wherever you like.')}catch{$('payNot').textContent=y('Bu ekranda paylaşım kapalı. Ekran görüntüsü alabilirsin.','Sharing is off on this screen. You can take a screenshot instead.')}}};

/* ───────── Tarif ───────── */
let S=null,ipucuS=0;const YAN=matchMedia('(min-width:900px),(orientation:landscape) and (max-height:520px)');
$('geri').innerHTML=I.geri;
const alkol=k=>{let a=0,v=0;const suz=k.adim.some(x=>x.op=='strain')&&k.y!='ocak';k.mal.forEach((m,i)=>{/* bardağı kokulandırıp dökülen absent ile ayrı bardakta gelen şarap sayılmaz */if(/dökülür|ayrı bardakta/.test(m[6]||''))return;/* ezilen misket limonu ~25 ml su bırakır */const h=m[3]=='dilim'?25*m[1]:S3.hac(m);a+=h*m[5]/100;v+=h*(suz?k.adim.some(x=>x.to=='s'&&x.i?.includes(i))?1.22:1:k.adim.some(x=>x.op=='ice')?1.1:1)});return Math.round(a/v*100)};
/* düğme kapanırken odak kaybolmasın */
const kapat=(b,k,y)=>{const o=k&&document.activeElement==b;if(!k)b.disabled=false;if(o)y.focus({preventScroll:true});b.disabled=k};
const malz=()=>{const n=D.kisi;$('mal').querySelectorAll('.mk').forEach((b,i)=>{const m=S.mal[i];b.textContent=m[1]==null&&n>1?y('kişi başı '+m[2],S3.mik(m)+' each'):S3.mik(m,n)});
 $('kisi').textContent=y(`${n} kişi`,n>1?`${n} people`:'1 person');kapat($('az'),n<=1,$('cok'));kapat($('cok'),n>=6,$('az'));
 oyn.kisi(S.y=='bardak'?1:S.y=='ocak'?n:Math.min(n,2));
 $('not').textContent=[S.yan?S.yan+'.':'',S.id=='sangria'&&n>1?y(`Liste ${n} kişinin toplamıdır. Hepsini sürahide karıştır, sodayı bardakta ekle.`,`The list is the total for ${n} people. Mix it all in a jug and add the soda in the glass.`):S.y=='bardak'?n>1?y(`Liste ${n} kişinin toplamıdır. Her bardağa animasyondaki bir kişilik ölçüyü koy.`,`The list is the total for ${n} people. Put the single-serving amount from the animation in each glass.`):'':n>2&&S.y!='ocak'?y(`${{shaker:'Shaker’a',blender:'Blender’a'}[S.y]||'Karıştırma bardağına'} bir seferde en çok 2 kişilik sığar; ${Math.ceil(n/2)} seferde yap. Animasyon 2 kişilik ölçüyü gösterir.`,`The ${{shaker:'shaker',blender:'blender'}[S.y]||'mixing glass'} holds 2 servings at most, so make it in ${Math.ceil(n/2)} rounds. The animation shows amounts for 2.`):''].filter(Boolean).join(' ')};
const panel=()=>{const L=S.adim.length,b=oyn.i>=L-1&&oyn.t>=1,h=oyn.duz;$('oynat').hidden=$('ayar').hidden=h;$('oynat').innerHTML=oyn.oto?I.dur+y('Duraklat','Pause'):b?I.tekrar+y('Baştan','Replay'):I.oyna+y('İzle','Play');kapat($('geri'),oyn.i==0,$('ileri'));$('ileri').textContent=oyn.i>=L-1?y('Son adım','Last step'):y('Sonraki adım','Next step');kapat($('ileri'),oyn.i>=L-1,h?$('geri'):$('oynat'))};
const adimSec=(i,t)=>{const a=S.adim[i];if(i)$('ipucu').hidden=true;$('say').innerHTML=`<b>${i+1}. ${a.t}</b>${a.d||''}`;
 [...$('adimlar').children].forEach((l,j)=>j==i?l.firstChild.setAttribute('aria-current','step'):l.firstChild.removeAttribute('aria-current'));
 [...$('seg').children].forEach((s,j)=>s.style.setProperty('--p',j<i?1:j==i?t:0));panel()};
const detCb=(w,i,t)=>{if(!S)return;if(w=='i')adimSec(i,t);if(w=='t'){$('seg').children[i].style.setProperty('--p',t);if(t>=1)panel()}if(w=='d'||w=='son')panel()};
const kalpCiz=()=>{const f=favori.includes(S.id);$('kalp').setAttribute('aria-pressed',f)};
$('kalp').onclick=()=>{favori=favori.includes(S.id)?favori.filter(x=>x!=S.id):[S.id,...favori];depo.yaz('kokteyl-favori',favori);kalpCiz()};
const ac=(k,adim,oto)=>{S=k;$('sahne').style.setProperty('--c',k.c);$('ustAd').textContent=k.ad;kalpCiz();const al=alkol(k),n=K[(K.indexOf(k)+1)%K.length];
 $('metin').innerHTML=`<header><h1 id="ad" tabindex="-1">${k.ad}</h1><p class="lead">${k.ne}</p><dl class="meta"><div><dt>${y('Yöntem','Method')}</dt><dd>${YON[k.y][0]}</dd></div><div><dt>${y('Bardak','Glass')}</dt><dd>${DIL.bar(k.bar,G[k.bar].ad)}</dd></div><div><dt>${y('Alkol','Alcohol')}</dt><dd>${al<11?y('Hafif','Light'):al<20?y('Orta','Medium'):y('Sert','Strong')}, ${y(`yaklaşık %${al}`,`about ${al}%`)}</dd></div></dl></header>
 <section aria-labelledby="mb"><div class="hd"><h2 id="mb">${y('Malzemeler','Ingredients')}</h2><div class="kisi"><button type="button" id="az" aria-label="${y('Kişi azalt','Fewer people')}">−</button><output id="kisi"></output><button type="button" id="cok" aria-label="${y('Kişi artır','More people')}">+</button></div></div><p class="note bas">${y('Nereden alacağını görmek için malzemeye dokun.','Tap an ingredient to see where to buy it.')}</p><ul class="mal" id="mal">${k.mal.map(m=>{const id=A.ES[m[0]],s=`<i style="background:${m[4]}"></i><span>${DIL.mal(m[0])}${m[6]?`<small>${DIL.not(m[6])}</small>`:''}</span><b class="mk"></b>`;return id?`<li><details><summary>${s}${OK}</summary>${bilgi(id)}</details></li>`:`<li class="duz">${s}</li>`}).join('')}</ul><p class="note" id="not"></p><div id="ekleYer" aria-live="polite"></div></section>
 <section aria-labelledby="yb"><div class="hd"><h2 id="yb">${y('Yapılışı','Steps')}</h2></div><ol class="adim" id="adimlar">${k.adim.map((a,i)=>`<li><button type="button" data-i="${i}"><i>${i+1}</i><span>${a.t}</span></button></li>`).join('')}</ol></section>
 <section class="puf"><div><h3>${y('Püf noktası','Good to know')}</h3><p>${k.puf}</p></div><div><h3>${y('Evde yoksa','Don’t have it?')}</h3><p>${k.yoksa}</p></div><div><h3>${y('Ölçü nereden?','Where the amounts come from')}</h3><p>${y(`${k.kay[0]} ayrı kaynağa bakıldı, en çok kullanılan ölçü alındı. ${k.kay[1]}`,`We compared ${k.kay[0]} separate sources and used the most common amounts. ${k.kay[2]}`)}</p></div></section>
 <a class="sonra alan" style="--c:${n.c}" href="#${n.id}"><img src="gorsel/${n.id}.webp" alt="" width="104" height="112"><span>${y('Sıradaki tarif','Next recipe')}<b>${n.ad}</b></span></a>`;
 $('seg').innerHTML=k.adim.map(()=>'<i></i>').join('');
 const kisi=d=>{D.kisi+=d;malz()};$('az').onclick=()=>kisi(-1);$('cok').onclick=()=>kisi(1);
 $('adimlar').onclick=e=>{const b=e.target.closest('[data-i]');if(b){oyn.git(+b.dataset.i);if(!YAN.matches)scrollTo({top:0,behavior:RM.matches?'auto':'smooth'})}};
 malz();ekleCiz();clearTimeout(ipucuS);$('ipucu').hidden=oyn.duz&&!RM.matches||!!depo.al('kokteyl-ipucu',0);if(!$('ipucu').hidden)ipucuS=setTimeout(()=>{$('ipucu').hidden=true;depo.yaz('kokteyl-ipucu',1)},4000);
 $('metin').querySelector('.sonra').onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();location.replace('#'+n.id)};oyn.yuva($('evDet'),detCb);oyn.yukle(k,adim,oto)};
const hizCiz=()=>{$('hiz').textContent=y('Hız: ','Speed: ')+y(...HIZ[hiz][1]);$('tekrar').innerHTML=I.tekrar+y('Adımı tekrarla','Repeat step')};
$('hiz').onclick=()=>{const L=Object.keys(HIZ);hiz=L[(L.indexOf(hiz)+1)%L.length];depo.yaz('kokteyl-hiz',hiz);hizCiz()};
$('tekrar').onclick=()=>oyn.tekrar();
$('oynat').onclick=()=>oyn.oto?oyn.dur():oyn.oyna();$('geri').onclick=()=>oyn.git(oyn.i-1);$('ileri').onclick=()=>oyn.git(oyn.i+1);
addEventListener('keydown',e=>{if($('detay').hidden||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;const b=e.key=='ArrowRight'?$('ileri'):e.key=='ArrowLeft'?$('geri'):null;if(b&&!b.disabled){b.click();e.preventDefault()}});

/* ───────── Giriş vitrini ───────── */
const tema=c=>document.querySelector('meta[name=theme-color]').content=c;
const VIT=['margarita','espresso-martini','irish-coffee','mojito','pisco-sour','negroni','raki','aperol-spritz','bloody-mary','clover-club'].filter(i=>K.some(k=>k.id==i)).map(i=>K.find(k=>k.id==i));let vi=0,elle=false;
const vCb=(w,i)=>{const k=VIT[vi];if(w=='i')$('vAdim').textContent=k.adim[i].t;if(w=='son'&&!elle){vi=(vi+1)%VIT.length;vitrin();return}if(w!='t'){$('vDur').hidden=oyn.duz;$('vDur').innerHTML=oyn.oto?I.dur:I.oyna;$('vDur').setAttribute('aria-label',oyn.oto?y('Animasyonu duraklat','Pause animation'):y('Animasyonu oynat','Play animation'))}};
/* vitrin en hareketli yerden başlar: shaker'lılarda sallama, ötekilerde ilk ölçü */
const basi=k=>Math.max(0,k.adim.map(a=>a.op).lastIndexOf('shake'),k.y=='shaker'?0:k.adim.findIndex(a=>a.op=='pour'));
const vYaz=()=>{const k=VIT[vi];$('vAd').textContent=k.ad;$('vGit').href='#'+k.id;$('vGit').setAttribute('aria-label',y(`${k.ad} tarifini aç`,`Open the ${k.ad} recipe`))};
const vitrin=()=>{const k=VIT[vi];$('vitrin').style.setProperty('--c',k.c);tema(k.c);vYaz();oyn.kisi(1);oyn.yuva($('evAna'),vCb);oyn.yukle(k,oyn.duz?k.adim.length-1:basi(k),!elle);if(elle)oyn.dur()};
$('vDur').onclick=()=>{elle=oyn.oto;elle?oyn.dur():oyn.oyna()};

/* ───────── Ekranı açık tut (destekleyen telefonlarda) ───────── */
let kilit=null;const uyanik=async a=>{try{if(a&&!kilit&&!document.hidden){kilit=await navigator.wakeLock.request('screen');kilit.addEventListener('release',()=>kilit=null)}else if(!a&&kilit){kilit.release();kilit=null}}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)uyanik(true)});

/* ───────── Gezinme ───────── */
/* Her geçmiş kaydı hangi bölümden açıldığını tutar; geri oku yeni kayıt eklemek yerine gerçekten geri gider. */
let ilkY=0,yer={},simdi='',son='',BAS={},acan='',iter=false,boy=history.length;try{history.scrollRestoration='manual'}catch{}
const git=()=>{const h=location.hash.slice(1),k=K.find(x=>x.id==h),v=k?'detay':h=='favoriler'?'fav':h=='shaker-seti'?'set':h=='alisveris'?'alis':'ana',once=simdi;
 if(once&&once!='detay'&&once!=v){yer[once]=scrollY;if(once=='alis')ilkY=$('ilk').offsetTop}
 if(history.length>boy)iter=true;boy=history.length;
 let kayit=history.state;const geri=kayit?.acan!=null;if(kayit?.acan==null){kayit={acan:v=='detay'&&once=='detay'?acan:once};try{history.replaceState(kayit,'')}catch{kayit={acan:''}}}acan=kayit.acan;
 for(const m of['ana','fav','alis','set','detay'])$(m).hidden=m!=v;
 $('alt').hidden=v=='detay';document.body.classList.toggle('tarif',v=='detay');
 document.querySelectorAll('.alt a').forEach(a=>a.dataset.v==v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(once&&v!='detay')S=null;uyanik(v=='detay');
 tema(k?k.c:v=='ana'?VIT[vi].c:'#22102a');
 if(k){const b=BAS.id==k.id;const[g,ga]={fav:['#favoriler',y('Favorilere dön','Back to favourites')],alis:['#alisveris',y('Alışverişe dön','Back to shopping')]}[acan]||['#kokteyller',y('Kokteyllere dön','Back to cocktails')];$('geriDon').href=g;$('geriDon').setAttribute('aria-label',ga);son=k.id;ac(k,b?BAS.i|0:0,!b);scrollTo(0,0);if(once)$('ad').focus({preventScroll:true})}
 else if(v=='ana'){if(once!='ana'){suzgec();vitrin();scrollTo(0,once&&yer.ana||0);if(once=='detay')document.querySelector(`#duvar a[href="#${son}"]`)?.focus({preventScroll:true})}else if(h=='kokteyller')scrollTo({top:0,behavior:RM.matches?'auto':'smooth'})}
 else{oyn.sus();if(v=='fav')favCiz();if(v=='alis')alisCiz();scrollTo(0,geri&&yer[v]?yer[v]+(v=='alis'&&yer.alis>ilkY-300?$('ilk').offsetTop-ilkY:0):0);if(once)$(v).querySelector('h1').focus({preventScroll:true})}
 simdi=v;BAS={};serit()};
const serit=()=>$('serit').classList.toggle('acik',simdi!='ana'&&simdi!='detay'||scrollY>(simdi=='ana'?$('vitrin'):$('sahne')).offsetHeight-50);addEventListener('scroll',serit,{passive:true});
$('geriDon').onclick=e=>{if(acan&&iter){e.preventDefault();history.back()}};
/* ───────── Dil ───────── */
/* sabit yazılar index.html'de data-en (yazı), data-en-ad (aria-label) ve data-en-yer (placeholder) ile durur */
const NIT={'data-en-ad':'aria-label','data-en-yer':'placeholder'};
const dilCiz=()=>{document.documentElement.lang=y('tr','en');document.title=y('Kokteyl tarifleri','Cocktail recipes');
 document.querySelectorAll('[data-en]').forEach(e=>{e._tr??=e.innerHTML;e.innerHTML=y(e._tr,e.dataset.en)});
 for(const a in NIT)document.querySelectorAll(`[${a}]`).forEach(e=>{e._ta??=e.getAttribute(NIT[a]);e.setAttribute(NIT[a],y(e._ta,e.getAttribute(a)))});
 filtreCiz();setCiz();hizCiz();kaydet();$('dil').textContent=y('English','Türkçe');$('dil').lang=y('en','tr');$('dil').dataset.kisa=y('EN','TR')};
$('dil').onclick=()=>{DIL.sec(!DIL.en);depo.yaz('kokteyl-dil',y('tr','en'));dilCiz();suzgec();vYaz();vCb('i',oyn.i);vCb('d',oyn.i);oyn.ciz()};

const basla=d=>{d=d||{};if(typeof d.en=='boolean')DIL.sec(d.en);dilCiz();if(d.D){Object.assign(D,d.D);$('ara').value=D.q||''}BAS={id:d.id,i:d.i};git();addEventListener('hashchange',git);
 document.fonts?.ready.then(()=>oyn.ciz())};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({D,en:DIL.en,id:S?.id,i:S?oyn.i:0}));
if(hot?.ready)hot.ready(basla);else basla(hot?.data);
/* ana ekrana eklendiğinde çevrimdışı da açılsın */
if('serviceWorker'in navigator&&location.protocol=='https:'&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
(self.PARCA=self.PARCA||[]).push(4);
