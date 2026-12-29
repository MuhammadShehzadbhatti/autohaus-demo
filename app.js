{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('ah-'+k));localStorage.setItem('ah-'+k,JSON.stringify(v))}catch{return null}};
// ---------- Händlername
function shop(){document.querySelectorAll('[data-name]').forEach(e=>e.textContent=SHOP.name);document.querySelectorAll('[data-addr]').forEach(e=>e.textContent=SHOP.addr);document.querySelectorAll('[data-tel]').forEach(e=>e.textContent=SHOP.tel)}
Object.assign(SHOP,store('shop')||{});shop();
// ---------- Anfragen
let leads=store('leads')||[
 {k:'Probefahrt',n:'Beispiel: M. Berger',c:'0170 555 0118',x:'Tarno T4, Samstag 11:30 Uhr. Fragte nach Sitzheizung und Rate.',at:'Heute, 21:47',s:1},
 {k:'Ankauf',n:'Beispiel: S. Yildiz',c:'0151 555 0173',x:'Kompaktwagen 1.6 Diesel, 07/2017, 112.000 km. Möchte in Zahlung geben.',at:'Heute, 19:12',s:1},
 {k:'Finanzierung',n:'Beispiel: L. Hoffmann',c:'0160 555 0156',x:'Nordan N3 Tourer, 20 % Anzahlung, 60 Monate.',at:'Gestern, 22:05',s:0}];
function lead(k,n,c,x){leads.unshift({k,n,c,x,at:'Heute, '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}),s:1});store('leads',leads)}
const done=(b,s)=>{const d=el('div','done');d.append(el('b','',b),el('span','',s));return d};
// ---------- Bestand
const bodies=['Alle',...new Set(CARS.map(c=>c.body))],fuels=[...new Set(CARS.map(c=>c.fuel))];
$('qb').innerHTML=bodies.map(b=>`<option value="${b}">${b=='Alle'?'Alle Fahrzeuge':b}</option>`).join('');
$('qf').innerHTML=$('ff').innerHTML='<option value="">Alle</option>'+fuels.map(f=>`<option>${f}</option>`).join('');
const brands=[...new Set(CARS.map(c=>c.make))].sort();
$('qm').innerHTML=$('fm').innerHTML='<option value="Alle">Alle Marken</option>'+brands.map(b=>`<option>${b}</option>`).join('');
// Fahrzeug-Liste nur für die gewählte Marke; alte Auswahl bleibt, wenn sie noch passt
const fillModels=(sel,make)=>{const keep=sel.value,L=CARS.filter(c=>make=='Alle'||c.make==make);sel.innerHTML='<option value="Alle">Alle Fahrzeuge</option>'+L.map(c=>`<option value="${c.id}">${c.name} ${c.trim}</option>`).join('');sel.value=L.some(c=>c.id==keep)?keep:'Alle'};
fillModels($('fc'),'Alle');fillModels($('qc'),'Alle');
let body='Alle',mk='Alle',md='Alle';
$('chips').innerHTML=bodies.map(b=>`<button class="chip" data-b="${b}">${b}</button>`).join('');
$('scale').innerHTML=CARS.map(c=>`<i data-p="${c.price}" style="left:${(c.price-8000)/280}%"></i>`).join('');
function draw(){
  const p=+$('fp').value,lo=+$('fv').value,f=$('ff').value,g=$('fg').value,s=$('fs').value,k=s.replace('-','');
  const L=CARS.filter(c=>(body=='Alle'||c.body==body)&&(mk=='Alle'||c.make==mk)&&(md=='Alle'||c.id==md)&&c.price>=lo&&c.price<=p&&(!f||c.fuel==f)&&(!g||c.gear==g)).sort((a,b)=>(a[k]-b[k])*(s[0]=='-'?-1:1));
  $('fpv').textContent=eur(p);$('fvv').textContent=eur(lo);$('cnt').textContent=L.length+(L.length==1?' Fahrzeug':' Fahrzeuge');
  document.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==body));
  document.querySelectorAll('.scale i').forEach(i=>i.classList.toggle('on',+i.dataset.p<=p));
  $('grid').innerHTML=L.map(c=>`<button class="car" data-car="${c.id}">${c.res?'<span class="flag">Reserviert</span>':''}<span class="pic"><img src="${c.img}" alt="${c.name}, ${c.color}" width="1120" height="630" loading="lazy"></span><span class="in"><span><h3>${c.name}</h3><span class="sub">${c.trim}</span></span><span class="sp num"><span>EZ ${c.ez}</span><span>${nf(c.km)} km</span><span>${c.ps} PS</span><span>${c.fuel}</span><span>${c.gear}</span><span>HU ${c.tuv}</span></span><span class="pr num"><b>${eur(c.price)}</b><span>ab ${eur(mon(c))} / Monat</span></span></span></button>`).join('')||'<div id="none" class="glass" style="grid-column:1/-1"><p>Dazu passt gerade kein Auto.</p><button class="btn" id="rst">Filter zurücksetzen</button></div>'
}
$('chips').onclick=e=>{const b=e.target.closest('.chip');if(b){body=b.dataset.b;draw()}};
for(const i of['ff','fg','fs'])$(i).oninput=draw;
$('fm').oninput=()=>{mk=$('fm').value;fillModels($('fc'),mk);md=$('fc').value;draw()};
$('fc').oninput=()=>{md=$('fc').value;draw()};
// Preis von/bis: each slider stops at the other one, it never pushes it
$('fv').oninput=()=>{if(+$('fv').value>+$('fp').value)$('fv').value=$('fp').value;draw()};
$('fp').oninput=()=>{if(+$('fp').value<+$('fv').value)$('fp').value=$('fv').value;draw()};
$('grid').onclick=e=>{if(e.target.id=='rst'){body='Alle';mk='Alle';md='Alle';$('fm').value='Alle';fillModels($('fc'),'Alle');$('fv').value=8000;$('fp').value=36000;$('ff').value=$('fg').value='';draw()}};
// Free text like "15.000" or "15000 €"; empty = no limit; values kept inside 8.000–36.000
const numOf=v=>{const n=parseInt(String(v).replace(/\D/g,''),10);return isNaN(n)?null:n};
const qRange=()=>{let lo=Math.min(36000,Math.max(8000,numOf($('qv').value)??8000)),hi=Math.min(36000,Math.max(8000,numOf($('qp').value)??36000));if(lo>hi)[lo,hi]=[hi,lo];return[lo,hi]};
$('quick').onsubmit=e=>{e.preventDefault();body=$('qb').value;mk=$('qm').value;md=$('qc').value;$('fm').value=mk;fillModels($('fc'),mk);$('fc').value=md;const[lo,hi]=qRange();$('fv').value=lo;$('fp').value=hi;$('ff').value=$('qf').value;draw();$('fahrzeuge').scrollIntoView()};
const pre=()=>{const[lo,hi]=qRange();const n=CARS.filter(c=>($('qb').value=='Alle'||c.body==$('qb').value)&&($('qm').value=='Alle'||c.make==$('qm').value)&&($('qc').value=='Alle'||c.id==$('qc').value)&&c.price>=lo&&c.price<=hi&&(!$('qf').value||c.fuel==$('qf').value)).length;$('qgo').textContent=n?`${n} ${n==1?'Fahrzeug':'Fahrzeuge'} zeigen`:'Keine Treffer'};
$('qm').oninput=()=>fillModels($('qc'),$('qm').value);
$('quick').oninput=pre;draw();pre();
// ---------- Detail mit Kamera
const HOT={front:{light:[.30,.54,'Licht'],wheel:[.505,.73,'Räder'],door:[.72,.5,'Karosserie'],inside:[.46,.27,'Innenraum']},rear:{boot:[.72,.52,'Kofferraum'],inside:[.71,.27,'Innenraum']}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let dcam,view={},dcv=null;
const note=(c,k)=>({front:'Punkte antippen, die Kamera fährt hin',rear:`HU bis ${c.tuv}, ${c.own}. Hand`,inside:c.eq.slice(0,4).join(', '),boot:`${c.boot} Liter Kofferraum, ${c.seats} Sitze`,wheel:c.hot.wheel,light:c.hot.light,door:c.hot.door})[k];
function go(k,user){const v=view;if(!v.c)return;if(user)v.auto=false;if(v.mv){if(user)v.next=k;return}if(k==v.k&&!v.door)return;v.mv={from:v.door?'door':v.k,to:k,t0:0,h:v.door?0:v.h||0};v.door=false;paint(k)}
function paint(k){const v=view;$('hotx').textContent=note(v.c,k);document.querySelectorAll('#thumbs [data-s]').forEach(b=>{const on=b.dataset.s==(k=='door'?'front':k);b.setAttribute('aria-current',on);if(on){const p=$('thumbs');p.scrollTo({left:b.offsetLeft-p.offsetLeft-60,behavior:'smooth'})}});$('hots').classList.add('off')}
function spots(){const v=view,av=shotsOf(v.c.id),own=OWN[v.c.id]?.front;$('hots').innerHTML=Object.entries((!own&&!v.door&&HOT[v.k])||{}).filter(([k])=>k=='door'||av.includes(k)).map(([k,p])=>`<button class="hot" data-h="${k}" style="left:${p[0]*100}%;top:${p[1]*100}%"><span>${p[2]}</span></button>`).join('')||'';$('hots').classList.remove('off')}
function doorView(id,e,T){const s=hold(id,'front',0,T);s.v=[lerp(.5,.72,e),lerp(.5,.5,e),lerp(1.05,2.1,e),0];return s}
function dloop(T){const v=view;if(!$('dcar').open||!v.c)return;requestAnimationFrame(dloop);if(document.hidden)return;const s=calm?0:T/1000,id=v.c.id;
  if(v.mv){const m=v.mv,A=dcam.load(id,m.to=='door'?'front':m.to);if(!A.ok){m.w??=T;if(T-m.w<6000)return}m.t0||=T;const D=calm?1:m.from=='door'||m.to=='door'?900:1500,t=cl((T-m.t0)/D);
    if(m.to=='door')dcam.draw(doorView(id,ease(t),s));else if(m.from=='door'){const e=1-ease(t);if(m.to=='front')dcam.draw(doorView(id,e,s));else{const[a,b,x]=move(id,'front',m.to,t,s,0);dcam.draw(a,b,x)}}
    else{const[a,b,x]=move(id,m.from,m.to,t,s,m.h);dcam.draw(a,b,x)}
    if(t>=1){v.mv=null;v.door=m.to=='door';v.k=v.door?'front':m.to;v.since=T;spots();const x=v.next;v.next=null;if(x)go(x,1)}}
  else if(v.door)dcam.draw(doorView(id,1,s));
  else{v.since??=T;const h=calm?0:v.h=ease(cl((T-v.since)/5200));dcam.draw(hold(id,v.k,h,s));
    if(v.auto&&T-v.since>(v.k=='front'&&!v.n?1500:2600)){const seq=['front','rear','inside','boot','wheel'].filter(k=>shotsOf(id).includes(k)),n=seq.indexOf(v.k);v.n=1;if(n<seq.length-1)go(seq[n+1]);else{v.auto=false;go('front')}}}}
function openCar(id){const c=by(id),d=$('dcar'),sh=shotsOf(id);BOT.car=c;if(dcv)dcv.remove();
  d.innerHTML=`<button class="x" aria-label="Schließen" data-x>×</button><div class="bigw"><div class="big" id="dbig"><div id="hots" class="hots off"></div></div><div id="hotx" class="glass" aria-live="polite"></div></div>
  <div id="thumbs"><button id="play">Film<br>abspielen</button>${sh.map(k=>`<button data-s="${k}"><img src="${srcOf(id,k)}" alt="" loading="lazy"><span>${LABEL[k]}</span></button>`).join('')}</div>
  <div class="dt"><div><h2>${c.name}</h2><p class="mut">${c.trim}, ${c.color}</p><div class="spec num">${[['Erstzulassung',c.ez],['Kilometer',nf(c.km)],['Leistung',c.ps+' PS'],['Antrieb',c.fuel],['Getriebe',c.gear],['HU bis',c.tuv],['Halter',c.own+'. Hand'],['Verbrauch',c.cons+' /100 km'],['CO₂-Klasse',c.co2],['0–100 km/h',c.acc],['Kofferraum',c.boot+' Liter'],c.range?['Reichweite',c.range+' km']:['Anhängelast',c.tow?nf(c.tow)+' kg':'keine']].map(r=>`<div>${r[0]}<b>${r[1]}</b></div>`).join('')}</div><h3 style="font-size:22px">Ausstattung</h3><ul class="eq">${c.eq.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="buy glass"><h2 class="mo">${c.name}</h2><div class="p num">${eur(c.price)}</div><p class="mut num">ab ${eur(mon(c))} im Monat, 20 % Anzahlung, 60 Monate</p>${c.res?'<p style="color:var(--sig)">Gerade reserviert</p>':''}<button class="btn pri" data-act="book">Probefahrt buchen</button><button class="btn" data-act="calc">Rate berechnen</button><button class="btn" data-askcar>Frage zu diesem Auto</button></div></div>`;
  if(!dcv){dcv=document.createElement('canvas');dcv.setAttribute('role','img');dcv.setAttribute('aria-label','Fahrzeugfoto');dcam=new Cam(dcv,1400)}$('dbig').prepend(dcv);
  const was=d.open;if(!d.open)d.showModal();d.scrollTop=0;view={c,k:'front',auto:!calm&&sh.includes('rear')};paint('front');spots();dcam.load(id,'front');sh.forEach((k,n)=>setTimeout(()=>{if(view.c==c&&d.open)dcam.load(id,k)},300+n*150));if(!was)requestAnimationFrame(dloop)}
$('dcar').addEventListener('click',e=>{const h=e.target.closest('.hot'),t=e.target.closest('[data-s]');if(h)go(h.dataset.h,1);else if(t)go(t.dataset.s,1);else if(e.target.closest('#play')&&!view.mv){view.n=1;view.auto=true;if(view.k=='front'&&!view.door)view.since=0;else go('front')}else if(e.target.closest('#dbig'))view.auto=false;if(!h&&!t&&e.target.closest('#dbig')&&!view.mv&&(view.k!='front'||view.door))go('front',1)});
for(const d of[$('dcar'),$('dinfo')])d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-x]'))d.close()});
// ---------- Finanzierung
// Rate berechnen: first brand, then only the cars of that brand
$('cb').innerHTML='<option value="">Marke wählen</option>'+brands.map(b=>`<option>${b}</option>`).join('');
function carsOf(make,id){$('cb').value=make;$('cc').innerHTML=make?CARS.filter(c=>c.make==make).map(c=>`<option value="${c.id}">${c.name} ${c.trim}, ${eur(c.price)}</option>`).join(''):'<option value="">Erst Marke wählen</option>';$('cc').disabled=!make;$('cc').value=id||$('cc').options[0].value}
const setCar=c=>carsOf(c.make,c.id);
$('cb').oninput=()=>{carsOf($('cb').value);calc()};
carsOf('');
function calc(){const c=by($('cc').value),m=+$('cm').value,idle=!c;$('cmv').textContent=m+' Monate';
  // Ohne Fahrzeug: alles steht auf 0, Knopf aus, roter Hinweis oben
  $('freq').disabled=idle;$('fhint').hidden=!idle;$('fin').classList.toggle('idle',idle);
  const price=idle?0:c.price,dp=price*$('cd').value/100,loan=price-dp,r=idle?0:rateOf(loan,m);
  $('cdv').textContent=eur(dp);$('cmv').textContent=m+' Monate';$('rate').textContent=eur(r);
  const f=Math.min(1,r/1200),pt=(a,q)=>[200+q*Math.cos(Math.PI*(1+a)),200+q*Math.sin(Math.PI*(1+a))].map(v=>v.toFixed(1)).join(' ');let s='';
  for(let i=0;i<=48;i++){const a=i/48,on=a<=f;s+=`<path d="M${pt(a,i%8?168:158)}L${pt(a,184)}" stroke="${on?'#8fe3ef':'#3b4c55'}" stroke-width="${i%8?2:3}"/>`}
  $('gsvg').innerHTML=s+`<path d="M${pt(f,138)}L${pt(f,192)}" stroke="#ff7a3d" stroke-width="4"/>`;
  $('fdl').innerHTML=[['Fahrzeugpreis',eur(price)],['Kreditbetrag',eur(loan)],['Effektiver Jahreszins',idle?'0,00 %':'6,49 %'],['Sollzins gebunden',idle?'0,00 %':(mi*1200).toFixed(2).replace('.',',')+' %'],['Gesamtbetrag aller Raten',eur(r*m)]].map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}
for(const i of['cc','cd','cm'])$(i).oninput=calc;calc();
$('freq').onclick=()=>{const c=by($('cc').value);BOT.car=c;callForm(`Finanzierung`,`${c.name}, Anzahlung ${$('cdv').textContent}, ${$('cmv').textContent}, Rate ${$('rate').textContent}`)};
// ---------- Formulare
let uid=0;
function days(){const o=[],d=new Date;d.setHours(12);while(o.length<5){d.setDate(d.getDate()+1);const md=d.getDate()+'.'+(d.getMonth()+1);if(d.getDay()&&!/^(1\.1|6\.1|1\.5|3\.10|1\.11|25\.12|26\.12)$/.test(md))o.push(new Date(d))}return o}
function bookForm(id,chat){const u='bk'+uid++,f=el('form','book glass');let day=null,time=null;
  f.innerHTML=`<div><label for="${u}b">Marke</label><select id="${u}b"><option value="">Marke wählen</option>${brands.map(b=>`<option>${b}</option>`).join('')}</select></div><div><label for="${u}c">Fahrzeug</label><select id="${u}c" disabled><option value="">Erst Marke wählen</option></select></div><div><label>Tag</label><div class="opts d"></div></div><div><label>Uhrzeit</label><div class="opts t"></div></div><div class="g2"><div><label for="${u}n">Name</label><input id="${u}n" required autocomplete="name"></div><div><label for="${u}p">Telefon</label><input id="${u}p" type="tel" required autocomplete="tel"></div></div><label class="chk" for="${u}k" style="margin:0"><input type="checkbox" id="${u}k" required><span>Meine Daten dürfen für diesen Termin genutzt werden.</span></label><button class="btn pri">Termin anfragen</button><p role="alert" style="color:var(--sig);font-size:15px" hidden></p>`;
  // Marke zuerst, danach nur Fahrzeuge dieser Marke
  const selB=f.querySelector('select'),selC=f.querySelectorAll('select')[1];
  const fillC=(make,val)=>{selC.innerHTML=make?CARS.filter(c=>c.make==make).map(c=>`<option value="${c.id}">${c.name}${c.res?' (reserviert)':''}</option>`).join(''):'<option value="">Erst Marke wählen</option>';selC.disabled=!make;selC.value=val||selC.options[0].value};
  selB.oninput=()=>fillC(selB.value);
  if(id){const c0=by(id);selB.value=c0.make;fillC(c0.make,id)}else fillC('');
  const D=days(),dw=f.querySelector('.d'),tw=f.querySelector('.t');
  const T=()=>{tw.replaceChildren(...(day?.getDay()==6?['9:30','11:00','12:30']:['9:30','11:30','14:00','16:30']).map(x=>{const b=el('button','num',x);b.type='button';b.setAttribute('aria-pressed',time==x);b.onclick=()=>{time=x;T()};return b}))};
  const Dw=()=>dw.replaceChildren(...D.map(x=>{const b=el('button','num',x.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}));b.type='button';b.setAttribute('aria-pressed',day==x);b.onclick=()=>{day=x;time=null;Dw();T()};return b}));Dw();T();
  f.onsubmit=e=>{e.preventDefault();const er=f.querySelector('[role=alert]');if(!selC.value){er.hidden=false;er.textContent='Bitte Marke und Fahrzeug wählen.';return}if(!day||!time){er.hidden=false;er.textContent='Bitte Tag und Uhrzeit wählen.';return}
    const c=by(selC.value),w=day.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});lead('Probefahrt',$(u+'n').value,$(u+'p').value,`${c.name}, ${w}, ${time} Uhr${chat?'. Kam über den Chat.':''}`);
    f.replaceWith(done('Anfrage ist da',`${c.name} am ${w} um ${time} Uhr. Wir bestätigen den Termin telefonisch.`))};return f}
$('cbook').append(bookForm('suvw'));
function callForm(kind,x,into){const u='cf'+uid++,f=el('form','book glass');f.innerHTML=`<h3 style="font-size:22px">${kind=='Rückruf'?'Wir rufen zurück':'Finanzierung anfragen'}</h3><p class="mut"></p><div class="g2"><div><label for="${u}n">Name</label><input id="${u}n" required autocomplete="name"></div><div><label for="${u}p">Telefon</label><input id="${u}p" type="tel" required autocomplete="tel"></div></div><button class="btn pri">Senden</button>`;f.querySelector('p').textContent=x;
  f.onsubmit=e=>{e.preventDefault();lead(kind,$(u+'n').value,$(u+'p').value,x);f.replaceWith(done('Danke, ist angekommen','Ein Verkäufer meldet sich während der Öffnungszeiten.'))};
  if(into)return f;info(f)}
function info(...n){const d=$('dinfo'),x=el('button','x','×');x.dataset.x='';x.setAttribute('aria-label','Schließen');const p=el('div','pad');p.append(...n);d.replaceChildren(x,p);if(!d.open)d.showModal();d.scrollTop=0}
// Ankauf: Marke, dann Modell; Telefon oder E-Mail, eins genügt
$('s1').innerHTML='<option value="">Marke auswählen …</option>'+brands.map(b=>`<option>${b}</option>`).join('')+'<option>Andere Marke</option>';
$('s1').oninput=()=>{const on=!!$('s1').value;$('s7').disabled=!on;$('s7').placeholder=on?'z. B. Kompakt 1.6 Diesel':'Bitte zuerst Marke wählen';if(!on)$('s7').value=''};
$('sell').onsubmit=e=>{e.preventDefault();const tel=$('s5').value.trim(),mail=$('s6').value.trim(),er=$('s-err'),more=$('s9').value.trim();if(!tel&&!mail){er.hidden=false;er.textContent='Bitte geben Sie mindestens Telefon oder E-Mail an.';return}er.hidden=true;lead('Ankauf',$('s4').value,tel||'–',`${$('s1').value} ${$('s7').value}, EZ ${$('s2').value}, ${$('s3').value} km, Preisvorstellung ${$('s8').value}${mail?', E-Mail '+mail:''}${more?'. '+more:''}`);$('sellbox').replaceChildren(done('Danke, ist angekommen','Wir melden uns mit einem Terminvorschlag für die Bewertung.'))};
const o=openInfo();$('open').textContent=o.txt;$('open').classList.toggle('on',o.on);
// ---------- Vorführung beim Scrollen: [Wert, Einheit, Text, Skalenende, Nachkommastellen]
const SHOW=[['gt',[[280,'PS','Leistung',350],[5.6,'s','0 auf 100 km/h',10,1],[22600,'km','Laufleistung',100000]]],['suvg',[[2500,'kg','Anhängelast',3000],[200,'PS','mit Allradantrieb',350],[620,'l','Kofferraum',800]]],['ev',[[510,'km','Reichweite',600],[299,'PS','Leistung',350],[96,'%','Batteriezustand',100]]],['van',[[7,'Sitze','Platz für alle',8],[690,'l','Kofferraum',800],[2000,'kg','Anhängelast',3000]]]];
const sec=$('show'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,N=SHOW.length;let cur=-1;
$('cars').innerHTML='<canvas role="img" aria-label="Kamerafahrt um die Fahrzeuge"></canvas><div id="scan"></div>';
$('snav').innerHTML=SHOW.map(([i],n)=>`<button data-n="${n}">${by(i).model}</button>`).join('');
const film=new Cam($('cars').firstChild,Math.min(1500,Math.max(900,Math.round($('cars').offsetWidth*Math.min(devicePixelRatio||1,1.6)))));
let S=-1,subs='';const target=()=>{const r=sec.getBoundingClientRect(),h=r.height-$('pin').offsetHeight;return cl(-r.top/h)*N*.9999};
const line=(c,k)=>k=='front'?`${c.trim}, EZ ${c.ez}, ${nf(c.km)} km`:k=='rear'?`${c.own}. Hand, HU bis ${c.tuv}`:k=='inside'?c.eq.filter(x=>/sitz|leder|carplay|navi|klima|kamera|head-up|panorama/i.test(x)).slice(0,2).join(', '):`Kofferraum ${c.boot} Liter`;
let lastY=-1,lastT=0,dir=1;addEventListener('scroll',()=>{if(scrollY!=lastY){dir=scrollY>lastY?1:-1;lastY=scrollY;lastT=performance.now()}},{passive:true});
// Bleibt jemand mitten in einer Fahrt stehen, läuft sie zu Ende
function rest(x){if(performance.now()-lastT<170)return x;const i=Math.min(N-1,Math.floor(x)),f=x-i,last=i==N-1,span=last?1:.88,q=['front','rear','inside','boot'].filter(k=>shotsOf(SHOW[i][0]).includes(k)).length;if(f>=span)return dir>0?i+1.004:i+span-.01;
  const u=f/span*q,n=Math.min(q-1,Math.floor(u)),h=u-n;return n<q-1&&h>.6?i+(dir>0?n+1.03:n+.55)/q*span:x}
function frame(T){const to=still?target():rest(target());S=S<0||still||Math.abs(to-S)>.9?to:S+Math.max(-.02,Math.min(.02,(to-S)*.13));if(Math.abs(to-S)<.0004)S=to;
  const i=Math.min(N-1,Math.floor(S)),f=S-i,id=SHOW[i][0],av=shotsOf(id),seq=['front','rear','inside','boot'].filter(k=>av.includes(k)),last=i==N-1,span=last?1:.88,tt=still?0:T/1000;
  let w=-1,shot,k=i;
  if(f>=span){w=ease((f-span)/(1-span));shot=seq[seq.length-1];const nx=SHOW[i+1][0];film.draw(hold(id,shot,1,tt),hold(nx,'front',0,tt),0,still?(w>.5?1:0):w);if(w>.5){k=i+1;shot='front'}}
  else{const u=f/span*seq.length,n=Math.min(seq.length-1,Math.floor(u)),h=u-n,mv=n<seq.length-1?.6:1;
    if(h<mv||still){shot=seq[n];film.draw(hold(id,shot,cl(h/mv),tt));}
    else{const t=(h-mv)/(1-mv),[A,B,m]=move(id,seq[n],seq[n+1],t,tt);film.draw(A,B,m);shot=t>.6?seq[n+1]:seq[n]}
    if(n<seq.length-1)film.load(id,seq[n+1]);else if(!last)film.load(SHOW[i+1][0],'front')}
  $('scan').style.left=w*100+'%';$('scan').style.opacity=w>0&&w<1&&!still?1:0;
  const c=by(SHOW[k][0]);if(k!=cur){cur=k;$('sname').textContent=c.name;$('sprice').textContent=eur(c.price);$('srate').textContent=`ab ${eur(mon(c))} / Monat`;
    $('stats').innerHTML=SHOW[k][1].map(x=>`<div><b></b>${x[2]}<i></i></div>`).join('');document.querySelectorAll('#snav button').forEach((b,n)=>b.setAttribute('aria-current',n==k))}
  const L=line(c,shot);if(L!=subs)$('ssub').textContent=subs=L;
  const up=still||k==0?1:ease(cl((S-(k-.06))/.13));
  [...$('stats').children].forEach((d,n)=>{const x=SHOW[k][1][n],v=x[0]*up;d.firstChild.textContent=(x[4]?v.toFixed(x[4]).replace('.',','):nf(v))+' '+x[1];d.lastChild.style.setProperty('--f',100*v/x[3]+'%')})}
let seen=false,raf=0;const loop=T=>{raf=0;if(!$('dcar').open)frame(T);if(seen&&!document.hidden)raf=requestAnimationFrame(loop)};
const showIO=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!raf)raf=requestAnimationFrame(loop)},{rootMargin:'40% 0px'});showIO.observe(sec);document.addEventListener('visibilitychange',()=>{if(seen&&!document.hidden&&!raf)raf=requestAnimationFrame(loop)});
film.load('gt','front').p.then(()=>frame(0));frame(0);
$('snav').onclick=e=>{const b=e.target.closest('button');if(b)scrollTo({top:sec.offsetTop+(+b.dataset.n+.03)/N*(sec.offsetHeight-$('pin').offsetHeight),behavior:still?'auto':'smooth'})};
$('sbook').onclick=()=>{BOT.car=by(SHOW[cur][0]);$('cbook').replaceChildren(bookForm(BOT.car.id));$('kontakt').scrollIntoView()};$('sopen').onclick=()=>openCar(SHOW[cur][0]);
// ---------- Händleransicht, Einstellungen
function dealer(){const h=el('h2','','Eingegangene Anfragen'),k=el('div','kpi num'),l=el('div');h.style.fontSize='32px';
  const n=leads.filter(x=>x.s).length;k.innerHTML=`<div><b>${leads.length}</b>Anfragen</div><div><b>${n}</b>offen</div><div><b>${leads.filter(x=>x.k=='Probefahrt').length}</b>Probefahrten</div>`;
  leads.forEach(x=>{const r=el('div','lead');r.append(el('b','',`${x.k}: ${x.n}`),el('span',x.s?'new':'mut',x.s?'Neu':'Erledigt'),el('p','',`${x.x} ${x.at}. Telefon ${x.c}`));if(x.s){const b=el('button','btn','Als erledigt markieren');b.onclick=()=>{x.s=0;store('leads',leads);dealer()};r.append(b)}l.append(r)});
  info(h,el('p','mut','So sieht der Händler, was über Website und Chat hereinkommt. Senden Sie eine Testanfrage, sie erscheint hier.'),k,l)}
$('opdeal').onclick=dealer;
$('opset').onclick=()=>{const f=el('form','book');f.style.padding='0';f.innerHTML=`<h2 style="font-size:32px">Demo anpassen</h2><p class="mut">Name und Kontakt für das nächste Gespräch. Gilt nur auf diesem Gerät.</p>${[['name','Name des Autohauses'],['addr','Adresse'],['tel','Telefon']].map(x=>`<div><label for="st-${x[0]}">${x[1]}</label><input id="st-${x[0]}" required maxlength="60"></div>`).join('')}<button class="btn pri">Übernehmen</button><button class="btn" type="button" id="strst">Demo zurücksetzen</button>`;const ph=el("div","book");ph.style.cssText="padding:26px 0 0;margin-top:26px;border-top:1px solid var(--line)";ph.innerHTML=`<h3 style="font-size:24px">Eigene Fotos einsetzen</h3><p class="mut">Querformat sieht am besten aus. Die Fotos bleiben auf diesem Gerät, bis Sie die Seite neu laden.</p><div><label for="phc">Fahrzeug</label><select id="phc">${CARS.map(c=>`<option value="${c.id}">${c.name}</option>`).join("")}</select></div><div class="g2">${Object.entries(LABEL).map(([k,l])=>`<div><label for="ph-${k}">${l}</label><input type="file" accept="image/*" id="ph-${k}" data-k="${k}"></div>`).join("")}</div><p id="phm" role="status"></p><button class="btn pri" type="button" id="phs">Auto ansehen</button>`;info(f,ph);$("phc").value="gt";ph.onchange=async e=>{const k=e.target.dataset.k,x=e.target.files?.[0];if(!k||!x)return;const id=$("phc").value;try{await ownPhoto(id,k,x);if(k=="front")by(id).img=OWN[id].front;draw();$("phm").textContent=`${LABEL[k]} ist eingesetzt.`}catch{$("phm").textContent="Dieses Foto konnte nicht gelesen werden. Bitte als JPG oder PNG versuchen."}};$("phs").onclick=()=>{const id=$("phc").value;$("dinfo").close();openCar(id)};for(const k of['name','addr','tel'])$('st-'+k).value=SHOP[k];
  f.onsubmit=e=>{e.preventDefault();for(const k of['name','addr','tel'])SHOP[k]=$('st-'+k).value.trim();store('shop',{...SHOP});shop();$('dinfo').close();scrollTo(0,0)};
  $('strst').onclick=()=>{try{localStorage.removeItem('ah-shop');localStorage.removeItem('ah-leads')}catch{}location.reload()}};
document.querySelectorAll('[data-legal]').forEach(b=>b.onclick=()=>{const h=el('h2','',b.dataset.legal);h.style.fontSize='32px';const p=el('p','mut','In der echten Website stehen hier die Angaben des Autohauses. Diese Seite ist eine Demo.');p.style.marginTop='12px';info(h,p)});
// ---------- Chat
const log=$('log'),down=()=>log.scrollTop=log.scrollHeight;
function say(t,w='b'){const m=el('div','m '+w,t);log.append(m);BOT.hist.push({von:w=='b'?'assistent':'kunde',text:t});down();return m}
const ACT={book:['Probefahrt buchen',()=>log.append(bookForm(BOT.car?.id,1))],calc:['Rate berechnen',()=>{if(BOT.car)setCar(BOT.car);calc();closeAll();$('finanzierung').scrollIntoView()}],sell:['Auto anbieten',()=>{closeAll();$('ankauf').scrollIntoView()}],call:['Rückruf anfordern',()=>log.append(callForm('Rückruf',BOT.car?`Es geht um den ${BOT.car.name}.`:'Es geht um eine Frage aus dem Chat.',1))],stock:['Bestand ansehen',()=>{closeAll();$('fahrzeuge').scrollIntoView()}]};
function closeAll(){for(const d of[$('dcar'),$('dinfo')])if(d.open)d.close();if(innerWidth<900)toggle(false)}
function reply(r){say(r.t);(r.cars||[]).forEach(c=>{const b=el('button','mc');b.dataset.car=c.id;b.innerHTML=`<img src="${c.img}" alt=""><span><b>${c.name}</b><span class="num">${eur(c.price)}, ${nf(c.km)} km</span><span>${c.fuel}, ${c.gear}${c.res?', reserviert':''}</span></span>`;log.append(b)});
  if(r.act?.length){const a=el('div','acts');r.act.forEach(k=>{const b=el('button','',ACT[k][0]);b.onclick=()=>{a.remove();ACT[k][1]();down()};a.append(b)});log.append(a)}down()}
let busy=false;
async function ask(t){t=t.trim().slice(0,400);if(!t||busy)return;busy=true;say(t,'u');const d=el('div','m b dots');d.innerHTML='<i></i><i></i><i></i>';log.append(d);down();const r=await Promise.all([answer(t),new Promise(r=>setTimeout(r,550))]);d.remove();reply(r[0]);busy=false}
$('ask').onsubmit=e=>{e.preventDefault();const v=$('q').value;if(!busy){$('q').value='';ask(v)}};
$('sug').innerHTML=['Kombi bis 20.000 €','Bis 300 € im Monat','Was ist letzter Preis?','Nehmen Sie mein Auto in Zahlung?','Wann haben Sie offen?'].map(s=>`<button type="button">${s}</button>`).join('');$('sug').onclick=e=>{if(e.target.tagName=='BUTTON')ask(e.target.textContent)};
let top=true;const vis=new Set,fabIO=new IntersectionObserver(E=>{E.forEach(e=>vis[e.isIntersecting?'add':'delete'](e.target));top=vis.size>0;$('fab').style.display=top||$('chat').classList.contains('on')?'none':''});fabIO.observe($('start'));fabIO.observe($('show'));
function toggle(on){$('chat').classList.toggle('on',on);$('fab').style.display=on||top?'none':'';if(on){if(!log.children.length)say('Hallo! Ich kenne alle Autos hier im Bestand. Was suchen Sie?');if(innerWidth>700)$('q').focus();down()}}
$('cx').onclick=()=>toggle(false);
addEventListener('keydown',e=>{if(e.key=='Escape')toggle(false)});
document.addEventListener('click',e=>{const c=e.target.closest('[data-car]');if(c){if(innerWidth<900)toggle(false);return openCar(c.dataset.car)}
  if(e.target.closest('[data-chat]'))return toggle(true);
  if(e.target.closest('[data-askcar]')){$('dcar').close();toggle(true);return say(`Was möchten Sie zum ${BOT.car.name} wissen? Zum Beispiel Zustand, Rate oder Ausstattung.`)}
  const a=e.target.closest('.buy [data-act]');if(a){$('dcar').close();if(a.dataset.act=='calc'){setCar(BOT.car);calc();$('finanzierung').scrollIntoView()}else{$('cbook').replaceChildren(bookForm(BOT.car.id));$('kontakt').scrollIntoView()}}});
}
