// Reads a bank file inside the browser and gives each purchase a name and a category.
const CATS={Groceries:0,'Eating out':0,'Rent':1,Utilities:1,'Phone & internet':1,'Home supplies':1,Gas:2,'Car & insurance':2,'Rides & parking':2,Medical:3,Fitness:3,'Personal care':3,Shopping:4,Subscriptions:4,'Fun & events':4,Travel:4,'Kids & school':5,'Gifts & giving':5,'Fees, taxes & legal':5,'Not sorted':5};
const GROUPS=['Food','Home','Getting around','Health','Shopping & fun','Other'];
// [words in the bank's text, name to show ('' keeps the bank's), category]; the first match wins
const PLACES=[
[/eos fit|abc\*? ?eos/i,'EOS Fitness','Fitness'],[/planet fit/i,'Planet Fitness','Fitness'],[/la fitness/i,'LA Fitness','Fitness'],[/strava/i,'Strava','Fitness'],[/orangetheory|equinox|peloton/i,'','Fitness'],
[/renewal membership|annual (membership )?fee/i,'Card annual fee','Fees, taxes & legal'],[/late fee|interest charge|foreign transaction/i,'','Fees, taxes & legal'],[/turbotax|freetax|h ?& ?r block/i,'','Fees, taxes & legal'],[/\blaw\b|attorney|\blegal\b|\bllp\b/i,'','Fees, taxes & legal'],
[/trip\.com/i,'Trip.com','Travel'],[/kindle/i,'Kindle','Subscriptions'],[/disney streaming/i,'Disney streaming credit','Subscriptions'],[/fox one/i,'Fox One','Subscriptions'],[/fry'?s[ -]?(food|mkt|market)/i,"Fry's",'Groceries'],[/albertsons/i,'Albertsons','Groceries'],[/speedway/i,'Speedway','Gas'],[/fedex/i,'FedEx','Shopping'],[/ups store/i,'The UPS Store','Shopping'],[/discount[- ]tire/i,'Discount Tire','Car & insurance'],[/cox (arizona|comm)/i,'Cox','Phone & internet'],[/apple store/i,'Apple Store','Shopping'],[/br ?factory|banana rep/i,'Banana Republic Factory','Shopping'],[/marshall'?s/i,'Marshalls','Shopping'],
[/panda express/i,'Panda Express','Eating out'],[/culver'?s/i,"Culver's",'Eating out'],[/wendy'?s/i,"Wendy's",'Eating out'],[/raising cane/i,"Raising Cane's",'Eating out'],[/in-?n-?out/i,'In-N-Out','Eating out'],[/85c bak/i,'85C Bakery Cafe','Eating out'],[/texas roadh/i,'Texas Roadhouse','Eating out'],[/taco bell/i,'Taco Bell','Eating out'],[/\bkfc\b/i,'KFC','Eating out'],[/burger king/i,'Burger King','Eating out'],[/cheesecake/i,'Cheesecake Factory','Eating out'],
[/costco gas/i,'Costco Gas','Gas'],[/costco/i,'Costco','Groceries'],[/trader joe/i,"Trader Joe's",'Groceries'],[/whole ?foods|wholefds/i,'Whole Foods','Groceries'],[/safeway/i,'Safeway','Groceries'],[/kroger/i,'Kroger','Groceries'],[/\baldi\b/i,'Aldi','Groceries'],[/publix/i,'Publix','Groceries'],[/sprouts/i,'Sprouts','Groceries'],[/instacart/i,'Instacart','Groceries'],[/wal-?mart|wm supercenter/i,'Walmart','Groceries'],[/\btarget\b/i,'Target','Shopping'],
[/uber ?\*? ?eats/i,'Uber Eats','Eating out'],[/doordash/i,'DoorDash','Eating out'],[/grubhub/i,'Grubhub','Eating out'],[/starbucks/i,'Starbucks','Eating out'],[/mcdonald/i,"McDonald's",'Eating out'],[/chipotle/i,'Chipotle','Eating out'],[/chick-?fil/i,'Chick-fil-A','Eating out'],[/dunkin/i,'Dunkin','Eating out'],
[/\buber\b/i,'Uber','Rides & parking'],[/\blyft\b/i,'Lyft','Rides & parking'],[/shell (oil|service)|\bshell\b/i,'Shell','Gas'],[/chevron/i,'Chevron','Gas'],[/exxon|mobil\b/i,'Exxon Mobil','Gas'],[/circle ?k/i,'Circle K','Gas'],[/quiktrip|^qt\b/i,'QuikTrip','Gas'],[/7-?eleven/i,'7-Eleven','Gas'],[/geico/i,'GEICO','Car & insurance'],[/progressive/i,'Progressive','Car & insurance'],[/state farm/i,'State Farm','Car & insurance'],[/allstate/i,'Allstate','Car & insurance'],
[/amazon prime|prime video/i,'Amazon Prime','Subscriptions'],[/amazon|amzn/i,'Amazon','Shopping'],[/netflix/i,'Netflix','Subscriptions'],[/spotify/i,'Spotify','Subscriptions'],[/hulu/i,'Hulu','Subscriptions'],[/disney ?plus|disney\+/i,'Disney+','Subscriptions'],[/youtube/i,'YouTube','Subscriptions'],[/apple\.com\/bill/i,'Apple services','Subscriptions'],[/google \*?(one|storage)/i,'Google One','Subscriptions'],[/openai|chatgpt/i,'ChatGPT','Subscriptions'],[/claude\.ai|anthropic/i,'Claude','Subscriptions'],[/patreon|audible|playstation|xbox|nintendo|dropbox|adobe/i,'','Subscriptions'],
[/verizon/i,'Verizon','Phone & internet'],[/t-?mobile/i,'T-Mobile','Phone & internet'],[/\bat&?t\b/i,'AT&T','Phone & internet'],[/xfinity|comcast/i,'Xfinity','Phone & internet'],[/spectrum|cox comm|centurylink|visible|mint mobile/i,'','Phone & internet'],
[/home depo/i,'Home Depot','Home supplies'],[/lowe'?s/i,"Lowe's",'Home supplies'],[/ikea/i,'IKEA','Home supplies'],[/\bcvs\b/i,'CVS','Medical'],[/walgreens/i,'Walgreens','Medical'],[/best ?buy/i,'Best Buy','Shopping'],[/airbnb/i,'Airbnb','Travel'],
[/mortgage|\bmtg\b|home loan|\brent\b(?![- ]?a[- ]?|[- ]the)|apartments?|property m/i,'','Rent'],[/electric|power|energy|water|sewer|\btrash|waste|utilit|gas co\b/i,'','Utilities'],[/internet|wireless|telecom|cable/i,'','Phone & internet'],
[/market|grocer|supermercado|foods\b/i,'','Groceries'],[/restaurant|grill|pizza|coffee|cafe|caf\u00e9|taco|sushi|ramen|bakery|burger|kitchen|diner|bistro|\bbar\b|bbq|thai|noodle|\bbowl\b|donut|tea\b/i,'','Eating out'],[/fuel|petrol|gas station/i,'','Gas'],[/insurance|auto|tire|\bcar wash|dmv|motor|mechanic/i,'','Car & insurance'],[/parking|toll|transit|metro\b|taxi/i,'','Rides & parking'],
[/pharmacy|medical|clinic|dental|dentist|doctor|hospital|health|vision|optical|\bmd\b|\bdds\b/i,'','Medical'],[/fitness|\bgym\b|yoga|crossfit|pilates/i,'','Fitness'],[/salon|barber|\bspa\b|nails|hair/i,'','Personal care'],[/airline|air lines|airways|hotel|inn\b|resort|marriott|hilton|hyatt|expedia|booking\.com|southwes/i,'','Travel'],[/cinema|theat|ticket|museum|concert|\bzoo\b|golf|bowling|bowlero|\bamf\b/i,'','Fun & events'],[/school|tuition|daycare|child ?care|university|college|swim/i,'','Kids & school'],[/donat|charit|foundation|church|gift|florist/i,'','Gifts & giving'],[/\bfee\b|interest charge|\btax\b|\birs\b|membership/i,'','Fees, taxes & legal'],[/subscription|streaming/i,'','Subscriptions'],[/store|shop|outlet|mall\b|clothing|shoes/i,'','Shopping']];
// The bank's own category, when it gives one
const HINTS=[[/grocer|supermarket/i,'Groceries'],[/restaurant|dining|food & drink/i,'Eating out'],[/fuel|\bgas(oline)?\b/i,'Gas'],[/phone|communic|cable|telecom/i,'Phone & internet'],[/auto|vehicle/i,'Car & insurance'],[/transport|taxi|parking/i,'Rides & parking'],[/travel|airline|lodging|hotel/i,'Travel'],[/health|medical|pharm/i,'Medical'],[/util/i,'Utilities'],[/personal/i,'Personal care'],[/entertain/i,'Fun & events'],[/educat/i,'Kids & school'],[/gift|donation|charit/i,'Gifts & giving'],[/fee|tax/i,'Fees, taxes & legal'],[/home|hardware/i,'Home supplies'],[/shop|merchandise|department|retail|internet purchase/i,'Shopping']];
const PAYBILL=/autopay|auto ?pay|payment.{0,14}thank|thank you.{0,10}payment|automatic payment|online payment|mobile (payment|pymt|pmt)|payment received|e-?payment\b|electronic (payment|pymt|pmt)|ach p(ay)?m(en)?t|internet payment|directpay|\b(web|online|autopay|auto|phone|ach) p(y)?mt\b|^payment\b/i;
// weaker words: only trusted on a credit that no purchase in the file shares a name with
const PAYISH=/\b(payment|pymt|pmt|epay)\b/i,FEE=/\bfee\b|interest|finance charge/i;
const REWARD=/cash ?back|cash rewards?|rewards? (redemption|credit)|redemption/i;
const GIVEBACK=/\b(refund|reversal|purchase return|merchandise return|return)\b/i,NOTSHOP=/\btax|\birs\b|\btreas|returned? (of )?(posted )?(check|item|deposit|payment|ach)/i;
// what a line on a credit card is, when it is not a purchase or a refund
const cardLine=(t,type,a)=>{if(FEE.test(t))return '';if(/balance transfer/i.test(t))return 'balance transfers';if(/cash advance/i.test(t))return 'cash withdrawals';
 if(/^(payment|bill payment|card payment)$/i.test(type.trim()))return 'card payments';if(a<0)return GIVEBACK.test(t)?'':PAYBILL.test(t)?'card payments':REWARD.test(t)?'cash back and rewards':'';
 return /^(returned|reversed|reversal of|return of) .*(payment|pymt|pmt)|(payment|pymt|pmt) (reversal|returned|reversed)/i.test(t)?'card payments':''};
const LEFT=[['card payments',/payment to .*card|credit card|card payment|crd (e?pay|autopay)|\b(amex|american express|citi|chase|discover|capital one|barclays?|bilt|apple ?card|synchrony|bank of america)\b.*(epay|payment|pymt|pmt|autopay)/i],['transfers',/transfer|xfer|robinhood|fidelity|vanguard|schwab|coinbase|acorns|brokerage/i],['cash withdrawals',/\batm\b|cash withdraw/i]];
const HOUSE=/mortgage|\bmtg\b|home loan|\brent\b(?![- ]?a[- ]?|[- ]the)|\bloan\b/i,BYCARD=/debit[_ ]?card|\bpos\b|purchase authorized|card purchase|check ?card|visa debit/i;
const PAYROLL=/payroll|dir(ect)? ?dep|salary|paycheck|\bwages?\b/i;
const tidy=s=>{let t=s.replace(/\s+/g,' ').trim();for(let i=0;i<2;i++)t=t.replace(/^(aplpay|tst\*|sq ?\*|sp ?\*?(?= )|py ?\*|paypal ?\*|dd ?\*|fh\*|ic\*|pos (debit|purchase)|debit card purchase|purchase authorized on \d\d\/\d\d|recurring)[ -]*/i,'');
 t=t.replace(/[ -]+recurring$/i,'').replace(/\s+[#*]?\d{3}[\d -]*.*$/,'').replace(/\s+#\s*\d+.*$/,'').replace(/[*].*$/,'').replace(/[\s\-,.]+$/,'').trim()||t;return (t===t.toUpperCase()||t===t.toLowerCase()?t.toLowerCase().replace(/(^|[ \-&./])([a-z])/g,(m,a,b)=>a+b.toUpperCase()):t).slice(0,32)};
const sort=(text,hint)=>{const p=PLACES.find(p=>p[0].test(text)),h=HINTS.find(h=>h[0].test(hint));const vague=p&&/market\|grocer|store\|shop|electric\|power/.test(p[0].source);return [p&&p[1]||tidy(text),p&&!(vague&&h)?p[2]:h?h[1]:'Not sorted']};
// The same place with its city on the end, or cut off at 20 letters, gets one name
const STATE=/ (A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])$/i;
const sameName=all=>{const names=[...new Set(all)].sort((x,y)=>x.length-y.length),same={};for(const n of names){const s=names.find(x=>x.length>=8&&x!==n&&n.toLowerCase().startsWith(x.toLowerCase()+' ')&&(STATE.test(n)||n.length>=18));if(s)same[n]=same[s]||s}return same};
function csvRows(s){s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const first=s.slice(0,4000),sep=['\t',';'].find(c=>first.split(c).length>first.split(',').length)||',',out=[];let row=[],cell='',q=false,was=false;
 // a quote only opens a quoted cell at its very start; inside a shop's name (24" MONITOR) it is just a letter
 for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c!=='"')cell+=c;else if(s[i+1]==='"'){cell+='"';i++}else q=false}else if(c==='"'&&!was&&!cell.trim()){q=was=true;cell=''}else if(c===sep){row.push(cell);cell='';was=false}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell='';was=false}else cell+=c}
 if(q)throw Error('This file is cut off or damaged. Download it from your bank again.');
 if(cell||row.length){row.push(cell);out.push(row)}return out}
const fileText=async f=>{const b=new Uint8Array(await f.arrayBuffer());return new TextDecoder(b[0]===255&&b[1]===254?'utf-16le':b[0]===254&&b[1]===255?'utf-16be':'utf-8').decode(b)};
async function xlsxRows(buf){const v=new DataView(buf),z={},dec=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;let p=v.getUint32(e+16,true);
 for(let i=v.getUint16(e+10,true);i>0;i--){const m=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),skip=v.getUint16(p+30,true)+v.getUint16(p+32,true),at=v.getUint32(p+42,true);z[dec.decode(new Uint8Array(buf,p+46,nl))]=async()=>{const raw=new Uint8Array(buf,at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),size);return m?new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():dec.decode(raw)};p+=46+nl+skip}
 const xml=async n=>z[n]&&new DOMParser().parseFromString(await z[n](),'application/xml'),all=(n,t)=>[...n.getElementsByTagNameNS('*',t)],txt=n=>all(n,'t').map(t=>t.textContent).join('');
 const ss=await xml('xl/sharedStrings.xml'),shared=ss?all(ss,'si').map(txt):[],sheets=[];
 for(const name of Object.keys(z).filter(n=>/^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})))sheets.push(all(await xml(name),'row').map(r=>{const out=[];for(const c of all(r,'c')){const ref=(c.getAttribute('r')||'').replace(/\d/g,''),i=ref?[...ref].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1:out.length,t=c.getAttribute('t'),val=all(c,'v')[0];out[i]=t==='s'?shared[+val?.textContent]:t==='inlineStr'?txt(c):val?val.textContent:''}return Array.from(out,x=>x??'')}));return sheets}
const realDay=(y,m,d)=>{const s=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,t=new Date(s+'T00:00Z');return +t&&t.toISOString().slice(0,10)===s?s:''};
const isoDay=(s,dayFirst)=>{s=String(s??'').trim();let m=s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/);if(m)return realDay(m[3].length===2?'20'+m[3]:m[3],m[dayFirst?2:1],m[dayFirst?1:2]);m=s.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})/)||s.match(/^(20\d\d)(\d\d)(\d\d)$/);if(m)return realDay(m[1],m[2],m[3]);if(/^\d{5}(\.\d+)?$/.test(s))return new Date(Date.UTC(1899,11,30)+Math.floor(+s)*864e5).toISOString().slice(0,10);m=Date.parse(s+' UTC');return /[a-z]{3}/i.test(s)&&/\d{4}|[a-z][- ]\d\d$/i.test(s)&&m?new Date(m).toISOString().slice(0,10):''};
const money=s=>{s=String(s??'').trim().replace(/[\u2212\u2013]/g,'-').replace(/\b(usd|us)\b/i,'').trim();const cr=/\bcr$/i.test(s);s=s.replace(/\s*\b(cr|dr)$/i,'');const neg=/^\(.*\)$|-$/.test(s);s=s.replace(/[$()\s+]/g,'').replace(/-$/,'');
 if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,(?=\d{3})/g,'');
 if(!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s))return NaN;const n=Number(s);return neg||cr?-Math.abs(n):n};
const cent=v=>Math.round(v*100)/100+0;
const OUTWORD=/^(debit|dr|withdrawal|purchase|sale|charge|money out|d)\b/i,INWORD=/^(credit|cr|deposit|return|refund|payment|money in|c)\b/i;
async function readFile(file){const fn=file.name;
 if(/\.(heic)$/i.test(fn))throw Error("Convert HEIC to JPEG or PNG first.");if(/\.xls$/i.test(fn))throw Error('This is an old Excel format. Save it as .xlsx or CSV, then add it again.');
 let books;try{books=/\.xlsx$/i.test(fn)?await xlsxRows(await file.arrayBuffer()):[csvRows(await fileText(file))]}catch(e){throw Error(/cut off/.test(e.message)?e.message:"This file couldn't be opened. Download it from your bank again.")}
 const AMT=/amount|^\(?(debit|credit|withdrawal|deposit|charge|money (in|out)|paid (in|out))/i;
 books=books.map(b=>b.map(r=>r.map(x=>String(x??'')))).map(g=>({g,h:g.findIndex(r=>{const l=r.map(x=>x.trim());return l.length>2&&l.some(x=>/date/i.test(x)&&x.length<30)&&l.some(x=>AMT.test(x)&&!/date/i.test(x)&&x.length<40)})}));
 const headed=books.filter(b=>b.h>=0),same=b=>JSON.stringify(b.g[b.h].map(x=>x.trim().toLowerCase()));
 if(headed.some(b=>same(b)!==same(headed[0])))throw Error('This workbook has different kinds of sheets. Save the one with your transactions as CSV and add that.');
 const {g,h}=headed[0]||books.find(b=>b.g.length)||{g:[],h:-1},H=h<0?[]:g[h].map(x=>x.trim().toLowerCase());
 const body=h<0?g:headed.flatMap(b=>b.g.slice(b.h+1)),nums=i=>body.filter(r=>Number.isFinite(money(r[i]))).length;
 const col=(...res)=>{for(const re of res){const i=H.findIndex(x=>re.test(x));if(i>=0)return i}return -1},pay=re=>H.findIndex((x,i)=>re.test(x)&&!/date|card|number|limit|balance|foreign|original|local|indicator|\bno\b/.test(x)&&nums(i));let D,T,A,B,C,K=-1,Y=-1,Z=-1,X=-1;
 if(h>=0){D=col(/^trans.*date/,/^date/,/date/);T=col(/^merchant( name)?$/,/^description/,/^(payee|name|details|memo)/,/descr|payee|narrat|merchant/);K=col(/category/);Y=col(/^type/,/transaction type/);Z=col(/balance|running bal/);X=col(/^status/);
  B=pay(/debit(?!.*credit)|withdrawal|^charge|money out|paid out/);C=pay(/(?<!debit.*)credit|deposit|money in|paid in/);A=B>=0||C>=0?-1:pay(/amount/);if(A<0&&B<0&&C<0)A=pay(/debit|credit/)}
 else{const r=body.find(r=>r.some(x=>isoDay(x)&&/[/-]/.test(x))&&r.some(x=>Number.isFinite(money(x))));if(r){D=r.findIndex(x=>isoDay(x)&&/[/-]/.test(x));A=r.findIndex((x,i)=>i!==D&&/[.,]\d\d\D*$/.test(x)&&Number.isFinite(money(x)));T=r.reduce((b,x,i)=>i!==D&&i!==A&&x.length>(r[b]||'').length?i:b,r.length);B=C=-1}}
 if(!(D>=0&&T>=0&&(A>=0||B>=0||C>=0)))throw Error('No purchases found. The file needs a date, a description and an amount.');
 const dayFirst=body.some(r=>{const m=String(r[D]||'').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}/);return m&&+m[1]>12})&&!body.some(r=>{const m=String(r[D]||'').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}/);return m&&+m[2]>12});
 // debit columns that print every amount with a minus still mean money out
 const side=i=>i<0?1:body.filter(r=>money(r[i])<0).length>body.filter(r=>money(r[i])>0).length?-1:1,sb=side(B),sc=side(C);
 // Wells Fargo has no headings, but always a lone * in the third column, and minus is money out
 const wells=h<0&&body.filter(r=>r.some(x=>x.trim())).every(r=>(r[2]||'').trim()==='*');let bad=0;const raw=[];
 for(const r of body){if(!r.some(x=>x.trim()))continue;
  let a=A>=0?money(r[A]):NaN;if(A<0){const o=money(r[B]),i=money(r[C]);if(Number.isFinite(o)||Number.isFinite(i))a=(o||0)*sb-(i||0)*sc}
  const d=isoDay(r[D],dayFirst),t=(r[T]||'').trim(),shifted=h>=0&&r.slice(H.length).some(x=>x.trim()),written=[A,B,C].some(i=>i>=0&&/\d/.test(r[i]||''));
  if(shifted||(d&&written&&!Number.isFinite(a))||(!d&&/\d/.test(r[D]||'')&&written)){bad++;continue}
  if(!d||!Number.isFinite(a)||!a)continue; // headings, totals and zero lines
  if(X>=0&&/declin|void|cancel|fail/i.test(r[X]||''))continue;
  raw.push({d,t:t||'No description',k:K>=0?r[K]||'':'',y:Y>=0?r[Y]||'':'',a:cent(a),r,p:X>=0&&/pending/i.test(r[X]||'')})}
 if(!raw.length)throw Error(bad?'The dates or amounts in this file could not be read. Try the CSV version.':'No purchases found in this file.');
 const all=g.slice(0,Math.max(h,0)).flat().join(' ')+' '+H.join(' '),cardWords=raw.some(r=>/payment.{0,14}thank|payment received/i.test(r.t)),bank=!cardWords&&(Z>=0||raw.filter(r=>PAYROLL.test(r.t)).length>1||/checking/i.test(fn)),neg=raw.filter(r=>r.a<0).length;
 // ---- which sign means money out? Use the strongest proof the file gives, and count signs only as a last resort
 let unsure=false;if(A>=0){const flip=()=>{for(const r of raw)r.a=-r.a},more=l=>l.filter(r=>r.a<0).length*2>l.length;
  const W=H.findIndex((x,i)=>i!==A&&i!==T&&i!==D&&raw.every(r=>{const v=(r.r[i]||'').trim();return OUTWORD.test(v)||INWORD.test(v)})),way=r=>OUTWORD.test((r.r[W]||'').trim());
  const sales=raw.filter(r=>/^(sale|purchase|debit_card)$/i.test(r.y.trim())),pays=bank?[]:raw.filter(r=>/^payment$/i.test(r.y.trim())||PAYBILL.test(r.t)&&!FEE.test(r.t));
  if(W>=0&&!neg)for(const r of raw)r.a=way(r)?r.a:-r.a;
  else if(W>=0&&raw.some(way)){if(more(raw.filter(way)))flip()}
  else if(sales.length){if(more(sales))flip()}
  else if(wells||H.includes('reference number')&&H.includes('payee'))flip();
  else if(!bank&&H.includes('post date')&&H.includes('memo'))flip();
  else if(H.includes('purchased by')||H.includes('card member')||/^trans\. date/.test(H[0]||''));
  else if(pays.length&&!more(pays)&&pays.some(r=>r.a>0))flip();
  else if(pays.length&&more(pays));
  else if(bank){if(neg)flip();else if(Z>=0){ // no signs at all: the running balance shows which way each line went
    const bal=raw.map(r=>money(r.r[Z])),off=[1,-1].map(k=>raw.map((r,i)=>{const o=bal[i+k];return Number.isFinite(o)&&Number.isFinite(bal[i])?cent(bal[i]-o):NaN})),fit=off.map(o=>o.filter((v,i)=>Math.abs(Math.abs(v)-raw[i].a)<.005).length),best=off[fit[0]>=fit[1]?0:1];
    if(Math.max(...fit)>=Math.max(1,raw.length-1))raw.forEach((r,i)=>{if(best[i]>0||!Number.isFinite(best[i])&&(PAYROLL.test(r.t)||/deposit/i.test(r.t)))r.a=-r.a});else if(raw.some(r=>PAYROLL.test(r.t)||/deposit/i.test(r.t)))throw Error("This file doesn't show which lines are money in and which are money out. Try another download format from your bank.")}}
  else{if(neg*2>raw.length)flip();unsure=neg>0&&neg<raw.length&&Math.abs(neg*2-raw.length)<=2||raw.length<3}}
 const last4=(fn.match(/(?:^|\D)(\d{4})(?=_|\b|\D)/)||[])[1],amex=all.match(/\b(gold|platinum|green|blue cash|blue business|delta|hilton|marriott)\b/i);
 let who=/chase/i.test(fn)||H.includes('post date')&&H.includes('memo')?'Chase':/american express|\bamex/i.test(all+fn)||amex||H.includes('card member')?'Amex'+(amex?' '+amex[1].replace(/\b[a-z]/g,c=>c.toUpperCase()):''):H.includes('status')&&B>=0?'Citi':H.includes('purchased by')?'Apple Card':H.includes('card no.')?'Capital One':H.includes('reference number')&&H.includes('payee')?'Bank of America':/^trans\. date/.test(H[0]||'')?'Discover':wells?'Wells Fargo':'';
 if(who==='Chase'&&last4)who+=' '+last4;if(!who){who=fn.replace(/\.\w+$/,'').replace(/[_\-\d()]+/g,' ').replace(/\b(activity|transactions?|export|download|statement|history|year|to|date|csv)\b/gi,'').replace(/\s+/g,' ').trim();who=who.length>2?who[0].toUpperCase()+who.slice(1,22):bank?'Debit card':'Credit card'}else if(bank)who+=' debit';
 // Amex pads the shop's name to 20 letters and then adds the city
 if(/^Amex/.test(who))for(const r of raw)if(r.t.length>20&&!/amazon|disney/i.test(r.t))r.t=r.t.slice(0,20).trim();
 // when the bank says which lines used the debit card, only those count
 const marks=bank&&raw.some(r=>r.a>0&&BYCARD.test(r.y+' '+r.t));
 const why=r=>{const s=r.t;if(!bank)return cardLine(s,r.y,r.a);
  if(r.a<0)return BYCARD.test(r.y+' '+s)||GIVEBACK.test(s)&&!NOTSHOP.test(s)?'':'deposits';
  const l=LEFT.find(l=>l[1].test(s));if(l)return l[0];if(HOUSE.test(s))return 'rent, mortgage and loans';return (marks?!BYCARD.test(r.y+' '+s):/^check\b/i.test(s))?'payments not made by card':''};
 const rows=[],out=[];for(const r of raw){const [n,c]=sort(r.t,r.k),y=why(r),x={d:r.d,n,c,a:r.a};if(r.p)x.p=1;if(y)out.push({...x,why:y});else rows.push(x)}
 // a credit from a place with no purchase could be a payment written in words we don't know: leave out the likely ones, ask about the rest
 if(!bank){const shops=new Set(rows.filter(r=>r.a>0).map(r=>r.n));for(let i=rows.length;i--;){const x=rows[i];if(x.a>=0||shops.has(x.n))continue;if(PAYISH.test(x.n)&&!GIVEBACK.test(x.n)&&!FEE.test(x.n))out.push({...rows.splice(i,1)[0],why:'card payments'});else if(x.c==='Not sorted')x.q=1}}
 if(!rows.length)throw Error('Only payments and transfers in this file, no purchases.');const ds=raw.map(r=>r.d).sort();
 return {name:fn,who,bank,from:ds[0],to:ds[ds.length-1],rows,out,bad,unsure,left:tally(out)}}
const tally=out=>{const l={};for(const x of out||[])l[x.why]=(l[x.why]||0)+1;return l};
// ---- joining files. A purchase that is in both files counts once; a purchase in only one of them is never lost
const rowId=x=>x.d+'|'+x.n+'|'+x.a,within=(rows,f)=>rows.filter(x=>x.d>=f.from&&x.d<=f.to);
const shared=(a,b)=>{const m={};for(const x of a)m[rowId(x)]=(m[rowId(x)]||0)+1;let n=0;for(const x of b)if(m[rowId(x)]>0){m[rowId(x)]--;n++}return n};
const union=(old,add)=>{const m={};for(const x of old)m[rowId(x)]=(m[rowId(x)]||0)+1;return [...old,...add.filter(x=>!(m[rowId(x)]-->0))]};
// scans spell shops differently and may print the posting day, so they match on the amount and a nearby day
const near=(a,b)=>{const left=[...a];return b.map(x=>{let k=-1,best=5;left.forEach((y,i)=>{const g=Math.abs(new Date(y.d)-new Date(x.d))/864e5+(y.n===x.n?0:.5);if(y.a===x.a&&g<best){best=g;k=i}});return k<0?null:left.splice(k,1)[0]})};
const sameCard=(hits,n)=>hits>0&&hits>=n*.5;
function join(files,r){
 const mine=f=>f.src===r.who||f.who===r.who;let name=r.who,at=-1,best=0,free=-1;
 for(let i=0;i<files.length;i++){const f=files[i];if(f.scan)continue;const A=within(f.rows,r),B=within(r.rows,f),n=Math.min(A.length,B.length),both=shared(A,B);
  if(both>best&&(mine(f)?both>=n*.3:n>=3&&both>=n*.8)){best=both;at=i}else if(!n&&mine(f)&&free<0)free=i}
 if(at<0)at=free;
 // the same bank and the same days but different purchases means a second card, not a newer copy
 if(at<0)for(let k=2;files.some(f=>f.who===r.who||f.src===r.who);k++)r.who=`${name} ${k}`;
 if(at<0){files.push({...r,src:name});at=files.length-1}
 else{const f=files[at],live=l=>(l||[]).filter(x=>!(x.p&&x.d>=r.from&&x.d<=r.to)),rows=union(live(f.rows),r.rows),have=new Set(rows.map(rowId)),out=union(live(f.out),r.out||[]).filter(x=>!(x.back||have.has(rowId(x))));
  files[at]={...f,rows,out,left:tally(out),bad:Math.max(f.bad||0,r.bad||0),unsure:f.unsure&&r.unsure,from:f.from<r.from?f.from:r.from,to:f.to>r.to?f.to:r.to}}
 // purchases already read from a PDF or photo of this same card come out of the scan
 const f=files[at];for(let i=files.length;i--;){const s=files[i];if(!s.scan)continue;const hit=near(within(f.rows,{from:shift(s.from,-5),to:shift(s.to,5)}),s.rows);if(!sameCard(hit.filter(Boolean).length,s.rows.length))continue;const rows=s.rows.filter((x,k)=>!hit[k]);if(rows.length)files[i]={...s,rows,skipped:[...(s.skipped||[]),...s.rows.filter((x,k)=>hit[k])]};else files.splice(i,1)}
}
const shift=(d,n)=>new Date(+new Date(d+'T00:00Z')+n*864e5).toISOString().slice(0,10);

let pdfReady,ocrReady
const blobJS=s=>URL.createObjectURL(new Blob([Uint8Array.from(s,c=>c.charCodeAt(0))],{type:'text/javascript'}))
const getScript=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(Error('offline'))};document.head.append(e)})
async function readPages(file,status){
 const pages=[]
 let worker,doc
 async function scan(canvas){
  status.textContent='Reading your image. This can take a minute…'
  try{
   const timeout=new Promise((_,reject)=>setTimeout(()=>reject(Error()),60000))
   const base='https://cdn.jsdelivr.net/npm/'
   ocrReady??=new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src=base+'tesseract.js@5.1.1/dist/tesseract.min.js'
    s.onload=resolve;s.onerror=reject;document.head.append(s)
   })
   await Promise.race([ocrReady,timeout])
   worker??=await Promise.race([timeout,Tesseract.createWorker('eng',1,{
    workerPath:base+'tesseract.js@5.1.1/dist/worker.min.js',
    corePath:base+'tesseract.js-core@5.1.1',
    langPath:base+'@tesseract.js-data/eng@1.0.0/4.0.0_best_int',
    errorHandler:e=>console.warn(String(e))
   })])
   return (await Promise.race([worker.recognize(canvas),timeout])).data.text
  }catch(e){console.warn(String(e));ocrReady=null;return '[Image recognition unavailable. Check your connection or enter rows manually.]'}
 }
 try{
  if(!/\.pdf$/i.test(file.name)){
   const bitmap=await createImageBitmap(file)
   const c=document.createElement('canvas'),scale=Math.min(2,3000/Math.max(bitmap.width,bitmap.height))
   c.width=bitmap.width*scale;c.height=bitmap.height*scale
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
   return [await scan(c)]
  }
  pdfReady??=getScript('pdf.js?v=21').then(()=>window.loadPdf()).catch(e=>{pdfReady=null;throw Error('offline')})
  const pdf=await pdfReady
  doc=await pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise
  for(let i=1;i<=doc.numPages;i++){
   status.textContent='Reading page '+i+' of '+doc.numPages
   const page=await doc.getPage(i),lines=[]
   for(const item of (await page.getTextContent()).items){
    if(!item.str?.trim())continue
    const [,,,,x,y]=item.transform
    let line=lines.find(l=>Math.abs(l.y-y)<3)
    if(!line)lines.push(line={y,words:[]})
    line.words.push({x,s:item.str})
   }
   let value=lines.sort((a,b)=>b.y-a.y).map(l=>l.words.sort((a,b)=>a.x-b.x).map(w=>w.s).join(' ')).join('\n')
   if(!candidates(value).rows.length&&await page.getOperatorList().then(o=>o.fnArray.some(n=>[pdf.OPS.paintImageXObject,pdf.OPS.paintInlineImageXObject].includes(n)))){
    const v=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(3,3000/Math.max(v.width,v.height))})
    const c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height
    await page.render({canvasContext:c.getContext('2d'),viewport}).promise
    value=(await scan(c)) || value
   }
   pages.push(value);page.cleanup()
  }
  return pages
 }catch(e){throw Error(e.message==='offline'?'The PDF reader could not load. Check your connection and try again.':e.name==='PasswordException'?'Unlock this PDF before importing it.':'Could not open this document. Try a CSV or another image.')}
 finally{worker?.terminate();await doc?.destroy()}
}
function matchKey(r){return JSON.stringify([r.d,r.n.trim().toLowerCase(),r.a])}
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),MONRE='(?:jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*\\.?';
const PDATE='(?:\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}[/-]\\d{1,2}(?:[/-](?:\\d{4}|\\d{2}))?|'+MONRE+'\\s+\\d{1,2}(?:,?\\s+20\\d\\d)?)(?![\\d/])';
// the year a statement is about: its latest printed full date. A December line on a January statement belongs to the year before
function docDay(text){const max=shift(new Date().toISOString().slice(0,10),60);let best='';for(const m of text.matchAll(new RegExp(PDATE,'gi'))){const d=pdfDay(m[0],'');if(d&&d>'2000'&&d<=max&&d>best)best=d}return best}
function pdfDay(s,ref){s=s.trim();let y,m,d,x;if(x=s.match(/^(\d{4})-(\d+)-(\d+)$/))[,y,m,d]=x;else if(x=s.match(/^(\d+)[/-](\d+)(?:[/-](\d+))?$/))[,m,d,y]=x;else if(x=s.match(/^([a-z]{3})[a-z]*\.?\s+(\d+)(?:,?\s+(\d{4}))?$/i)){m=MON.indexOf(x[1].toLowerCase())+1;d=x[2];y=x[3]}else return '';
 if(y)return realDay(y.length===2?'20'+y:y,+m,+d);if(!ref)return '';const now=realDay(ref.slice(0,4),+m,+d);return now&&now<=ref?now:realDay(ref.slice(0,4)-1,+m,+d)}
function candidates(text,ref){ref||=docDay(text)||new Date().toISOString().slice(0,10);
 const start=new RegExp('^\\W{0,2}('+PDATE+')\\s*(?:'+PDATE+'\\s+)?','i'),end=/((?:[(+\-\u2212$]\s*)*\d[\d,]*\.\d{2}\)?-?)(?:\s*(CR|DR))?$/i;
 const rows=[],out=[],lines=text.trim().split(/\n/).map(s=>s.trim());let receipt,bad=0,twice=0;const printed=[];
 const statement=/statement|minimum payment|account (ending|number)|credit limit/i.test(text);
 for(const line of lines){
  const m=line.match(start),cash=line.match(end);
  const sumUp=line.match(/^(?:total\s+)?(?:new\s+)?(?:purchases|charges|transactions)\b[^\d$]*\$?\s*(\d[\d,]*\.\d{2})$/i);if(sumUp)printed.push(Number(sumUp[1].replace(/,/g,'')));
  if(!cash){if(m&&/\d\.\d{2}\b/.test(line))bad++;continue}
  const a=Number(cash[1].replace(/[^\d.]/g,''))*(/[-\u2212(]|CR/i.test(cash[0])||/\b(refund|reversal|merchandise return|purchase return)\b/i.test(line)?-1:1);if(!a)continue;
  if(!statement&&/^(grand\s+total|total(?:\s+paid)?|amount due)\b(?!.*(saving|saved|tax|item|discount))/i.test(line)&&!(receipt&&/^grand/i.test(receipt[3])))receipt=[pdfDay((text.match(new RegExp(PDATE,'i'))||[''])[0],ref),lines[0],a,line];
  if(!m)continue;
  const merchant=line.slice(m[0].length,Math.max(m[0].length,cash.index)).trim().replace(/[$+\-\s]+$/,''),d=pdfDay(m[1],ref);
  if(/\s\$?-?\d[\d,]*\.\d{2}$/.test(' '+merchant)){twice++;continue}
  if(!merchant||!d){bad++;continue}
  if(/^((previous|new|opening|closing|beginning|ending|statement) balance|total\b(?! wine)|minimum payment.*)$/i.test(merchant)||/^total (?!wine)/i.test(merchant))continue;
  const y=cardLine(merchant,'',a)||(!FEE.test(merchant)&&!GIVEBACK.test(merchant)&&(PAYBILL.test(merchant)||a<0&&PAYISH.test(merchant))?'card payments':'');
  (y?out:rows).push([d,merchant,a,y])
 }
 return {rows:rows.length||out.length?rows:receipt?[receipt]:[],out,bad,twice,printed}
}
async function scanDoc(file,files,status){
 const fingerprint=globalThis.crypto?.subtle ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).join('-') : null
 if(fingerprint&&files.some(f=>f.fingerprint===fingerprint))throw Error('This file has already been imported. Your edits were kept.')
 status.textContent='Opening '+file.name+'…';const pages=await readPages(file,status),text=pages.join('\n'),ref=docDay(text),found=pages.map(p=>candidates(p,ref));
 let missing=sum0(found,p=>p.bad);const lines=sum0(found,p=>p.rows.length),twice=sum0(found,p=>p.twice),make=([d,t,a,y])=>{const [n,c]=sort(t,'');return {d,n,c,a:cent(a),...(y?{why:y}:{})}};
 // two amounts per line is a running balance: guessing which one is the purchase would make the total wrong
 if(twice>lines)throw Error('This looks like a bank account statement with a running balance, which cannot be read reliably. Download the CSV from your bank.');
 missing+=twice;const read=found.flatMap(p=>p.rows).map(make).filter(r=>r.d||!++missing),out=found.flatMap(p=>p.out).map(make);
 if(!read.length)throw Error('No dated purchases found. Try a clearer image with dates and amounts, or a CSV.');
 // a statement prints its own purchase total, so compare with it
 const printed=found.flatMap(p=>p.printed),buys=read.filter(r=>r.a>0),try_=[sum0(buys,r=>r.a),sum0(buys.filter(r=>!FEE.test(r.n)),r=>r.a),sum0(read,r=>r.a),sum0(read.filter(r=>!FEE.test(r.n)),r=>r.a)].map(cent),match=printed.some(p=>try_.includes(p)),check=printed.length?{ok:match,printed:printed.sort((a,b)=>Math.abs(a-try_[0])-Math.abs(b-try_[0]))[0],read:try_[0]}:null;
 if(match)missing=0;
 const all=[...read,...out].map(r=>r.d).sort(),from=all[0],to=all.at(-1);let rows=read,skipped=[];
 for(const f of files){const hit=near(within(f.rows,{from:shift(from,-5),to:shift(to,5)}),rows);if(!sameCard(hit.filter(Boolean).length,rows.length))continue;skipped=[...skipped,...rows.filter((x,k)=>hit[k])];rows=rows.filter((x,k)=>!hit[k]);if(!rows.length)break}
 if(!rows.length)throw Error('All detected purchases already appear in your files.');
 let who=file.name.slice(0,32),i=1
 while(files.some(f=>f.who===who||f.src===who))who=file.name.slice(0,28)+' '+(++i)
 return {name:file.name,who,bank:false,from,to,rows,out,left:tally(out),scan:true,missing,skipped,check,fingerprint}
}
const sum0=(l,f)=>l.reduce((s,x)=>s+f(x),0);
async function reviewDoc(file,files){
 const box=document.createElement('dialog');box.setAttribute('aria-label','Edit scanned purchases')
 box.id='checkDoc'
 box.innerHTML='<form><h2>Edit scanned purchases</h2><strong></strong><p>Check every amount and date. Missing years default to this year. Use negative amounts for refunds. Exclude payments and balances.</p><details><summary>See extracted text</summary><pre></pre></details><section></section><button type="button">+ Add a row</button><p role="status"></p><footer><button type="button">Cancel</button><button class="btn">Save changes</button></footer></form>'
 document.body.append(box)
 const q=s=>box.querySelector(s),status=q('[role=status]'),list=q('section')
 q('strong').textContent=file.name
 q('footer .btn').disabled=true;status.textContent='Opening document…'
 box.showModal()
 
 const result=new Promise(resolve=>box.onclose=()=>resolve(box.rows))
 q('footer button').onclick=()=>box.close()
 try{
 q('details').hidden=true
 const known=new Set()
 function update(){
  const seen=new Set(known),rows=[]
  for(const el of list.children){
   const [check,d,t,a]=el.querySelectorAll('input')
   const [n,c]=[t.value.trim(),sort(t.value.trim(),'')[1]],r={d:d.value,n,c,a:Number(a.value)}
   const key=matchKey(r),dup=seen.has(key)
   if(el.key!==key && (dup || el.key===undefined || el.duplicate)){check.checked=!dup;el.key=key}el.key=key;el.duplicate=dup;
   el.querySelector('small').textContent=dup?'Possible duplicate':''
   for(const field of [d,t,a])field.required=check.checked
   if(check.checked){rows.push(r);seen.add(key)}
  }
  status.textContent=rows.length+' selected · $'+rows.reduce((s,r)=>s+r.a,0).toFixed(2)
  q('footer .btn').disabled=!rows.length
  return rows
 }
 function add([date='',name='',amount='']=[]){
  const el=document.createElement('div')
  el.innerHTML='<input aria-label="Include" type="checkbox"><input aria-label="Date" type="date"><input aria-label="Merchant" placeholder="Merchant" pattern=".*\\S.*"><input aria-label="Amount" placeholder="USD" type="number" step=".01"><small></small>'
  const [,d,t,a]=el.querySelectorAll('input')
  d.value=date;t.value=name;a.value=amount;list.append(el)
 }
 for(const r of file.rows)add([r.d,r.n,r.a])
 update()
 for(const e of list.children)e.querySelector('input').checked=true
 for(const r of file.skipped||[]){add([r.d,r.n,r.a]);update();list.lastChild.querySelector('input').checked=false;list.lastChild.querySelector('small').textContent='Skipped match'}
 update();list.oninput=update
 q('section + button').onclick=()=>{add();update();list.lastChild.querySelector('[type=date]').focus()}
 q('form').onsubmit=e=>{
  e.preventDefault()
  const rows=update()
  if(!rows.length||rows.some(r=>!r.n||!r.a)){status.textContent='Enter a merchant and a nonzero amount for each selected row.';return}
  const ds=rows.map(r=>r.d).sort()
  let who=file.name.slice(0,32),i=1
  while(files.some(f=>f.who===who||f.src===who))who=file.name.slice(0,28)+' '+(++i)
  box.rows={name:file.name,who,bank:false,from:ds[0],to:ds.at(-1),rows,left:{}}
  box.close()
 }
 return await result
 }finally{box.remove()}
}
