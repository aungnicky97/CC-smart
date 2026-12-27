// Feedback page: one quick question at a time, printed on a receipt as people answer.
// To have answers sent to you, paste your form address between the quotes, such as https://formspree.io/f/abcdwxyz
const SEND_TO='';
// Until then, the last button opens an email to this address with the answers filled in.
const SUPPORT='support.actualspend@gmail.com';
{
const $=id=>document.getElementById(id),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==='button')e.type='button';return e};
const BANK=['Chase','Amex','Citi','Capital One','Bank of America','Discover','Another bank'];
const PART=['Getting my files','Adding my files','The receipt','Month by month','Recurring bills','Large one-time costs','Privacy','Nothing, I like it'];
const WRONG={'Getting my files':['The steps were wrong','Took too long','My bank is missing','PDF missed transactions'],'Adding my files':['My file did not work','I was not sure what to do','I did not trust it'],'The receipt':['The total is wrong','A card is missing','Hard to read','I want more on it'],'Month by month':['Wrong category','Wrong amount','Confusing','I want more detail'],'Recurring bills':['A bill is missing','Not really a bill','Wrong amount','Confusing'],'Large one-time costs':['Something is missing','Should not be there','Not useful','Confusing'],'Privacy':['I do not feel safe','I did not understand it','I want more proof']};
// id, short name on the receipt, question, answers, when to ask
const Q=[['got','Got a receipt','Did you get your own receipt?',()=>['Yes','No, I got stuck','I only saw the sample']],
['stuck','Got stuck at','Where did you get stuck?',()=>['Finding the file at my bank','The file did not work','I did not know what to do','I did not want to add my files'],a=>a.got==='No, I got stuck'],
['bank','Bank','Which bank was it?',()=>BANK,a=>a.got==='No, I got stuck'&&/file/.test(a.stuck||'')&&!/want/.test(a.stuck||'')],
['match','Total was right','Did the total match your bank?',()=>['Yes','A little off','No, very different','I did not check'],a=>a.got==='Yes'],
['bank2','Bank','Which bank was off?',()=>BANK,a=>/off|different/.test(a.match||'')],
['part','Fix first','What should we fix first?',()=>PART],
['wrong','The problem',a=>`What is wrong with ${a.part==='The receipt'?'the receipt':a.part==='Month by month'?'Month by month':a.part.toLowerCase()}?`,a=>[...WRONG[a.part],'Something else'],a=>WRONG[a.part]],
['again','Use it again','Would you use this again next month?',()=>['Yes','Maybe','No']],
['say','In your words','Anything else? One sentence is plenty.',null]];
let A={},at='got',done='';
const live=()=>Q.filter(q=>!q[4]||q[4](A)),title=q=>typeof q[2]==='function'?q[2](A):q[2];
const text=()=>'Feedback on Actual Spend\n'+live().filter(q=>A[q[0]]).map(q=>`${q[1]}: ${A[q[0]]}`).join('\n');
function draw(focus){const L=live(),i=L.findIndex(q=>q[0]===at),q=L[i],e=$('ask');e.replaceChildren();
 if(done){e.append(mk('h1','',done==='sent'?'Thank you!':'Almost done'),mk('p','sub',done==='sent'?'Your feedback was sent. It helps decide what gets fixed next.':done==='mail'?`Your email app should open with your answers. Press send there. If nothing opened, copy the text below and email it to ${SUPPORT}.`:`It could not be sent from here. Copy the text below and email it to ${SUPPORT}.`));
  if(done!=='sent'){const t=mk('textarea');t.id='fbtext';t.rows=8;t.readOnly=true;t.value=text();t.setAttribute('aria-label','Your feedback');e.append(t);if(done==='copy')t.select()}const b=mk('button','btn','Start over');b.onclick=()=>{A={};at='got';done='';draw(true)};const r=mk('div','fbr');r.append(b);e.append(r);print();return}
 const bar=mk('div','fbbar');for(let k=0;k<L.length;k++)bar.append(mk('i',k<=i?'on':''));bar.setAttribute('role','img');bar.setAttribute('aria-label',`Question ${i+1} of ${L.length}`);const h=mk('h1','',title(q));h.tabIndex=-1;e.append(bar,h);
 if(q[3]){const w=mk('div','fbopts');for(const o of q[3](A)){const b=mk('button','',o);b.setAttribute('aria-pressed',A[q[0]]===o);b.onclick=()=>{if(A[q[0]]!==o&&q[0]==='part')delete A.wrong;A[q[0]]=o;for(const x of Q)if(x[4]&&!x[4](A))delete A[x[0]];const n=live();at=n[n.findIndex(x=>x[0]===q[0])+1][0];draw(true)};w.append(b)}e.append(w)}
 else{const t=mk('textarea');t.id='fbsay';t.rows=4;t.maxLength=600;t.placeholder='I wish it could…';t.value=A.say||'';t.setAttribute('aria-label',q[2]);t.oninput=()=>{A.say=t.value.trim();print()};e.append(t,mk('p','fbnote','Please leave out card numbers and anything private.'))}
 const r=mk('div','fbr');if(!q[3]){const b=mk('button','btn go',SEND_TO?'Send feedback':'Email my feedback');b.id='fbsend';b.onclick=()=>send(b);r.append(b)}if(i>0){const b=mk('button','fbback','Back');b.onclick=()=>{at=L[i-1][0];draw(true)};r.append(b)}e.append(r);if(focus)h.focus({preventScroll:true});print()}
function print(){const p=$('fbpaper'),got=live().filter(q=>A[q[0]]);p.replaceChildren(mk('h3','','Actual Spend'),mk('p','c','Your feedback'),mk('hr'));if(!got.length)p.append(mk('p','c','Your answers print here'));for(const q of got){const d=mk('div','fbl');d.append(mk('span','',q[1]),mk('b','',A[q[0]]));p.append(d)}p.append(mk('hr'),mk('p','c',done==='sent'?'Received with thanks':'Only these answers are shared, never your spending'))}
async function send(b){track('gave-feedback');if(SEND_TO){b.disabled=true;b.textContent='Sending…';try{const r=await fetch(SEND_TO,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...Object.fromEntries(live().filter(q=>A[q[0]]).map(q=>[q[1],A[q[0]]])),_subject:'Actual Spend feedback'})});if(!r.ok)throw 0;done='sent'}catch{done='copy'}}
 else{location.href=`mailto:${SUPPORT}?subject=${encodeURIComponent('Actual Spend feedback')}&body=${encodeURIComponent(text())}`;done='mail'}draw()}
draw();
}
