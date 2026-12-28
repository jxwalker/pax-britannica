const standalone=location.protocol==='file:'||document.querySelector('meta[name=portable]')!==null
const $=id=>document.getElementById(id),stage=$('stage'),sheet=$('sheet')
const crown='<svg viewBox="0 0 112 48" width="100" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M37 36L31 15Q45 35 44 11Q55 35 56 6Q59 35 68 11Q67 35 81 15L75 36Q56 32 37 36ZM37 40Q56 36 75 40M56 1V10M52 5H60M30 39Q12 34 6 12M82 39Q100 34 106 12"/>'+Array.from({length:5},(_,i)=>'<path fill="currentColor" transform="rotate('+i*14+' 35 9)" d="M6 15L2 6L6 10ZM7 16L11 9L10 14Z"/><path fill="currentColor" transform="translate(112 0) scale(-1 1) rotate('+i*14+' 35 9)" d="M6 15L2 6L6 10ZM7 16L11 9L10 14Z"/>').join('')+'</svg>'
const icon=d=>'<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const book=icon('M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'),letter=icon('M2 5H22V19H2ZM2 5L12 13L22 5'),pawn=icon('M9 10A4 4 0 1 1 15 10L17 12H7L9 10ZM9 13L6 19H18L15 13M4 21H20')
const btn=(act,label,cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+act+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const flag=i=>'<span class="flag f'+i+'"></span>'
const rivals=['Conciliator','Accountant','Rival']
let state,mode='solo',side=0,goal=0,kind=0,n=1,reserve=false,stance=1,hist=[],base,active=false,busy=false,timer,session=0,muted=localStorage.mute==='yes',audioCtx
const invite=()=>location.hash.match(/^#join=([a-f0-9-]{36})$/)?.[1]
const key=localStorage.paxKey||(localStorage.paxKey=crypto.randomUUID())
function chime(){if(muted||!window.AudioContext)return;try{let c=audioCtx??=new AudioContext();[392,523].forEach((f,i)=>{let o=c.createOscillator(),v=c.createGain(),t=c.currentTime+i*.1;o.frequency.value=f;o.connect(v);v.connect(c.destination);v.gain.value=.04;v.gain.exponentialRampToValueAtTime(.0001,t+.65);o.start(t);o.stop(t+.66)})}catch{}}
function toast(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3500)}
function modal(h){sheet.innerHTML=btn('close','Close ×','close')+h;sheet.showModal();sheet.scrollTop=0}
function help(){modal('<small>Cabinet handbook</small><h2>How to play</h2><p>You have six rounds. Keep both Cabinets afloat, then beat your partner on points.</p><ol><li>Choose an opening policy and a public mandate. A mandate worth <b>3 points</b> is checked at the end.</li><li>Each side secretly pledges 0, 1 or 2 credits. Meet the joint target to gain <b>1 settlement</b>. Each credit paid becomes one influence. The larger contributor gains another point.</li><li>Miss the target and both pay anyway. Lose 2 settlement and 1 confidence each. Break a signal and lose another confidence. Signals are optional and close when either player seals.</li><li>Once per game, spend 2 confidence for 2 extra credits. You need 3 confidence to do this.</li></ol><h3>Victory</h3><p>Cash + influence + confidence + mandate bonus. Scores include any bonus currently earned. Higher score wins. A tie at 7 settlement or more is a shared victory, otherwise a draw.</p><p>Zero settlement means joint defeat. A Cabinet at zero confidence loses. If both fall, both lose.</p><h3>Diplomacy</h3><p>If both pay and settlement reaches 6, next demand drops by 1. A failure with insufficient combined funds for future base demands adds 1 instead. At 8 settlement from round three, peace permanently replaces the war agenda and resets modifiers.</p><p>Online orders wait for both players, with no clock. Keep this browser to resume. Rooms expire after seven days without a move. Treat the invitation as private.</p><p><i>The opening draws on Grey’s Commons speech of 3 August 1914. The subsequent appeals and outcomes are fictional.</i></p>'+btn('close','Understood','gold'))}
function home(){
 active=false;session++;sheet.close();document.body.className='home'
 stage.innerHTML='<div class="mast"><a style="color:#f5cf84" href="/empire">Empire shipping ↗</a>'+btn('sound',muted?'Sound off':'Sound on','plain')+btn('help',book+' How to play','plain')+'</div><div class="hero"><div class="mark">'+crown+'</div><h1>Pax<br><span>Britannica</span></h1><div class="rule">The August Cabinet</div><p>London &amp; Paris &nbsp; · &nbsp; 3 August 1914</p><div class="menu">'+(localStorage.paxSave?btn('resume','Resume game','gold'):'')+btn('solo',pawn+' Play against AI',localStorage.paxSave?'outline':'gold')+btn('friends',letter+' Play a friend','outline')+(standalone?'':'<a href="/rail" style="color:#ffe0a6;background:#061b21dc;padding:10px;border:1px solid #be9657">New · Play The Railway Age</a>')+'</div></div><footer>Diplomatic strategy &nbsp; ◆ &nbsp; Six rounds &nbsp; ◆ &nbsp; 10–15 min</footer>'
 if(invite()){mode='join';join()}
}
function join(){modal('<small>Private telegram</small><h2>An invitation to Cabinet</h2><p>Take the vacant seat or return to your existing table. The host has chosen the other country.</p>'+btn('accept','Join the table','gold'))}
function setup(){
 modal('<small>'+ (mode==='solo'?'Single player':'Private table')+'</small><h2>Form your Cabinet</h2><label>Your government</label><div class="pair">'+countries.map((v,i)=>btn('side'+i,flag(i)+v,i===side?'on':'')).join('')+'</div><label>Public mandate · 3 points</label>'+goals[side].map(([v,d],i)=>btn('goal'+i,'<b>'+v+'</b> '+d,'choice '+(i===goal?'on':''))).join('')+(mode==='solo'?'<label>Opposing minister</label><div class="pair">'+rivals.map((r,i)=>btn('kind'+i,r,i===kind?'on':'')).join('')+'</div><p>'+['Shares the cost to protect the agreement.','Keeps credits back for later demands.','Competes for the largest contribution.'][kind]+'</p>':mode==='hot'?'<p>Choose the first seat. The other player gets the default mandate. Pass the device after sealing.</p>':'<p>Send your private invitation to a friend. The other Cabinet receives its default mandate. No turn clock.</p>')+btn('begin',mode!=='human'?'Open the first dispatch':'Create invitation','gold')+'<p class="note">Starting a new game replaces the resume shortcut.</p>')
}
function save(){localStorage.paxSave=JSON.stringify(mode!=='human'?{mode,state,hist,kind,base}:{mode:'human',id:state.id})}
function reset(){side=state.i;stance=state.g.p[side].stance;reserve=false;n=1}
function solo(){let g=start();g.p[side].goal=goal;hist=[];base=null;state={g,i:side,signals:[null,null],locked:[false,false]};active=true;reset();aiSignal();save();render()}
function aiSignal(){let j=1-side;if(!state.g.end)state.signals[j]=robot(state.g,j,kind,null).n}
async function online(op,extra={}){
 if(busy){
 if(op!=='get'){
  let previous=state,version=session
  await busy
  if(version===session&&previous?.g.r===state?.g.r&&previous?.epoch===state?.epoch)return online(op,extra)
 }
 return
 }
 let done;busy=new Promise(ok=>done=ok);let current=session
 try{
 let res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,op,id:state?.id,turn:state?.g.r,epoch:state?.epoch,...extra}),signal:AbortSignal.timeout(9000)})
 let t=await res.json();if(current!==session)return;if(!res.ok)throw Error(t)
 if(active&&op==='get'&&JSON.stringify(t)===JSON.stringify(state))return
 let fresh=!active||t.epoch!==state?.epoch||t.g.r!==state?.g.r||t.id!==state?.id
 if(fresh||state?.waiting!==t.waiting){sheet.close();if(active)chime()}
 mode='human';if(invite())history.replaceState(null,'','/');state=t;active=true;if(fresh)reset();save();render()
 }catch(e){toast(e.message||'Connection interrupted')}finally{busy=false;done()}
}
setInterval(()=>{if(active&&mode==='human'&&!document.hidden&&(!state.g.end||state.rematch[state.i]||!state.rematch[1-state.i]))online('get')},2300)
function stats(g,i){let p=g.p[i],goal=goals[i][p.goal];return '<aside class="'+(i===side?'mine':'')+'"><small>'+flag(i)+cities[i]+' · '+(i===side?'You':mode==='solo'?rivals[kind]:'Friend')+'</small><div class="score">'+score(g,i)+' <em>points</em></div><div class="metrics">'+['Credits','Influence','Confidence'].map((x,k)=>'<span><b>'+[p.cash,p.power,p.trust][k]+'</b>'+x+'</span>').join('')+'</div><p><b>'+goal[0]+' '+(met(g,i)?'✓ +3':'')+'</b><br>'+goal[1]+'</p></aside>'}
function report(z,r){return '<section class="report"><b>'+cases[r][0]+' · '+(z.pass?'Agreed':'Failed')+'</b><p>'+z.orders.map((o,i)=>cities[i]+' paid '+o.n+(o.reserve?' (reserve)':'')+(o.n<z.signals[i]?' (promise broken)':'')).join(' · ')+' of '+z.target+' needed.</p>'+(!r?'<p>'+z.orders.map((o,i)=>policies[i][o.stance]).join(' / ')+'</p>':'')+'Settlement '+z.s+' · London '+z.points[0]+' / Paris '+z.points[1]+'</section>'}
function preview(g,a,j){
 let b=choices(g,j),t=state.signals[j]
 return '<div class="forecast"><label>Forecast · if '+cities[j]+' pays</label>'+[0,1,2].map(q=>{let options=b.filter(o=>o.n===q);if(!options.length)return '';let xs=options.map(o=>resolve(g,side?[o,a]:[a,o],state.signals)),ss=xs.map(x=>x.s),l=Math.min(...ss),h=Math.max(...ss)
 return '<span>'+q+(t===q?' *':'')+' · '+(q+a.n>=demand(g)?'Pass':'Miss')+' · settlement '+l+(h!==l?'–'+h:'')+(xs.some(x=>x.end==='Joint defeat'||x.end===cities[j]+' wins')?' · loss risk':'')+'</span>'}).join('')+'</div>'
}
function render(){
 document.body.className='desk';let {g,i,signals,locked}=state,j=1-i,p=g.p[i],z=g.log.at(-1),c=cases[g.r],s=signals[j]
 let content=''
 if(state.waiting){let url=location.origin+'/#join='+state.id
 content='<small>Private table · '+cities[i]+'</small><h2>Awaiting '+cities[j]+'</h2><p>Send this invitation to your opponent. The first person to accept plays '+countries[j]+'. Keep this window open or resume here later.</p><input id="invite" readonly value="'+url+'">'+btn('copy',letter+' Copy invitation','primary')}
 else if(g.end){content='<small>Final communiqué · '+g.r+' rounds</small><h2>'+g.end+'</h2><p>'+(!g.s?'The settlement collapsed.':g.p.some(q=>!q.trust)?'Parliament withdrew its confidence.':'The final division is recorded below.')+'</p>'+g.p.map((q,k)=>'<p><b>'+cities[k]+' · '+score(g,k)+'</b><br>'+q.cash+' cash + '+q.power+' influence + '+q.trust+' confidence + '+(met(g,k)?3:0)+' mandate</p>').join('')+(base?'<p>Original result · '+base.end+' ('+score(base,0)+' / '+score(base,1)+')</p>':'')+(mode==='post'?(state.out?btn('postbox','Send final key','primary'):''):btn('again',mode!=='human'?'Play the other side':state.rematch[i]?'Waiting for rematch':state.rematch[j]?'Accept seat swap':'Offer seat swap','primary',state.rematch?.[i]))+btn('log','Review decisions')+btn('home','Main menu')}
 else {
 let acts=choices(g,i).filter(o=>o.stance===stance&&o.reserve===reserve);n=Math.min(n,acts.at(-1).n)
 let a=acts[n],last=g.log.slice().reverse().find(l=>l.orders[j].n<l.signals[j])
 content='<small>'+c[0]+' · Dispatch '+(g.r+1)+' of 6</small><h2>'+(g.peace?c[4]:c[1])+'</h2><p>'+(g.peace?c[5]:c[2])+'</p><div class="target">Joint target <b>'+demand(g)+(demand(g)===1?' credit':' credits')+'</b> '+(g.mod===1?' · lenders tighten terms':g.mod===-1?' · talks ease terms':'')+'</div>'
 if(mode==='post'&&['wait','key','reply'].includes(state.phase))content+='<p>'+({wait:'Waiting for London’s sealed pledge.',key:'Waiting for London’s opening key.',reply:'Waiting for the French reply.'})[state.phase]+'</p>'+btn('postbox','Open telegrams','primary')
 else if(locked[i])content+='<h3>Sealed · '+state.own.n+' pledged</h3><p>Waiting for '+cities[j]+'. You can leave and resume in this browser.</p>'
 else content+=(!g.r?'<label>Opening policy</label><div class="pair">'+policies[i].map((x,k)=>btn('policy'+k,x,k===stance?'on':'')).join('')+'</div><p class="detail">'+details[i][stance]+'</p>':'<p class="detail">Policy · '+policies[i][stance]+'</p>')+'<div class="wire">'+cities[j]+' '+(s===null?'has made no promise':'signals <b>'+s+(s===1?' credit':' credits')+'</b> *')+(locked[j]?' · sealed':'')+(last?' · Previously broke a promise':'')+'</div><label>Your pledge</label><div class="pair">'+[0,1,2].map(k=>btn('n'+k,k+' credit'+(k===1?'':'s'),k===n?'on':'',!acts[k])).join('')+'</div>'+(!p.used?btn('reserve',(reserve?'☑':'☐')+' Reserve · +2 credits, −2 confidence','text',p.trust<3):'')+preview(g,a,j)+'<div class="pair">'+(mode==='post'?'':btn('signal',signals[i]===null?'Signal '+n:'Signalled '+signals[i],'',locked[j]||signals[i]===n))+btn('seal','Seal pledge · '+n,'primary')+'</div>'
 }
 stage.innerHTML='<header>'+btn('home','Pax Britannica','brand')+'<div>'+(mode==='post'?btn('postbox','Telegram','plain'):'')+btn('log','Ledger','plain')+btn('help',book+' Rules','plain')+'</div></header><div class="board"><div class="rail"><div class="illustration"></div><div class="track"><small>'+(g.peace?'Peace agreed':'Settlement')+' · '+g.s+' / 10</small><div>'+Array.from({length:10},(_,k)=>'<i class="'+(k<g.s?'lit':'')+'"></i>').join('')+'</div></div><div class="seats">'+stats(g,i)+stats(g,j)+'</div>'+(z?btn('log','Last appeal · '+(z.pass?'agreed':'failed')+' · '+z.orders[0].n+' / '+z.orders[1].n,'plain'):'')+'</div><article>'+content+'</article></div>'
}
function ledger(){let g=state.g;modal('<small>Cabinet records</small><h2>Decision ledger</h2>'+(g.r?'':'<p>No completed appeals yet.</p>')+g.log.map((z,r)=>report(z,r)+(mode==='solo'?btn('fork'+r,'Replay from here'):'')).join('')+(base?btn('restore','Restore original game','gold'):''))}
function seal(){
 if(mode==='hot')return hotSeal();if(mode==='post')return postSeal();if(mode==='human')return online('lock',{order:{n,reserve,stance}})
 let {g,i,signals}=state,orders=[];orders[i]={n,reserve,stance};orders[1-i]=robot(g,1-i,kind,signals[i])
 hist.push(structuredClone(state));state.g=resolve(g,orders,signals);state.signals=[null,null];aiSignal();reset();save();render();chime();if(!state.g.end)modal('<small>Returned telegram</small><h2>'+ (state.g.log.at(-1).pass?'Motion carried':'Appeal failed')+'</h2>'+report(state.g.log.at(-1),g.r)+btn('close','Next dispatch','gold'))
}
function hotStart(){
 let g=start();g.p[side].goal=goal
 state={g,i:side,signals:[null,null],locked:[false,false],orders:[null,null],first:side}
 active=true;reset();save();render()
}
function passDevice(){
 modal('<small>Private dispatch</small><h2>Pass to '+cities[state.i]+'</h2><p>The next pledge belongs to '+countries[state.i]+'. Only that player should look at the screen.</p>'+btn('close','Open my dispatch','gold'))
}
function hotSeal(){
 let {i,g,orders,signals}=state
 orders[i]={stance,n,reserve};state.locked[i]=true
 if(orders.every(Boolean)){
 state.g=resolve(g,orders,signals);state.orders=[null,null];state.locked=[false,false];state.signals=[null,null]
 reset();save();render();chime();if(!state.g.end)modal('<small>Joint communiqué</small><h2>Round '+state.g.r+'</h2>'+report(state.g.log.at(-1),g.r)+'<p>'+cities[i]+' seals first next round.</p>'+btn('close','Continue','gold'))
 }else{state.i=1-i;reset();save();render();passDevice()}
}
function postStart(){
 let g=start();state={g,i:0,signals:[null,null],locked:[false,false],id:crypto.randomUUID().slice(0,8),out:'PB1-'+crypto.randomUUID().slice(0,8),phase:'open'}
 state.id=state.out.slice(4);active=true;reset();save();render();postBox()
}
function postBox(joining=false){
 let s=state
 let code=joining?'':s.out
 modal('<small>Play by telegram</small><h2>'+ (joining?'Join as France':'Correspondence')+'</h2><p>Both players open their own copy of this game. Send the codes by message or email. Keep this browser for the whole game.</p>'+(code?'<label>Send to '+cities[1-s.i]+'</label><input id="out" value="'+code+'" readonly>'+btn('copycode','Copy telegram'):'')+'<label>'+(joining?'Invitation from London':'Paste incoming telegram')+'</label><input id="incoming" autocomplete="off"><p id="warning"></p>'+btn(joining?'receivejoin':'receive','Read telegram','gold')+'<p>London sends a sealed pledge. Paris replies with its decision. London sends the opening key to reveal the pledge. Each side can then continue.</p>')
}
const encode=o=>''+o.stance+Number(o.reserve)+o.n
const readOrder=(g,i,x)=>choices(g,i).find(o=>encode(o)===x)
async function sealHash(text){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('')}
async function postSeal(){
 let s=state,o={stance,reserve,n},prefix=s.id+'-'+s.g.r+'-'
 s.order=o
 if(!s.i){
 let reveal=encode(o)+crypto.randomUUID().replaceAll('-','')
 s.reveal=prefix+'K'+reveal;s.out=prefix+'S'+await sealHash(s.reveal);s.phase='reply'
 }else{s.out=prefix+'R'+encode(o);s.phase='key'}
 save();render();postBox()
}
async function receive(joining){
 let code=$('incoming').value.trim(),s=state
 const fail=()=>$('warning').textContent='Check the room, round and telegram type. This code does not match.'
 if(joining){
 if(!/^PB1-[a-f0-9]{8}$/.test(code))return fail()
 mode='post';active=true;state={g:start(),i:1,id:code.slice(4),phase:'wait',signals:[null,null],locked:[false,false]}
 }else{
 let prefix=s.id+'-'+s.g.r+'-';if(!code.startsWith(prefix))return fail()
 let msg=code.slice(prefix.length)
 if(s.phase==='wait'&&/^S[a-f0-9]{32}$/.test(msg)){s.hash=msg.slice(1);s.phase='choose';s.out=null}
 else if(s.phase==='reply'&&msg[0]==='R'&&readOrder(s.g,1,msg.slice(1))){
 s.g=resolve(s.g,[s.order,readOrder(s.g,1,msg.slice(1))],s.signals);s.out=s.reveal;s.phase='open'
 }else if(s.phase==='key'&&msg[0]==='K'&&await sealHash(code)===s.hash&&readOrder(s.g,0,msg.slice(1,4))){
 s.g=resolve(s.g,[readOrder(s.g,0,msg.slice(1,4)),s.order],s.signals);s.phase='wait';s.out=null
 }else return fail()
 }
 sheet.close();reset();save();render();chime()
 if(state.out)postBox()
}

document.onclick=e=>{
 let a=e.target.closest('button')?.dataset.act;if(!a)return
 let k=Number(a.at(-1))
 if(a==='close'){sheet.close();if(!active&&invite())history.replaceState(null,'','/');return}
 if(a==='help')return help()
 if(a==='sound'){muted=!muted;localStorage.mute=muted?'yes':'no';chime();return home()}
 if(a==='home'){if(!standalone)history.replaceState(null,'','/');return home()}
 if(a==='friends')return modal('<small>Two players</small><h2>Play a friend</h2>'+(standalone?'':btn('human','Invite online','gold'))+btn('hot','Pass one device','choice')+'<p>Take turns privately on the same screen.</p><label>Remote play by telegram</label><p>Use separate copies of the game. Exchange sealed decisions by pasting short codes into your favourite messaging app.</p>'+btn('post','Host as Britain','choice')+btn('joinpost','Join as France','choice'))
 if(a==='post'){mode='post';sheet.close();return postStart()}
 if(a==='joinpost')return postBox(true)
 if(a==='postbox')return postBox()
 if(a==='receive'||a==='receivejoin')return receive(a==='receivejoin')
 if(a==='copycode'){$('out').select();navigator.clipboard?.writeText($('out').value).then(()=>e.target.textContent='Copied').catch(()=>e.target.textContent='Copy selected code');return}
 if(a==='hot'||a==='solo'||a==='human'){mode=a;side=goal=kind=0;return setup()}
 if(a.startsWith('side')){side=k;goal=0;return setup()}
 if(a.startsWith('goal')){goal=k;return setup()}
 if(a.startsWith('kind')){kind=k;return setup()}
 if(a==='accept')return online('join',{id:invite()})
 if(a==='resume'){let data=JSON.parse(localStorage.paxSave);mode=data.mode;if(mode==='human')return online('get',{id:data.id});({state,hist,base,kind}=data);active=true;reset();return render()}
 if(a==='begin'){sheet.close();chime();return mode==='hot'?hotStart():mode==='solo'?solo():online('new',{side,goal})}
 if(a==='copy'){$('invite').select();navigator.clipboard?.writeText($('invite').value).then(()=>toast('Invitation copied')).catch(()=>toast('Copy the selected link'));return}
 if(a==='log')return ledger()
 if(a==='seal')return seal()
 if(a==='again'){if(mode==='human')return online('rematch');side=1-side;goal=0;if(mode==='hot'){side=1-state.first;return hotStart()}return solo()}
 if(a.startsWith('fork')){if(!base)base={...state.g,history:hist.slice(),original:state};state=structuredClone(hist[k]);hist=hist.slice(0,k);sheet.close();reset();save()}
 if(a==='restore'){state=base.original;hist=base.history;base=null;sheet.close();reset();save()}
 if(a==='signal'){if(mode==='human')return online('signal',{n});state.signals[side]=n;save()}
 if(a.startsWith('policy'))stance=k
 if(a==='reserve')reserve=!reserve
 if(/^n[012]$/.test(a))n=k
 render()
}
window.onhashchange=home
home()
