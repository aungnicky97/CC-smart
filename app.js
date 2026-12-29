{
const $=id=>document.getElementById(id),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==='button')e.type='button';return e};
const usd=v=>(v<0?'-':'')+'$'+Math.abs(Math.round(v)).toLocaleString('en-US'),cents=v=>(Math.round(v*100)/100+0).toLocaleString('en-US',{style:'currency',currency:'USD'});
const mon=(m,l='short')=>new Date(m+'-15T12:00').toLocaleString('en-US',{month:l}),day=d=>new Date(d+'T12:00').toLocaleString('en-US',{month:'short',day:'numeric'}).replace(' ','\u00a0'),sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0),mid=a=>{const s=[...a].sort((x,y)=>x-y);const n=s.length;return n?(s[(n-1)>>1]+s[n>>1])/2:0},col=g=>`var(--c${g})`;
// ---- sample year: made-up amounts at places people know, with a fixed seed
const sample=()=>{let s=7;const R=()=>(s=s*16807%2147483647)/2147483647,rnd=(a,b)=>Math.round((a+R()*(b-a))*100)/100,A=[],B=[],C=[];
 for(let m=1;m<=12;m++){const d=x=>`2026-${String(m).padStart(2,'0')}-${String(x).padStart(2,'0')}`,put=(L,x,n,c,a)=>L.push({d:d(x),n,c,a});
  for(let i=0;i<5;i++)put(A,2+i*5,["Trader Joe's",'Costco','Whole Foods'][i%3],'Groceries',rnd(48,112));for(let i=0;i<7+m%3;i++)put(A,1+i*3,...[['Chipotle','Restaurants'],['Starbucks','Coffee'],['Panda Express','Restaurants'],['DoorDash','Food delivery']][Math.floor(R()*4)],rnd(9,58));
  put(A,6,'Netflix','Subscriptions',m<7?15.49:17.99);put(A,9,'Spotify','Subscriptions',11.99);put(A,3,'Planet Fitness','Gym & fitness',24.99);put(A,12,'iCloud storage','Subscriptions',9.99);put(A,14,'Verizon','Phone & internet',45);put(A,22,'HelloFresh','Groceries',71.5);
  put(B,8,'Shell','Gas',rnd(34,52));put(B,21,'Shell','Gas',rnd(34,52));put(B,17,'GEICO','Car & insurance',128);put(B,25,...[['Target','Shopping'],['Amazon','Shopping'],['IKEA','Home & garden']][m%3],rnd(35,m>10?320:140));
  if(m===3||m===8){put(B,11,'Delta Air Lines','Travel',rnd(380,520));put(B,19,'Marriott','Travel',rnd(420,760))}if(m%4===1)put(B,15,'Dentist','Doctor & dentist',rnd(60,190));
  put(C,5,'Electric company','Utilities',m>5&&m<10?rnd(150,210):rnd(70,110));for(let i=0;i<3;i++)put(C,4+i*9,['Walmart','Walgreens','Circle K'][i],['Groceries','Pharmacy','Gas'][i],rnd(12,64));if(m===5)put(C,20,'JT Services','Not sorted',240)}
 B.push({...B.find(r=>r.n==='Target')});
 return [['Everyday credit',A],['Travel credit',B],['Debit card',C]].map(([who,rows],i)=>({id:'s'+i,name:who,who,bank:i===2,from:'2026-01-01',to:'2026-12-31',rows,left:{}}))};
const sampleCash=()=>Array.from({length:12},(_,i)=>[['Farmers market','Groceries',38],['Haircut','Hair & beauty',30]].map(([n,c,v],j)=>({id:'c'+i+j,n,c,a:v+(i*7+j*5)%11,d:`2026-${String(i+1).padStart(2,'0')}-${j?16:10}`}))).flat();
const blank=()=>({sample:false,files:[],rules:{},names:{},gone:{},ok:{},hand:[]});
let S={...blank(),sample:true,files:sample(),hand:sampleCash()},year='',pick='',og=-1,grp='',look=false,shown=10,last=null,errs=[],V={};
const KEY='tidysum';let keepOn=false;
const persist=()=>{try{keepOn&&!S.sample?localStorage.setItem(KEY,JSON.stringify(S)):localStorage.removeItem(KEY);return true}catch{return false}};
// ---- numbers
function period(rows){
 const m=[...new Set(rows.map(r=>r.d.slice(0,7)))].sort()
 if(!m.length)return ''
 const a=m[0],b=m.at(-1),y=a.slice(0,4),z=b.slice(0,4)
 const num=v=>12*Number(v.slice(0,4))+Number(v.slice(5))
 if(m.length!==num(b)-num(a)+1)return m.length+' selected months'+(y===z?' in '+y:' ('+y+'–'+z+')')
 if(m.length===12&&y===z)return y
 return (a===b?'':mon(a,'long')+(y===z?'':' '+y)+'–')+mon(b,'long')+' '+z
}
// anything that could make the total wrong is said out loud, next to the total
function alerts(f){const L=[],k=f.bad||0;
 if(k)L.push(`${k} ${k===1?'line':'lines'} in ${f.who} could not be read, so your total may be off. Try the other download format from your bank.`);
 if(f.unsure)L.push(`${f.who} doesn't say which lines are refunds. Check them under Fix a purchase.`);
 if(f.check&&!f.check.ok)L.push(`${f.who} says purchases were ${cents(f.check.printed)}, but we read ${cents(f.check.read)}. Use the CSV from your bank for an exact total.`);
 else if(f.scan&&!f.check)L.push(`${f.who} was read from a PDF or photo. Compare the total with your statement, or use a CSV.`);
 return L}
function leftOut(){const e=$('left'),L=S.sample?[]:S.files.flatMap(f=>(f.out||[]).map((x,i)=>({...x,f,i}))).filter(x=>x.d.startsWith(year)).sort((a,b)=>a.d<b.d?1:-1),was=e.open;e.replaceChildren();e.hidden=!L.length;if(!L.length)return;e.open=was;
 const by={};for(const x of L)(by[x.why]??=[]).push(x);e.append(mk('summary','',`Not in your total: ${L.length} ${L.length===1?'line':'lines'}`));
 for(const [k,l] of Object.entries(by)){e.append(mk('h4','',k[0].toUpperCase()+k.slice(1)+', '+cents(Math.abs(sum(l,x=>x.a)))));for(const x of l){const r=mk('div'),b=mk('button','','Count it');b.setAttribute('aria-label',`Count ${x.n}, ${cents(x.a)}`);b.onclick=()=>act(()=>{const {why,f,i,...row}=x;S.files=S.files.map(y=>y.id!==f.id?y:{...y,rows:[...y.rows,row],out:y.out.filter((_,j)=>j!==i),left:tally(y.out.filter((_,j)=>j!==i))})},`Added ${x.n} to your total.`);r.append(mk('span','',`${day(x.d)}, ${x.n}`),mk('span','num',cents(x.a)),b);e.append(r)}}}
function exportControls(){
 const wrap=$('receiptActions');wrap.replaceChildren()
 if(!V.T.length)return
 const button=(label,fn)=>{const el=mk('button','',label);el.onclick=fn;wrap.append(el)}
 button('Share receipt',openExport)
 for(const f of S.files.filter(f=>f.scan)){
  button('Edit '+f.who,async()=>{
   const edit=await reviewDoc(f,[])
   if(edit)act(()=>{S.files=S.files.map(x=>x===f?{...x,rows:edit.rows,from:edit.from,to:edit.to,skipped:[],missing:0,check:x.check?{...x.check,ok:true}:{ok:true}}:x)},'Updated purchases.')
  })
  if(f.missing||f.skipped?.length)wrap.append(mk('small','',(f.missing?f.missing+(f.missing===1?' line':' lines')+' could not be read. ':'')+(f.skipped?.length?f.skipped.length+' matching entries skipped.':'')+' Check '+f.who+'.'))
 }
}
function openExport(){
 const box=document.createElement('dialog');box.id='exportBox';box.setAttribute('aria-label','Share receipt')
 box.className='modal'
 box.innerHTML='<button class="closeX" id="dismiss" aria-label="Close">×</button><h2>Share receipt</h2><div class="seg"><button aria-pressed="true">Post · 4:5</button><button aria-pressed="false">Story · 9:16</button></div><canvas width="1080" aria-label="Receipt preview"></canvas><label>Include roast<input type="checkbox" id="include"></label><label>Show dollar amounts<input type="checkbox" id="amounts"></label><label>Show merchant names<input type="checkbox" id="shops"></label><label>Include all years<input type="checkbox" id="allDates"></label><div class="pair"><button id="savePNG">Save PNG</button><button id="nativeShare">Share</button></div><p role="status"></p>'
 let height=1350
 const canRoast=lastRoast?.key===stateKey()
 const tabs=box.querySelectorAll('.seg button')
 tabs.forEach((t,i)=>t.onclick=()=>{height=i?1920:1350;tabs.forEach(x=>x.setAttribute('aria-pressed',x===t));draw()})
 document.body.append(box);box.onclose=()=>box.remove();box.showModal()
 const canvas=box.querySelector('canvas'),status=box.querySelector('p')
 $('dismiss').onclick=()=>box.close()
 $('allDates').parentElement.hidden=V.years.length<2
 $('include').checked=canRoast;$('include').parentElement.hidden=!canRoast
 let file,rev=0
 const save=()=>{if(!file)return;track('shared-receipt');const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 $('savePNG').onclick=save
 $('nativeShare').onclick=async()=>{
  if(!file)return
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});track('shared-receipt');return}}catch(e){if(e.name==='AbortError')return}
  status.textContent='Sharing unavailable here. Saving a PNG instead.';save()
 }
 function draw(){
  const id=++rev,rows=$('allDates').checked?V.allRows:V.T,money=$('amounts').checked,shops=$('shops').checked
  const H=canvas.height=height,ctx=canvas.getContext('2d'),offset=(H-1350)/2
  file=null;status.textContent='';$('savePNG').disabled=$('nativeShare').disabled=true
  const ink='#123b32',green='#127453',paper='#fffdf4'
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function text(str,x,y,size,weight=600,color=ink,align='left',max=850){
   ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y,max)
  }
  rect(0,0,1080,H,ink);ctx.translate(0,offset)
  rect(65,66,950,1210,paper)
  for(let x=65;x<1015;x+=38){ctx.beginPath();ctx.arc(x+19,1276,11,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill()}
  const show=canRoast&&$('include').checked&&!$('allDates').checked
  $('include').disabled=$('allDates').checked
  function center(str,y,size,italic=false){
   ctx.textAlign='center';ctx.fillStyle=ink;ctx.font=(italic?'italic ':'')+'bold '+size+'px Georgia,serif';ctx.fillText(str,540,y,835)
  }
  center('Actual Spend',164,66)
  text((S.sample?'Sample · ':'')+period(rows),540,222,35,500,green,'center')
  const positive=rows.filter(t=>t.a>0),gross=sum(positive,t=>t.a)
  if(show){
   const parts=lastRoast.title.split(' '),n=Math.ceil(parts.length/2)
   center(parts.slice(0,n).join(' '),335,78)
   const end=parts.slice(n).join(' ')
   ctx.font='italic bold 78px Georgia,serif'
   const w=Math.min(840,ctx.measureText(end).width+20)
   rect(540-w/2,371,w,56,'#ffcf52');center(end,420,78,true)
  }else center(money?cents(sum(rows,t=>t.a)):positive.length+' purchases',367,86)
  if(show&&money)text(cents(sum(rows,t=>t.a))+' net',540,479,35,600,green,'center')
  for(let x=119;x<958;x+=30)rect(x,508,17,3,green)
  const groups=fold(GROUPS.map((name,i)=>({name,value:sum(positive.filter(t=>CATS[t.c]===i),t=>t.a)})).filter(x=>x.value).sort((a,b)=>b.value-a.value),5)
  groups.forEach(({name,value},i)=>{
   const y=576+i*Math.min(147,417/Math.max(1,groups.length-1))
   text(name,119,y,35,600,ink,'left',540)
   text(money?cents(value):(value/gross*100).toFixed(1)+'%',960,y,34,700,ink,'right',290)
   rect(119,y+17,841,13,'#e5e9df');rect(119,y+17,841*value/gross,13,i?'#459a70':'#e6ab2f')
  })
  text('Purchase categories before refunds',540,1070,26,400,green,'center')
  if(shops){
   const counts=new Map();for(const t of positive)counts.set(t.n,(counts.get(t.n)||0)+1)
   text([...counts].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join('  ·  '),540,1130,34,600,ink,'center')
  }
  text(location.protocol==='https:'?new URL('.',location.href).host+new URL('.',location.href).pathname.replace(/^\/$/,''):'actualspend.com',540,1215,30,600,green,'center')
  canvas.toBlob(blob=>{
   if(id!==rev||!box.open)return
   if(!blob){status.textContent='Could not create image.';return}
   file=new File([blob],'Actual-Spend-'+H+'.png',{type:'image/png'})
   $('savePNG').disabled=$('nativeShare').disabled=false
  },'image/png')
 }
 box.onchange=draw;draw()
}

function work(){const seen={},tx=[],same=sameName(S.files.flatMap(f=>f.rows.map(r=>r.n)));for(const f of S.files)for(const r of f.rows){const b=[f.id,r.d,r.n,r.a].join('|'),n=seen[b]=(seen[b]||0)+1,key=b+'|'+n;if(!S.gone[key]){const w=same[r.n]||r.n;tx.push({...r,key,was:w,n:S.names[w]||w,to:f.to,who:f.who,c:S.rules[w]||r.c,ruled:!!S.rules[w]})}}
 for(const h of S.hand)tx.push({d:h.d||h.m+'-15',n:h.n,c:h.c,a:h.a,key:h.id,hand:h.id,who:'Cash',ruled:true});
 const ys={};for(const t of tx)ys[t.d.slice(0,4)]=(ys[t.d.slice(0,4)]||0)+1;const years=Object.keys(ys).sort();if(!ys[year])year=years.sort((a,b)=>ys[b]-ys[a])[0]||String(new Date().getFullYear());
 const T=tx.filter(t=>t.d.startsWith(year));const real=[...new Set(T.map(t=>t.d.slice(0,7)))].sort(),months=[];if(real.length)for(let i=+real[0].slice(5);i<=+real[real.length-1].slice(5);i++)months.push(year+'-'+String(i).padStart(2,'0'));
 const dup={},asked={};for(const t of T){t.g=CATS[t.c]??OTHER;t.ask='';if(!S.ok[t.key]){if(t.q&&t.a<0&&!t.ruled)t.ask='Refund or card payment?';else if(t.c==='Not sorted'&&!t.ruled&&!asked[t.was]){t.ask='What is this?';asked[t.was]=1}const q=t.d+t.n+t.a;if(!t.hand&&t.a>=5){if(dup[q])t.ask='Charged twice?';dup[q]=1}}}
 T.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);const by={};for(const m of months)by[m]={m,t:0,g:GROUPS.map(()=>0)};for(const t of T){const b=by[t.d.slice(0,7)];b.t+=t.a;b.g[t.g]+=t.a}
 const M=Object.values(by),P={};
 // a month that has only just started or isn't over yet would pull the averages down, so they skip it
 const ends=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate(),whole=m=>{const c=S.files.filter(f=>f.from.slice(0,7)<=m&&f.to.slice(0,7)>=m);if(!c.length)return true;const lo=c.map(f=>f.from).sort()[0],hi=c.map(f=>f.to).sort().pop();return !(hi.startsWith(m)&&+hi.slice(8)<ends(m)-6)&&!(lo.startsWith(m)&&+lo.slice(8)>7)};let full=M.filter(m=>whole(m.m));
 const pv={};for(const t of tx)if(t.d.startsWith(String(year-1)))pv[t.d.slice(0,7)]=(pv[t.d.slice(0,7)]||0)+t.a;const pf=Object.keys(pv).filter(whole),prev=pf.length>2?mid(pf.map(m=>pv[m])):0,few=M.length<3;
 if(full.length<3)full=M;const part=M.filter(m=>!whole(m.m)&&!full.includes(m)).map(m=>m.m);
 for(const t of T)if(!t.hand&&t.a>=3)(P[t.was]??=[]).push(t);
 const rep=[],once=[],typ=mid(full.map(m=>m.t));
 for(const l of Object.values(P)){const t=l[0],ms=new Set(l.map(x=>x.d.slice(0,7))).size,bill=['Rent','Utilities','Phone & internet'].includes(t.c),same=l.filter((x,i)=>i&&Math.abs(x.a-l[i-1].a)<=x.a*.02).length/(l.length-1||1);
  const gap=l.slice(1).map((x,i)=>(new Date(l[i].d)-new Date(x.d))/864e5),g=mid(gap),often=g>=6&&g<=16&&same>=.65&&gap.filter(x=>Math.abs(x-g)<=3).length>=gap.length*.7,late=often?g+5:45;
  if(ms>=3&&(often||l.length<=ms*1.35&&(bill||same>=.65))){if((new Date(t.to)-new Date(t.d))/864e5<=late){const old=l[l.length-1].a,rose=l.filter(x=>Math.abs(x.a-old)<.005).length>1&&old>t.a*.6,flat=same>=.65,mo=often?t.a*365/12/g:flat?t.a:sum(l,x=>x.a)/ms;rep.push({every:often?g<10?'week':'2 weeks':'',k:t.was,n:t.n,c:t.c,g:t.g,l,mo,flat,up:flat&&rose&&t.a>old*1.02?old:0})}}
  else if(l.length<=6&&!['Groceries','Gas'].includes(t.c))for(const x of l)if(x.a>=Math.max(100,typ*.05)&&!T.some(y=>y.was===x.was&&Math.abs(y.a+x.a)<.005))once.push(x)}
 if(few)rep.splice(0,99,...Object.values(P).filter(l=>l.length<=M.length&&(['Subscriptions','Phone & internet','Utilities','Rent','Gym & fitness'].includes(l[0].c)||/insurance|geico|progressive|allstate|state farm/i.test(l[0].n))).map(l=>({k:l[0].was,n:l[0].n,c:l[0].c,g:l[0].g,l,mo:sum(l,x=>x.a)/l.length,flat:true,up:0,every:'',maybe:true})));if(few){const k=new Set(rep.map(x=>x.k));for(let i=once.length;i--;)if(k.has(once[i].was))once.splice(i,1)}
 const O={};for(const t of once)(O[t.was]??={k:t.was,n:t.n,c:t.c,g:t.g,l:[]}).l.push(t);const big=Object.values(O).map(x=>({...x,mo:sum(x.l,t=>t.a)}));rep.sort((a,b)=>b.mo-a.mo);big.sort((a,b)=>b.mo-a.mo);
 const fg=GROUPS.map((n,g)=>sum(full,m=>m.g[g])/(full.length||1));V={few,prev,label:period(T)||year,done:M.length?whole(M[M.length-1].m):true,to:T.length?S.files.filter(f=>f.to.startsWith(year)).map(f=>f.to).sort().pop()||T[0].d:'',T,months,M,full,part,fg,avg:sum(full,m=>m.t)/(full.length||1),typ,rep,big,years:Object.keys(ys).sort(),allRows:tx,total:sum(T,t=>t.a),n:months.length||1,G:GROUPS.map((n,g)=>({n,g,v:sum(T.filter(t=>t.g===g),t=>t.a)}))}}
const catTop=(l,no)=>{const o={};for(const t of l)if(t.c!==no)o[t.c]=(o[t.c]||0)+t.a;return Object.entries(o).sort((a,b)=>b[1]-a[1])[0]};
// ---- three things worth knowing, each opens the place where it can be checked
const from=(d,x)=>{const n=x.g===OTHER?'other costs':x.n.toLowerCase();return Math.abs(x.d)>=Math.abs(d)*.5?`Mostly because of ${n}.`:`The biggest change was in ${n}.`},gap=m=>GROUPS.map((n,g)=>({n,g,d:m.g[g]-mid(V.full.map(x=>x.g[g]))})).sort((a,b)=>m.t<V.typ?a.d-b.d:b.d-a.d)[0];
function know(){const L=[],odd=V.T.filter(t=>t.ask==='Refund or card payment?').sort((a,b)=>a.a-b.a),m=V.full.length>2?V.full[V.full.length-1]:null,e=$('know');e.replaceChildren();if(!V.T.length)return;
 if(m){const d=m.t-V.typ,n=mon(m.m,'long');L.push(Math.abs(d)<V.typ*.04?['up',`${n} was a normal month`,`You spent ${usd(m.t)}, close to usual.`]:['up',`${n} was ${usd(Math.abs(d))} ${d>0?'above':'below'} your typical month`,`You spent ${usd(m.t)}. ${from(d,gap(m))}`]);L.at(-1).go=()=>{show(m.m,-1);$('months').scrollIntoView()}}
 if(odd.length)L.unshift(Object.assign(['warn',`Is ${cents(-odd[0].a)} from ${odd[0].n} a refund or a card payment?`],{go:()=>{$('q').value='';look=true;setG('');fixer()}}));
 const twice=V.T.filter(t=>t.ask==='Charged twice?').sort((a,b)=>b.a-a.a),t=twice[0];if(t){const x=['warn',`${t.n} charged ${cents(t.a)} twice on ${day(t.d)}`,twice.length>1?`${twice.length-1} more like this. Are they right?`:'Is that right?'];x.go=()=>{$('q').value='';look=true;setG('');fixer()};L.push(x)}
 const rs=sum(V.rep,x=>x.mo),up=V.rep.filter(x=>x.up).sort((a,b)=>(b.l[0].a-b.up)-(a.l[0].a-a.up))[0];if(V.rep.length){const x=['loop',V.few?`${V.rep.length} likely ${V.rep.length>1?'bills cost':'bill costs'} ${usd(rs)} a month`:`Your ${V.rep.length} recurring ${V.rep.length>1?'bills cost':'bill costs'} ${usd(rs)} a month`,up?`${up.n} went up from ${cents(up.up)} to ${cents(up.l[0].a)}.`:`That is ${usd(rs*12)} a year.`];x.go=()=>{wt='rec';wshow('all','');$('watch').scrollIntoView()};L.push(x)}
 const o=sum(V.big,x=>x.mo);if(o>0){const x=['big',V.few?`${V.big[0].n} was your biggest cost, ${cents(V.big[0].mo)}`:`Large one-time costs were ${Math.round(o/V.total*100)}% of your spending`,`Setting aside ${usd(o/V.n)} a month would cover them.`];x.go=()=>{wt='one';wshow('all','');$('watch').scrollIntoView()};L.push(x)}
 for(const x of L.slice(0,3)){const l=mk('li'),b=mk('button','',x[1]);b.onclick=x.go;l.append(b);e.append(l)}$('knowt').hidden=!L.length}
// ---- how to download from each bank
const BANKS=[['Chase','chase.com',['Sign in at chase.com and open your card','Press the download icon above your transactions','File type: choose Spreadsheet (Excel, CSV)','Choose a date range, from January 1 to today','Press Download'],['File type','Spreadsheet (Excel, CSV)']],
['Amex','americanexpress.com',['Sign in at americanexpress.com and open your card','Go to Statements & Activity','Choose Custom Date Range, from January 1 to today, and press Search','Press Download and pick CSV or Excel'],['File type','CSV or Excel']],
['Citi','citi.com',['Sign in at citi.com and open your card','Find your transactions and set the time to Year to date','Press Export or Download','Pick CSV and save it'],['File type','CSV'],'Year to date'],
['Capital One','capitalone.com',['Sign in at capitalone.com and open your card','Press Download Transactions. It may be under View Statements','File type: choose CSV','Choose Custom Date Range, from January 1 to today','Download it'],['File type','CSV']],
['Bank of America','bankofamerica.com',['Sign in at bankofamerica.com and open your card or account','Press Download above your transactions','Pick the time period you want','File type: choose Microsoft Excel Format','Press Download transactions'],['File type','Microsoft Excel Format']],
['Discover','discover.com',['Sign in at discover.com and open Activity','Pick the time period you want','Press Download','Choose CSV and press Download'],['File type','CSV']],
['Another bank','',["Sign in on your bank's website and open your card or account",'Look for Download or Export near your transactions','Choose January 1 to today','Choose CSV or Excel for best accuracy'],['File type','CSV or Excel']]];
let bank=0,chosen=true;function guide(){const pb=$('bankpick');if(!pb.options.length){const o=new Option('Choose your bank','');o.disabled=true;pb.append(o,...BANKS.map((b,i)=>new Option(b[0],i)));pb.onchange=()=>{bank=+pb.value;chosen=true;guide()}}pb.value=chosen?bank:'';$('guide').classList.toggle('wait',!chosen);$('banks').replaceChildren(...BANKS.map((b,i)=>{const x=mk('button','',b[0]);x.setAttribute('aria-pressed',i===bank);x.onclick=()=>{bank=i;chosen=true;guide();$('banks').children[i].focus()};return x}));
 const b=BANKS[bank],l=mk('div'),o=mk('ol'),v=mk('div','look'),d=mk('div'),row=(p,q)=>{const s=mk('span','',p);s.append(mk('b','',q));d.append(s)};l.append(mk('h3','',bank===6?'At most banks':`From ${b[0]}`));for(const s of b[2]){const x=mk('li');x.append(mk('span','',s));o.append(x)}l.append(o);const acts=mk('div','acts');if(b[1]){const a=mk('a','btn alt',`Open ${b[1]} ↗`);a.href='https://www.'+b[1];a.target='_blank';a.rel='noopener noreferrer';acts.append(a)}const have=mk('button','btn','I have my file');have.onclick=()=>$('file').click();acts.append(have);l.append(acts);v.append(mk('p','','What to pick when you download'));row(...b[3]);row('Dates',b[4]||'January 1 to today');d.append(mk('em','','Download'));v.append(d);$('guide').replaceChildren(l,v)}
// ---- first screen
const jokes=[
 ['Eating out','Your kitchen has requested a wellness check.'],
 ['Subscriptions','Somewhere, a free trial is still celebrating its birthday.'],
 ['Shopping','Your most committed relationship was with the tracking number.'],
 ['Groceries','Those avocados had a three-minute window. Hope you were home.'],
 ['Travel','Your suitcase had a better year than most of us.'],
 ['Rides & parking','Even your car pays rent.'],
 ['Fun & events','You really took “you only live once” as a budgeting strategy.']
];
// a joke is only shown if every number in it is one we worked out ourselves and it compares nothing
function honest(s,line){const ok=[Math.round(line.value),line.n];return !/%|percent|twice|double|triple|half|as much|more than|less than|same as|equal|average|per (day|week|month|year)|(a|every|each) (day|week|month)|\b(two|three|four|five|six|seven|eight|nine|ten|dozen|hundreds?|thousands?|grand)\b/i.test(s)
 &&(s.match(/\d[\d,]*(\.\d+)?k?/gi)||[]).every(x=>ok.includes(Number(x.replace(/,/g,''))))&&!jokes.some(([n])=>n!==line.name&&s.toLowerCase().includes(n.toLowerCase()))}
function roastLines(rows){
 return jokes.map(([name,joke])=>{
   const charges=rows.filter(t=>(GROUPS[t.g]===name||t.c===name)&&t.a>0);
   return {name,joke,n:charges.length,value:sum(charges,t=>t.a)};
 }).filter(r=>r.n>=2).sort((x,y)=>y.value-x.value).slice(0,3);
}
let lastRoast=null,inFlight=false
const stateKey=()=>JSON.stringify([S.sample,year,V.T.map(t=>[t.d,t.a,t.c])])
// short lists stay readable: the biggest few by name, the rest in one row
const fold=(l,k)=>l.length<=k+1?l:[...l.slice(0,k),{n:'Everything else',name:'Everything else',g:OTHER,v:sum(l.slice(k),x=>x.v??0),value:sum(l.slice(k),x=>x.value??0)}];
// A short illustrative month for the welcome screen. Full-year demo stays in My spending.
let hintUsed=false
const demoMonth=[
 ['Groceries',[['Supermarkets',520],['Local markets',180]]],
 ['Dining out',[['Restaurants',320],['Coffee shops',110],['Takeout',70]]],
 ['Travel',[['Flights',260],['Hotels',140]]],
 ['Shopping',[['Clothes',150],['Electronics',90]]],
 ['Other',[['Subscriptions',60],['Gifts',100]]]
]
const navToggle=open=>$('menuKey').setAttribute('aria-expanded',String(open))
$('menuKey').onclick=()=>navToggle($('menuKey').getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!$('menuKey').contains(e.target))navToggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menuKey').getAttribute('aria-expanded')==='true'){navToggle(false);$('menuKey').focus()}})
function overview(){
 $('categoryHint').hidden=!S.sample||hintUsed
 document.querySelectorAll('#journey li').forEach((el,i)=>el.classList.toggle('lit',i===(lastRoast?2:S.sample?0:1)))

 const money=n=>Number.isInteger(n)?usd(n):cents(n)
 const colors=['#14a35f','#ff835c','#f3c442','#be8ce9','#55b7ed']
 const data=S.sample?demoMonth.map(([name,items],i)=>({name,items,color:colors[i],value:sum(items,x=>x[1])})):
 V.G.filter(x=>V.T.some(t=>t.g===x.g)).sort((a,b)=>b.v-a.v).map(({g,n,v})=>{
   const totals=new Map()
   for(const t of V.T)if(t.g===g)totals.set(t.c,(totals.get(t.c)||0)+t.a)
   return {name:n,items:[...totals].sort((a,b)=>b[1]-a[1]),value:v,color:col(g)}
 })
 $('kind').textContent=S.sample?'Sample data':'Your data'
 $('rangeLabel').textContent=S.sample?'November 2026':V.label
 document.querySelectorAll('[data-demo]').forEach(e=>e.textContent=S.sample?'Try the demo':'My spending')
 $('drop').textContent=S.sample?'See my spending →':'Add statements →'
 $('pickFile').textContent=S.sample?'Get started':'Add statements'
 $('amount11').textContent=money(S.sample?2000:V.total)
 $('amount11').style.setProperty('--sum-size',Math.min(16,102/$('amount11').textContent.length)+'cqw')
 const total=sum(data,x=>Math.max(0,x.value))
 const list=$('choices'),ticket=$('ticket'),stops=[]
 list.replaceChildren();ticket.replaceChildren()
 let at=0
 function select(i){
   const {name,items,value,color}=data[i]
   Array.from(list.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
   const line=(n,v)=>{const row=mk('div');row.append(mk('span','',n),mk('b','',money(v)));return row}
   const title=mk('h2','',name)
   title.style.setProperty('--accent',color)
   const share=value<0?'Net credit':total?Math.round(value/total*100)+'% of '+(data.some(x=>x.value<0)?'positive totals':'your spending'):'No spending'
   ticket.replaceChildren(title,mk('p','',share),...items.map(x=>line(...x)),line('Total',value))
 }
 data.forEach(({name,color,value},i)=>{
   if(value>0){const end=at+360*value/total;stops.push(color+' '+at+'deg '+end+'deg');at=end}
   const b=mk('button')
   b.style.setProperty('--accent',color)
   b.append(mk('span','',name),mk('b','',money(value)))
   b.onclick=()=>{select(i);if(S.sample){hintUsed=true;$('categoryHint').hidden=true}}
   list.append(b)
 })
 $('donut').style.background=total?'conic-gradient('+stops.join(',')+')':'#edf4ef'
 $('resetView').disabled=!data.length
 $('resetView').onclick=()=>{select(S.sample?1:0);if(S.sample){hintUsed=false;$('categoryHint').hidden=false}}
 if(data.length)select(S.sample?1:0)
 else ticket.textContent='Choose a statement to get started.'
}
const headlines={'Eating out':'Your kitchen has officially retired.','Groceries':'Your fridge has a fan club.','Subscriptions':'Your free trials grew up.','Travel':'Your suitcase pays rent.','Shopping':'Your doorbell needs a vacation.','Rides & parking':'Your car has a chauffeur.','Fun & events':'Your weekends have a payroll.'}
$('roastBtn').onclick=()=>{
 track(S.sample?'roasted-sample':'roasted-own')
 const lines=roastLines(V.T)
 let turn=(lastRoast?.turn??-1)+1
 const key=stateKey(),dialog=document.createElement('dialog')
 dialog.className='modal';dialog.id='reveal';dialog.setAttribute('aria-label','Spending roast')
 dialog.innerHTML='<button class="closeX" aria-label="Close">×</button><h2></h2><p aria-live="polite"></p><div class="seg"><button>Mild</button><button>Medium</button><button>Savage</button></div><div class="pair"><button>Roast again</button><button>Share</button></div><small></small>'
 document.body.append(dialog)
 const q=x=>dialog.querySelector(x),[again,share]=dialog.querySelectorAll('.pair button'),tones=dialog.querySelectorAll('.seg button')
 let tone=lastRoast?.tone||'Medium'
 function select(v){tone=v;tones.forEach(t=>t.setAttribute('aria-pressed',t.textContent===v))}
 tones.forEach(t=>t.onclick=()=>select(t.textContent));select(tone)
 q('.closeX').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove()
 share.onclick=()=>{dialog.close();openExport()}
 function display(r){
  const words=r.title.split(' '),accent=words.pop()
  q('h2').replaceChildren(words.join(' ')+' ',mk('mark','',accent))
  q('p').textContent=r.body;q('small').textContent=r.status
  share.disabled=false;again.disabled=false;tones.forEach(t=>t.disabled=false)
 }
 async function generate(){
  if(inFlight){q('h2').textContent='Still cooking…';return}
  inFlight=true;again.disabled=share.disabled=true;tones.forEach(t=>t.disabled=true)
  q('h2').textContent='Reading the room…';q('p').textContent='';q('small').textContent=''
  const line=lines[turn%(lines.length||1)],stats=line?[{category:line.name,dollars:Math.round(line.value),count:line.n}]:[]
  const title=headlines[line?.name]||'Your wallet has questions.'
  const fact=line?`${line.name}: ${usd(line.value)} across ${line.n} purchases. `:''
  let body=line?.joke||'One more statement and we might spot a pattern.',status=''
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000)
  try{
   const origin=(window.ROAST_ORIGIN||'').trim().replace(/\/$/,'')
   const counter='actual-spend-roasts-'+new Date().toISOString().slice(0,10),used=Number(localStorage.getItem(counter)||0)
   if(!stats.length)status='Add more repeat purchases for a personalized roast.'
   else if(used>=3)status='Daily limit reached · On-device version'
   else if(/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/i.test(origin)){
    localStorage.setItem(counter,String(used+1))
    const res=await fetch(origin+'/roast',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({stats,tone})})
    const data=await res.json()
    if(!res.ok||typeof data.roast!=='string'||!data.roast.trim())throw Error()
    const said=data.roast.trim().split(/\n+/)[0].replace(/^[*#\s-]+/,'')
    if(honest(said,line))body=said
   }
  }catch{status='Offline version · Try again later'}
  finally{clearTimeout(timer);inFlight=false}
  if(key!==stateKey())return
  lastRoast={key,title,body:fact+body,status,tone,turn};turn++;overview()
  if(dialog.open)display(lastRoast)
  else if($('reveal')){$('reveal').close();$('roastBtn').click()}
 }
 again.onclick=generate
 dialog.showModal()
 if(lastRoast)display(lastRoast);else generate()
}

function hero(){
 $('roastBox').hidden=!V.T.length
 if(lastRoast?.key!==stateKey())lastRoast=null
 overview()
 $('demoNotice').hidden=!S.sample;
 
know();const big=[...V.G].sort((a,b)=>b.v-a.v)[0];$('h1').textContent=V.T.length?`You spent ${usd(V.total)} in ${V.label}`:'Nothing here yet';const c=catTop(V.T.filter(t=>t.g===big.g));$('sub').textContent=V.T.length?S.sample?'Drop in your card files. Your own receipt prints in seconds.':`The biggest part went to ${big.g===OTHER?'other costs':big.n.toLowerCase()}${c?', mostly '+c[0].toLowerCase():''}.`:'Add a card file to start.';$('stage').classList.toggle('sample',S.sample);$('paneh').textContent=S.sample?'Now see yours':'Where it went';const warn=[...errs.map(e=>`${e[0]} was not added. ${e[1]}`),...(S.sample?[]:S.files.flatMap(alerts))];$('oops').hidden=!warn.length;$('oops').replaceChildren(...warn.map(x=>mk('span','',x)));$('fail').hidden=!errs.length;$('fail').textContent=errs.map(e=>`${e[0]} was not added. ${e[1]}`).join(' ');leftOut();$('keep').hidden=S.sample||keepOn||!V.T.length;$('change').classList.toggle('go',S.sample);$('change').textContent=S.sample?'Choose a statement':'Add another statement';$('change').hidden=!S.sample&&!!S.files.length;$('whereFile').hidden=!S.sample;myFiles();
 const P=$('proof'),who=[...new Set(V.T.map(t=>t.who))].map(w=>({w,l:V.T.filter(t=>t.who===w)})).sort((a,b)=>sum(b.l,t=>t.a)-sum(a.l,t=>t.a));P.hidden=!who.length;P.replaceChildren();const line=(n,v,c,g)=>{const d=mk('div','ln num '+c),s=mk('span');if(g>=0){const u=mk('u');u.style.background=col(g);s.append(u)}s.append(n);d.append(s,mk('i'),mk('span','',cents(v)));P.append(d)};
 P.append(mk('h3','','Actual Spend'),mk('p','c',S.sample?`Sample receipt, ${V.label}`:`Your ${V.label} receipt`),mk('hr'),mk('p','c','You spent'),mk('p','huge num',cents(V.total)),mk('p','c',V.n>1?`about ${usd(V.n>2?V.typ:V.total/V.n)} ${V.n>2?'in a typical':'a'} month`:!V.done?`so far, through ${day(V.to)}`:V.prev?`${usd(Math.abs(V.total-V.prev))} ${V.total>V.prev?'more':'less'} than a typical month in ${year-1}`:`${V.T.filter(t=>t.a>0).length} purchases`),mk('hr'));
 for(const {w,l} of who){const back=-sum(l.filter(t=>t.a<0),t=>t.a);line(w,sum(l,t=>t.a),'card');P.append(mk('small','',(k=>`${k} ${w==='Cash'?k===1?'entry':'entries':k===1?'purchase':'purchases'}`)(l.filter(t=>t.a>0).length)+(back>0?`, ${cents(back)} refunded`:'')))}
 P.append(mk('hr'));for(const g of [...V.G].filter(g=>Math.abs(g.v)>=.005).sort((x,y)=>y.v-x.v))line(g.n,g.v,'cat',g.g);P.append(mk('hr'),mk('p','c','Paid by card or cash only'));const N='http://www.w3.org/2000/svg',bc=document.createElementNS(N,'svg');bc.setAttribute('viewBox','0 0 120 30');bc.setAttribute('preserveAspectRatio','none');bc.setAttribute('aria-hidden','true');for(let x=0,i=0;x<119;i++){const w=[1,2,1,3,1,1,2][i*5%7],r=document.createElementNS(N,'rect');r.setAttribute('x',x);r.setAttribute('width',w);r.setAttribute('height',30);r.setAttribute('fill','#17302a');bc.append(r);x+=w+[1,2,1,1,3][i%5]}P.append(bc);exportControls();
 $('back').hidden=S.sample;const g=$('got');g.replaceChildren();g.hidden=S.sample||!S.files.length;const fl=mk('details'),was=g.dataset.open==='1';fl.open=was;fl.ontoggle=()=>g.dataset.open=fl.open?'1':'';fl.append(mk('summary','',`Rename or remove a file (${S.files.length})`));if(!S.sample&&S.files.length)g.append(fl);if(!S.sample)for(const f of S.files){const d=mk('div'),i=mk('input'),b=mk('button','','Remove'),n=sum(Object.values(f.left));i.type='text';i.value=f.who;i.id='who-'+f.id;i.maxLength=22;i.setAttribute('aria-label','Name of this account');i.onchange=()=>act(()=>{f.who=i.value.trim()||f.who});b.setAttribute('aria-label','Remove '+f.who);b.onclick=()=>act(()=>{S.files=S.files.filter(x=>x.id!==f.id)},`Removed ${f.who}.`);
   const s=mk('small','',`${f.bank?'Debit card':'Credit card'}, ${(k=>k+(k===1?' purchase':' purchases'))(f.rows.filter(r=>r.a>0).length)}, ${day(f.from)}${f.from.slice(0,4)===f.to.slice(0,4)?'':', '+f.from.slice(0,4)} to ${day(f.to)}, ${f.to.slice(0,4)}`+(n?`. Left out ${n}: ${Object.keys(f.left).join(', ')}.`:''));d.append(i,b,s);fl.append(d)}}
// ---- the statements list beside the receipt: update, rename or remove without leaving the page
const glyph=(...ds)=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');for(const d of ds){const p=document.createElementNS(N,'path');p.setAttribute('d',d);s.append(p)}return s}
const removeFile=f=>act(()=>{S.files=S.files.filter(x=>x.id!==f.id)},`Removed ${f.who}.`)
function myFiles(){
 const box=$('myFiles');box.replaceChildren();box.hidden=S.sample||!S.files.length;if(box.hidden)return
 const top=mk('div','mfTop');top.append(mk('h3','','Your statements'),mk('span','',String(S.files.length)));box.append(top)
 const list=mk('ul');box.append(list)
 for(const f of S.files){
  const row=mk('li'),name=mk('input'),info=mk('div'),up=mk('button','mfUp','Update'),del=mk('button','mfDel'),n=f.rows.filter(r=>r.a>0).length
  name.type='text';name.value=f.who;name.maxLength=22;name.title='Rename';name.setAttribute('aria-label','Name of '+f.who)
  name.onchange=()=>{const v=name.value.trim();if(!v||v===f.who){name.value=f.who;return}act(()=>{S.files.find(x=>x.id===f.id).who=v},`Renamed to ${v}.`)}
  name.onkeydown=e=>{if(e.key==='Enter')name.blur()}
  info.append(name,mk('small','',n+(n===1?' purchase':' purchases')))
  up.type=del.type='button';up.setAttribute('aria-label','Update '+f.who);del.setAttribute('aria-label','Remove '+f.who);del.title='Remove'
  up.onclick=()=>{$('newer').dataset.id=f.id;$('newer').click()};del.onclick=()=>removeFile(f)
  del.append(glyph('M4 7h16','M9 7V4h6v3','M6.5 7l1 13h9l1-13'));const ic=glyph('M5 5h14a2.500 2.500 0 0 1 2.500 2.500v9A2.500 2.500 0 0 1 19 19H5a2.500 2.500 0 0 1-2.500-2.500v-9A2.500 2.500 0 0 1 5 5z','M2.500 10h19');ic.classList.add('mfIcon')
  row.append(ic,info,up,del);list.append(row)
 }
 const add=mk('button','mfAdd');add.type='button';add.append(glyph('M12 5v14','M5 12h14'),'Add another statement');add.onclick=()=>$('file').click();box.append(add)
}
// ---- months: bars, then groups, then every purchase inside one group
const ICO={next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6'},ico=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICO[n]);s.append(p);return s};
let wide={};const show=(m,g,dir)=>{pick=m;og=g;wide={};months(dir)};
function months(dir){if(pick!=='all'&&!V.M.some(m=>m.m===pick))pick=[...V.M].sort((a,b)=>b.t-a.t)[0]?.m||'all';const val=m=>og<0?m.t:m.g[og],max=Math.max(1,...V.M.map(val)),B=$('bars'),H=innerWidth<=560?160:205;B.replaceChildren();
 for(const m of V.M){const b=mk('button'),s=mk('span','s');b.setAttribute('aria-pressed',pick==='all'||m.m===pick);b.setAttribute('aria-label',`${mon(m.m,'long')}, ${og<0?'':GROUPS[og]+' '}${usd(val(m))}`);for(let g=OTHER;g>=0;g--)if((og<0||og===g)&&m.g[g]>0){const i=mk('i');i.dataset.g=g;i.title=`${GROUPS[g]}, ${cents(m.g[g])}`;i.style.cssText=`--portion:${m.g[g]/max*100}%;height:${m.g[g]/max*H}px;background:${col(g)}`;s.append(i)}
  b.append(mk('span','t num',usd(val(m))),s,mk('span','',mon(m.m)));b.onclick=e=>{const g=e.target.dataset.g;og<0&&g!==undefined&&pick===m.m?show(m.m,+g,1):show(m.m,og)};B.append(b)}
 detail(dir);$('whole').setAttribute('aria-pressed',pick==='all');$('whole').hidden=B.hidden=V.M.length<2;if(V.M.length<2&&pick==='all'&&V.M.length)pick=V.M[0].m;const ys=$('year');ys.replaceChildren(...V.years.map(y=>new Option(y)));ys.value=year;ys.hidden=V.years.length<2;$('yl').hidden=ys.hidden;$('year2').replaceChildren(...V.years.map(y=>new Option(y)));$('year2').value=year}
function mint(box,label,value,label2,value2,title,desc){
 const panel=mk('div','mintSummary')
 for(const [k,v] of [[label,value],[label2,value2]]){
  const d=mk('div');d.append(mk('span','',k),mk('strong','',v));panel.append(d)
 }
 const note=mk('div');note.append(mk('strong','',title),mk('p','',desc));panel.append(note);box.append(panel)
}
function detail(dir){const e=$('detail'),yr=pick==='all',L=V.T.filter(t=>yr||t.d.startsWith(pick)),name=yr?year:mon(pick,'long'),usual=g=>mid(V.full.map(x=>g<0?x.t:x.g[g])),box=mk('div',dir===1?'in1':dir===-1?'in0':'');e.replaceChildren(box);
 const head=(t,v,note)=>{const h=mk('div','dh');h.append(mk('h3','',t),mk('b','num',cents(v)));box.append(h);if(note)box.append(mk('p','dn',note))},versus=(v,u)=>Math.abs(v-u)<Math.max(10,u*.04)?'about the same as usual':`${usd(Math.abs(v-u))} ${v>u?'more':'less'} than usual`;
 if(og<0){const tot=sum(L,t=>t.a),G=GROUPS.map((n,g)=>({n,g,v:sum(L.filter(t=>t.g===g),t=>t.a)})).filter(x=>Math.abs(x.v)>=.01).sort((a,b)=>b.v-a.v);
  const n=L.filter(t=>t.a>0).length,typ=usual(-1),delta=tot-typ
  const count=n.toLocaleString('en-US')+(n===1?' purchase':' purchases')
  const insight=G.length&&tot>0&&G[0].v<=tot?G[0].n+' made up '+Math.round(G[0].v/tot*100)+'% of '+(yr?'spending':name)+'.':''
  const diff=Math.abs(delta)<0.5?'At your typical spend':usd(Math.abs(delta))+(delta>0?' above typical':' below typical')
  mint(box,yr?name+' spending':name,cents(tot),'Typical month',usd(typ),yr||V.M.length<2?count:diff,insight)
  if(yr&&V.part.length)box.append(mk('p','dn','Typical spending excludes partial months ('+V.part.map(m=>mon(m,'long')).join(', ')+').'))
  const m=Math.max(1,...G.map(x=>x.v)),w=mk('div');w.style.marginTop='14px';for(const x of G){const b=mk('button','g'),c=mk('span','m'),i=mk('i');i.style.cssText=`width:${Math.max(0,x.v/m*100)}%;background:${col(x.g)}`;c.append(i,mk('small','',`${Math.round(x.v/(tot||1)*100)}% of ${name}`+(yr||V.M.length<2?'':', '+versus(x.v,usual(x.g)))));b.append(mk('b','',x.n),c,mk('strong','num',cents(x.v)),ico('next'));b.dataset.open=x.g;b.onclick=()=>{show(pick,x.g,1);$('detail').querySelector('.bk').focus({preventScroll:true})};w.append(b)}box.append(w);return}
 const I=L.filter(t=>t.g===og),v=sum(I,t=>t.a),bk=mk('button','bk');bk.append(ico('back'),`All of ${name}`);bk.onclick=()=>{const g=og;show(pick,-1,-1);$('detail').querySelector(`[data-open="${g}"]`)?.focus({preventScroll:true})};box.append(bk);
 head(`${GROUPS[og]} in ${name}`,v,yr?`About ${usd(V.fg[og])} a month.`:V.M.length>1?(s=>s[0].toUpperCase()+s.slice(1))(versus(v,usual(og)))+` for ${GROUPS[og].toLowerCase()}.`:'');
 if(!I.length){box.append(mk('p','lead',`Nothing here in ${name}.`));return}
 const C={};for(const t of I)(C[t.c]??=[]).push(t);const w=mk('div','cats');w.style.setProperty('--c',col(og));
 for(const [c,l] of Object.entries(C).sort((a,b)=>sum(b[1],t=>t.a)-sum(a[1],t=>t.a))){const d=mk('div'),h4=mk('h4');h4.append(mk('span','',c),mk('span','num',cents(sum(l,t=>t.a))));d.append(h4);let it;
  if(yr){const P={};for(const t of l){const p=P[t.n]??={n:t.n,a:0,k:0};p.a+=t.a;p.k++}it=Object.values(P).map(p=>[p.n,p.k>1?`${p.k} times`:'Once',p.a])}else it=l.map(t=>[t.n,`${day(t.d)}, ${t.who}`,t.a]);it.sort((a,b)=>b[2]-a[2]);
  for(const [n,s,a] of wide[c]?it:it.slice(0,6)){const r=mk('div','it'),x=mk('span','',n);x.append(mk('small','',s));r.append(x,mk('span','num',cents(a)));d.append(r)}
  if(it.length>6&&!wide[c]){const b=mk('button','lk',`Show ${it.length-6} more, ${cents(sum(it.slice(6),x=>x[2]))}`);b.onclick=()=>{wide[c]=1;detail()};d.append(b)}w.append(d)}
 box.append(w);const f=mk('button','lk','Something in the wrong place? Fix it');f.style.marginTop='14px';f.onclick=()=>{$('q').value='';look=false;setG(String(og));fixer()};box.append(f)}
// ---- recurring bills and large one-time costs: the same bars, rows and slide as the months
let wt='rec',wp='all',wk='',wmore=false;const wshow=(p,k,dir)=>{wp=p;wk=k;wmore=false;watch(dir)};
function watch(dir){const rec=wt==='rec',items=rec?V.rep:V.big,yr=()=>wp==='all',in_=(t,m)=>t.d.startsWith(m);if(!yr()&&!V.M.some(m=>m.m===wp))wp='all';if(!items.some(x=>x.k===wk))wk='';
 const tab=(id,t,v,s)=>{const b=$(id),on=id==='t-'+wt;b.setAttribute('aria-selected',on);b.replaceChildren(mk('b','',t),mk('strong','num',v),mk('small','',s))},mo=sum(V.rep,x=>x.mo),one=sum(V.big,x=>x.mo),cnt=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
 tab('t-rec','Recurring bills',usd(mo),`a month, ${cnt(V.rep.length,V.few?'likely bill':'bill')}`);tab('t-one','Large one-time costs',usd(one),`in ${V.label}, ${V.total?Math.round(one/V.total*100):0}% of your spending`);$('wwhole').setAttribute('aria-pressed',yr());
 const pickd=items.filter(x=>!wk||x.k===wk),bars=V.M.map(m=>({m:m.m,g:GROUPS.map((n,g)=>sum(pickd.filter(x=>x.g===g),x=>sum(x.l.filter(t=>in_(t,m.m)),t=>t.a)))})).map(b=>({...b,t:sum(b.g)})),max=Math.max(1,...bars.map(b=>b.t)),B=$('wbars'),H=innerWidth<=560?120:150;B.replaceChildren();B.style.height=H+66+'px';B.hidden=!items.length||V.M.length<2;$('wwhole').hidden=V.M.length<2;
 for(const m of bars){const b=mk('button'),s=mk('span','s');b.setAttribute('aria-pressed',yr()||m.m===wp);b.setAttribute('aria-label',`${mon(m.m,'long')}, ${usd(m.t)}`);for(let g=OTHER;g>=0;g--)if(m.g[g]>0){const i=mk('i');i.style.cssText=`--portion:${m.g[g]/max*100}%;height:${m.g[g]/max*H}px;background:${col(g)}`;s.append(i)}b.append(mk('span','t num',m.t?usd(m.t):''),s,mk('span','',mon(m.m)));b.onclick=()=>wshow(wp===m.m?'all':m.m,wk);B.append(b)}
 const e=$('wdetail'),box=mk('div',dir===1?'in1':dir===-1?'in0':''),when=yr()?V.label:mon(wp,'long'),head=(t,v,note)=>{const d=mk('div','dh');d.append(mk('h3','',t),mk('b','num',v));box.append(d,mk('p','dn',note))};e.replaceChildren(box);
 if(!items.length){box.append(mk('p','lead',rec?'No recurring bills found yet. They show up as you add more months.':'No large one-time costs found.'));return}
 if(wk){const x=pickd[0],l=x.l.filter(t=>yr()||in_(t,wp)),tot=sum(l,t=>t.a),bk=mk('button','bk');bk.append(ico('back'),rec?'All recurring bills':'All one-time costs');bk.onclick=()=>{const k=wk;wshow(wp,'',-1);[...$('wdetail').querySelectorAll('.g')].find(b=>b.dataset.k===k)?.focus({preventScroll:true})};box.append(bk);
  head(`${x.n} in ${when}`,cents(tot),!l.length?`No charge in ${when}.`:`${cnt(l.length,'charge')}.`+(rec&&x.up?` The price went up from ${cents(x.up)} to ${cents(x.l[0].a)}.`:rec&&!x.flat?' The amount changes each month.':''));
  const w=mk('div','cats');w.style.setProperty('--c',col(x.g));const half=Math.ceil(l.length/2);for(const part of l.length>6?[l.slice(0,half),l.slice(half)]:[l]){if(!part.length)continue;const d=mk('div');for(const t of part){const r=mk('div','it'),s=mk('span','',day(t.d));s.append(mk('small','',`${t.c}, ${t.who}`));r.append(s,mk('span','num',cents(t.a)));d.append(r)}w.append(d)}box.append(w);const f=mk('button','lk','Something wrong? Fix it');f.style.marginTop='14px';f.onclick=()=>{$('q').value=x.n;look=false;setG('');fixer()};box.append(f);return}
 const L=items.map(x=>{const l=x.l.filter(t=>yr()||in_(t,wp));return {...x,l,v:yr()?x.mo:sum(l,t=>t.a)}}).filter(x=>x.l.length).sort((a,b)=>b.v-a.v),tot=sum(L,x=>x.v);
 if(rec&&yr()){
  const rise=L.find(x=>x.up&&!x.every)
  const note=V.few?'Estimates improve with three months of data.':rise?rise.n+' went up '+cents(rise.l[0].a-rise.up)+' a month.':'Based on your recent charges.'
  mint(box,'Monthly bills',cents(tot),'Yearly estimate',usd(tot*12),cnt(L.length,V.few?'likely bill':'recurring bill'),note)
 }else if(yr()){
  const share=V.total>0?Math.round(tot/V.total*100)+'% of spending':cnt(L.length,'merchant')
  mint(box,'Total in '+when,cents(tot),'Monthly equivalent',usd(tot/Math.max(1,V.n)),share,'Largest merchant total · '+L[0].n+' · '+cents(L[0].v))
 }else{
  const month=V.M.find(m=>m.m===wp)
  const note=rec?cnt(L.length,'bill')+' charged.':!L.length?'None in '+when+'.':month.t>0?Math.round(tot/month.t*100)+'% of spending.':cnt(L.length,'merchant')
  head((rec?'Recurring bills in ':'Large one-time costs in ')+when,cents(tot),note)
 }
 const m=Math.max(1,...L.map(x=>x.v)),w=mk('div');w.style.marginTop='14px';for(const x of wmore||L.length<11?L:L.slice(0,8)){const b=mk('button','g'),n=mk('b','',x.n),c=mk('span','m'),i=mk('i'),v=mk('strong','num',cents(x.v)),last=x.l[0];n.append(mk('small','',x.c));i.style.cssText=`width:${x.v/m*100}%;background:${col(x.g)}`;c.append(i,rec&&x.every&&yr()?mk('small','',`${cents(last.a)} every ${x.every}`):rec&&x.up&&yr()?mk('small','up',`Went up from ${cents(x.up)}`):mk('small','',x.l.length>1?rec?`Last charged ${day(last.d)}`:`${x.l.length} times, last on ${day(last.d)}`:day(last.d)));if(rec&&yr())v.append(mk('small','',usd(x.mo*12)+' a year'));b.dataset.k=x.k;b.append(n,c,v,ico('next'));b.onclick=()=>{wshow(wp,x.k,1);$('wdetail').querySelector('.bk').focus({preventScroll:true})};w.append(b)}
 if(L.length>10&&!wmore){const b=mk('button','lk',`Show ${L.length-8} more, ${cents(sum(L.slice(8),x=>x.v))}`);b.onclick=()=>{wmore=true;watch()};w.append(b)}box.append(w)}
for(const id of ['rec','one'])$('t-'+id).onclick=()=>{wt=id;wshow('all','')};$('wwhole').onclick=()=>wshow('all',wk);
// ---- purchases
const catList=sel=>sel.replaceChildren(...TREE.map(([g,l])=>{const o=document.createElement('optgroup');o.label=g;o.append(...l.filter(c=>c!=='Rent'||V.T.some(t=>t.c==='Rent')).map(c=>new Option(c)));return o}));
function rows(){const q=$('q').value.trim().toLowerCase(),n=V.T.filter(t=>t.ask).length,L=V.T.filter(t=>(!look||t.ask)&&(grp===''||t.g===+grp)&&(!q||(t.n+' '+t.c+' '+t.who+' '+t.a).toLowerCase().includes(q))),e=$('rows');$('look').textContent=n?`Needs a look (${n})`:'Nothing to check';$('look').setAttribute('aria-pressed',look);e.replaceChildren();
 for(const t of L.slice(0,shown)){const r=mk('div','row'),a=mk('div'),s=mk('small','',`${day(t.d)}, ${t.who}`),c=mk('select'),x=mk('button','','×');if(t.ask){s.append('. ',mk('em','',t.ask))}const nm=mk('input','nm');nm.type='text';nm.value=t.n;nm.maxLength=32;nm.setAttribute('aria-label','Name of '+t.n);nm.onchange=()=>{const v=nm.value.trim();if(!v||v===t.n){nm.value=t.n;return}act(()=>{if(t.hand)S.hand=S.hand.map(h=>h.id===t.hand?{...h,n:v}:h);else S.names={...S.names,[t.was]:v}},`Renamed to ${v}.`)};a.append(nm,s);catList(c);c.value=t.c;c.setAttribute('aria-label','Category for '+t.n);
  c.onchange=()=>act(()=>{if(t.hand)S.hand=S.hand.map(h=>h.id===t.hand?{...h,c:c.value}:h);else{S.rules={...S.rules,[t.was]:c.value};S.ok={...S.ok,[t.key]:1}}},`${t.n} is now in ${c.value}.`);x.setAttribute('aria-label','Remove '+t.n);x.onclick=()=>act(()=>{if(t.hand)S.hand=S.hand.filter(h=>h.id!==t.hand);else S.gone={...S.gone,[t.key]:1}},`Removed ${t.n}, ${cents(t.a)}.`);
  r.append(a,c,mk('span','num',cents(t.a)),x);if(t.ask){const b=mk('button','','✓'),pay=t.ask==='Refund or card payment?';b.setAttribute('aria-label',pay?t.n+' is a refund':t.n+' is right');b.title=pay?'It is a refund, keep it':'This is right';if(pay){x.title='It is a payment, leave it out';x.setAttribute('aria-label',t.n+' is a payment, leave it out')};b.onclick=()=>act(()=>{S.ok={...S.ok,[t.key]:1};if(t.c==='Not sorted')S.rules={...S.rules,[t.was]:t.c}},`${t.n} is marked as right.`);x.replaceWith(mk('span'));r.lastChild.style.cssText='display:flex';r.lastChild.append(b,x);r.classList.add('ask')}e.append(r)}
 if(!L.length)e.append(mk('p','lead',look?'All clear. Nothing needs a look.':'No purchase matches that.'));$('more').hidden=L.length<=shown;$('more').textContent=`Show more of ${L.length}`}
function lists(){$('grp').replaceChildren(new Option('All spending',''),...GROUPS.map((g,i)=>new Option(g,i)));$('grp').value=grp;const hc=$('hc').value;catList($('hc'));if(hc)$('hc').value=hc}
function all(){work();hero();months();watch();rows();lists();}
// ---- actions, each with an undo
let timer;const tell=(t,undo)=>{const e=$('toast');e.hidden=false;e.firstChild.textContent=t;e.lastChild.hidden=!undo;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,8000)};
function act(fn,text){const was={...S,files:S.files.map(f=>({...f}))};fn();last=was;errs=[];persist();all();if(text)tell(text,true)}
$('toast').lastChild.onclick=()=>{if(last){S=last;last=null;persist();all();tell('Undone.')}};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dim=$('dim');for(let i=0;i<5;i++){const b=mk('i');b.style.cssText=`background:var(--g${i});animation-delay:${-i*.27}s`;dim.querySelector('.load').append(b)}
let busy=false;async function take(list,into){if(!list.length||busy)return;busy=true;const was=S,next=S.sample?blank():{...S,files:[...S.files]},ul=dim.querySelector('ul'),many=list.length>8,li=(many?[{name:`${list.length} files`}]:list).map(f=>{const l=mk('li','',f.name);return l});ul.replaceChildren(...li);errs=[];$('toast').hidden=true;dim.classList.add('on');let n=0;const news={},target=S.files.find(f=>f.id===into),count=()=>sum(next.files,f=>f.rows.length),before=count();await wait(120);
 for(const [k,f] of list.entries()){try{const r=/\.(pdf|png|jpe?g|webp)$/i.test(f.name)?await scanDoc(f,next.files,li[k]||li[0]):await readFile(f);if(!r)continue;for(const x of r.rows){const y=x.d.slice(0,4);news[y]=(news[y]||0)+1}const it={...r,id:'f'+Date.now().toString(36)+n};if(r.scan)next.files.push({...it,src:r.who,...(target?{who:target.who}:{})});else{join(next.files,it,into);if(target?.scan){const x=next.files.find(y=>y.id===it.id);if(x)x.who=target.who}}n++;if(!many)li[k].className='ok'}catch(e){errs.push([f.name,/[A-Z].*\.$/.test(e.message||'')&&!/undefined|null/.test(e.message)?e.message:"This file couldn't be read. Try the CSV version."]);if(!many)li[k].className='no'}if(!many)await wait(60)}
 if(many)li[0].className='ok';await wait(200);busy=false;if(errs.length)track('file-failed');if(n){$('list').hidden=true;review.setAttribute('aria-expanded','false');track('got-own-receipt');last=was;S=next;year=Object.keys(news).sort((a,b)=>news[b]-news[a]||b-a)[0]||'';pick='';og=-1;wp='all';wk='';grp='';look=false;shown=10;persist();all();go('spending');print();const more=count()-before;tell(target?more>0?`Updated ${target.who}. ${more} new ${more===1?'purchase':'purchases'}.`:`${target.who} was already up to date.`:`Added ${n} ${n>1?'files':'file'}.`,true)}else{hero();if(S.sample)go('intro');$(S.sample?'fail':'oops').scrollIntoView({block:'center'})}
 dim.classList.remove('on')}
for(const id of ['drop','change','useOwn'])$(id).onclick=()=>$('file').click();$('newer').onchange=e=>{take([...e.target.files],$('newer').dataset.id);e.target.value=''};$('file').onchange=e=>{take([...e.target.files]);e.target.value=''};
let depth=0;const isFile=e=>[...(e.dataTransfer?.types||[])].includes('Files'),off=()=>{depth=0;document.body.classList.remove('over')};
addEventListener('dragenter',e=>{if(isFile(e)){depth++;document.body.classList.add('over')}});addEventListener('dragleave',e=>{if(isFile(e)&&--depth<=0)off()});addEventListener('dragover',e=>{if(isFile(e))e.preventDefault()});addEventListener('drop',e=>{if(isFile(e)){e.preventDefault();off();take([...e.dataTransfer.files])}});
$('back').onclick=()=>{last=S;S={...blank(),sample:true,files:sample(),hand:sampleCash()};errs=[];year=pick=grp='';og=-1;look=false;try{localStorage.removeItem(KEY)}catch{}all();tell('Cleared.',true)};
$('year').onchange=$('year2').onchange=e=>{const top=e.target.id==='year2';year=e.target.value;pick='';og=-1;wp='all';wk='';all();if(top)print()};$('q').oninput=()=>{shown=10;rows()};const setG=g=>{grp=g;shown=10;$('grp').value=g;rows()};$('grp').onchange=e=>setG(e.target.value);$('look').onclick=()=>{look=!look;shown=10;rows()};$('more').onclick=()=>{shown+=30;rows()};
$('whole').onclick=()=>show('all',og);
let ready=false,rt;const cue=()=>$('down').classList.toggle('on',ready&&document.body.dataset.at==='spending'&&V.T.length>0&&$('months').getBoundingClientRect().top>innerHeight-90);addEventListener('scroll',cue,{passive:true});addEventListener('resize',cue);$('down').onclick=()=>{const m=$('months');m.tabIndex=-1;m.style.outline='none';m.focus({preventScroll:true});m.scrollIntoView()};
const print=()=>{const p=$('proof');p.classList.remove('print');void p.offsetWidth;p.classList.add('print');const s=$('stage'),l=s.firstElementChild;s.classList.remove('duo');s.style.setProperty('--mid',Math.max(0,(s.clientWidth-l.offsetWidth)/2)+'px');void s.offsetWidth;s.classList.add('duo');ready=false;cue();clearTimeout(rt);rt=setTimeout(()=>{ready=true;cue()},1500)};const go=p=>{if(location.hash==='#'+p)route();else location.hash=p};
function route(){const id=location.hash.slice(1),p=id==='spending'||id==='feedback'?id:'intro',was=document.body.dataset.at;document.body.dataset.at=p;if(p!=='spending'){$('list').hidden=true;review.setAttribute('aria-expanded','false')}if(was!==p)track('/'+p,false);if(p==='spending'&&S.sample)track('saw-sample');if(id==='files')track('opened-bank-steps');cue();for(const l of document.querySelectorAll('[data-nav]'))l.dataset.nav===p?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current');if(p==='spending'&&was!==p&&V.T){months();watch();print()}if(['files','private'].includes(id))$(id).scrollIntoView();else scrollTo({top:0,behavior:'instant'})}
addEventListener('hashchange',route);const review=$('reviewPurchases')
const fixer=()=>{
 $('list').hidden=false
 review.setAttribute('aria-expanded','true')
 $('q').focus({preventScroll:true})
 $('list').scrollIntoView({block:'start'})
}
review.onclick=()=>{
 $('q').value=''
 look=false
 setG('')
 fixer()
}
$('shut').onclick=()=>{
 $('list').hidden=true
 review.setAttribute('aria-expanded','false')
 review.focus({preventScroll:true})
 review.scrollIntoView({block:'center'})
}
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};$('hm').value=today();$('hn').onchange=()=>{const v=$('hn').value.trim();if(v){const c=sort(v,'')[1];$('hc').value=[...$('hc').options].some(o=>o.value===c)?c:'Not sorted'}};
$('hand').onsubmit=e=>{e.preventDefault();const n=$('hn').value.trim(),a=Math.round(+$('ha').value*100)/100,d=$('hm').value;if(!n||!(a>0)||!d)return;const h={id:'h'+Date.now(),n,c:$('hc').value,a,d};act(()=>{if(S.sample){S=blank();pick='';og=-1;wp='all';wk=''}S.hand=[...S.hand,h];year=d.slice(0,4)},`Added ${n}, ${cents(a)} in cash.`);$('hn').value=$('ha').value='';$('hn').focus()};
$('keepdev').onchange=e=>{keepOn=e.target.checked;if(keepOn)track('remembered');if(!persist()){keepOn=e.target.checked=false;tell("This browser doesn't allow saving here.")}else tell(keepOn?S.sample?'Your numbers will be remembered once you add a file.':'Remembered on this device.':'Not saved on this device anymore.')};
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;months();watch()}});
$('keep').onclick=()=>{$('keepdev').checked=true;$('keepdev').onchange({target:$('keepdev')});hero()};
$('mobileJump').onclick=()=>$('down').click();
const cv=$('curve')
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 cv.classList.add('hold')
 new IntersectionObserver((entries,observer)=>{if(entries.some(e=>e.isIntersecting)){cv.classList.remove('hold');observer.disconnect()}},{threshold:0.1}).observe(cv)
}
const start=()=>{try{const s=localStorage.getItem(KEY);if(s){S={...blank(),...JSON.parse(s)};const mv=l=>(l||[]).map(r=>({...r,c:moveCat(r.c,r.n)}));S.files=S.files.map(f=>({...f,rows:mv(f.rows),out:mv(f.out)}));S.hand=mv(S.hand);S.rules=Object.fromEntries(Object.entries(S.rules).map(([n,c])=>[n,c in CATS?c:MOVED[c]||'Not sorted']));keepOn=$('keepdev').checked=true;if(!location.hash)history.replaceState(null,'','#spending')}}catch{}guide();all();route()};
start();

// ---- Get started: people without a file get help finding it instead of an empty file picker
{const box=$('startBox'),shut=()=>box.close()
$('pickFile').onclick=()=>{if(!S.sample)return $('file').click();track('get-started');box.showModal()}
box.querySelector('.shutX').onclick=shut
box.onclick=e=>{if(e.target===box)shut()}
$('haveFile').onclick=()=>{shut();$('file').click()}
$('helpFile').onclick=()=>{shut();go('files')}}
// ---- the opening: three views that take turns until someone picks one
{const ways=[...document.querySelectorAll('.ways button')],views=ways.map((_,i)=>$('view'+i)),wrap=document.querySelector('.opening'),panel=$('panel11');let at=0,turns=0,x0=null
const pick=i=>{at=(i+3)%3;ways.forEach((w,k)=>{const on=k===at;w.setAttribute('aria-selected',on);w.tabIndex=on?0:-1});views.forEach((v,k)=>{v.classList.toggle('on',k===at);v.inert=k!==at})}
const hold=()=>wrap.classList.add('held')
ways.forEach((w,i)=>{w.onclick=()=>{hold();pick(i)};w.lastChild.addEventListener('animationend',()=>{if(++turns>=6)hold();pick(at+1)})
 w.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();hold();pick(at+d);ways[at].focus()}}})
panel.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')x0=e.clientX});panel.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){hold();pick(at+(d<0?1:-1))}});panel.addEventListener('pointercancel',()=>x0=null)
if('IntersectionObserver' in window)new IntersectionObserver(e=>wrap.classList.toggle('away',!e[0].isIntersecting)).observe(panel)
pick(0)}
}
