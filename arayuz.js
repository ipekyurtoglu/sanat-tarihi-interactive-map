{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ik=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- zaman ekseni ---------- */
const DUR=[[-36000,0],[-12000,.055],[-7000,.11],[-3200,.18],[-1600,.285],[-900,.365],[-500,.45],[-100,.545],[200,.625],[600,.705],[1000,.775],[1250,.845],[1400,.895],[1520,.965],[1940,1]];
const yer2yil=p=>{for(let i=1;i<DUR.length;i++)if(p<=DUR[i][1]||i===DUR.length-1){const[a,x]=DUR[i-1],[b,y]=DUR[i];return a+(b-a)*(p-x)/(y-x)}};
const yil2yer=t=>{if(t<=DUR[0][0])return 0;for(let i=1;i<DUR.length;i++)if(t<=DUR[i][0]){const[a,x]=DUR[i-1],[b,y]=DUR[i];return x+(y-x)*(t-a)/(b-a)}return 1};
const yuvarla=t=>{const a=Math.abs(t),s=a>12000?1000:a>5000?500:a>3000?100:t<-1000?50:t<1000?10:5;return Math.round(t/s)*s};
const nokta=n=>n>=10000?String(n).replace(/\B(?=(\d{3})+$)/g,'.'):String(n);
const yilYaz=t=>t<=0?'MÖ '+nokta(Math.max(1,-t)):(t<1000?'MS ':'')+t;
const YARI=.03;
const DONEM=[[-36000,'Mağara resimleri çağı'],[-12000,'Mezolitik ve Neolitik'],[-6000,'Kalkolitik Çağ'],[-3500,'İlk kentler: Sümer ve Mısır'],[-2000,'Babil, Hitit, Mısır ve Girit'],[-1150,'Asur, Urartu ve Frig'],[-620,'Yunan, Pers ve bozkır'],[-330,'Helenistik çağ'],[-30,'Roma İmparatorluğu'],[313,'Hristiyan Roma ve Doğu Roma'],[600,'Göktürk, Emevi, Karolenj'],[950,'Selçuklular ve Romanesk'],[1170,'Anadolu Selçuklu ve Gotik'],[1300,'Rönesans’a doğru'],[1400,'Rönesans'],[1560,'Sonraki yüzyıllar']];
const DURAK=[-34000,-16000,-9500,-7000,-3200,-2500,-1750,-1300,-850,-700,-570,-450,-320,-180,100,200,330,530,720,870,1080,1220,1270,1315,1430,1480,1505,1848,1930];
const GENEL=['Ağırlık vize sonrası konularda; vizeden önce “çok az soru var”.','Son konu Beyşehir Eşrefoğlu Camii. Osmanlı’ya geçmedi.','UNESCO listesindeki yapılar “bizim için çok önemli”.','Yurt dışına götürülen ya da iade edilen eserlerin müzelerine dikkat: “Zaten çok da müze yok.”','Nasıl soruyor: eser hangi uygarlığa ait, hangi dönem, bazen müzesi, bazen şehri, bazen üslubu. 20 çoktan seçmeli, görselli soru.','Sormam dedikleri: kesin tarih, hangi kral ya da kraliçe, seramik tekniği, Selçuklu halı motifleri.','Cevapları optik forma işaretle; kitapçıkta bırakma.'];

let ESER=[],YER={},MUZE={},SEHIR={},UYG=[],secili=null,acik=null,rota=false,ozet=false,gorunen=[],K=null;
try{ozet=localStorage.getItem('mod')==='ozet'}catch{}
const kay=$('kaydir');kay.value=yil2yer(100);
let tam=null;const yilKoy=t=>{kay.value=yil2yer(t);tam=[kay.value,t]};
const pencere=()=>{const p=+kay.value;return{p,t:tam&&tam[0]===kay.value?tam[1]:yuvarla(yer2yil(p)),ham:tam&&tam[0]===kay.value?tam[1]:yer2yil(p),a:yer2yil(Math.max(0,p-YARI)),b:yer2yil(Math.min(1,p+YARI))}};
// 400 ve sonrası görseller beşerli paketlerde (p/400.json, p/405.json …) durur: sitede en çok 512 dosya olabiliyor.
const paketler={};
function paket(n){const k=n-n%5;return(paketler[k]??=fetch(`p/${k}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(e=>{delete paketler[k];throw e})).then(l=>l.find(x=>x.n===n).d)}
const kaynak=n=>n<400?`src="i/${n}.webp"`:`data-n="${n}"`;
new MutationObserver(()=>{for(const g of document.querySelectorAll('img[data-n]')){const n=+g.dataset.n;g.removeAttribute('data-n');paket(n).then(u=>g.src=u).catch(()=>{g.parentElement?.classList.add('bos-gorsel')})}}).observe(document.documentElement,{childList:true,subtree:true});
const kucuk=(k,b)=>k<0?'':`background-image:url(thumbs.webp);background-size:${16*b}px auto;background-position:-${k%16*b}px -${Math.floor(k/16)*b}px`;

/* ---------- panel ---------- */
const panel=$('panel'),pic=$('pic');let donus=null,sira=[];
// bulunulan kartı, kaydırıldığı yerle birlikte geri açan işlev
const buraya=()=>{const f=acik,y=pic.scrollTop;return f?()=>{f();pic.scrollTop=y}:null};
const birak=()=>{secili=null;K.sec(null);adres('')};
function panelAc(ic,ust,o={}){pic.innerHTML=ic;if(!o.yerinde)pic.scrollTop=0;$('pust').textContent=ust;$('pgeri').hidden=!o.geri;donus=o.geri||null;$('ponce').hidden=$('psonra').hidden=!o.sira;
  menu(false);panel.classList.remove('kapali','mini');document.body.classList.add('panelli');$('baslik').classList.add('yok');olc();$('zaman').inert=innerWidth<820;if(!o.yerinde&&!panel.contains(document.activeElement)){if(!acan?.isConnected)acan=document.activeElement===document.body?null:document.activeElement;panel.focus({preventScroll:true})}}
let acan=null,klavye=false;
addEventListener('keydown',()=>klavye=true,true);addEventListener('pointerdown',()=>klavye=false,true);
function olc(){document.documentElement.style.setProperty('--zh',$('zaman').offsetHeight+'px');const g=innerWidth>=820,a=!panel.classList.contains('kapali');
  K?.kaydirma(g&&a?(panel.offsetWidth+16)/2:0,!g&&a?Math.max(0,panel.offsetHeight-$('zaman').offsetHeight)/2+10:0)}
function kapat(){if(panel.classList.contains('kapali'))return;const od=panel.contains(document.activeElement);panel.classList.add('kapali');panel.classList.remove('tam');$('zaman').inert=false;if(od&&klavye){(acan?.isConnected?acan:$('bara')).focus({preventScroll:true})}acan=null;document.body.classList.remove('panelli');acik=null;if(secili){secili=null;K.sec(null)}olc();adres('')}
function genislet(){panel.classList.remove('mini');olc()}
pic.addEventListener('click',e=>{if(panel.classList.contains('mini')&&innerWidth<820){e.preventDefault();e.stopImmediatePropagation();genislet()}},true);
const panelAcik=()=>!panel.classList.contains('kapali');
function adres(id){try{history.replaceState(null,'',id?'#'+id:location.pathname+location.search)}catch{}}
const satir=e=>`<li><button data-e="${esc(e.id)}"><i class="k" style="${kucuk(e.k,58)}">${e.k<0?ik('eser'):''}</i><div><b>${esc(e.ad)}${e.final?` <span class="fin">${ik('yildiz')}</span>`:''}</b><span>${esc(e.tarih)} · ${esc(e.uyg)}</span></div></button></li>`;
const uySatir=u=>`<li><button data-u="${esc(u.id)}"><div><b>${esc(u.ad)}</b><span>${esc(aralik(u))} · ${esc(u.ozet)}</span></div></button></li>`;
const aralik=u=>u.t1<=0?`MÖ ${nokta(-u.t0)}–${nokta(-u.t1)}`:u.t0<0?`MÖ ${nokta(-u.t0)} – MS ${u.t1}`:`${u.t0}–${u.t1}`;
const liste=l=>`<ul class="liste">${l.map(satir).join('')}</ul>`;
const modDugme=()=>ozet?'<button class="ana a2" data-mod="1">Detaylı anlatımı aç</button>':'';

const koor=y=>`${Math.abs(y.la).toFixed(2).replace('.',',')}° ${y.la<0?'G':'K'}  ${Math.abs(y.lo).toFixed(2).replace('.',',')}° ${y.lo<0?'B':'D'}`;

function eserKart(e,o={}){
  const y=YER[e.yer],ms=e.muze.map(m=>MUZE[m]),tasindi=!!(e._geldi||e._via||ms.some(m=>m.n.angleTo(y.n)>=.0035&&!e.oksuz));
  const im=ozet?e.img.slice(0,1):e.img,gor=im.map(([n,w,h],i)=>`<button data-g="${i}" class="${im.length===1?'tek':''}" aria-label="Görseli büyüt"><img ${kaynak(n)} width="${w}" height="${h}" alt="${esc(e.ad)}${i?', görsel '+(i+1):''}" ${i?'loading="lazy"':''}></button>`).join('');
  const sat=[`<div><span>Dönem</span><b>${esc(e.tarih)}</b></div>`,`<div><span>Medeniyet</span><b>${esc(e.uyg)}</b></div>`];
  if(e._geldi)sat.push(`<button data-git="geldi"><span>Geldiği yer</span><b>${esc(e._geldi.ad)}</b></button>`);
  sat.push(`<button data-git="yer"><span>${e.oksuz?'İlişkili yer':tasindi&&!e._geldi?'Çıktığı yer':'Yeri'}</span><b>${esc(y.ad)}${e.oksuz||ozet?'':`<small class="koor">${koor(y)}</small>`}</b></button>`);
  if(!ozet&&IK){const k=IK.kod[IK.eser[e.id]],t=IK.tip[k];if(t)sat.push(`<button data-git="iklim"><span>O günkü iklim</span><b><i class="renk" style="background:${t[2]}"></i> ${esc(t[0])} (${k})</b></button>`)}
  for(const m of ms)sat.push(`<button data-git="m:${esc(m.id)}"><span>Şu an</span><b>${e.mnot?esc(e.mnot)+': ':''}${esc(m.ad)}, ${esc(m.sehir)}</b></button>`);
  const hoca=e.hoca?`<div class="hoca"><h3>Hocanın Önemsediği Noktalar</h3>${(ozet?e.hoca.slice(0,1):e.hoca).map(s=>`<p>${esc(s)}</p>`).join('')}${e.final&&!e.hoca.some(x=>/finalde/.test(x))?'<p>Geçmiş finalde de çıktı.</p>':''}</div>`:'';
  const yol=tasindi||e.hik?`<div class="yolcu"><h3>${tasindi?'Eserin yolculuğu':'Başına gelenler'}</h3>${e.hik?`${e.hik[0]?`<p>${esc(e.hik[0])}</p>`:''}${e.hik[1]&&!ozet?`<p><small>Ek bilgi, derste geçmedi: ${esc(e.hik[1])}</small></p>`:''}`:''}${tasindi?'<button class="ana" data-git="yol">Rotayı küre üzerinde göster</button>':''}</div>`:'';
  const et=[e.final?`<span class="y">${ik('yildiz')}Finalde çıktı</span>`:'',e.hoca&&!e.final?`<span class="y">${ik('hoca')}Hoca vurguladı</span>`:''].join('');
  panelAc(`<h2>${esc(e.ad)}</h2>${et?`<div class="et">${et}</div>`:''}${gor?`<div class="gsar"><div class="galeri">${gor}</div>${im.length>1?`<button class="gok g0" data-ok="-1" aria-label="Önceki görsel" hidden>${ik('sol')}</button><button class="gok g1" data-ok="1" aria-label="Sonraki görsel">${ik('sag')}</button>`:''}</div>`:''}<p class="tanim">${esc(e.kisa)}</p><div class="bilgi">${sat.join('')}</div>
   ${ozet?'':hoca+yol+(e.b.length?`<h3>Derste ve slaytlarda</h3><ul class="not">${e.b.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:'')}
   ${ozet?(tasindi?'<button class="ana" data-git="yol" style="margin-bottom:8px">Müze rotasını göster</button>':''):''}
   ${!ozet&&e.emin?`<p class="dip">${esc(e.emin)}</p>`:''}${!ozet&&e.slayt?'<p class="dip">Slaytlardan eklendi; derste üstünde durulmadı ya da ders kaydı yok.</p>':''}${modDugme()}`,
   y.ad,{geri:o.geri||null,sira:sira.length>1,yerinde:o.yerinde});galeriOk();
}
function eserAc(e,o={}){
  secili=e;const orta=Math.round((e.t0+Math.min(e.t1,e.t0+300))/2);if(!kat.eser)katmanSec({eser:true});
  if(!gorunen.includes(e)){yilKoy(orta);zamanYaz()}
  if(o.liste)sira=o.liste;else if(!sira.includes(e))sira=[...gorunen].sort((a,b)=>a.t0-b.t0);
  if(pencere().t<e.t0||pencere().t>e.t1){yilKoy(orta);zamanYaz()}
  const geri=o.geri||null;acik=()=>{if(secili!==e){secili=e;adres(e.id);K.sec(e)}eserKart(e,{yerinde:1,geri})};eserKart(e,{geri});adres(e.id);K.sec(e);rotaDugme();
  const kala=gorunen.filter(x=>x.yer===e.yer).length>1;const[la,lo]=enboy(YER[e.yer].n);if(kala)K.esereUc(e,300,1300);else K.uc(la,lo,clamp(K.G.k,70,150),1300);
}
const enboy=v=>[Math.asin(v.y)*57.29578,Math.atan2(-v.z,v.x)*57.29578];
function uyAc(u,o={}){
  birak();const w=ESER.filter(e=>e._u===u.id).sort((a,b)=>a.t0-b.t0);sira=w;
  const geri=o.geri||null;acik=()=>uyAc(u,{yerinde:1,geri,kal:1});
  panelAc(`<h2>${esc(u.ad)}</h2><div class="et"><span>${esc(aralik(u))}</span></div><p class="tanim">${esc(u.ozet)}</p>
   ${u.hoca?`<div class="hoca"><h3>Hocanın Önemsediği Noktalar</h3><p>${esc(u.hoca)}</p></div>`:''}
   ${!ozet&&u.b.length?`<ul class="not">${u.b.filter(Boolean).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}${ozet?modDugme():''}${w.length?`<h3>Eserleri</h3>${liste(w)}`:''}`,'Medeniyet ve dönem',{geri:o.geri||null,yerinde:o.yerinde});
  if(!o.kal){const t=yuvarla((Math.max(u.t0,-34000)+u.t1)/2),n=pencere().t;if(n<u.t0||n>u.t1){kay.value=yil2yer(t);zamanYaz()}K.uc(u.en,u.boy,Math.max(K.esik()*1.25,24),1200)}
}
function yerAc(es,ad,o={}){birak();const s=[...es].sort((a,b)=>a.t0-b.t0),ys=new Set(es.map(e=>e.yer)),d=ESER.filter(e=>ys.has(e.yer)&&!es.includes(e)).sort((a,b)=>a.t0-b.t0);sira=[...s,...d];
  const geri=o.geri||null;acik=()=>yerAc(es,ad,{geri});panelAc(`<h2>${esc(ad)}</h2><p class="dip">Bu tarihte ${es.length} eser</p>${liste(s)}${d.length?`<h3>Aynı yerde, başka tarihlerde</h3>${liste(d)}`:''}`,'Yerdeki eserler',{geri})}
function muzeAc(s,o={}){birak();const es=ESER.filter(e=>e.muze.some(m=>MUZE[m].sehir===s)).sort((a,b)=>a.t0-b.t0),g=new Map();for(const e of es)for(const m of e.muze)if(MUZE[m].sehir===s){if(!g.has(m))g.set(m,[]);g.get(m).push(e)}
  const geri=o.geri||null;acik=()=>muzeAc(s,{geri});sira=es;panelAc(`<h2>${esc(s)}</h2><p class="dip">Bu şehrin müzelerinde derste geçen ${es.length} eser</p>${[...g].map(([m,l])=>`<h3>${esc(MUZE[m].ad)}</h3>${liste(l)}`).join('')}`,'Müze',{geri})}
const sade=s=>s.replace(/[.,;:()"“”/–-]+/g,' ').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[’']/g,'');
let sekme='tarih',aranan='';
function araAc(odak,o={}){if(!o.tut)aranan='';birak();acik=()=>{aranan=son;sekme=sk;araAc(false,{tut:1})};let son=aranan,sk=sekme;
  const S=[['tarih','Bu dönem'],['uyg','Medeniyetler'],['hoca','Hocanın vurguları'],['final','Finalde çıkanlar'],['muze','Müzeler'],['cog','İklim ve coğrafya'],['hepsi','Bütün eserler']];
  if(odak)panel.classList.add('tam');panelAc(`<input id="ara" type="search" placeholder="Eser, medeniyet, şehir ya da müze" aria-label="Ara" autocomplete="off"><div class="cip">${S.map(([k,a])=>`<button data-s="${k}" aria-pressed="${k===sekme}">${a}</button>`).join('')}</div><div id="sonuc"></div>`,'Bütün konular');
  $('ara').value=aranan;
  const yaz=()=>{son=aranan=$('ara').value;sk=sekme;const q=sade(son).trim(),p=q.split(/\s+/);let h='';
    if(q){const u=UYG.filter(u=>p.every(x=>u.dizin.includes(x))).sort((a,b)=>p.every(x=>sade(b.ad).includes(x))-p.every(x=>sade(a.ad).includes(x))),ck=CG&&IK?[...IK.donem.map((d,i)=>[sade(d.slice(1,4).join(' ')),()=>donSatir(d,i)]),...CG.olay.map(o=>[sade(o[1]+' '+o[7]),()=>olSatir(o)])].filter(c=>p.every(x=>c[0].includes(x))):[],l=ESER.filter(e=>p.every(x=>e.dizin.includes(x))).sort((a,b)=>p.every(x=>sade(b.ad).includes(x))-p.every(x=>sade(a.ad).includes(x)));sira=l;
      h=(u.length?`<h3>Medeniyetler</h3><ul class="liste">${u.slice(0,12).map(uySatir).join('')}</ul>`:'')+(l.length?`<h3>${l.length} eser</h3>${liste(l.slice(0,80))}${l.length>80?'<p class="dip">İlk 80 eser gösteriliyor. Aramayı daralt.</p>':''}`:'')+(ck.length?`<h3>İklim ve coğrafya</h3><ul class="liste">${ck.slice(0,20).map(c=>c[1]()).join('')}</ul>`:'')||'<p class="dip">Bu aramayla eşleşen bir şey yok. Başka bir kelime dene.</p>'}
    else if(sekme==='uyg')h=`<ul class="liste">${UYG.map(uySatir).join('')}</ul>`;
    else if(sekme==='cog')h=IK&&CG?`<h3>İklim dönemleri</h3><ul class="liste">${IK.donem.map(donSatir).join('')}</ul><h3>Değişen nehirler, kıyılar ve buzlar</h3><ul class="liste">${CG.olay.map(olSatir).join('')}</ul>`:'<p class="dip">İklim bilgisi henüz yüklenmedi. Birazdan tekrar dene.</p>';
    else if(sekme==='muze'){const m=new Map();for(const e of ESER)for(const x of e.muze){const s=MUZE[x].sehir;m.set(s,(m.get(s)||0)+1)}h=`<ul class="liste">${[...m].sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<li><button data-m="${esc(s)}"><div><b>${esc(s)}</b><span>${n} eser · ${esc([...new Set(Object.values(MUZE).filter(x=>x.sehir===s).map(x=>x.ad))].join(', '))}</span></div></button></li>`).join('')}</ul>`}
    else{const l=(sekme==='tarih'?gorunen:sekme==='hoca'?ESER.filter(e=>e.hoca):sekme==='final'?ESER.filter(e=>e.final):ESER).slice().sort((a,b)=>a.t0-b.t0);sira=l;
      h=(sekme==='hoca'||sekme==='final'?`<div class="hoca"><h3>Final için genel uyarılar</h3>${GENEL.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:'')+(l.length?liste(l):'<p class="dip">Bu tarihte eser yok. Zaman çizgisini kaydır.</p>')}
    $('sonuc').innerHTML=h};
  $('ara').addEventListener('input',yaz);pic.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{sekme=b.dataset.s;$('ara').value='';pic.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x===b));yaz();b.scrollIntoView({block:'nearest',inline:'center'})}));yaz();pic.querySelector('[data-s][aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'});
  if(odak&&innerWidth>=820)$('ara').focus({preventScroll:true})}
pic.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  const geri=buraya();
  if(d.e){const e=ESER.find(x=>x.id===d.e);return eserAc(e,{liste:sira,geri})}
  if(d.u)return uyAc(UYG.find(u=>u.id===d.u),{geri});
  if(d.m)return muzeAc(d.m,{geri});
  if(d.o)return olayAc(CG.olay.find(x=>x[0]===d.o),{geri});
  if(d.don!==undefined){katmanSec({zemin:'iklim'});const x=IK.donem[+d.don],y=IK.donem[+d.don+1];yilKoy(x[0]<-90000?-30000:Math.round((x[0]+Math.min(y?y[0]:1940,1940))/2/100)*100);zamanYaz();return iklimAc({geri})}
  if(d.mod)return modSec(false);
  if(d.ok)return galeriGit(+d.ok);
  if(d.g!==undefined)return buyut(+d.g);
  const g=d.git;if(!g||!secili)return;const e=secili,y=YER[e.yer];
  if(g==='iklim'){yilKoy(Math.round((Math.max(e.t0,-20000)+Math.max(Math.min(e.t1,e.t0+300),-20000))/2));zamanYaz();katmanSec({zemin:'iklim'});return iklimAc({geri})}
  if(g==='yer')K.uc(y.la,y.lo,110,1000);else if(g==='geldi')K.uc(e._geldi.la,e._geldi.lo,90,1300);
  else if(g==='yol'){const n=[y.n,...e.muze.map(m=>MUZE[m].n)];if(e._geldi)n.push(e._geldi.n);if(e._via)n.push(e._via.n);K.sec(e);if(innerWidth<820){panel.classList.add('mini');pic.scrollTop=0;olc()}K.sigdir(n,90,1400)}
  else if(g.startsWith('m:')){const m=MUZE[g.slice(2)];K.uc(m.la,m.lo,90,1700)}});
function komsu(n){if(!secili||!sira.length)return;eserAc(sira[(sira.indexOf(secili)+n+sira.length)%sira.length],{liste:sira,geri:donus})}
$('ponce').onclick=()=>komsu(-1);$('psonra').onclick=()=>komsu(1);$('pkapat').onclick=kapat;$('pgeri').onclick=()=>{const f=donus;f?.()};
{let y0=null;const b=$('pbas');b.addEventListener('pointerdown',e=>{if(e.target.closest('button')||innerWidth>=820)return;y0=e.clientY;b.setPointerCapture(e.pointerId);panel.style.transition='none'});
 b.addEventListener('pointermove',e=>{if(y0!==null)panel.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
 const bit=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;panel.style.transition=panel.style.transform='';const tam=panel.classList.contains('tam');if(d>(panel.classList.contains('mini')?40:70)){if(tam&&d<260){panel.classList.remove('tam');olc()}else kapat()}else if(panel.classList.contains('mini')){if(Math.abs(d)<8||d<-20)genislet()}else if(Math.abs(d)<8||d<-20){panel.classList.toggle('tam',d<-20||!tam);olc()}};b.addEventListener('pointerup',bit);b.addEventListener('pointercancel',bit)}

/* ---------- özet / detaylı ---------- */
function modSec(o){ozet=o;try{localStorage.setItem('mod',o?'ozet':'detay')}catch{}$('mozet').setAttribute('aria-pressed',o);$('mdetay').setAttribute('aria-pressed',!o);if(acik&&!panel.classList.contains('kapali')&&!pic.querySelector('#ara'))acik()}
$('mozet').onclick=()=>modSec(true);$('mdetay').onclick=()=>modSec(false);

/* ---------- karttaki görseller: fareyle ok ve sürükleme ---------- */
const galeri=()=>pic.querySelector('.galeri');
function galeriOk(){const g=galeri(),b=pic.querySelectorAll('.gok');if(!g||!b.length)return;const x=g._h??g.scrollLeft,s=g.scrollWidth-g.clientWidth;b[0].hidden=x<4;b[1].hidden=x>s-4}
function galeriGit(n,x){const g=galeri();if(!g)return;const s=g.scrollWidth-g.clientWidth,l=[...g.children].map(c=>Math.min(c.offsetLeft-g.firstElementChild.offsetLeft,s));x??=g._h??g.scrollLeft;
  const h=n>0?l.find(v=>v>x+4)??s:n<0?l.findLast(v=>v<x-4)??0:l.reduce((a,v)=>Math.abs(v-x)<Math.abs(a-x)?v:a);
  g._h=h;g.scrollTo({left:h,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});clearTimeout(g._z);g._z=setTimeout(()=>{g._h=undefined;g.style.scrollSnapType='';galeriOk()},600);galeriOk()}
pic.addEventListener('scroll',e=>{if(e.target.classList?.contains('galeri'))galeriOk()},true);addEventListener('resize',galeriOk);
{let g=null,x0,s0,cek=false;
 pic.addEventListener('pointerdown',e=>{cek=false;if(e.pointerType!=='mouse'||e.button)return;g=e.target.closest('.galeri');if(g){x0=e.clientX;s0=g.scrollLeft}});
 pic.addEventListener('dragstart',e=>{if(e.target.closest('.galeri'))e.preventDefault()});
 addEventListener('pointermove',e=>{if(!g)return;const d=e.clientX-x0;if(!cek&&Math.abs(d)>5){cek=true;clearTimeout(g._z);g._h=undefined;g.style.scrollSnapType='none'}if(cek)g.scrollLeft=s0-d});
 const bit=e=>{if(!g)return;const d=e.clientX-x0;g=null;if(cek)galeriGit(Math.abs(d)>40?-Math.sign(d):0,Math.abs(d)>40&&Math.abs(d)<200?s0:undefined)};addEventListener('pointerup',bit);addEventListener('pointercancel',bit);
 pic.addEventListener('click',e=>{if(cek){cek=false;e.stopPropagation();e.preventDefault()}},true)}

/* ---------- büyük görsel ---------- */
let bi=0;const dlg=$('buyuk');
function buyut(i){const l=secili.img;bi=(i+l.length)%l.length;{const n=l[bi][0];if(n<400)$('bimg').src=`i/${n}.webp`;else{$('bimg').removeAttribute('src');const s=bi,e=secili;paket(n).then(u=>{if(s===bi&&e===secili)$('bimg').src=u}).catch(()=>{$('bimg').alt='Görsel yüklenemedi. İnternet bağlantını kontrol et.'})}}$('bimg').alt=secili.ad;$('bkap').classList.remove('yk');$('bge').hidden=$('bon').hidden=l.length<2;if(!dlg.open)dlg.showModal()}
$('bge').onclick=()=>buyut(bi-1);$('bon').onclick=()=>buyut(bi+1);$('bkapat').onclick=()=>dlg.close();
$('bkap').addEventListener('click',e=>{const k=$('bkap');if(e.target.id!=='bimg')return dlg.close();const r=e.target.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;k.classList.toggle('yk');if(k.classList.contains('yk')){k.scrollLeft=u*k.scrollWidth-k.clientWidth/2;k.scrollTop=v*k.scrollHeight-k.clientHeight/2}});

/* ---------- zaman kontrolü ---------- */
let bekleyen=0;
function zamanYaz(){const w=pencere();gorunen=ESER.filter(e=>e.t1>=w.a&&e.t0<=w.b);let ad='';for(const[t,d]of DONEM)if(w.t>=t)ad=d;
  $('yil').textContent=yilYaz(w.t);$('donem').textContent=ad;kay.setAttribute('aria-valuetext',`${yilYaz(w.t)}, ${ad}, ${gorunen.length} eser`);
  const r=$('aralik');r.setAttribute('x',Math.max(0,w.p-YARI)*1000);r.setAttribute('width',(Math.min(1,w.p+YARI)-Math.max(0,w.p-YARI))*1000);
  $('bonce').disabled=w.t<=DURAK[0];$('bsonra').disabled=w.t>=DURAK.at(-1);sayacYaz();K?.goster(gorunen,w.t,w.ham);kutuYaz()}
let yakinYer=null;
function sayacYaz(){let y=null;if(K?.yayik){const o=K.orta;let en=.016;for(const e of gorunen){const a=YER[e.yer].n.angleTo(o);if(a<en){en=a;y=e.yer}}}yakinYer=y;const n=y?gorunen.filter(e=>e.yer===y).length:gorunen.length,t=y?`${YER[y].kisa}: ${n} eser`:`${n} eser`;if($('sayac').textContent!==t)$('sayac').textContent=t}
kay.addEventListener('input',()=>{dur();K?.dur();if(!panel.classList.contains('kapali')&&!pic.querySelector('#ara,[data-kal]'))kapat();if(!bekleyen)bekleyen=requestAnimationFrame(()=>{bekleyen=0;zamanYaz();if(acik&&(pic.querySelector('#ara')&&sekme==='tarih'||pic.querySelector('[data-kal]')))acik()})});
let canlandir=0,gidilen=null;
function yilaGit(t,bit){const a=+kay.value,b=yil2yer(t),t0=performance.now(),no=++canlandir;gidilen=t;if(!panel.classList.contains('kapali'))kapat();
  const f=n=>{if(no!==canlandir)return;const u=sakin?1:clamp((n-t0)/480,0,1);kay.value=a+(b-a)*(1-Math.pow(1-u,3));zamanYaz();if(u<1)requestAnimationFrame(f);else{gidilen=null;bak();bit?.()}};requestAnimationFrame(f)}
// yakından bakarken dönemin eserleri görüş alanında değilse oraya götür
function bak(){if(!gorunen.length||K.uzak)return;const o=K.orta,g=Math.min(innerWidth,innerHeight)/K.G.k/57.3*.62;if(gorunen.some(e=>YER[e.yer].n.angleTo(o)<g))return;
  let iyi=null,en=-1;for(const e of gorunen){const n=YER[e.yer].n,s=gorunen.filter(x=>YER[x.yer].n.angleTo(n)<.16).length;if(s>en){en=s;iyi=n}}const[la,lo]=enboy(iyi);K.uc(la,lo,clamp(K.G.k,20,34),1300)}
const simdi=()=>gidilen??pencere().t,ileri=()=>DURAK.find(t=>t>simdi()+2),geri=()=>[...DURAK].reverse().find(t=>t<simdi()-2);
$('bsonra').onclick=()=>{const t=ileri();dur();if(t!==undefined)yilaGit(t)};$('bonce').onclick=()=>{const t=geri();dur();if(t!==undefined)yilaGit(t)};
// süren zaman geçişini keser
function dur(){canlandir++;gidilen=null}

/* ---------- katmanlar: iklim, sular, yükseklik ---------- */
let IK=null,CG=null,iAdim=-1,bura=null,tipT=0;const kat={zemin:'',su:false,adlar:innerWidth>=820,eser:true,sehir:true};
const imza=(n,d=1)=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(d).replace('.',',');
const adimBul=t=>{let j=0;IK.adim.forEach((a,i)=>{if(Math.abs(a-t)<Math.abs(IK.adim[j]-t))j=i});return j};
const sonAdim=()=>IK.adim.indexOf(1900);
const donBul=t=>{let j=0;IK.donem.forEach((d,i)=>{if(t>=d[0])j=i});return j};
const donAralik=i=>{const a=IK.donem[i][0],b=IK.donem[i+1]?.[0];return a<-90000?`${yilYaz(b)} öncesi`:b===undefined?`${yilYaz(a)} sonrası`:a<=0&&b<=0?`MÖ ${nokta(-a)}–${nokta(Math.max(1,-b))}`:`${yilYaz(a)} – ${yilSon(a,b)}`};
const yilSon=(a,b)=>a<=0&&b>=1000?'MS '+b:yilYaz(b);
const olAralik=o=>{const a=o[4]<-90000?null:yilYaz(o[4]),b=o[5]>90000?null:yilSon(o[4],o[5]);return a&&b?`${a} – ${b}`:a?`${a} sonrası`:`${b} öncesi`};
const donSatir=(d,i)=>`<li><button data-don="${i}"><div><b>${esc(d[1])}</b><span>${donAralik(i)} · ${esc(d[2])}</span></div></button></li>`;
const olSatir=o=>`<li><button data-o="${o[0]}"><div><b>${esc(o[1])}</b><span>${olAralik(o)} · ${esc(o[6])}</span></div></button></li>`;
const kaynaklar=l=>l.length?`<h3>Kaynak</h3><ul class="kaynak">${l.map(([u,a])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join('')}</ul>`:'';
let ikBekle=false;const bilgi=m=>{const b=$('bildir');b.textContent=m;b.hidden=false;clearTimeout(bilgi.z);bilgi.z=setTimeout(()=>b.hidden=true,4000)};
function katmanSec(o){Object.assign(kat,o);if('zemin' in o)ikBekle=false;if(kat.zemin==='iklim'&&!IK){kat.zemin='';ikBekle=true;bilgi('İklim bilgisi yükleniyor…')}K.katman({...kat});
  K.yerAc(g=>g.c==='olay'?kat.su:g.c==='irmak'?kat.su||kat.adlar:g.c==='deniz'?kat.su||kat.adlar||kat.zemin==='yuk':kat.adlar||kat.zemin==='yuk',
    g=>g.c==='irmak'&&kat.su||['sira','ova','dag'].includes(g.c)&&kat.zemin==='yuk'?g.k1:g.k2??g.k1);
  for(const b of document.querySelectorAll('[data-z]'))b.setAttribute('aria-pressed',b.dataset.z===kat.zemin);for(const b of document.querySelectorAll('.anah'))b.setAttribute('aria-pressed',!!kat[b.dataset.k]);
  if(kat.sehir&&!SE)sehirAl();sehirYaz();$('nufus').hidden=!kat.sehir;const ac=!!(kat.zemin||kat.su);$('bkat').classList.toggle('dolu',ac);$('kutu').hidden=!ac;$('kiklim').hidden=kat.zemin!=='iklim';$('kyuk').hidden=kat.zemin!=='yuk';$('ksu').hidden=!kat.su;bura=null;kutuYaz()}
/* büyük şehirler */
let SE=null,seT=null,sehI='';let CAG=[],boyI='';const sayi=n=>n.toLocaleString('tr',{maximumFractionDigits:1}),binYaz=p=>{if(p>=995)return sayi(Math.round(p/100)/10)+' milyon';if(p>=20)return(p>=200?Math.round(p/10)*10:p>=100?Math.round(p/5)*5:Math.round(p))+' bin';const n=p*1000,u=n>=10000?1000:n>=1000?100:50;return sayi(Math.round(n/u)*u)},esikYaz=p=>(p>=1000?sayi(p/1000)+' milyon':p>=10?p+' bin':sayi(p*1000))+'+';
function sehirAl(){if(seT)return;seT=fetch('sehir.json?v=fb5b168d').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(j=>{const H=(x,i,o)=>({id:o+i,adlar:x[0],ad:Array.isArray(x[0])?'':x[0],n:K.yon(x[1],x[2]),la:x[1],lo:x[2]});CAG=j.cag;SE=j.tarih.map((x,i)=>({...H(x,i,'t'),a:x[3]}));sehirYaz()}).catch(x=>{console.error(x);seT=null;katmanSec({sehir:false});bilgi('Yerleşim yerleri yüklenemedi. İnternet bağlantını kontrol et.')})}
const ort=q=>(q[1]+(q[2]??q[1]))/2;
function nufus(a,y){if(y<a[0][0])return y<a[0][0]-25?0:ort(a[0]);const z=a.at(-1);if(y>z[0])return y>z[0]+25?0:ort(z);for(let i=1;i<a.length;i++)if(y<=a[i][0]){const p=a[i-1],q=a[i];return ort(p)+(ort(q)-ort(p))*(y-p[0])/Math.max(1,q[0]-p[0])}return ort(z)}
const adi=(s,y)=>Array.isArray(s.adlar)?s.adlar.filter(x=>y>=x[0]).at(-1)[1]:s.adlar;
function sehirYaz(){if(!K)return;if(!kat.sehir||!SE){if(sehI){sehI='';K.sehirler([])}return}const y=pencere().t,i='y'+y;if(i===sehI)return;sehI=i;
  const c=CAG.filter(q=>y>=q[0]).at(-1),l=[];for(const s of SE){const p=nufus(s.a,y)*1.005;if(p>=c[1])l.push({id:s.id,s,ad:adi(s,y),n:s.n,p:p/1.005,b:p>=c[3]?3:p>=c[2]?2:1})}
  l.sort((a,b)=>b.p-a.p).forEach((x,i)=>x.sira=i&&x.p===l[i-1].p?l[i-1].sira:i+1);K.sehirler(l);const b=c.slice(1).reverse().map(esikYaz);if(b.join()!==boyI){boyI=b.join();for(const u of document.querySelectorAll('.boy'))[...u.querySelectorAll('span')].forEach((e,i)=>e.textContent=b[i])}}
function sehirAc(s){dur();birak();acik=null;const o=s.s,y=pencere().t,ar=q=>q[2]>q[1]?`${binYaz(q[1])} – ${binYaz(q[2])}`:binYaz(q[1]);
  panelAc(`<h2>${esc(s.ad)}</h2><div class="et"><span>${yilYaz(y)}</span><span>${s.sira}. sırada</span></div><p class="tanim">Bu tarihte yaklaşık ${binYaz(s.p)} kişi. Nüfusu tahmin edilebilen yerler içinde dünyanın ${s.sira===1?'en kalabalığı':`${s.sira}. en kalabalığı`}.</p><details><summary>Yıllara göre tahminler${ik('asagi')}</summary><table class="tablo"><thead><tr><th>Yıl</th><th>Tahmini nüfus</th></tr></thead><tbody>${o.a.filter(q=>q.length<4).map(q=>`<tr><td>${yilYaz(q[0])}</td><td>${ar(q)}</td></tr>`).join('')}</tbody></table><p class="dip">Eski nüfuslar tahmindir; tarihçiler farklı sayılar verir. Aralık varsa haritada ortası kullanıldı.</p>
   ${kaynaklar([['https://doi.org/10.1038/sdata.2016.34','Reba, Reitsma ve Seto 2016 (Chandler’ın verisi)'],['https://en.wikipedia.org/wiki/Historical_urban_community_sizes','Tarihçilerin tahminleri, yan yana']])}</details>`,'Yerleşim yeri')}
function kutuYaz(){sehirYaz();if(CG){const t=pencere().t,n=CG.olay.filter(o=>t>=o[4]&&t<o[5]).length;$('dsay').textContent=n||''}if(kat.zemin!=='iklim'||!IK)return;const t=pencere().t,i=adimBul(t),d=IK.donem[donBul(t)];
  $('iac').children[0].textContent='İklim, '+yilYaz(IK.adim[i]);$('iac').children[1].textContent=d[1];$('ionce').disabled=i<=0;$('isonra').disabled=i>=sonAdim();
  if(i!==iAdim){iAdim=i;K.iklimAdim(i,h=>{const once=iHata;iHata=!!h;if(h){iAdim=-1;$('ilej').textContent='İklim haritası yüklenemedi. Başka bir tarih dene ya da sayfayı yenile.'}else{tipYaz();if(acik&&panelAcik()&&pic.querySelector('[data-kal]')&&pic.querySelector('.tipler')){const y=pic.scrollTop;acik();pic.scrollTop=y}}if(once!==iHata)K.katman({...kat,zemin:iHata?'':kat.zemin})})}}
function gorunenTip(){return[...K.gorus()].filter(([k])=>k).sort((a,b)=>b[1]-a[1])}
let iHata=false;
function tipYaz(){if(iHata||kat.zemin!=='iklim'||!IK)return;const dz=bura&&K.denizMi(...bura),x=bura&&!dz&&K.iklimKodu(...bura);
  $('ilej').innerHTML=(dz?'<span class="bura">Burası: deniz</span>':x?`<span class="bura"><i style="background:${IK.tip[IK.kod[x]][2]}"></i>Burası: ${IK.kod[x]}, ${esc(IK.tip[IK.kod[x]][0])}</span>`:'')+gorunenTip().slice(0,9).map(([k])=>{const c=IK.kod[k],t=IK.tip[c];return`<span><i style="background:${t[2]}"></i><b>${c}</b> ${esc(t[0])}</span>`}).join('');if(x||dz)$('ilej').scrollLeft=0}
function iklimAc(o={}){birak();const t=pencere().t,i=adimBul(t),dn=donBul(t),d=IK.donem[dn],s=IK.seri[i],n=IK.seri[IK.adim.indexOf(1900)],g=o.geri||null;
  acik=()=>iklimAc({yerinde:1,geri:g});
  const tipler=(K.uzak?[...new Set(Object.values(IK.eser))].map(k=>[k]):gorunenTip()).slice(0,12);
  panelAc(`<div data-kal></div><h2>${esc(d[1])}</h2><div class="et"><span>${donAralik(dn)}</span></div><p class="tanim">${esc(d[2])}</p>
   <div class="yolcu"><h3>Tarihle bağı</h3><p>${esc(d[3])}</p></div>${d[5]?`<p class="dip">${esc(d[5])}</p>`:''}
   <div class="kb" style="margin:4px 0 10px"><button data-ad="-1" aria-label="200 yıl geri" ${i?'':'disabled'}>${ik('sol')}</button><b style="flex:1;text-align:center">Harita adımı: ${yilYaz(IK.adim[i])}</b><button data-ad="1" aria-label="200 yıl ileri" ${i<sonAdim()?'':'disabled'}>${ik('sag')}</button></div>
   <table class="tablo"><thead><tr><th>1900’e göre</th><th>Sıcaklık</th><th>Yağış</th></tr></thead><tbody>${IK.bolge.map((b,j)=>`<tr><td>${esc(b)}</td><td>${imza(s[j][0]-n[j][0])} °C</td><td>${n[j][1]<15?'çok az':(x=>(x>0?'+':x<0?'−':'')+'%'+Math.abs(x))(Math.round((s[j][1]/n[j][1]-1)*100))}</td></tr>`).join('')}</tbody></table>
   ${ozet?modDugme():`<h3>Haritadaki iklimler</h3><ul class="tipler">${tipler.map(([k])=>{const c=IK.kod[k],q=IK.tip[c];return q?`<li><i class="renk" style="background:${q[2]}"></i><div><b>${c}: ${esc(q[0])}</b>${esc(q[1])}</div></li>`:''}).join('')}</ul>
   <h3>Bu harita nasıl yapıldı?</h3><ul class="not"><li>MÖ 20.000’den bugüne aylık sıcaklık ve yağışını 100 yıllık adımlarla veren CHELSA-TraCE21k modelinden 200 yılda bir alındı, Köppen-Geiger sınıfları hesaplandı.</li><li>Günümüz adımı, yayımlanmış bugünkü Köppen-Geiger haritasıyla bu bölgede %${IK.dogru} aynı çıktı.</li><li>Bu bir model. Kısa kuraklıkları kaçırıyor, Yeşil Sahra’yı olduğundan kuru gösteriyor. Yukarıdaki özet kazı, göl ve ağaç halkası bulgularına dayanıyor.</li></ul>`}
   ${ozet?'':kaynaklar([...d[4],['https://cp.copernicus.org/articles/19/439/2023/','İklim verisi: Karger ve ark. 2023'],['https://doi.org/10.1038/sdata.2018.214','Köppen-Geiger sınırları: Beck ve ark. 2018']])}`,'İklim',{geri:g,yerinde:o.yerinde})}
function olayAc(o,a={}){birak();const t=pencere().t;if(o[10]!=null&&(t<o[4]||t>o[10])){yilKoy(o[10]);zamanYaz()}else if(t<o[4]||t>=o[5]){const x=Math.max(o[4],-20000),y=Math.min(o[5],1940);yilKoy(Math.round((x+y)/2/10)*10);zamanYaz()}
  K.secYer(o[0]);if(!kat.su)katmanSec({su:true});const geri=a.geri||null;acik=()=>olayAc(o,{yerinde:1,kal:1,geri});
  panelAc(`<h2>${esc(o[1])}</h2><div class="et"><span>${olAralik(o)}</span><span>${esc(o[6])}</span></div><p class="tanim">${esc(o[7])}</p>${o[9]?`<p class="dip">${esc(o[9])}</p>`:''}${ozet?'':kaynaklar(o[8])}`,'Değişen coğrafya',{geri,yerinde:a.yerinde});
  if(!a.kal)K.uc(o[2],o[3],{milet:150,efes:190,troya:200,pella:120,ravenna:130,ahramat:130,fayum:110,vezuv:110,thera:110,marmara:70}[o[0]]||(['iskandinav','megacad','karadeniz','korfezkara','dogger','uzboy','howar'].includes(o[0])?17:46),1300)}
function notAc(ad,alt,m){dur();birak();acik=null;panelAc(`<h2>${esc(ad)}</h2><div class="et"><span>${esc(alt)}</span></div><p class="tanim">${esc(m)}</p>`,'Yer şekilleri')}
function farkAc(){birak();const t=pencere().t,a=CG.olay.filter(o=>t>=o[4]&&t<o[5]),b=CG.olay.filter(o=>!a.includes(o));acik=()=>farkAc();
  panelAc(`<div data-kal></div><h2>${yilYaz(t)}: ne farklı?</h2>${a.length?`<ul class="liste">${a.map(olSatir).join('')}</ul>`:'<p class="dip">Bu tarihte işaretli bir fark yok.</p>'}<details><summary>Başka tarihlerde${ik('asagi')}</summary><ul class="liste">${b.map(olSatir).join('')}</ul></details>`,'Nehirler, kıyılar, buzlar')}
$('idar').onclick=()=>{const d=$('kiklim').classList.toggle('dar');$('idar').setAttribute('aria-expanded',!d)};$('kkapat').onclick=()=>menu(false);
function menu(a){$('katmenu').hidden=!a;document.body.classList.toggle('menulu',a);$('bkat').setAttribute('aria-expanded',a);$('kutu').classList.toggle('sakla',a)}
$('bkat').onclick=()=>{const a=$('katmenu').hidden;if(a&&innerWidth<820&&panelAcik())kapat();menu(a)};
$('katmenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z!==undefined)katmanSec({zemin:b.dataset.z});else if(b.dataset.k)katmanSec({[b.dataset.k]:!kat[b.dataset.k]})});
function adimGit(n){dur();const i=clamp(adimBul(pencere().t)+n,0,sonAdim());yilKoy(Math.min(1940,IK.adim[i]));zamanYaz();if(pic.querySelector('[data-kal]')&&acik&&!panel.classList.contains('kapali'))acik()}
$('ionce').onclick=()=>adimGit(-1);$('isonra').onclick=()=>adimGit(1);$('iac').onclick=()=>{dur();iklimAc()};$('dac').onclick=()=>{dur();if(CG)farkAc();else bilgi('Bu bilgi yüklenemedi. Sayfayı yenile.')};
pic.addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(b)adimGit(+b.dataset.ad)});
let sonG='';setInterval(()=>{if(kat.zemin!=='iklim'||!K||document.hidden||!$('katmenu').hidden)return;const g=[K.G.k,K.G.la,K.G.lo].map(x=>x.toFixed(1)).join();if(g!==sonG&&!K.uzak){sonG=g;tipYaz()}},700);

/* ---------- düğmeler ---------- */
function rotaDugme(){$('brota').setAttribute('aria-pressed',rota)}
$('brota').onclick=()=>{rota=!rota;rotaDugme();K.rota(rota);if(rota&&!K.uzak){const n=[...new Set(gorunen.flatMap(e=>e.muze.filter(m=>MUZE[m].n.angleTo(YER[e.yer].n)>.02).flatMap(m=>[MUZE[m].n,YER[e.yer].n])))];const q=n.filter(x=>x.angleTo(K.orta)<.75);if(q.length>1)K.sigdir(q,60,1100);else if(n.length>1)K.uc(40,24,K.esik()*.55,1200)}};
$('bara').onclick=()=>{dur();sekme=sekme==='tarih'?'uyg':sekme;araAc(true)};$('bliste').onclick=()=>{dur();if(yakinYer)return yerAc(gorunen.filter(e=>e.yer===yakinYer),YER[yakinYer].ad);sekme='tarih';araAc(false)};
$('barti').onclick=()=>K.adim(1.9);$('beksi').onclick=()=>K.adim(1/1.9);$('bdunya').onclick=()=>{kapat();K.dunya()};
addEventListener('keydown',e=>{if(e.target.matches('input')&&e.key!=='Escape')return;if(dlg.open){if(e.key==='ArrowRight')buyut(bi+1);if(e.key==='ArrowLeft')buyut(bi-1);return}if(e.key==='Escape'){if(!$('katmenu').hidden)menu(false);else kapat()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(!panel.classList.contains('kapali')&&pic.querySelector('.gok')){e.preventDefault();galeriGit(e.key==='ArrowRight'?1:-1)}}else if(e.key==='+'||e.key==='=')K.adim(1.7);else if(e.key==='-')K.adim(1/1.7)});

/* ---------- kenardaki kalp ve yıldızlar: dokununca sallanır, çıngırdar ---------- */
{const sa=$('sahne'),IP=[...document.querySelectorAll('.sus .ip')].map((g,i)=>{const ic=document.createElementNS('http://www.w3.org/2000/svg','g');ic.setAttribute('class','ic');ic.append(...g.childNodes);g.append(ic);const tel=ic.querySelector('.tel');
  return{ic,tel,x:parseFloat(tel.getAttribute('d').slice(1)),yon:g.closest('.sr')?-1:1,no:i%5,a:0,v:0,son:0,s:[...ic.querySelectorAll('path:not(.tel)')].map(p=>({p,t:p.getAttribute('transform'),f:0,w:0,ic:false}))}});
 let ses=null,t0=0,calis=false,px=0;
 const sesAc=()=>{try{ses??=new(window.AudioContext||webkitAudioContext)();if(ses.state==='suspended')ses.resume()}catch{}};for(const o of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(o,sesAc,{passive:true,capture:true});
 const NOT=[1568,1760,2093,2349,2637];
 const cingir=(no,guc,g0=performance.now())=>{if(!ses)return;if(ses.state!=='running'){ses.resume().then(()=>{if(ses.state==='running'&&performance.now()-g0<500)cingir(no,guc,g0)}).catch(()=>{});return}const t=ses.currentTime,f=NOT[no]*(1+(Math.random()-.5)*.012),c=ses.createGain();c.gain.setValueAtTime(0,t);c.gain.linearRampToValueAtTime(.05*guc,t+.004);c.gain.exponentialRampToValueAtTime(.0001,t+.95);c.connect(ses.destination);
   for(const[k,g,d]of[[1,1,.95],[2.76,.45,.5],[5.4,.2,.22]]){const o=ses.createOscillator(),q=ses.createGain();o.frequency.value=f*k;q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(c);o.start(t);o.stop(t+d+.05)}};
 const kare=t=>{const dt=Math.min(.03,(t-t0)/1000||.016);t0=t;let can=false;for(const i of IP){i.v+=(-62*i.a-1.5*i.v)*dt;i.a+=i.v*dt;let k=Math.abs(i.a)+Math.abs(i.v)*.1>.08;
   for(const s of i.s){s.w+=(-900*s.f-5.5*s.w)*dt;s.f+=s.w*dt;if(Math.abs(s.f)+Math.abs(s.w)*.03>.15)k=true;else s.f=s.w=0;s.p.setAttribute('transform',s.t+` rotate(${s.f.toFixed(2)})`)}
   if(!k)i.a=i.v=0;else can=true;i.ic.setAttribute('transform',`rotate(${i.a.toFixed(3)} ${i.x} 0)`)}
  if(can)requestAnimationFrame(kare);else calis=false};
 const vur=(i,s,dx)=>{const n=performance.now();if(n-i.son<70)return;i.son=n;const y=(Math.sign(dx)||(Math.random()<.5?-1:1)),g=Math.min(1,.45+Math.abs(dx)/30);cingir(i.no,g);navigator.vibrate?.(8);if(sakin)return;
   i.v-=y*i.yon*(38+70*g);for(const q of i.s)q.w+=y*(q===s?1:.55)*(380+420*g);if(!calis){calis=true;t0=performance.now();requestAnimationFrame(kare)}};
 const bak=e=>{const x=e.clientX,y=e.clientY,dx=e.type==='pointerdown'?0:x-px;px=x;if(y>320||x>sa.clientWidth*.2+60&&x<sa.clientWidth*.8-60)return;if(e.target.closest?.('button,#kutu,#katmenu,#panel')||!K?.bos(x-sa.getBoundingClientRect().left,y))return;const pay=e.pointerType==='touch'?18:8;
   for(const i of IP){let d=false;for(const s of i.s){const r=s.p.getBoundingClientRect(),h=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2))<r.width/2+pay;if(h&&(!s.ic||e.type==='pointerdown')){vur(i,s,dx);d=true}s.ic=h}
    const r=i.tel.getBoundingClientRect(),h=!d&&Math.abs(x-(r.left+r.width/2))<4+r.width/2&&y<r.bottom;if(h&&!i.ic2)vur(i,null,dx);i.ic2=h}};
 sa.addEventListener('pointermove',bak,{passive:true});sa.addEventListener('pointerdown',bak,{passive:true})}

/* ---------- başlangıç ---------- */
function tikla(es,yer){dur();if(es.length===1)return eserAc(es[0],{liste:[...gorunen].sort((a,b)=>a.t0-b.t0)});const y=YER[yer];if(K.G.k>K.YAY*.8)return yerAc(es,y.ad);K.uc(y.la,y.lo,clamp(270-es.length*5,175,245),1300)}
const hata=m=>{$('yukle').hidden=false;$('yukle').firstChild.textContent=m};
if(!window.THREE)hata('3D kitaplığı yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.');
else{try{K=Kure($('kure'),$('kat'),{tikla,uygarlik:u=>{dur();uyAc(u)},muze:s=>{dur();muzeAc(s,{geri:panelAcik()?buraya():null})},baglam:k=>{if(k){hata('Görüntü durdu, geri geliyor');return}$('yukle').hidden=true;iAdim=-1;kutuYaz()},dokundu:()=>{dur();if(!$('katmenu').hidden)menu(false)},olmadi:m=>bilgi(m),sehir:s=>sehirAc(s),yer:(la,lo)=>{if(kat.sehir){const v=K.yon(la,lo),e=Math.min(.12,17/K.G.k/57.3);let s=null,en=e;for(const x of K.sehirListe()){const d=x.n.angleTo(v)*(x.b===3?.7:x.b===2?.85:1);if(d<en){en=d;s=x}}if(s)return sehirAc(s)}if(kat.zemin==='iklim'){bura=[la,lo];tipYaz()}},boyut:olc,kare:(k,e)=>{sayacYaz();$('baslik').classList.toggle('yok',k>e*.45||document.body.classList.contains('panelli')||!!(kat.zemin||kat.su||rota))}})}catch(x){console.error(x)}
 if(!K)hata('Bu tarayıcı 3D görüntüyü açamadı. Sayfayı Safari ya da Chrome’da açmayı dene.');
 else{const al=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
 modSec(ozet);olc();
 Promise.all([al('works.json'),al('places.json'),K.yukle()]).then(([w,p])=>{
  for(const[k,[ad,la,lo]]of Object.entries(p.yer))YER[k]={id:k,ad,kisa:ad.split(/[,(]/)[0].trim(),la,lo,n:K.yon(la,lo)};
  for(const[k,[ad,s,la,lo]]of Object.entries(p.muze)){MUZE[k]={id:k,ad,sehir:s,la,lo,n:K.yon(la,lo)};SEHIR[s]??=MUZE[k]}
  UYG=p.uyg;for(const u of UYG)u.dizin=sade([u.ad,u.ozet,u.hoca,...u.b].join(' '));
  const ES={'Paleolitik':'paleolitik','Mezolitik':'neolitik','Neolitik':'neolitik','Kalkolitik':'neolitik','Mısır':'misir','Sümer':'sumer','Akad':'akad','Babil':'babil','Asur':'asur','Yeni Babil':'yeni-babil','Pers':'pers','Hatti':'hatti','Hitit':'hitit','Geç Hitit':'gec-hitit','Urartu':'urartu','Frig':'frig','Lidya':'lidya','Girit (Minos)':'minos','Miken':'miken','İskit':'iskit','İskit (Saka)':'iskit','Hun':'hun','Orta Asya':'samanizm','Helenistik':'helen','Etrüsk':'etrusk','Etrüsk / Roma':'etrusk','Roma':'roma','Roma (Mısır)':'roma','Erken Hristiyan':'erken-hristiyan','Doğu Roma':'dogu-roma','Yunan / Roma':'dogu-roma','Sasani':'sasani','Göktürk':'gokturk','Uygur':'uygur','Erken İslam':'emevi','Emevi':'emevi','Abbasi':'abbasi','Endülüs Emevi':'endulus','Karolenj':'karolenj','Ortaçağ el yazması':'karolenj','Otto sanatı':'karolenj','Romanesk':'romanesk','Gotik':'gotik','Geç Ortaçağ':'gec-ortacag','Ön Rönesans':'gec-ortacag','Rönesans':'ronesans','Yüksek Rönesans':'ronesans','Kuzey Rönesansı':'kuzey','Karahanlı':'karahan','Gazneli':'gazne','Büyük Selçuklu':'buyuk-selcuklu','Azerbaycan Atabeyleri':'buyuk-selcuklu','Nasriler':'nasri','Osmanlı':'osmanli','Anadolu Türk':'samanizm'};
  ESER=w;for(const e of ESER){e._p=YER[e.yer];e._m=e.muze.map(m=>MUZE[m]);e._n=e._p.n;if(e.geldi)e._geldi=YER[e.geldi];if(e.via)e._via={sehir:e.via[0],n:K.yon(e.via[1],e.via[2])};
    e._u={'artemis-tapinak':'yunan',mozole:'yunan',kufe:'-',castellon:'-','dunya-agaci':'-',amiatinus:'-',lindisfarne:'-',stonehenge:'-'}[e.id]||ES[e.uyg]||(/^Yunan/.test(e.uyg)?'yunan':e.id==='eller'?'paleolitik':/Selçuk|Mengücek|İlhan|Eşref/.test(e.uyg)?'anadolu-selcuklu':'');
    e.dizin=sade([e.ad,e.uyg,e.uyg==='Doğu Roma'?'Bizans':'',e.kisa,e._p.ad,e.tarih,...e._m.map(m=>m.ad+' '+m.sehir),...e.b,...(e.hoca||[]),...(e.hik||[])].join(' '))}
  const N=100,say=Array(N).fill(0);for(const e of ESER){const a=yil2yer(e.t0),b=Math.max(a,yil2yer(e.t1));say[Math.min(N-1,Math.floor((a+Math.min(b,a+.03))/2*N))]++}
  const mx=Math.max(...say);$('cubuklar').innerHTML=say.map((s,i)=>s?`<path d="M${i*10+2} 32V${(28-26*Math.sqrt(s/mx)).toFixed(1)}h6V32z"/>`:'').join('');
  for(const t of[-10000,-2000,-600,1,600,1200,1500]){const s=document.createElement('span');s.className='yz';s.style.left=`calc(14px + (100% - 28px)*${yil2yer(t)})`;if(t===-2000||t===1200)s.classList.add('ikinci');s.textContent=t===1?'0':t===-10000?'MÖ 10 bin':yilYaz(t);$('ray').append(s)}
  K.uygarliklar(UYG);zamanYaz();katmanSec({});$('yukle').hidden=true;window._kure=Object.assign(K,{yil:t=>{yilKoy(t);zamanYaz()},katmanSec,menu,kapat});
  al('cografya.json').then(c=>{CG=c;K.kiyilar(c.kiyi);
    K.yerler([...c.olay.map(o=>({c:'olay',id:o[0],sim:' ',ad:o[1],la:o[2],lo:o[3],t0:o[4],t1:o[5],k0:['milet','efes','troya','ahramat','kanopos','pella','fayum','marmara','delta2'].includes(o[0])?34:10,tik:()=>{dur();olayAc(o)}})),
     ...(dz=>{const s=c.deniz.map(dz),b=[['Anadolu',39,33.5],['Mısır',26,28.5],['Mezopotamya',32.6,45],['Avrupa',49.5,13],['Orta Asya',46,68],['Kuzey Afrika',23,4],['İran',31.5,58],['Arabistan',21.5,47.5]].map(d=>({c:'bolge',ad:d[0],la:d[1],lo:d[2],k0:0,k1:10}));return[s[0],b[0],s[1],...b.slice(1),...s.slice(2)]})((d,i)=>({c:'deniz',ad:d[0],la:d[1],lo:d[2],t0:d[3]??-1e6,k0:[0,1,3,4,7].includes(i)?0:i<8?16:28,k1:150})),...[['Hint Okyanusu',9,66]].map(d=>({c:'deniz',ad:d[0],la:d[1],lo:d[2],k0:0,k1:60})),...c.sira.map(d=>({c:'sira',ad:d[0],la:d[1],lo:d[2],k0:10,k1:130,k2:30,tik:d[3]&&(()=>notAc(d[0],'Sıradağ',d[3]))})),
     ...c.dag.map(d=>({c:'dag',sim:' ',ad:d[0],alt:nokta(d[1])+' m',la:d[2],lo:d[3],k0:28,tik:d[4]&&(()=>notAc(d[0],nokta(d[1])+' metre',d[4]))})),...c.ova.map(d=>({c:'ova',ad:d[0],la:d[1],lo:d[2],k0:17,k1:110,k2:28,tik:d[3]&&(()=>notAc(d[0],'Yer şekli',d[3]))})),...c.irmak.map(d=>({c:'irmak',ad:d[0],la:d[1],lo:d[2],k0:['Nil','Fırat','Dicle','Tuna'].includes(d[0])?10:18,k1:1e9,k2:36}))]);katmanSec({})}).catch(()=>{});
  al('iklim.json').then(i=>{IK=i;K.palet(i.kod.map(k=>i.tip[k]?.[2]||'#888888'));if(ikBekle)katmanSec({zemin:'iklim'});if(secili&&acik&&panelAcik()){const y=pic.scrollTop;acik();pic.scrollTop=y}}).catch(()=>{if(ikBekle)bilgi('İklim bilgisi yüklenemedi. Sayfayı yenile.')});
  al('bitki.json').then(K.bitki).catch(()=>{});al('nehir.json').then(K.nehirKur).catch(()=>{});
  let ilkAdres=true;const git=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const e=ESER.find(x=>x.id===h);if(!e&&secili&&!ilkAdres)kapat();ilkAdres=false;if(e&&e!==secili){dur();eserAc(e)}};git();addEventListener('hashchange',git);
 }).catch(x=>{console.error(x);hata('Dünya yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.')})}}
}
