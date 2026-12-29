// Assistent: feste Antworten aus dem Bestand
const BOT={car:null,list:[],hist:[]};
const by=id=>CARS.find(c=>c.id==id),has=(t,r)=>r.test(t);
const BODY=[[/kombi|passat|octavia|superb|astra|focus turnier|variant|caravan|touring|avant/,['Kombi']],[/suv|gelände|tiguan|tucson|kuga|qashqai|x[1357]\b|q[357]\b|gl[abc]\b|kodiaq|sportage/,['SUV']],[/kleinwagen|kleines auto|stadtauto|polo|corsa|fiesta|clio|twingo|smart|fahranfänger|anfänger|erstes auto|führerschein neu/,['Kleinwagen']],[/kompakt|golf|a3\b|1er|focus|leon|ceed|i30/,['Kompakt']],[/limousine|a4\b|a6\b|3er|5er|c-klasse|e-klasse/,['Limousine']],[/\bvan\b|bus\b|siebensitzer|7.?sitz|sieben sitz|touran|sharan|vito|caddy|zafira/,['Van']],[/famili|kinder|kinderwagen|hund/,['Kombi','Van','SUV']]];
const OTHER=/passat|octavia|superb|astra|focus|tiguan|tucson|kuga|qashqai|x[1357]\b|q[357]\b|gl[abc]\b|kodiaq|sportage|polo|corsa|fiesta|clio|twingo|smart|golf|a[1346]\b|[135]er\b|leon|ceed|i30|c-klasse|e-klasse|touran|sharan|vito|caddy|zafira|tesla|model [3y]/;
const FEAT=[[/anhänger|ahk|wohnwagen/,c=>c.eq.includes('Anhängerkupplung'),'Anhängerkupplung'],[/kamera/,c=>c.eq.some(e=>/kamera/i.test(e)),'Kamera'],[/sitzheizung/,c=>c.eq.some(e=>/Sitzheizung/.test(e)),'Sitzheizung'],[/carplay|android auto/,c=>c.eq.some(e=>/CarPlay/.test(e)),'CarPlay und Android Auto'],[/leder/,c=>c.eq.includes('Ledersitze'),'Ledersitze'],[/navi/,c=>c.eq.includes('Navigation'),'Navigation'],[/allrad|4x4/,c=>c.eq.includes('Allradantrieb'),'Allradantrieb'],[/panorama|schiebedach/,c=>c.eq.includes('Panoramadach'),'Panoramadach'],[/standheizung/,c=>c.eq.includes('Standheizung'),'Standheizung']];
const num=s=>{let m=s.match(/(\d{1,3})[.\s](\d{3})\b|(\d{1,3})(?:,\d)?\s*(?:k\b|tsd|tausend)|(\d{3,6})/);return m?(m[1]?+(m[1]+m[2]):m[3]?m[3]*1000:+m[4]):null};
function facts(c){return `${c.name} ${c.trim}, Erstzulassung ${c.ez}, ${nf(c.km)} km, ${c.ps} PS, ${c.fuel}, ${c.gear}. Preis ${eur(c.price)}, HU bis ${c.tuv}.`}
function openInfo(){const d=new Date,w=d.getDay(),h=d.getHours()+d.getMinutes()/60,md=`${d.getDate()}.${d.getMonth()+1}`,hol=/^(1\.1|6\.1|1\.5|3\.10|1\.11|25\.12|26\.12)$/.test(md),end=w==6?14:18,on=!hol&&w&&h>=9&&h<end;return{on,txt:on?`Jetzt geöffnet bis ${end} Uhr`:'Gerade geschlossen'}}
// liefert {t:Text, cars?:[], act?:[]} oder null, wenn die Frage frei beantwortet werden soll
function local(raw){
  const t=' '+raw.toLowerCase().replace(/[?!]/g,' ')+' ';
  if(/\b(the|have|what|how|you|do|is there|can i|araba|var mı|merhaba|машин|есть|kya|hai|gaari|aap)\b/.test(t)&&!/\b(ist|haben|sie|ich|der|die|das)\b/.test(t))return null;
  // genanntes Auto
  let c=null;const nm=[['gt',/n3 sport|orange/],['kombi',/n3 tourer|tourer/],['hatch',/\bn3\b/],['limo',/\bn5\b/],['van',/\bn7\b/],['suvw',/\bt4\b/],['suvg',/\bt6\b/],['ev',/\be2\b|veyra/],['city',/luma/]];
  for(const[i,r]of nm)if(r.test(t)){c=by(i);break}
  const ord=[/erste[nrs]?\b/,/zweite[nrs]?\b/,/dritte[nrs]?\b/].findIndex(r=>r.test(t));if(!c&&ord>=0&&BOT.list[ord]&&!/erstes auto/.test(t))c=BOT.list[ord];
  const named=!!c;if(c)BOT.car=c;else c=BOT.car;
  const mBud=t.match(/(\d{2,3})\s*(?:€|euro)?\s*(?:im monat|monatlich|mtl|pro monat|\/monat)/),mon1=mBud?+mBud[1]:null;
  const hasKm=/\d[\d.\s]*\s*(?:km|kilometer)/.test(t);
  // feste Themen
  if(has(t,/probefahr|testfahr|termin|vorbeikommen|besichtig/))return{t:c?`Gern. Wann möchten Sie den ${c.name} fahren?`:'Gern. Welches Auto möchten Sie fahren, und wann?',act:['book']};
  if(has(t,/letzte[rn]? preis|verhandel|rabatt|nachlass|billiger|handeln|festpreis|preis.*(machen|runter)/)){const o=num(t);if(c)return{t:`Der ${c.name} kostet ${eur(c.price)}. Über den Preis entscheidet der Verkäufer persönlich. ${o&&o>2000?`Ihr Angebot von ${eur(o)} gebe ich weiter, wenn`:'Ich gebe Ihr Angebot weiter, wenn'} Sie einen Termin wählen oder Ihre Nummer dalassen.`,act:['book','call']};return{t:'Über Preise entscheidet der Verkäufer persönlich. Um welches Auto geht es?',act:['stock']}}
  if(has(t,/inzahlung|in zahlung|mein auto verkauf|auto verkaufen|ankauf|altes auto|kaufen sie/))return{t:'Ja, wir kaufen Ihr Auto oder verrechnen es mit dem neuen. Für den Anfang brauche ich Marke, Kilometer und Erstzulassung.',act:['sell']};
  if(has(t,/geöffnet|öffnungszeit|offen|wann.*(auf|zu)\b|uhrzeit|samstag|sonntag|feiertag|silvester/)){const o=openInfo();return{t:`Montag bis Freitag 9–18 Uhr, Samstag 9–14 Uhr. Sonntag und an Feiertagen ist zu. ${o.txt}.`,act:['book']}}
  if(has(t,/adresse|wo (sind|seid|ist|finde)|anfahrt|standort|parken/))return{t:`Sie finden uns hier: ${SHOP.addr}.`,act:['book']};
  if(has(t,/anrufen|telefon|mensch|mitarbeiter|berater|whatsapp|rückruf|chef/))return{t:`Sie erreichen uns unter ${SHOP.tel}, auch per WhatsApp. Oder Sie lassen Ihre Nummer da, dann rufen wir zurück.`,act:['call']};
  if(has(t,/garantie|gewährleist/))return{t:'Jedes Auto bekommt 12 Monate Gebrauchtwagengarantie. Die gesetzliche Gewährleistung gilt zusätzlich.'};
  if(has(t,/zulass|anmeld|kennzeichen/))return{t:'Die Zulassung übernehmen wir auf Wunsch. Sie brauchen Ausweis, eVB-Nummer der Versicherung und SEPA-Mandat für die Kfz-Steuer.'};
  if(has(t,/reservier/))return{t:`${c?`Den ${c.name} können wir`:'Ein Auto können wir'} nach einem kurzen Gespräch für Sie zurücklegen. Lassen Sie Ihre Nummer da, dann meldet sich ein Verkäufer.`,act:['call']};
  if(has(t,/liefer|bringen sie/))return{t:'Eine Lieferung ist nach Absprache möglich. Der Preis hängt von der Entfernung ab, das klärt der Verkäufer mit Ihnen.',act:['call']};
  // Auto im Gespräch
  const neu=BODY.some(b=>b[0].test(t))||has(t,/haben sie|suche|zeig|gibt es|welche (autos|fahrzeuge|wagen|modelle)|bis \d|unter \d|elektro|e-auto|hybrid|diesel|benzin/);
  const q=c&&(named||!neu);
  if(q){
    if(has(t,/finanz|rate|monat|anzahl/))return{t:`Für den ${c.name} sind es etwa ${eur(mon(c))} im Monat, bei 20 % Anzahlung und 60 Monaten (${String(RATE).replace('.',',')} % effektiver Jahreszins). Das ist ein Rechenbeispiel.`,act:['calc','book']};
    if(has(t,/unfall|schaden|mängel|kratzer|zustand|delle/))return{t:`Zum ${c.name} ist vermerkt: ${c.hot.door}. Ob es einen Unfall gab, bestätigt Ihnen der Verkäufer schriftlich.`,act:['book']};
    if(has(t,/tüv|\bhu\b|hauptunter/))return{t:`Der ${c.name} hat HU bis ${c.tuv}.`};
    if(has(t,/verbrauch|sparsam|co2|liter/))return{t:`Der ${c.name} braucht kombiniert ${c.cons} auf 100 km. CO₂-Klasse ${c.co2}.`};
    if(has(t,/reichweite|akku|batterie|laden/))return c.range?{t:`Der ${c.name} schafft laut Datenblatt ${c.range} km. Die Batterie hat laut Zertifikat noch 96 % ihrer Kapazität, geladen wird mit bis zu 170 kW.`}:{t:`Der ${c.name} fährt mit ${c.fuel}. Rein elektrisch haben wir den Veyra E2.`,cars:[by('ev')]};
    if(has(t,/kofferraum|platz|liter ladung/))return{t:`Der Kofferraum fasst ${c.boot} Liter, dazu gibt es ${c.seats} Sitze.`};
    if(has(t,/anhäng|zieh|ahk|wohnwagen/))return{t:c.tow&&c.eq.includes('Anhängerkupplung')?`Ja, mit Anhängerkupplung. Er zieht bis ${nf(c.tow)} kg.`:`Der ${c.name} hat keine Anhängerkupplung.`,cars:c.eq.includes('Anhängerkupplung')?null:CARS.filter(x=>x.eq.includes('Anhängerkupplung'))};
    if(has(t,/vorbesitz|\bhand\b|halter/))return{t:`Der ${c.name} kommt aus ${c.own}. Hand.`};
    if(has(t,/reifen|räder|felgen/))return{t:c.hot.wheel+'.'};
    const f=FEAT.find(f=>f[0].test(t));if(f)return{t:f[1](c)?`Ja, ${f[2]} ist beim ${c.name} dabei.`:`Nein, der ${c.name} hat keine ${f[2]}.`.replace('keine Panoramadach','kein Panoramadach').replace('keine Allradantrieb','keinen Allradantrieb').replace('keine CarPlay','kein CarPlay')};
    if(has(t,/ausstatt|extras|was hat/))return{t:`Der ${c.name} hat unter anderem: ${c.eq.join(', ')}.`,act:['book']};
    if(has(t,/noch da|verfügbar|verkauft|noch zu haben|aktuell/))return{t:c.res?`Der ${c.name} ist gerade reserviert. Ich kann Sie vormerken, falls er frei wird.`:`Ja, der ${c.name} ist noch da. Möchten Sie ihn Probe fahren?`,act:c.res?['call']:['book']};
    if(has(t,/kilometer|\bkm\b|gelaufen/)&&!hasKm)return{t:`Der ${c.name} hat ${nf(c.km)} km.`};
    if(has(t,/preis|kostet|teuer/))return{t:`Der ${c.name} kostet ${eur(c.price)}. Finanziert sind das etwa ${eur(mon(c))} im Monat.`,act:['calc','book']};
    if(named)return{t:facts(c)+(c.res?' Er ist gerade reserviert.':''),cars:[c],act:['book']}
  }
  // Suche
  let L=[...CARS],why=[],any=false;const w=(f,s)=>{L=L.filter(f);why.push(s);any=true};
  const hit=BODY.find(b=>b[0].test(t)),other=t.match(OTHER);
  if(/tesla|model [3y]/.test(t))w(x=>x.fuel=='Elektro','Elektro');
  if(hit)w(x=>hit[1].includes(x.body),hit[1].length>1?'für die Familie':hit[1][0]);
  if(has(t,/elektro|e-auto|stromer/))w(x=>x.fuel=='Elektro','Elektro');else if(has(t,/hybrid/))w(x=>x.fuel=='Hybrid','Hybrid');else if(has(t,/diesel/))w(x=>x.fuel=='Diesel','Diesel');else if(has(t,/benzin/))w(x=>x.fuel=='Benzin','Benzin');
  if(has(t,/automatik/))w(x=>x.gear=='Automatik','Automatik');else if(has(t,/schalt|manuell/))w(x=>x.gear=='Schaltung','Schaltung');
  for(const f of FEAT)if(f[0].test(t))w(f[1],f[2]);
  if(mon1)w(x=>mon(x)<=mon1,`bis ${mon1} € im Monat`);
  else{const km=t.match(/([\d.\s]*\d(?:\s*(?:k|tsd|tausend))?)\s*(?:km|kilometer)/);if(km){const k=num(km[1]+' ');if(k)w(x=>x.km<=k,`bis ${nf(k)} km`)}
    const p=num(km?t.replace(km[0],' '):t);if(p&&p>=2000)w(x=>x.price<=p,`bis ${eur(p)}`)}
  const sup=has(t,/günstig|billig/)?['price',1,'am günstigsten']:has(t,/wenig(st)?e? (km|kilometer)/)?['km',1,'mit den wenigsten Kilometern']:has(t,/schnell|stärkst|sportlich/)?['ps',-1,'am stärksten']:has(t,/neu(e)?st/)?['y',-1,'am neuesten']:null;
  if(sup){L.sort((a,b)=>(a[sup[0]]-b[sup[0]])*sup[1]);if(L[0]){BOT.car=L[0];BOT.list=L.slice(0,3);return{t:`${any?'Passend dazu ist':'Bei uns ist'} der ${L[0].name} ${sup[2]}: ${facts(L[0])}`,cars:L.slice(0,2),act:['book']}}}
  if(any){
    if(L.length){L.sort((a,b)=>a.price-b.price);BOT.list=L.slice(0,3);BOT.car=L.length==1?L[0]:null;const pre=other&&!/tesla|model/.test(other[0])?`Genau dieses Modell haben wir gerade nicht. Aus derselben Klasse ${L.length>1?'passen diese':'passt dieses Auto'}:`:L.length>1?`Dazu passen ${L.length} Autos${L.length>3?', hier die drei günstigsten':''}:`:'Dazu passt ein Auto:';return{t:pre,cars:BOT.list,act:L.length==1?['book']:null}}
    const alt=(hit?CARS.filter(x=>hit[1].includes(x.body)):CARS).slice().sort((a,b)=>a.price-b.price).slice(0,2);BOT.list=alt;return{t:`Mit allen Wünschen zusammen (${why.join(', ')}) habe ich gerade nichts. Am nächsten kommt:`,cars:alt,act:['call']}
  }
  if(has(t,/finanz|\brate|kredit|leasing/))return{t:`Wir finanzieren alle Autos im Bestand, von 24 bis 84 Monaten. Wie hoch darf die Rate im Monat sein? Schreiben Sie zum Beispiel „bis 300 € im Monat“.`,act:['calc']};
  if(has(t,/^\s*(hallo|hi|hey|guten|servus|grüß|moin|salam)/)&&t.length<40)return{t:'Hallo! Suchen Sie ein bestimmtes Auto, oder darf ich etwas vorschlagen?'};
  if(has(t,/danke|super|perfekt|alles klar/)&&t.length<40)return{t:'Gern. Wenn noch etwas ist, schreiben Sie einfach.'};
  if(has(t,/tschüs|ciao|wiedersehen/))return{t:'Auf Wiedersehen und gute Fahrt!'};
  return null
}
async function answer(raw){
  const l=local(raw);if(l)return l;
  if(/\b(the|have|what|how|you|do|is|can)\b/i.test(raw)&&!/\b(ist|haben|sie|ich|der|die|das)\b/i.test(raw))return{t:'I will pass your question to our sales team. Leave your number and we will call you back.',act:['call','stock']};
  return{t:'Das kann ich nicht sicher beantworten. Ein Verkäufer hilft Ihnen gern weiter, lassen Sie einfach Ihre Nummer da.',act:['call','stock']}
}
