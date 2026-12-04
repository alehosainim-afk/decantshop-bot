"use strict";
// AUTOMATISCH AUS index.html ERZEUGT (Regeln des Website-Chats). Nicht von Hand ändern.
module.exports=function makeEngine(env){
env=env||{};
const cart=[];const calc=()=>({sub:0,ship:0,tot:0});const setTimeout=()=>{};const window={};
const PRICES={me:{2:2,3:3,5:4,10:8},de:{2:4,3:6,5:8,10:14},ni:{2:6,3:8,5:12,10:20}};
const AVAIL={2:false,3:true,5:false,10:false};
const SIZES=[2,3,5,10], DEF=3;
const CATS={me:"Middle Eastern",de:"Designer",ni:"Niche"};
const SHIP=3.99, FREE_FROM=20;            // Versand pauschal / kostenlos ab
const SHOP=Object.assign({name:"Chroto Frags",email:"dem Besitzer im Ticket",region:"Deutschland",delivery:"wird im Ticket besprochen"},env.shop||{});
const P=[
{id:1,cat:"me",brand:"Rasasi",name:"Hawas Ice",top:"Apfel, Zitrone, Bergamotte, Sternanis",heart:"Pflaume, Orangenblüte, Kardamom",base:"Amber, Moos, Moschus, Treibholz",mood:["frisch","fruchtig"],time:"Tag",season:"Frühling · Sommer",use:"Büro, Sport, warme Tage",img:""},
{id:2,cat:"me",brand:"Lattafa",name:"Khamrah Qahwa",top:"Zimt, Kardamom, Ingwer",heart:"Praline, kandierte Früchte, weiße Blüten",base:"Vanille, Kaffee, Tonka, Benzoe, Moschus",mood:["süß","würzig"],time:"Abend",season:"Herbst · Winter",use:"Kalte Abende, Date, gemütliche Tage",img:""},
{id:3,cat:"me",brand:"Lattafa",name:"Opulent Dubai",top:"Mango, Grapefruit, Zitrone, Ingwer",heart:"Jasmin, Zedernholz, Veilchen",base:"Ambra, Eichenmoos, Benzoe, Hölzer",mood:["frisch","fruchtig"],time:"Tag",season:"Frühling · Sommer",use:"Warme Tage, Freizeit",img:""},
{id:4,cat:"ni",brand:"Parfums de Marly",name:"Oajan",top:"Honig, Zimt, Osmanthus",heart:"Amber, Labdanum, Benzoe",base:"Vanille, Tonka, Patchouli, Davana",mood:["süß","würzig"],time:"Abend",season:"Herbst · Winter",use:"Winter, besondere Anlässe",img:""},
{id:5,cat:"me",brand:"French Avenue",name:"Liquid Brun",top:"Zimt, Orangenblüte, Kardamom, Bergamotte",heart:"Bourbon-Vanille, Elemi",base:"Praline, Ambroxan, Moschus, Guajakholz",mood:["süß","würzig"],time:"Abend",season:"Herbst · Winter",use:"Kalte Abende, Ausgehen",img:""},
{id:6,cat:"me",brand:"French Avenue",name:"Aether Extrait",top:"Grüner Apfel, Bergamotte, Mandarine",heart:"Petitgrain, Cashmeran, Zeder, Veilchen",base:"Eichenmoos, Moschus, Amberholz",mood:["frisch","fruchtig"],time:"Tag",season:"Frühling · Sommer",use:"Alltag, Büro",img:""},
{id:7,cat:"me",brand:"Rayhaan",name:"Crimson",top:"Zimt, Kardamom, rosa Pfeffer",heart:"Patchouli, Heliotrop",base:"Benzoe, Vanille, Tonka",mood:["würzig","süß"],time:"Abend",season:"Herbst · Winter",use:"Abende, kühles Wetter",img:""},
{id:8,cat:"de",brand:"Valentino",name:"Uomo Born in Roma Coral Fantasy",top:"Roter Apfel, Kardamom",heart:"Salbei, Geranie",base:"Tabak, Patchouli, Vetiver",mood:["fruchtig","würzig"],time:"Abend",season:"Herbst · Frühling",use:"Ausgehen, Abende",img:""}];
const FILL={1:"hell",2:"dunkel",3:"hell",4:"dunkel",5:"echt",6:"hell",7:"dunkel",8:"hell"};
const LIKE={3:"God of Fire von Stéphane Humbert Lucas, nur ohne Oud",6:"Greenley von Parfums de Marly",5:"Althaïr von Parfums de Marly",7:"Centaurus von Creed"};
const OWN={1:1,2:1};
const eur=n=>n.toFixed(2).replace(".",",")+" €",pr=(p,s)=>(env.price?env.price(p,s):PRICES[p.cat][s]);
const full=p=>p.brand+" "+p.name;
const PL=p=>SIZES.filter(s=>AVAIL[s]).map(s=>s+" ml "+eur(pr(p,s))).join(" · ");
const N=s=>s.toLowerCase().replace(/ß/g,"ss").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9€\s]/g," ").replace(/\s+/g," ").trim();
const lev=(a,b)=>{const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]==b[j-1]?0:1));p=t}}return m[b.length]};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const AL={1:["hawas","hawas ice"],2:["khamrah","qahwa","khamra","kamrah"],3:["opulent","opulent dubai"],4:["oajan","marly","pdm","parfums de marly"],5:["liquid brun","liquid","brun"],6:["aether","aeter","extrait"],7:["crimson","rayhaan crimson"],8:["coral","coral fantasy","valentino","born in roma","roma","fantasy"]};
const BR=["rasasi","lattafa","french avenue","rayhaan","valentino","parfums de marly"];
const BLOB={};P.forEach(p=>BLOB[p.id]=N([p.top,p.heart,p.base].join(" ")));
const STOP=new Set("parfum duft dufte gerne haben welche welcher welches passt suche gibt etwas bitte meinen nicht hallo danke mochte wurde mehr sollte kannst kostet preis preise fragen frage woher damit dafur sodass viele wenig alles aber doch eher lieber meist immer wirklich eigentlich einfach vielleicht ungefahr ablauf besser unterschied abend abends tagsuber euro".split(" "));
const ctx={prod:null,list:[],shown:[],pf:{m:[],notes:[]}};
const catTxt=p=>CATS[p.cat];
const likeTxt=p=>p.cat!="me"?"":LIKE[p.id]?"Erinnert an "+LIKE[p.id]+".":OWN[p.id]?"Eine Eigenkreation von "+p.brand+".":"";
const R=(a,c,ex)=>({a,c,ex});
const has=(t,r)=>r.test(t);
function findProds(t){const tk=t.split(" ");return P.filter(p=>AL[p.id].some(a=>a.includes(" ")?t.includes(a):tk.some(w=>w==a||(a.length>=5&&Math.abs(w.length-a.length)<=2&&lev(w,a)<=(a.length>=8?2:1)))))}
function who(t){let n=findProds(t);if(!n.length){const o=t.match(/\b(erste|zweite|dritte)\w*/);if(o&&ctx.list.length){const p=ctx.list[{erste:0,zweite:1,dritte:2}[o[1]]];if(p)n=[p]}}if(n.length==1)ctx.prod=n[0];return n}
function parsePf(t){const pf={m:[],notes:[]};
if(has(t,/frisch|leicht|kuhl|erfrisch|sauber|aquatisch|\bice\b|\beis\b/))pf.m.push("frisch");
if(has(t,/fruchtig|\bobst|apfel|fruchte|zitrus|citrus|zitrone|mango|pflaume/))pf.m.push("fruchtig");
if(has(t,/\bsuss|sues|gourmand|vanille|karamell|kaffee|dessert|lecker|schokolade|praline|honig|\bsweet/))pf.m.push("süß");
if(has(t,/wurzig|zimt|gewurz|spicy|kardamom|cardamom|pfeffer/))pf.m.push("würzig");
if(has(t,/abend|nacht|\bdate\b|club|ausgehen|party|dinner|restaurant|romantisch|disco|feiern/))pf.time="Abend";
if(has(t,/\btag\b|tagsuber|buro|arbeit|schule|\buni\b|alltag|sport|gym|freizeit|morgens|vormittag/))pf.time="Tag";
if(has(t,/winter|herbst|kalt|schnee|weihnacht/))pf.sw="w";
if(has(t,/sommer|fruhling|heiss|hitze|urlaub|strand|warme tage|warmes wetter/))pf.sw="s";
if(has(t,/niche/))pf.cat="ni";if(has(t,/designer/))pf.cat="de";
if(has(t,/middle|orient|arab|gunstig|billig|preiswert|cheap|wenig geld|kleines budget/))pf.cat="me";
const b=t.match(/(\d{1,3})\s*(€|euro|eur)\b/)||t.match(/\bunter\s+(\d{1,3})\b/);if(b)pf.budget=+b[1];
const s=t.match(/\b(2|3|5|10)\s*ml\b/);if(s)pf.size=+s[1];
t.split(" ").forEach(w=>{if((w.length>=5||w=="zimt")&&!STOP.has(w)&&P.some(p=>BLOB[p.id].includes(w)))pf.notes.push(w)});
return pf}
const pfEmpty=pf=>!pf.m.length&&!pf.time&&!pf.sw&&!pf.cat&&!pf.budget&&!pf.notes.length;
function merge(a,b){return{m:[...new Set([...a.m,...b.m])],notes:[...new Set([...a.notes,...b.notes])],time:b.time||a.time,sw:b.sw||a.sw,cat:b.cat||a.cat,budget:b.budget||a.budget,size:b.size||a.size}}
function score(p,pf){const sz=pf.size||DEF;if(pf.budget&&pr(p,sz)>pf.budget)return -1;let s=0;pf.m.forEach(m=>{if(p.mood.includes(m))s+=3});if(pf.time&&p.time==pf.time)s+=2;if(pf.sw&&(pf.sw=="w"?/Herbst|Winter/:/Sommer|Frühling/).test(p.season))s+=2;if(pf.cat&&p.cat==pf.cat)s+=4;pf.notes.forEach(n=>{if(BLOB[p.id].includes(n))s+=3});return s}
function why(p,pf){const a=[];const m=pf.m.filter(x=>p.mood.includes(x));if(m.length)a.push(m.join(" und "));if(pf.notes.length){const n=pf.notes.filter(x=>BLOB[p.id].includes(x));if(n.length)a.push("mit "+n.map(x=>x[0].toUpperCase()+x.slice(1)).join(", "))}if(pf.time&&p.time==pf.time)a.push(pf.time=="Tag"?"gut für den Tag":"gut für den Abend");if(pf.sw&&(pf.sw=="w"?/Herbst|Winter/:/Sommer|Frühling/).test(p.season))a.push(p.season.replace(" · ","/"));return a.length?a.join(", "):p.use}
function reco(pf,t){const sz=pf.size||DEF;const c=P.map(p=>({p,s:score(p,pf)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||pr(a.p,sz)-pr(b.p,sz)).map(x=>x.p);
if(!c.length)return R("Dazu finde ich nichts Passendes"+(pf.budget?" in diesem Budget. Mit "+DEF+" ml startest du schon ab "+eur(Math.min(...P.map(p=>pr(p,DEF))))+".":". Probier es mit einer anderen Richtung."),[["Alle Düfte","alle düfte"],["Frisch","frisch"],["Süß","süß"],["Würzig","würzig"]]);
const fresh=c.filter(p=>!ctx.shown.includes(p.id));const L=(fresh.length?fresh:c).slice(0,3);if(!fresh.length)ctx.shown=[];L.forEach(p=>ctx.shown.push(p.id));ctx.list=L;if(L.length==1)ctx.prod=L[0];
return R(rnd(["Dazu würde ich dir diese empfehlen:","Das passt am besten:","Hier meine Vorschläge:"])+"\n"+L.map(p=>`• ${full(p)} (${catTxt(p)}): ${why(p,pf)} · ${sz} ml ${eur(pr(p,sz))}`).join("\n")+(c.length>L.length&&fresh.length?"\nWenn dir keiner gefällt, sag „noch eine Idee“.":""),[...L.map(p=>[p.name.split(" ")[0],"go"+p.id]),["Noch eine Idee","noch eine idee"]])}
function card(p){ctx.prod=p;return R(`${full(p)} (${catTxt(p)})\nRichtung: ${p.mood.join(", ")}\nKopf: ${p.top}\nHerz: ${p.heart}\nBasis: ${p.base}\nPasst zu: ${p.use}. Saison: ${p.season}.${likeTxt(p)?"\n"+likeTxt(p):""}\nPreise: ${PL(p)}`,[["Ansehen","go"+p.id],["In den Korb","kauf "+p.name],["Vergleichen","vergleich "+p.name]])}
const SHIPTXT=()=>`Der Versand kostet ${eur(SHIP)}, ab ${eur(FREE_FROM)} Bestellwert ist er kostenlos. Wir versenden aktuell nach ${SHOP.region}. Lieferzeit: ${SHOP.delivery}. Parfum wird als brennbar behandelt, daher nutzen wir einen passenden Versandweg.`;
const START=[["Duft empfehlen","empfiehl mir einen duft"],["Preise","was kosten die düfte"],["Versand","versand"],["Alle Düfte","alle düfte"]];
const IN=[
[/^(hallo|hi|hey|moin|servus|guten (tag|morgen|abend)|yo|jo|hola)\b/,(t)=>R(rnd(["Hey! Wobei kann ich helfen?","Hallo! Suchst du einen Duft oder hast du eine Frage zur Bestellung?"]),START,1)],
[/\b(danke|dankeschon|thx|thanks|merci|super|top|perfekt|cool|nice|gut)\b/,(t)=>t.split(" ").length<=4?R(rnd(["Gern! Sag Bescheid, wenn du noch etwas wissen willst.","Immer gern! Noch Fragen?"]),START,1):null],
[/\b(tschuss|tschau|ciao|bye|bis dann|auf wiedersehen|bis bald)\b/,()=>R("Bis bald! Schau gern wieder vorbei.",[],1)],
[/^(ok|okay|alles klar|verstanden|ah|achso|jo ok)\b/,()=>R("Alles klar. Brauchst du noch etwas?",START,1)],
[/^(haha|lol|hehe|xd|hihi)/,()=>R("Haha. Kann ich dir noch bei einem Duft helfen?",START,1)],
[/bist du|seid ihr|wer bist|wie heisst du|mit wem schreib/,(t)=>has(t,/\bki\b|bot|mensch|echt|roboter|\bai\b|wer bist|wem/)?R("Ich bin der automatische Assistent von "+SHOP.name+". Ich antworte nach festen Regeln und bin keine echte KI. Bei persönlichen Fragen schreib dem Besitzer: "+SHOP.email+".",START,1):null],
[/wie gehts|wie geht es|geht es dir|alles gut bei dir/,()=>R("Danke, gut! Wie kann ich dir helfen?",START,1)],
[/dumm|scheiss|schlecht|nutzlos|doof|useless|hilft nicht/,()=>R("Tut mir leid, dass es nicht klappt. Schreib dem Besitzer direkt: "+SHOP.email+", dann kümmert sich ein Mensch darum.",START,1)],
[/neu anfangen|von vorn|egal|zurucksetzen|alles vergessen/,()=>{ctx.pf={m:[],notes:[]};ctx.shown=[];return R("Okay, wir fangen neu an. Was suchst du?",START,1)}],
[/kaufen|bestellen|in den korb|reinlegen|hinzufug|nehme|nehm |ich will|ich mochte|haben will|kauf /,(t,n)=>{const p=n.length==1?n[0]:null;if(!p)return has(t,/bestellen|kaufen|in den korb|checkout/)?R("So bestellst du: Größe wählen, auf „In den Korb“ klicken und im Warenkorb weitermachen. Der Bestell-Chat und die Zahlung folgen bald. Sag mir einfach den Duft, dann lege ich ihn dir in den Warenkorb.",START,1):null;const sz=+(t.match(/\b(2|3|5|10)\s*ml\b/)||[])[1]||sel[p.id];const q=+((t.match(/\b(\d{1,2})\s*(x|mal|stuck)\b/)||[])[1])||1;if(!AVAIL[sz])return R(`${sz} ml ist gerade ausverkauft. Aktuell gibt es nur: ${SIZES.filter(x=>AVAIL[x]).join(" / ")} ml.`,[["Als "+DEF+" ml","kauf "+p.name+" "+DEF+" ml"]],1);for(let i=0;i<q;i++)add(p.id,sz);return R(`Erledigt: ${q>1?q+"× ":""}${full(p)} ${sz} ml liegt im Warenkorb (${eur(pr(p,sz)*q)}).`,[["Warenkorb öffnen","cart"],["Weiter stöbern","alle düfte"]],1)}],
[/wie bestell|wie kauf|bestellvorgang|wie geht.*(bestell|kauf)/,()=>R("So bestellst du: Größe wählen, auf „In den Korb“ klicken und im Warenkorb weitermachen. Der Bestell-Chat mit dem Besitzer und die Zahlung folgen bald.",START,1)],
[/wo bleibt|wo ist (mein|meine)|meine bestellung|bestellstatus|nicht angekommen|noch nicht da/,()=>R("Zu deiner Bestellung melde dich bitte mit deiner Bestellung beim Besitzer: "+SHOP.email+". Eine Bestellverfolgung auf der Seite folgt bald.",START,1)],
[/warenkorb|zur kasse|\bkasse\b|checkout|bestelluebersicht|bestellubersicht/,(t)=>{if(!cart.length)return R("Dein Warenkorb ist leer. Such dir einen Duft aus!",START);const{sub,ship,tot}=calc();return R("Im Warenkorb:\n"+cart.map(c=>`• ${c.q}× ${full(P.find(p=>p.id==c.id))} ${c.s} ml`).join("\n")+`\nZwischensumme ${eur(sub)}, Versand ${ship?eur(ship):"kostenlos"}, gesamt ${eur(tot)}.`,[["Warenkorb öffnen","cart"]],1)}],
[/wie viel noch|bis gratis|bis kostenlos|versandkostenfrei|noch bis zum/,()=>{const{sub}=calc();return R(sub>=FREE_FROM?"Dein Versand ist schon kostenlos.":`Dir fehlen noch ${eur(FREE_FROM-sub)} bis zum kostenlosen Versand.`,[["Warenkorb öffnen","cart"],["Günstige Düfte","günstigste düfte"]],1)}],
[/vergleich|unterschied|besser|\boder\b|\bvs\b|zwischen|statt/,(t,n)=>{if(n.length==1&&has(t,/vergleich/)&&!has(t,/edp|edt|niche|designer|middle/)){const x=n[0];ctx.prod=x;return R("Womit soll ich "+full(x)+" vergleichen?",P.filter(q=>q.id!=x.id).map(q=>[q.id==8?"Coral Fantasy":q.name.split(" ")[0],"vergleich "+x.name+" und "+q.name]))}if(n.length<2||has(t,/edp|edt|niche|designer|middle/))return null;const [a,b]=n;const f=p=>`${full(p)} (${catTxt(p)}): ${p.mood.join("/")}, ${p.time.toLowerCase()}s, ${p.season}, ab ${eur(pr(p,DEF))}`;const same=a.mood.filter(x=>b.mood.includes(x));const eqT=a.time==b.time&&a.season==b.season;const ch=pr(a,DEF)<=pr(b,DEF)?a:b,ex=ch==a?b:a;return R(f(a)+"\n"+f(b)+"\nKopfnoten: "+a.name.split(" ")[0]+": "+a.top+" | "+b.name.split(" ")[0]+": "+b.top+"\n"+(same.length?`Beide gehen in Richtung ${same.join(" und ")}. `:"Sie gehen in verschiedene Richtungen. ")+(eqT?`Beide passen zu ${a.time=="Tag"?"Tag":"Abend"} und ${a.season}.`:`Für ${a.time.toLowerCase()} und ${a.season} nimm ${a.name}, für ${b.time.toLowerCase()} und ${b.season} nimm ${b.name}.`)+(pr(a,DEF)!=pr(b,DEF)?` ${ch.name} ist bei ${DEF} ml günstiger (${eur(pr(ch,DEF))} statt ${eur(pr(ex,DEF))}).`:""),[["Ansehen "+a.name.split(" ")[0],"go"+a.id],["Ansehen "+b.name.split(" ")[0],"go"+b.id]],1)}],
[/gunstigste|billigste|am billigsten|am gunstigsten|teuerste|am teuersten/,(t)=>{const up=has(t,/teuer/);const s=[...P].sort((a,b)=>up?pr(b,DEF)-pr(a,DEF):pr(a,DEF)-pr(b,DEF)).slice(0,3);ctx.list=s;return R((up?"Am teuersten ("+DEF+" ml):":"Am günstigsten ("+DEF+" ml):")+"\n"+s.map(p=>`• ${full(p)}: ${eur(pr(p,DEF))}`).join("\n"),s.map(p=>[p.name.split(" ")[0],"go"+p.id]),1)}],
[/preis|kost|teuer|wie viel|wieviel|was zahl/,(t,n)=>{if(has(t,/versand|porto|lieferung|gratis|kostenlos|bis zum/))return null;const p=n[0]||((t.split(" ").length<=9&&ctx.prod)?ctx.prod:null);if(p){const sz=+(t.match(/\b(2|3|5|10)\s*ml\b/)||[])[1];const q=+((t.match(/\b(\d{1,2})\s*(x|mal|stuck)\b/)||[])[1])||1;if(sz&&!AVAIL[sz])return R(`${sz} ml ist gerade ausverkauft. Verfügbar: ${PL(p)}.`,[["In den Korb","kauf "+p.name]]);if(sz){const tot=pr(p,sz)*q;return R(`${q>1?q+"× ":""}${full(p)} ${sz} ml: ${eur(tot)}. ${tot>=FREE_FROM?"Der Versand ist kostenlos.":"Dazu kommt "+eur(SHIP)+" Versand (kostenlos ab "+eur(FREE_FROM)+")."}`,[["In den Korb","kauf "+q+"x "+sz+" ml "+p.name]])}return R(`${full(p)}: ${PL(p)}.`,[["In den Korb","kauf "+p.name],["Noten","noten von "+p.name]])}
return R(`Aktuell gibt es ${SIZES.filter(x=>AVAIL[x]).join(" / ")} ml. Preise:\nMiddle Eastern: ${eur(PRICES.me[DEF])}\nDesigner: ${eur(PRICES.de[DEF])}\nNiche: ${eur(PRICES.ni[DEF])}\nVersand kostenlos ab ${FREE_FROM} €, sonst ${eur(SHIP)}. Die Größen 2, 5 und 10 ml sind gerade ausverkauft.`,[["Günstigste Düfte","günstigste düfte"],["Duft empfehlen","empfiehl mir einen duft"]])}],
[/ausland|osterreich|schweiz|international|\beu\b|europa|usa|turkei|frankreich|spanien|italien|niederlande|polen|nach (england|uk)/,()=>R(`Aktuell versenden wir nur nach ${SHOP.region}. Innerhalb von ${SHOP.region} kostet der Versand ${eur(SHIP)}, ab ${eur(FREE_FROM)} ist er kostenlos.`,[["Versandkosten","versand"]],1)],
[/versand|liefer|dhl|hermes|porto|paket|kommt an|wann kommt|ankunft|tracking|sendungsverfolgung|dauert/,()=>R(SHIPTXT())],
[/zahl|paypal|uberweis|vorkasse|krypto|ltc|bitcoin|klarna|rechnung|bezahl/,()=>R("Die Zahlungsarten werden gerade eingerichtet. Frag später nochmal oder schreib an "+SHOP.email+".")],
[/dupe|klon|clone|nachbau|inspir|ahnlich|riecht (wie|nach wem)|alternative|erinnert|vergleichbar|kopie|nachgemacht|imitat|greenley|althair|centaurus|god of fire/,(t,n)=>{
 const rev={greenley:6,althair:5,centaurus:7,"god of fire":3};const hit=Object.keys(rev).find(k=>t.includes(k));
 if(hit&&LIKE[rev[hit]]){const x=P.find(q=>q.id==rev[hit]);ctx.prod=x;return R("In diese Richtung geht bei uns "+full(x)+": erinnert an "+LIKE[x.id]+". "+PL(x)+".",[["Noten","noten von "+x.name],["In den Korb","kauf "+x.name]],1)}
 let L=n.length?n:(ctx.prod&&t.split(" ").length<=8?[ctx.prod]:[]);
 if(!L.length)return R("Zu welchem Duft möchtest du das wissen?",P.filter(q=>q.cat=="me").map(q=>[q.name,"ähnlich wie "+q.name]),1);
 return R(L.slice(0,4).map(q=>q.cat!="me"?full(q)+" ist ein Original von "+q.brand+". Dazu nenne ich keine Vergleiche.":likeTxt(q)?full(q)+": "+likeTxt(q):full(q)+" ist ein eigenständiger Duft von "+q.brand+".").join("\n"),L.length==1?[["Noten","noten von "+L[0].name],["Preis","preis von "+L[0].name]]:[],1)}],
[/\becht\b|\bechte[rsn]?\b|echtheit|original|fake|authentisch|gefalscht/,()=>R("Wir füllen die Düfte aus Originalflakons ab, so wie sie vom jeweiligen Hersteller verkauft werden. Die Abfüllung selbst ist unabhängig und nicht vom Hersteller. Auf jedem Fläschchen stehen Duftname und Charge.")],
[/rucksend|ruckgabe|widerruf|umtausch|retoure|erstatt|geld zuruck|kaputt|beschadigt|defekt|ausgelaufen|zerbrochen/,()=>R("Zu Rückgabe und Widerruf stehen die Regeln im FAQ und in den Pflichtseiten. Wenn etwas beschädigt ankommt, schreib uns mit einem Foto: "+SHOP.email+".")],
[/spruh|wie oft|reicht|ergiebig|wie lange reichen|anwendungen/,(t)=>has(t,/halt|haelt|stark/)?null:R("Als Faustregel ergibt 1 ml etwa 10 Sprühstöße, je nach Zerstäuber. Bei 3–4 Sprühstößen pro Anwendung reichen 3 ml für ca. 8 Anwendungen.",[["Größen & Preise","was kosten die düfte"]])],
[/haltbar|lager|aufbewahr|ablauf|mindesthalt|kuhlschrank|sonne|licht/,()=>R("Kühl, dunkel und verschlossen lagern, zum Beispiel in der Schublade. Nicht im Bad und nicht in der Sonne. Dann hält sich ein Duft viele Monate.")],
[/wie lange halt|haltbarkeit auf|langanhaltend|projektion|sillage|duftwolke|riecht man|performance|intensiv|stark|schwach/,()=>R("Wie lange ein Duft hält und wie weit man ihn riecht, hängt von deiner Haut, dem Wetter und der Menge ab. Eigene Messwerte habe ich dazu nicht. Tipps: auf gecremte Haut sprühen, an warme Stellen wie Hals und Handgelenk, und nicht reiben.",[["Testtipps","wie teste ich einen duft"]])],
[/edp|edt|eau de|konzentration|parfum oder/,()=>R("EDT hat meist weniger Duftöl und hält kürzer, EDP ist intensiver, Extrait hat die höchste Konzentration. Eine feste Regel gibt es aber nicht, es hängt vom Duft ab.")],
[/abfullung|decant|sample|probe|wie funktioniert|ablauf|was ist das|was macht ihr|wer seid ihr/,()=>R("Eine Abfüllung (Decant) ist eine kleine Menge Parfum aus einem Originalflakon in einem Fläschchen mit Zerstäuber. So testest du einen Duft für wenige Euro, bevor du ein ganzes Flakon kaufst. Wir sind unabhängig von den Herstellern.",[["Größen & Preise","was kosten die düfte"],["Duft empfehlen","empfiehl mir einen duft"]])],
[/testen|ausprobieren|tipps|auftragen|anwenden|benutz|pulsstelle|wohin spruhen/,()=>R("Sprüh den Duft auf die Haut (Handgelenk, Armbeuge), reib nicht und warte 20–30 Minuten, bis sich Herz- und Basisnoten zeigen. Trag ihn am besten einen ganzen Tag, denn auf der Haut riecht jeder Duft etwas anders.")],
[/kopfnote|herznote|basisnote|duftpyramide|was sind noten|was bedeutet.*note/,()=>R("Kopfnoten riechst du zuerst (etwa die ersten 15 Minuten), Herznoten bilden den Charakter und halten ein paar Stunden, Basisnoten bleiben am längsten.")],
[/(was ist|was sind|was bedeutet|erklar|unterschied).*(niche|designer|middle|orient)|kategorie/,()=>R("Middle Eastern: Düfte aus der arabischen Parfumwelt, oft süß, würzig und preiswert. Designer: Düfte großer Modemarken. Niche: kleinere Häuser mit besonderen Kompositionen, meist teurer. Bei uns kostet "+DEF+" ml: Middle Eastern "+eur(PRICES.me[DEF])+", Designer "+eur(PRICES.de[DEF])+", Niche "+eur(PRICES.ni[DEF])+".",[["Nur Niche","niche"],["Nur Designer","designer"],["Nur Middle Eastern","middle eastern"]])],
[/alle duft|sortiment|was habt ihr|was gibt es|welche duft|katalog|auswahl|was hast du|liste/,(t)=>{const b=BR.find(x=>t.includes(x));if(b){const L=P.filter(p=>N(p.brand)==b);ctx.list=L;return R(`Von ${L[0].brand} habe ich:\n`+L.map(p=>`• ${p.name} (ab ${eur(pr(p,DEF))})`).join("\n"),L.map(p=>[p.name.split(" ")[0],"go"+p.id]))}return R(Object.entries(CATS).map(([k,l])=>l+":\n"+P.filter(p=>p.cat==k).map(p=>`• ${full(p)} (ab ${eur(pr(p,DEF))})`).join("\n")).join("\n"),[["Duft empfehlen","empfiehl mir einen duft"],["Preise","was kosten die düfte"]])}],
[/rabatt|gutschein|\bcode\b|aktion|\bsale\b|sparen|angebot/,()=>R(`Aktuell gibt es keinen Rabattcode. Am meisten sparst du ab ${eur(FREE_FROM)} Bestellwert, denn dann ist der Versand kostenlos.`)],
[/geschenk|schenken|geburtstag|weihnacht|mama|papa|bruder|schwester|freund/,(t)=>R("Als Geschenk eignen sich 2–3 Düfte in 3 ml, so kann die Person selbst entscheiden. Welche Richtung mag sie: frisch, süß oder würzig?",[["Frisch","geschenk frisch"],["Süß","geschenk süß"],["Würzig","geschenk würzig"]])],
[/anfanger|kenne mich nicht aus|keine ahnung|weiss nicht|unsicher|erstes mal|noch nie|wo anfangen|womit anfangen|uberfordert/,()=>R("Kein Problem. Fang mit zwei Düften in 3 ml aus verschiedenen Richtungen an, zum Beispiel einer frischen und einer süßen. So merkst du schnell, was dir liegt. Was gefällt dir eher?",[["Frisch","frisch"],["Süß","süß"],["Würzig","würzig"],["Duft-Finder","finder"]])],
[/kontakt|mail|e-mail|support|ansprech|owner|besitzer|inhaber|echte person|telefon|nummer|whatsapp|discord|hilfe von/,()=>R("Schreib an "+SHOP.email+". Auf der Seite kommt bald ein Chat direkt mit dem Besitzer dazu.")],
[/konto|account|anmeld|registr|login|passwort/,()=>{setTimeout(function(){if(window.openAccount)openAccount()},300);return R("Ich öffne dir das Konto-Fenster. Dort kannst du dich registrieren oder einloggen. Du bekommst eine Bestätigungs-E-Mail.",START,1)}]
];
const NOTE_RE=/note|inhalt|bestandteil|zutat|riech|beschreib|pyramid|kopf|herz|basis|wie ist|wie schmeckt|was ist drin|duftet/;
const USE_RE=/passt|wann|wofur|anlass|saison|tragen|jahreszeit|tag oder abend|wo trag|geeignet/;
function reply(q){const t=N(q);const n=who(t);const out=[];
for(const[re,h]of IN){if(re.test(t)){const r=h(t,n);if(r){out.push(r);if(r.ex||out.length>=2)break}}}
if(!out.length||(out.length==1&&!out[0].ex&&false)){}
if(!out.length){
 if(n.length==1){const p=n[0];if(NOTE_RE.test(t))out.push(card(p));else if(USE_RE.test(t))out.push(R(`${full(p)} passt zu: ${p.use}. Saison: ${p.season}. Eher ${p.time=="Tag"?"für den Tag":"für den Abend"}.`,[["Preise","preis von "+p.name],["Ansehen","go"+p.id]]));else out.push(card(p))}
 else if(n.length>1){ctx.list=n.slice(0,3);out.push(R("Zu welchem möchtest du etwas wissen?\n"+n.slice(0,4).map(p=>"• "+full(p)).join("\n"),n.slice(0,4).map(p=>[p.name.split(" ")[0],"noten von "+p.name])))}
 else{const b=BR.find(x=>t.includes(x));if(b){const L=P.filter(p=>N(p.brand)==b);ctx.list=L;out.push(R(`Von ${L[0].brand} habe ich:\n`+L.map(p=>`• ${p.name} (ab ${eur(pr(p,DEF))})`).join("\n"),L.map(p=>[p.name.split(" ")[0],"go"+p.id])))}}
}
if(!out.length){const pf=parsePf(t);const more=has(t,/noch (eine|einen|ein|was)|weitere|andere|was noch|sonst noch|mehr vorschlage/);const ask=has(t,/empf[ie]+hl|vorschlag|welch|such|brauch|hast du was|gibt es was|was passt|was soll|beratung|hilf|idee|tipp|etwas|was fur|was mit|passt/);
 if(!pfEmpty(pf)||more||ask){ctx.pf=pfEmpty(pf)&&!ask&&!more?ctx.pf:merge(ctx.pf,pf);if(pfEmpty(ctx.pf))out.push(R("Gern! Was magst du lieber: frisch, süß oder würzig? Und eher für Tag oder Abend? Du kannst auch ein Budget nennen, zum Beispiel „unter 10 €“.",[["Frisch am Tag","frisch tag"],["Süß am Abend","süß abend"],["Würzig im Winter","würzig winter"],["Günstig","günstigste düfte"]]));else out.push(reco(ctx.pf,t))}}
if(!out.length)out.push(R(rnd(["Das kann ich leider nicht sicher beantworten.","Dazu habe ich keine Antwort."])+" Frag mich nach Düften, Preisen, Versand oder Noten, oder schreib dem Besitzer: "+SHOP.email+".",START));
const a=out.map(x=>x.a).join("\n\n"),c=(out.find(x=>x.c&&x.c.length)||{}).c||[];return[a,c]}
return {N,reply,P,CATS,PRICES,SIZES,DEF,SHIP,FREE_FROM,LIKE,OWN,START,full,eur,pr,likeTxt,ctx};
};
