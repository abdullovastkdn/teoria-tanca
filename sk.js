// Slovak checker: spelling, agreement, prepositions, commas and frequent mistakes. Works in the browser without any service.
// Data sk.gz: table of grammar signatures, empty line, blocks of 64 front-coded words (build.py).
const Sk=(()=>{
let sg,bl,first,known=new Set();const cache=new Map(),A='0123456789abcdefghijklmnopqrstuvwxyz';
const M=s=>s?BigInt('0x'+s):0n,NOV=(()=>{let m=0n;for(let k=0n;k<8n;k++)for(let c=0n;c<7n;c++)if(c!==4n)m|=1n<<(k*7n+c);return m})(); // without the vocative
function init(t,words){const z=t.lastIndexOf('\n\n');if(!words){words=t.slice(z+2).split('\n');t=t.slice(0,z)}const i=t.indexOf('\n\n');sg=t.slice(0,i).split('\n').map((l,j)=>{if(!j&&!l)return{n:0n,a:0n,p:0n,f:new Set()};const[n,a,p,f]=l.split(',');return{n:M(n)&NOV,a:M(a)&NOV,p:M(p)&NOV,f:new Set(f?f.split(' '):[])}});
 bl=t.slice(i+2).split('\n');first=bl.map(l=>{const e=l.indexOf(';'),x=e<0?l:l.slice(0,e),k=x.indexOf('~');return k<0?x:x.slice(0,k)});cache.clear();known=new Set(words||[])}
function block(i){let b=cache.get(i);if(b)return b;b=new Map();let p='';bl[i].split(';').forEach((x,j)=>{const k=x.indexOf('~'),s=k<0?0:parseInt(x.slice(k+1),16);let w=k<0?x:x.slice(0,k);if(j)w=p.slice(0,A.indexOf(w[0]))+w.slice(1);b.set(w,s);p=w});if(cache.size>4000)cache.clear();cache.set(i,b);return b}
function at(w){let a=0,b=first.length-1;while(a<b){const m=(a+b+1)>>1;first[m]<=w?a=m:b=m-1}return a}
const look=w=>{const s=block(at(w)).get(w);return s===undefined?null:sg[s]};
const low=w=>w.toLowerCase(),cap=w=>w[0]!==low(w[0]);
const merge=(x,y)=>!x?y:!y?x:{n:x.n|y.n,a:x.a|y.a,p:x.p|y.p,f:new Set([...x.f,...y.f])};
// grammar of a word; capital letters count as they are and in small letters
const gr=w=>cap(w)?merge(look(w),look(low(w))):look(w);
const title=w=>w[0].toUpperCase()+low(w.slice(1));
const ok=w=>w.length<2||!!look(w)||cap(w)&&!!look(low(w))||cap(w)&&!!look(title(w))||known.has(w)||known.has(low(w))||/^\p{Lu}{2,}$/u.test(w)||/\p{Ll}\p{Lu}/u.test(w);
const END=[['ý','á','é','í','ého','ej','ému','ú','om','ou','ých','ým','ými'],['nie','nia','niu','ní','ním','niam','niach','niami'],['tie','tia','tiu','tí','tím','tiam','tiach'],['osť','osti','osťou','ostí'],['ová','ovej','ovú','ovou'],['','a','ovi','om','e','u','y','ov','och','mi','ami']];
const kin=w=>{for(const E of END)for(const e of E)if(w.endsWith(e)&&w.length-e.length>3){const b=w.slice(0,w.length-e.length);if(E.some(x=>x!==e&&known.has(b+x))&&(E[0]!==''||cap(w)))return true}return false};
const kinG=w=>{for(const e of END[0])if(w.endsWith(e)&&w.length-e.length>3&&END[0].some(x=>x!==e&&known.has(w.slice(0,w.length-e.length)+x)))return look('nov'+e);return null};
const word=w=>ok(w)||kin(w)||cap(w)&&kin(low(w))||/^naj/.test(low(w))&&ok(low(w).slice(3))||/^ne/.test(low(w))&&w.length>5&&ok(low(w).slice(2))||/^(polo|pra|pre|anti|sebe|samo|dvoj|troj|štvor|päť|šesť|jedno|viac|proti|mimo|spolu|novo|staro|celo|super|ultra|mikro|makro|pseudo|neo|video|foto|balet)/.test(low(w))&&w.length>8&&ok(low(w).replace(/^(polo|pra|pre|anti|sebe|samo|dvoj|troj|štvor|päť|šesť|jedno|viac|proti|mimo|spolu|novo|staro|celo|super|ultra|mikro|makro|pseudo|neo|video|foto|balet)/,''));
const bare=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/y/g,'i').replace(/w/g,'v');
// distance of two words; accents and i/y are the most frequent slips
function dist(a,b){const n=a.length,m=b.length,D=[];for(let i=0;i<=n;i++){D[i]=[i];for(let j=1;j<=m;j++){if(!i){D[0][j]=j;continue}const x=a[i-1],y=b[j-1],c=x===y?0:bare(x)===bare(y)?.3:1;D[i][j]=Math.min(D[i-1][j-1]+c,D[i-1][j]+1,D[i][j-1]+1);if(i>1&&j>1&&x===b[j-2]&&a[i-2]===y)D[i][j]=Math.min(D[i][j],D[i-2][j-2]+.8)}}return D[n][m]+(a[0]!==b[0]&&bare(a[0])!==bare(b[0])?.4:0)}
const LET='aáäbcčdďeéfghiíjklĺľmnňoóôprŕsštťuúvxyýzž';
const like=(w,c)=>w===w.toUpperCase()&&w.length>1?c.toUpperCase():cap(w)?c[0].toUpperCase()+c.slice(1):c;
// words of the dictionary that begin like w and pass the test
function around(w,keep,test){const p=w.slice(0,Math.max(Math.min(w.length,3),w.length-keep)),out=[];for(let i=at(p);i<bl.length;i++){if(first[i]>p&&!first[i].startsWith(p))break;for(const[x,s]of block(i))if(x.startsWith(p)&&x.length<=w.length+4&&(!test||test(sg[s],x)))out.push(x)}return out}
const rank=(w,c,max)=>[...new Set(c)].filter(x=>x!==w).map(x=>[dist(w,x)+(look(x)&&(look(x).n|look(x).a|look(x).p||look(x).f.size)?0:.15),x]).filter(x=>x[0]<=max).sort((a,b)=>a[0]-b[0]).filter((x,i,a)=>x[0]<=a[0][0]+.75).slice(0,5).map(x=>x[1]);
function spell(W){const w=low(W),c=new Set(),has=x=>{if(look(x)||known.has(x))c.add(x)};
 const alt=(s,i)=>{if(i===s.length||c.size>40)return;for(const g of['aáä','cč','dď','eé','iíyý','lĺľ','nň','oóô','rŕ','sš','tť','uú','zž'])if(g.includes(s[i]))for(const y of g){const t=s.slice(0,i)+y+s.slice(i+1);if(y!==s[i])has(t)}alt(s,i+1)};alt(w,0);
 const fix=[...w].map(x=>['aáä','cč','dď','eé','iíyý','lĺľ','nň','oóô','rŕ','sš','tť','uú','zž'].find(g=>g.includes(x))||x);if(fix.reduce((n,g)=>n*g.length,1)<3000)(function go(i,s){if(i===fix.length)return has(s);for(const y of fix[i])go(i+1,s+y)})(0,'');
 for(let i=0;i<=w.length;i++){if(i<w.length){has(w.slice(0,i)+w.slice(i+1));if(i+1<w.length)has(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2))}for(const y of LET){has(w.slice(0,i)+y+w.slice(i));if(i<w.length)has(w.slice(0,i)+y+w.slice(i+1))}}
 if(w.length>6)for(const x of around(w,4))if(dist(w,x)<1.7)c.add(x);
 const r=rank(w,c,1.9);for(let i=2;i<w.length-1;i++){const a=w.slice(0,i),b=w.slice(i);if(look(a)&&look(b)&&a.length>2&&b.length>2&&r.length<2)r.push(a+' '+b)}
 return r.slice(0,4).map(x=>like(W,x))}

const inC=c=>{let m=0n;for(let k=0n;k<8n;k++)m|=BigInt(c)<<(k*7n);return m};
const cases=m=>{let c=0;for(let k=0n;k<8n;k++)c|=Number((m>>(k*7n))&127n);return c},gn=m=>{let c=0;for(let k=0n;k<8n;k++)if((m>>(k*7n))&127n)c|=1<<Number(k);return c};
const SOFT=['O','D','I','M'],verb=g=>[...g.f].some(x=>/^[VLIM]/.test(x)),plain=g=>![...g.f].some(x=>!/^[Mo]/.test(x)&&x!=='W');
const onlyA=g=>g&&g.a&&!g.n&&!g.p&&plain(g),onlyN=g=>g&&g.n&&!g.a&&!g.p&&plain(g);
const SUBJ=/^(že|aby|keďže|pretože|hoci|lebo|ktor(ý|á|é|í|ého|ej|ému|ú|om|ým|ou|ých|ým|ými))$/;
const BEFORE=new Set('a i aj ale alebo či než ako len iba práve nie najmä tak takže preto napriek vďaka tým to teda ani buď no však čo kedy toho kde hlavne hneď predovšetkým zvlášť akoby vtedy'.split(' '));
const PREP=new Set('s so z zo v vo k ku o od odo u na po pri pre do za bez nad nado pod podo pred predo medzi cez cezo podľa okrem okolo počas vďaka proti voči kvôli popri spod spomedzi z-pod mimo vedľa oproti prostredníctvom pomocou'.split(' ')),SKIP=new Set('rond pointe fondu grand grands petit petits pas demi adagio adagiu allegre sur tour tours port battement fouetté schopný schopná schopní schopné plný plná plné rovný podobný hodný národní divadlo sú'.split(' ')),skip=t=>SKIP.has(t.l)||known.has(t.l)||/[nt]í$/.test(t.l)&&t.g&&t.g.a&&!t.g.n&&!!(look(t.l.slice(0,-1)+'ie')||known.has(t.l.slice(0,-1)+'ie'));
const ADJ1=/^(ne)?(dôležit|nutn|potrebn|vhodn|nevyhnutn|možn|zaujímav|podstatn|užitočn|povinn|prirodzen|pozoruhodn|nebezpečn|výhodn|zrejm|praktick|typick|charakteristick|logick|náročn|správn)(e|y)$/;
const LIST=[
 [/(?<!\p{L})do prava(?!\p{L})/giu,['doprava'],'Píše sa spolu.'],[/(?<!\p{L})do ľava(?!\p{L})/giu,['doľava'],'Píše sa spolu.'],[/(?<!\p{L})na miesto toho(?!\p{L})/giu,['namiesto toho'],'Píše sa spolu.'],
 [/(?<!\p{L})(dva|tri|štyri|päť|šesť|sedem|osem|desať|viac|niekoľko|veľa) krát(?!\p{L})/giu,m=>[m.replace(' ','')],'Píše sa spolu.'],[/(?<!\p{L})v zadu(?!\p{L})/giu,['vzadu'],'Píše sa spolu.'],[/(?<!\p{L})v predu(?!\p{L})/giu,['vpredu'],'Píše sa spolu.'],[/(?<!\p{L})z (predu|zadu|ľahka|pravidla)(?!\p{L})/giu,m=>[m.replace(' ','').replace('zz','z')],'Píše sa spolu.'],
 [/(?<!\p{L})(s|so) (predu|zadu|hora|boku)(?!\p{L})/giu,m=>['z'+m.split(' ')[1]],'Píše sa so z.'],[/(?<!\p{L})na vzájom(?!\p{L})/giu,['navzájom'],'Píše sa spolu.'],[/(?<!\p{L})aj keď že(?!\p{L})/giu,['aj keď'],''],
 [/(?<!\p{L})jedná sa o(?!\p{L})/giu,['ide o'],'V spisovnej slovenčine „ide o“.'],[/(?<!\p{L})behom(?!\p{L})/giu,['počas'],'V spisovnej slovenčine „počas“.'],[/(?<!\p{L})doporuč(\p{L}+)/giu,m=>[m.replace(/oporuč/,'oporúč').replace(/^d/,'od').replace(/^D/,'Od').replace('odoporúč','odporúč').replace('Odoporúč','Odporúč')],'Spisovne „odporúčať“.'],
 [/(?<!\p{L})k[lľ]ud(u|om|e|ne|ný|ná|né|nej|ného|ní)?(?!\p{L})/giu,m=>[({'':'pokoj',u:'pokoja',e:'pokoji',om:'pokojom',ne:'pokojne','ný':'pokojný','ná':'pokojná','né':'pokojné',nej:'pokojnej','ného':'pokojného','ní':'pokojní'})[low(m).slice(4)]],'Spisovne „pokoj“.'],
 [/(?<!\p{L})vzhľadom k(u)?(?!\p{L})/giu,['vzhľadom na'],'Spisovne „vzhľadom na“.'],[/(?<!\p{L})mimo iné(ho)?(?!\p{L})/giu,['okrem iného'],'Spisovne „okrem iného“.'],[/(?<!\p{L})v poslednej dobe(?!\p{L})/giu,['v poslednom čase'],'Spisovne „v poslednom čase“.'],
 [/(?<!\p{L})ot[áa]č(ka|ky|ke|ku|kou|iek|kám|kách|kami)(?!\p{L})/giu,m=>[({ka:'rotácia',ky:'rotácie',ke:'rotácii',ku:'rotáciu',kou:'rotáciou',iek:'rotácií',kám:'rotáciám',kách:'rotáciách',kami:'rotáciami'})[low(m).slice(4)]].filter(Boolean),'V našich lekciách používame slovo „rotácia“.'],
 [/(?<!\p{L})by sme? (je|sú)(?!\p{L})/giu,[],''],[/(?<=vr(?:áti|acia|acajú|átil|átila|átili|átiť|acať|átime|aciame)( sa| nohu| DK)? )spať(?!\p{L})/giu,['späť'],'Späť = naspäť; spať = spánok.'],[/(?<!\p{L})(dve|tri|štyri) osy(?!\p{L})/giu,m=>[m.replace('osy','osi')],'Os, množné číslo osi.'],[/(?<=(^|[.!?] ))(Dôležite|Potrebne|Nutne|Vhodne) je(?=,? (že|aby|\p{L}+ť)(?!\p{L}))/gu,m=>[m.replace('e je','é je')],'Je aké? – dôležité.'],[/(?<!\p{L})velice(?!\p{L})/giu,['veľmi'],'Spisovne „veľmi“.'],[/(?<!\p{L})viď(?!\p{L})/giu,['pozri'],'Spisovne „pozri“.'],[/(?<!\p{L})prevádza(\p{L}*)(?!\p{L})/giu,m=>[m.replace(/prevádza/i,x=>x[0]==='P'?'Vykonáva':'vykonáva')],'Cvik sa vykonáva, nie prevádza.'],
];
const REFL=/^(ne)?(narodil[aoi]?|snaž(í|ia|il|ila|ili|ilo)|zmocnil[aoi]?)$/;
const MODAL=/^(ne)?(mus(í|ia|íme|ím|íš|íte|el|ela|eli|elo)|môž(e|u|eme|em|eš|ete)|moh(ol|la|li|lo)|smi(e|ú|eme)|ch(ce|cú|ceme|cel|cela|celi))$/;
const PART=/[.!?:;„“”"()–—…\n•]/;
function check(s){
 const out=[],T=[];for(const m of s.matchAll(/[\p{L}\p{M}]+/gu)){const t={w:m[0],l:low(m[0]),a:m.index,b:m.index+m[0].length};t.hy=s[t.a-1]==='-'||s[t.b]==='-'||/\d/.test(s[t.a-1]||'')||s[t.b]==='.'&&t.w.length<5&&/^\s*[\p{Ll}\d]/u.test(s.slice(t.b+1,t.b+4))||s[t.a-1]==='’'||s[t.b]==='’'||s[t.b]==="'"||s[t.a-1]==="'";T.push(t)}
 T.forEach((t,i)=>{t.gap=i?s.slice(T[i-1].b,t.a):'';t.g=gr(t.w)||(cap(t.w)?null:kinG(t.w));t.start=!i||/[.!?]["“”)]?\s/.test(t.gap)||/[„(:–•]/.test(t.gap)});
 const add=(a,b,m,sug)=>{if(!out.some(o=>a<o.b&&b>o.a))out.push({a,b,m,s:[...new Set((sug||[]).filter(x=>x&&x!==s.slice(a,b)))].slice(0,4)})};
 const next=(i,k)=>{const t=T[i+k];if(!t)return null;for(let j=i+1;j<=i+k;j++)if(!/^[ \u00a0]+$/.test(T[j].gap))return null;return t};
 const forms=(w,test,max)=>rank(low(w),around(low(w),low(w).length>6?4:3,test),max||3).map(x=>like(w,x));
 for(const[re,sug,m]of LIST)for(const x of s.matchAll(re)){const c=typeof sug==='function'?sug(x[0]):sug;if(c&&c.length)add(x.index,x.index+x[0].length,m,c.map(y=>like(x[0][0]===low(x[0][0])?'a':'Aa',y)))}
 for(const t of T)if(!t.hy&&!word(t.w)){const c=spell(t.w);add(t.a,t.b,'Toto slovo v slovníku nie je.',c);t.bad=1}
 T.forEach((t,i)=>{const n=next(i,1),g=t.g;if(t.bad||t.hy)return;
  // the same word twice
  if(n&&n.l===t.l&&!/^(sa|si|to|veľmi|a|i)$/.test(t.l)&&t.w.length>1)add(t.a,n.b,'To isté slovo je tu dvakrát.',[t.w]);
  // adjective and noun
  for(const k of[1,2]){const q=next(i,k);if(!q||!q.g||q.bad||q.hy||cap(q.w)||cap(t.w)&&!t.start||skip(t)||skip(q))break;if(k===2&&!(T[i+1].g&&T[i+1].g.a&&!T[i+1].g.n&&!T[i+1].bad))break;
   if(/né$|té$/.test(t.l)&&i&&/^(ne)?(je|bolo|bude|nie|sú|boli)$/.test(T[i-1].l))break;if(onlyA(g)&&onlyN(q.g)){if(!(g.a&q.g.n)&&cases(g.a)&cases(q.g.n)){const f=forms(t.w,x=>x.a&q.g.n),h=forms(q.w,x=>x.n&g.a);if(f.length||h.length){if(h.length&&(!f.length||dist(low(q.w),low(h[0]))<dist(t.l,low(f[0]))))add(q.a,q.b,`Nezhoduje sa so slovom „${t.w}“.`,h);else add(t.a,t.b,`Nezhoduje sa so slovom „${q.w}“.`,f)}}break}}
  // preposition and case
  if(g&&!cap(t.w)|t.start){const e=[...(g?g.f:[])].filter(x=>/^E\d/.test(x));let c=0;for(const x of e)c|=1<<(+x[1]-1);if(/^so?$/.test(t.l))c=64;if(/^zo?$/.test(t.l))c=2;
   // preposition, adjectives, noun
   if(e.length&&PREP.has(t.l)&&n&&n.g&&!cap(n.w)){let k=1,m=inC(c),q;for(;k<5;k++){q=next(i,k);if(!q||!q.g||q.bad||q.hy||cap(q.w)||skip(q)||!plain(q.g)){q=null;break}const q2=q.g.n&&(q.g.a|q.g.p)?next(i,k+1):null;if(q.g.n&&!(q2&&q2.g&&q2.g.n&&!(q2.g.a|q2.g.p))){if(q.g.a|q.g.p)q=null;break}if(/^(ktor|kom$|čom$|ňom$|nej$|nich$|nemu$|nimi?$|ním$|ňou$|neho$|ňu$|ne$|nás$|nami$|seb|tom$|tým$|toho$|tomu$|to$|ten$|tú$|tej$|tie$|ich$|jeho$|jej$|všetk|čo|inými$|iného$|sto$|stá$|tisíc|milión)/.test(q.l)){q=null;break}if(!(q.g.a|q.g.p)||!/(ej|ého|ému|eho|emu|ých|och|ich|ým|ím|ými|ími|om|ou|[úéáýíie]|to)$/.test(q.l)||q.g.n&&/(om|ou|[^j]e|i)$/.test(q.l)||q2&&q2.l==='slova'||T[i+k+1]&&T[i+k+1].l==='slova'){q=null;break}m&=q.g.a|q.g.p}
    if(q&&k>1&&q.g.n&&!(m&q.g.n)){const prev=T[i+1],am=(()=>{let y=(1n<<56n)-1n;for(let j=1;j<k;j++)y&=T[i+j].g.a|T[i+j].g.p;return y})();
     const alt={s:'z',so:'zo',z:'s',zo:'so'}[t.l];if(alt&&cases(am&q.g.n)&(alt[0]==='s'?64:2))add(t.a,t.b,alt[0]==='s'?'S 7. pádom (s kým? s čím?) sa píše „s“.':'S 2. pádom (z čoho? odkiaľ?) sa píše „z“.',[like(t.w,alt)]);
     else if(m){const f=forms(q.w,x=>x.n&m);if(f.length)add(q.a,q.b,`Nezhoduje sa: „${t.l} ${prev.w}“.`,f)}}}
   if(e.length&&n&&n.g&&!n.bad&&!n.hy&&!skip(n)){const all=n.g.n|n.g.a|n.g.p;if(all&&plain(n.g)&&!(cases(all)&c)&&!cap(n.w)&&(!(g.n|g.a)||PREP.has(t.l))&&!/^(na)?vyše$/.test(t.l)&&(g.f.size<=e.length+3)){const alt={s:'z',so:'zo',z:'s',zo:'so'}[t.l];if(alt&&cases(all)&(alt[0]==='s'?64:2))add(t.a,t.b,alt[0]==='s'?'S 7. pádom (s kým? s čím?) sa píše „s“.':'S 2. pádom (z čoho? odkiaľ?) sa píše „z“.',[like(t.w,alt)]);const f=forms(n.w,x=>{const y=n.g.n?x.n:x.a|x.p;return cases(y)&c&&(gn(y)&gn(all))});if(f.length)add(n.a,n.b,`Po predložke „${t.l}“ patrí iný pád.`,f)}}}
  if(n&&/^(so|zo|vo|ku)$/.test(t.l)&&n.w.length>1&&!/^\p{Lu}+$/u.test(n.w)){const h=n.l[0],o={so:'sšzž',zo:'sšzž',vo:'vfw',ku:'kg'}[t.l],two=/^[^aáäeéiíoóôuúyý]{2}/.test(n.l);if(!o.includes(h)&&!two)add(t.a,t.b,`Pred slovom „${n.w}“ sa píše „${t.l[0]}“.`,[like(t.w,t.l[0])])}
  if(n&&/^[szvk]$/.test(t.l)&&n.w.length>1&&!/^\p{Lu}+$/u.test(n.w)&&look(n.l)){const o={s:'sšzž',z:'sšzž',v:'vf',k:'kg'}[t.l];if(o.includes(n.l[0]))add(t.a,t.b,`Pred slovom „${n.w}“ sa píše „${t.l==='k'?'ku':t.l+'o'}“.`,[like(t.w,t.l==='k'?'ku':t.l+'o')])}
  // je dôležité
  if(/^(ne)?(je|bolo|bude)$|^nie$/.test(t.l)){let k=i+1;if(t.l==='nie'&&T[k]&&T[k].l==='je')k++;while(T[k]&&/^(veľmi|tiež|aj|preto|však|mimoriadne|obzvlášť|nesmierne|pre|žiaka|teda|ale|vždy|rovnako|najmä)$/.test(T[k].l))k++;const q=T[k];
   if(q&&ADJ1.test(q.l)&&k-i<6&&!PART.test(s.slice(t.b,q.a))){let z=k+1,hit=0;for(;z<T.length&&z<k+6;z++){const y=T[z];if(/^(že|aby)$/.test(y.l)){hit=1;break}if(PART.test(y.gap)||y.gap.includes(','))break;if(y.g&&y.g.f.has('I')&&!y.g.n){hit=1;break}if(y.g&&verb(y.g)&&!y.g.n&&!y.g.p)break}
    if(hit&&!/správne$/.test(q.l))add(q.a,q.b,'Tu patrí prídavné meno: je aké? – dôležité, potrebné, vhodné.',[q.w.slice(0,-1)+'é'])}}
  // který/ktorí and the word before
  if(/^ktor(ý|í|á)$/.test(t.l)&&i&&/^,\s$/.test(t.gap)){const need=gn(g.p|g.a|g.n);let any=0,seen=0;for(let j=i-1;j>=0&&j>i-16;j--){const x=T[j];if(!x.g){any=1;break}if(x.g.n|x.g.p|x.g.a){seen=1;if(gn(x.g.n|x.g.p|x.g.a)&need){any=1;break}}if(/^(a|i|aj|alebo)$/.test(x.l)||T[j+1].gap.includes(',')&&j<i-1){any=1;break}if(x.start)break}
   if(seen&&!any){const p=T[i-1],f=['ktorý','ktorá','ktoré','ktorí'].filter(x=>{const y=look(x);return y&&gn(y.p|y.a)&gn(p.g.n|p.g.p|p.g.a)});add(t.a,t.b,`Nezhoduje sa so slovom „${p.w}“.`,f)}
   else if(t.l==='ktorí'){for(let j=i+1;j<T.length&&j<i+4;j++){const y=T[j];if(/[,.;:(]/.test(y.gap)||!y.g)break;if(/^(sa|si|by|sú)$/.test(y.l))continue;const v=[...y.g.f].filter(x=>/^[VL]/.test(x));if(v.length&&!y.g.n&&!y.g.p&&!y.g.a){const pl=v.some(x=>/^.p/.test(x)),sg1=v.some(x=>/^.s/.test(x));if(t.l==='ktorí'&&!pl)add(t.a,t.b,`Sloveso „${y.w}“ je v jednotnom čísle.`,['ktorý','ktorá','ktoré']);if(t.l!=='ktorí'&&!sg1)add(t.a,t.b,`Sloveso „${y.w}“ je v množnom čísle.`,['ktorí','ktoré']);break}if(y.g.n)break}}}
  // bola vytvorená, majú byť napnuté
  {const need={bol:/^ms|^is/,bola:/^fs/,bolo:/^ns/,boli:/p$/}[t.l.replace(/^ne/,'')];let k=i+1;while(T[k]&&/^(veľmi|už|preto|tiež|aj|najmä|vždy|tak|celá?|neskôr|potom|často)$/.test(T[k].l))k++;const q=T[k],z=T[k+1];
   const tail=!z||PART.test(s.slice(q?q.b:0,z.a))||s.slice(q?q.b:0,z.a).includes(',')||z.g&&([...z.g.f].some(x=>/^[EO]/.test(x))&&!z.g.n);const box=(gs,p)=>{let m=0n;for(const x of gs)m|=1n<<BigInt(({m:0,i:1,f:2,n:3}[x]*2+p)*7);return m};
   const fix=(q,m,w)=>{if(onlyA(q.g)&&cases(q.g.a)&1&&!(q.g.a&m)&&!q.hy){const f=forms(q.w,x=>x.a&m);if(f.length)add(q.a,q.b,`Nezhoduje sa so slovom „${w}“.`,f)}};
   if(need&&q&&tail&&q.g&&!PART.test(s.slice(t.b,q.a))&&!s.slice(t.b,q.a).includes(','))fix(q,{bol:box('mi',0),bola:box('f',0),bolo:box('n',0),boli:box('mifn',1)}[t.l.replace(/^ne/,'')],t.w);
   // Táto variácia je náročná: the noun just before je/sú/má byť
   {const v=t.l==='byť'&&i&&/^(ne)?(má|majú|musí|musia|môže|môžu)$/.test(T[i-1].l)?i-1:/^(ne)?(je|sú)$/.test(t.l)?i:-1,x=v>0&&T[v-1];if(x&&!T[v].start&&/^\s+$/.test(T[v].gap)&&q&&q.g&&tail&&/^\s+$/.test(s.slice(t.b,T[i+1].a))&&onlyN(x.g)&&!cap(x.w)|(x&&x.start)&&cases(x.g?x.g.n:0n)&1){let b=v-1,good=x.start;while(!good&&b>v-4&&b>0){b--;if(!T[b].g||T[b].hy||PREP.has(T[b].l)||T[b].g.n&&!T[b].g.a||!(T[b].g.a|T[b].g.p)||!/^\s+$/.test(T[b+1].gap))break;good=T[b].start}
     if(good&&onlyN(x.g)){const one=/^(ne)?(sú|majú|musia|môžu)$/.test(T[v].l)?1:0,G=gn(x.g.n&inC(1));let m=0n;for(let k=0;k<4;k++)if(G>>(k*2+one)&1)m|=1n<<BigInt((k*2+one)*7);if(m)fix(q,m,x.w)}}}
   if(t.l==='byť'&&q&&tail&&q.g&&!PART.test(s.slice(t.b,q.a))&&!s.slice(t.b,q.a).includes(',')){for(let j=i-1;j>=0&&j>i-5&&!T[j+1].start;j--){if(/^(ne)?(mali|majú|musia|môžu|mohli|smú|museli)$/.test(T[j].l)){fix(q,box('mifn',1),T[j].w);break}if(/^(ne)?(má|musí|môže|mal|mala|malo|smie|mohla?)$/.test(T[j].l)){fix(q,/mala|mohla/.test(T[j].l)?box('f',0):/malo/.test(T[j].l)?box('n',0):box('mifn',0),T[j].w);break}}}}
  // commas
  if(i&&SUBJ.test(t.l)&&!t.start&&/^\s+$/.test(t.gap)){const p=T[i-1],pg=p.g;if(!BEFORE.has(p.l)&&!PREP.has(p.l)&&!(/^ktor(ého|ej|ých)$/.test(t.l)&&pg&&pg.n))add(p.b,t.b,`Pred „${t.l}“ sa píše čiarka.`,[', '+t.w])}
  // může + infinitive
  if(MODAL.test(t.l)&&n&&n.g&&!n.g.n&&!n.g.a&&!n.g.p&&!n.g.f.has('I')&&!n.g.f.has('D')&&!n.g.f.has('O')&&[...n.g.f].some(x=>/^[VL]/.test(x))&&!/^(byť|je|sú|by|bol[aoi]?)$/.test(n.l)){const f=forms(n.w,x=>x.f.has('I'));if(f.length)add(n.a,n.b,`Po slovese „${t.w}“ patrí neurčitok.`,f)}
  // subject and verb side by side
  if(onlyN(g)&&cases(g.n)===1&&!cap(t.w)|t.start&&(t.start||i>0&&T[i-1].start||i>1&&T[i-2].start)&&!/\s(a|i|aj)\s.{1,5}$/.test(s.slice(Math.max(0,t.a-9),t.a))){let q=n,k=1;if(q&&/^(sa|si)$/.test(q.l))q=next(i,++k);const p=T[i-1];if(q&&q.g&&!q.bad&&!q.g.n&&!q.g.a&&!q.g.p&&!(p&&!t.start&&/^(a|i|aj|alebo|ani|ako|či|než)$/.test(p.l))&&!(!t.start&&/,/.test(t.gap))&&!skip(t)&&!(()=>{for(let j=i-1;j>=0&&j>i-9&&!T[j+1].start;j--)if(/^(a|i|aj|alebo|ani)$/.test(T[j].l))return true})()){const v=[...q.g.f].filter(x=>/^[VL]/.test(x)),G=gn(g.n),P=G&0b10101010,S1=G&0b01010101;if(v.length&&!q.g.f.has('I')&&!q.g.f.has('D')&&!q.g.f.has('O')){if(P&&!S1&&!v.some(x=>/^.p/.test(x))||S1&&!P&&!v.some(x=>/^.s/.test(x))){const f=forms(q.w,x=>[...x.f].some(y=>P?/^Vpc|^Lp/.test(y)&&y[0]===v[0][0]:/^Vsc|^Ls/.test(y)&&y[0]===v[0][0]));if(f.length)add(q.a,q.b,`Nezhoduje sa so slovom „${t.w}“.`,f)}}}}
  // Predstavenie malo
  if(t.start&&!t.hy&&onlyN(g)&&cases(g.n)&1&&!cap(low(t.w))){let q=n,k=1;if(q&&/^sa$/.test(q.l))q=next(i,++k);if(q&&q.g&&/^(ne)?(mal|bol|vznikl?|muse?l|moho?l)[aoi]?$/.test(q.l)&&!q.g.n&&!q.g.a&&!q.g.p){const v=[...q.g.f].filter(x=>/^[VLI]/.test(x)),G=gn(g.n&inC(1)),ok1=v.some(x=>x[0]!=='L'||/^Lp/.test(x)?true:G>>({m:0,i:2,f:4,n:6}[x[2]]??0)&1);if(v.length&&!ok1&&!(G&0b10101010)){const f=forms(q.w,x=>[...x.f].some(y=>/^Ls/.test(y)&&G>>({m:0,i:2,f:4,n:6}[y[2]]??0)&1));if(f.length)add(q.a,q.b,`Asi sa nezhoduje so slovom „${t.w}“.`,f)}}}
  if(REFL.test(t.l)){let a=i,b=i;while(a>0&&!T[a].start)a--;while(b+1<T.length&&!T[b+1].start)b++;if(!T.slice(a,b+1).some(x=>x.l==='sa'))add(t.a,t.b,'Asi tu chýba „sa“.',[t.w+' sa','sa '+t.w])}
 });
 // a sentence that begins with Keď/Ak needs a comma
 for(const m of s.matchAll(/(?:^|[.!?]\s+)((?:Keď|Ak|Kým|Hoci|Keďže|Aby)\s[^.!?,;:–()]+)[.!?]/gu)){const b=m.index+m[0].indexOf(m[1]),e=b+m[1].length,v=T.filter(t=>t.a>=b&&t.b<=e&&t.g&&!t.g.n&&!t.g.a&&!t.g.p&&!t.g.f.has('I')&&!t.g.f.has('O')&&!t.g.f.has('D')&&[...t.g.f].some(x=>/^[VL]/.test(x))&&!/^(by)$/.test(t.l));if(v.length===2)add(v[1].a-1,v[1].b,'V tejto vete asi chýba čiarka medzi vetami.',[', '+v[1].w])}
 for(const m of s.matchAll(/(\p{L}) {2,}(?=\p{L})/gu))add(m.index+1,m.index+m[0].length,'Dve medzery.',[' ']);
 for(const m of s.matchAll(/\p{L}( +)[,;!?](?=\s|$)/gu))add(m.index+1,m.index+m[0].length,'Pred čiarkou sa medzera nepíše.',[m[0].trim().slice(-1)]);
 for(const m of s.matchAll(/\p{Ll}([,;])(?=\p{L})/gu))add(m.index+1,m.index+2,'Po čiarke sa píše medzera.',[m[1]+' ']);
 return out.sort((a,b)=>a.a-b.a)}
return{init,check,learn:w=>known.add(w),ok:word,look,spell}})();
if(typeof window!=='undefined')window.Sk=Sk;
if(typeof module!=='undefined')module.exports=Sk;
