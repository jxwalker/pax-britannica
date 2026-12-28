const $=id=>document.getElementById(id),book=$('book'),money=n=>(n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB')+'k',num=n=>Math.round(n).toLocaleString('en-GB')
const btn=(a,title,cl='',off=false)=>`<button data-a="${a}" class="${cl}" ${off?'disabled':''}>${title}</button>`
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`
const field=(id,label,list,val,off=false)=>`<div><label for="${id}">${label}</label><select id="${id}" ${off?'disabled':''}>${list.map((x,i)=>`<option value="${i}" ${i===val?'selected':''}>${x}</option>`).join('')}</select></div>`
const delta=n=>`<b class="${n<0?'neg':'pos'}">${money(n)}</b>`
const full=location.pathname?.startsWith('/campaign'),save=full?'pax.long.2':'pax.merchant.1',key=localStorage.seaKey??=crypto.randomUUID()
let state=JSON.parse(localStorage[save]||'null')||fresh(full?longConfig():seaConfig()),orders=[],p=0,m=4,t=0,page=0,join='',busy=false,clock,trial,setupMode=false
function fresh(c,live=false){if(live)return {me:exchangeStart({...c,mandate:c.mandate||1},0),rival:exchangeStart({...longConfig(c.seed),opening:c.opening,theory:c.theory},1)};return {me:seaStart(c),rival:seaStart(c.era===2?{...longConfig(c.seed),opening:c.opening,theory:c.theory}:seaConfig(c.era,0,0,c.world))}}
function toast(x){$('toast').textContent=x;clearTimeout(clock);clock=setTimeout(()=>$('toast').textContent='',4200)}
const ended=()=>seaEnd(state.me)||!!state.rival&&seaEnd(state.rival)
const xy=([,x,y],home=false)=>home?[570+(x+4)*41,(60-y)*56]:[(x+96)*4,(74-y)*4.65]
function route(i,port){
 let start=xy(seaPorts[port]),end=xy(seaMarkets[i]),west=port===1?[[1,51],[-6,49]]:port===3?[[-5.4,55.4],[-5.7,54.6],[-5.25,53],[-5.7,51.5],[-10,50]]:port===2?[[-5.6,51.2],[-10,50]]:[[-4.7,53.5],[-5.6,52],[-5.7,51.5],[-10,50]]
 const suez=[[-12,40],[-6,36],[8,38],[15,35],[27,33],[32,31],[33,28],[43,12],[52,13]]
 const paths=[ [[-30,53],[-51,45]], [[-43,30],[-66,21],[-74,19]], [[-19,19],[-19,6],[-6,2]], [[-20,15],[-14,-8],[5,-32]], [...suez], [...suez,[74,4]], [...suez,[78,4],[94,6],[103,1]], [...suez,[78,4],[94,6],[104,1],[110,9]], [...suez,[89,-17],[111,-38],[135,-41],[149,-40]], [...suez,[85,-20],[112,-40],[148,-46]], [...suez,[80,-19]], [...suez,[51,7]] ]
 return 'M'+[start,...[...west,...paths[i]].map(([x,y])=>xy(['',x,y])),end].join(' L')
}
function marker(pos,d,name,sub,id,on,built){
 let [x,y]=pos,[u,v]=d
 return `<g data-a="${id}" transform="translate(${x} ${y})"><path d="M0 0L${u} ${v}" stroke="#e9c580"/><circle r="${on?10:6}" fill="${on?'#e47140':built?'#ffd269':'#123744'}" stroke="#ffe0a1" stroke-width="2"/><circle r="17" fill="transparent" opacity="0"/><g transform="translate(${u} ${v})" text-anchor="middle"><rect x="-52" y="-16" width="104" height="33" fill="transparent"/><text>${name}</text><text class="sub" y="15">${sub}</text></g></g>`
}
function draw(v){
 const liveRates=v.q!=null?freightBoard(v):null
 const home=page===1,land=home?britPath:worldPath
 let chart=`<svg viewBox="0 0 1120 618" aria-label="${home?'British Isles':'Merchant shipping chart'}"><defs><pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" stroke="#a4d4bc" opacity=".21"/></pattern><linearGradient id="land" x2="0.5" y2="1"><stop stop-color="#ead6a7"/><stop offset="1" stop-color="#bfa879"/></linearGradient></defs><path fill="url(#grid)" d="M0 0H1120V618H0Z"/><path d="${land}" stroke="#8ca998" stroke-width="9" opacity=".38"/><path fill="url(#land)" stroke="#fae9b9" stroke-width="1.5" d="${land}"/><g transform="translate(101 476)" opacity=".78"><circle r="41" fill="none" stroke="#e5c686"/><circle r="35" fill="none" stroke="#e5c686"/>${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path fill="#ebd6a6" d="M0 -52L9 0H0Z"/><path fill="#9b7841" d="M0 -52L-9 0H0Z"/></g>`).join('')}<text x="-6" y="-59">N</text></g>`
 if(home){
 for(let l of v.rail)chart+=`<path d="M${xy(seaPorts[l.p],true)}L${xy(seaTowns[l.t],true)}" stroke="#5c3025" stroke-width="5"/><path d="M${xy(seaPorts[l.p],true)}L${xy(seaTowns[l.t],true)}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>`
 seaPorts.forEach((a,i)=>chart+=marker(xy(a,true),[[-140,-12],[121,42],[-131,30],[-99,-39]][i],a[0],v.ports[i]?'Docks '+v.ports[i]:'Build port','p:'+i,p===i,v.ports[i]))
 seaTowns.forEach((a,i)=>chart+=marker(xy(a,true),[[155,-28],[169,-7],[118,-93],[-9,93]][i],a[0],a[3],'t:'+i,t===i,v.mills.includes(i)))
 }else{
 chart+='<text class="ocean" x="122" y="186">NORTH ATLANTIC</text><text class="ocean" x="588" y="454">INDIAN OCEAN</text>'
 seaMarkets.forEach((a,i)=>chart+=`<path d="${route(i,p)}" stroke="#e3dfb9" opacity=".32" fill="none" stroke-dasharray="4 6"/>`)
 chart+=`<path d="${route(m,p)}" stroke="#ffd063" stroke-width="3" fill="none" stroke-dasharray="7 5"/>`
 if(v.q!=null)chart+=steamRoutes(v)
 else v.ships.forEach((a,i)=>{let d=route(a.m,a.p)
 chart+=`<path d="${d}" fill="none" stroke="#fb9464" stroke-width="2.5"/><g class="boat"><path d="M-14 0H14L8 6H-9Z" fill="#142331" stroke="#fff4cd"/><path d="M-8 -1V-5H6V-1M-4 -5V-10H0V-5" fill="#ffe7ba"/><animateMotion path="${d}" dur="${15+seaMarkets[a.m][4]}s" begin="-${(i*5+6)%17}s" repeatCount="indefinite"/></g>`})
 seaMarkets.forEach((a,i)=>chart+=marker(xy(a),a[6],a[0],liveRates?a[3]+' · £'+liveRates[i].rate+'k'+(liveRates[i].hot?' ✦':''):a[3],'m:'+i,m===i,v.ships.some(s=>s.m===i)))
 chart+=marker(xy(seaPorts[p]),[-62,-36],seaPorts[p][0],'Home docks','tab:1',false,true)
 }
 const canvas=$('chart'),now=canvas.querySelector?.('svg')?.getCurrentTime?.()||0
 canvas.innerHTML=chart+'</svg>'
 canvas.querySelector?.('svg')?.setCurrentTime?.(now)
}
function title(o){
 const {k,n,p,m,t}=o
 return ({city:cityNames[t]+(t===7?' · '+seaMarkets[m]?.[0]:''),bid:'Bid '+money(n)+' '+seaMarkets[m]?.[0],project:shippingProjects[t]?.[1],refit:'Refit № '+(n+1),ship:(n?'Liner':'Tramp')+' · '+seaMarkets[m]?.[0],move:'Move ship '+(n+1),rail:'Rail to '+seaTowns[t]?.[0],port:seaPorts[p]?.[0]+' docks',mill:seaTowns[t]?.[3],bank:'Draw £100k',repay:'Repay £100k'})[k]
}
let choicesList=[]
function order(v,o,label=title(o)){
 let price=seaPrice(v,o)
 if(price===null)return ''
 const live=v.q!=null
 let after=live?exchangePlan(v,[o]):seaPlan(v,[o]),id=choicesList.push(o)-1
 if(after&&o.k==='city'&&o.t===7)after.city.ports.push(o.m)
 const estimate=a=>live?exchangeCargo(a,state.rival||exchangeStart(v.c,1)).net:seaCargo(a).net
 return btn('buy:'+id,`<span>${money(Math.abs(price))}</span>${label}${after?'<br><small>Profit change '+delta(estimate(after)-estimate(v))+'</small>':''}`,'order',!after||(live?orders.some(a=>a.k!=='bid'):orders.length>=2)||!!state.own)
}
const ports=v=>field('port','Home port',seaPorts.map(([name],i)=>name+(v.ports[i]?' · '+(v.ports[i]*3+1)+' slots':' · unbuilt')),p)
const market=()=>field('market','Overseas trade',seaMarkets.map(a=>a[0]+' · '+a[3]),m)
function render(){
 const {me:s,rival:b,id,own}=state,h=seaHistory[s.c.era],over=ended(),live=s.q!=null,v=over?s:live?exchangePlan(s,orders):seaPlan(s,orders),f=over?null:live?exchangeCargo(v,b||exchangeStart(s.c,1)):seaCargo(v),ev=s.w?longEvent(s.r):seaEvents[s.r],last=s.ledger.at(-1)
 choicesList=[]
 $('stats').innerHTML=[['Accounts',live&&!over?(1914+s.r)+' Q'+(s.q+1):s.w?Math.min(1946,1914+s.r):over?h.year+s.r/2:(s.r%2?'H2 ':'H1 ')+(h.year+Math.floor(s.r/2))],['Cash',money(v.cash)],[live?'Est. / qtr':'Forecast',f?money(f.net):'Closed'],['Your worth',money(seaValue(v))],[id?'Friend':'Cunard AI',b?money(seaValue(b)):'Waiting']].map(([k,x])=>`<div><small>${k}</small>${x}</div>`).join('')
 $('bar').innerHTML=`<div><small>${page===1?'Great Britain · Inland trade':'Imperial trade · Shipping lanes'}</small>${seaPolicies[s.w?commitment(s.w,s.c):s.c.policy]} · ${seaCapital[s.c.navy]}</div><div>${btn('tab:0','Sea routes',page!==1?'on':'')} ${btn('tab:1','Britain',page===1?'on':'')}</div>`
 if(live)$('bar').innerHTML='<div class="flags"><b>◆ You · '+v.ships.length+'</b> <b>◆ '+(id?'Friend':'Cunard')+' · '+(b?.ships.length||0)+'</b></div><div>'+btn('tab:0','Sea routes',page!==1?'on':'')+btn('tab:1','Britain',page===1?'on':'')+btn('manifest','Logbook')+'</div>'
 if(s.w){nationalBar(s,over);if(live)$('nation').innerHTML+=cityBar(s,b);if(startedClock)tick()}
 draw(v)
 $('news').innerHTML=`<div><small>${over?'Final accounts':'Market news · '+(s.r+1)+' of '+h.rounds}</small><b>${over?result():ev[0]}</b></div><div>${over?'Open Britain vs history to replay your decisions.':ev[1]}${last?'<br>Last profit '+money(last.net)+' · '+last.missed+' unused slots':''}</div>${id?btn('copy','Invite link'):btn('host','Play a friend')}`
 $('tabs').innerHTML=['Shipping','Industry','Fleet','Bank'].map((x,i)=>btn('tab:'+i,x,i===page?'on':'')).join('')
 let a=seaMarkets[m],town=seaTowns[t]
 let html=''
 if(over)html='<h2>'+result()+'</h2>'+row('Your company',money(seaValue(s)))+row('Rival',money(seaValue(b)))+row('Food delivered',num(s.food))+row('Processed exports',num(s.exports))+btn('compare','Compare with history','go')
 else if(live&&![1,3].includes(page))html=''
 else if(page===0)html=`<h2>Open a shipping line</h2>${market()}${ports(v)}${row('Free dock slots',f.berths[p])}${row(a[3]+' · base rate',money(a[5])+' / load')}${v.ports[p]?order(v,{k:'ship',m,p,n:0},'Tramp · 3 loads')+order(v,{k:'ship',m,p,n:1},'Cargo liner · 5 loads'):order(v,{k:'port',p})}${v.ports[p]?order(v,{k:'port',p},'Expand docks'):''}<p>Choose a market on the chart. Ships sail every turn. Six loads available per overseas market.</p>${v.ships.length?btn('tab:2','Reassign a ship') :''}`
 else if(page===1)html=`<h2>Ports &amp; factories</h2>${ports(v)}${order(v,{k:'port',p},v.ports[p]?'Add 3 slots':'Build 4 slots')||'Docks complete'}${field('town','Factory town',seaTowns.map(z=>z[0]+' · '+z[3]),t)}<p>Bring ${town[4].toLowerCase()} from ${seaMarkets.find(z=>z[3]===town[4])[0]} to ${seaPorts[p][0]}. A rail link and factory process up to four loads each turn at ${live?(v.projects.includes(3)?'£10k':'£6k'):'£16k'} extra per load before disruption.</p>${order(v,{k:'rail',p,t})||(v.ports[p]?'Rail connected':'Build docks first')}${order(v,{k:'mill',t})||'<p>Factory built</p>'}`
 else if(page===2)html=`<h2>Fleet register</h2>${market()}${ports(v)}<p>Choose a new route above. Each transfer costs £9k.</p>`+v.ships.map((a,n)=>`<h3>${n+1}. ${seaMarkets[a.m][0]} to ${seaPorts[a.p][0]}</h3>${row(f.detail[n].units+' of '+(a.n?5:3)+' slots used',delta(f.detail[n].net))}${order(v,{k:'move',m,p,n},'Transfer here')}`).join('')+(!v.ships.length?'Buy a ship under Shipping.':'')
 else html='<h2>Balance sheet</h2>'+row('Debt · '+f.terms.finance+(live?'% per year':'% per turn'),money(v.loan))+row('Fleet & works at 70%',money(Math.floor(v.cost*.7)))+row('Overheads incl. interest',money(f.overhead))+row('Net forecast',delta(f.net))+order(v,{k:'bank'})+order(v,{k:'repay'})+'<h3>Rival holdings</h3>'+(b?row('Ships / factories / rail',[b.ships.length,b.mills.length,b.rail.length].join(' / '))+seaPolicies[b.w?commitment(b.w,b.c):b.c.policy]:'Awaiting friend')
 $('desk').innerHTML=html
 $('submit').innerHTML=over?btn('new','New campaign','go'):`<small>${orders.length}/2 · ${orders.map(title).join(' · ')||'Select up to two orders'}</small><div class="flex">${btn('undo','Undo','',!orders.length||!!own)}${btn('turn',!b?'Invite friend':own?'Waiting for friend':id?'Seal orders':s.w?'End '+(1914+s.r):'Sail · 6 months','go',!!own)}</div>${f.missed?'<b class="neg">'+f.missed+' empty slots. Check docks and markets.</b>':''}`
 if(live&&!over)exchangeDesk(v,b,f)
}
function result(){
 const {me:a,rival:b}=state
 if(a.city?.control)return a.city.control===1?'Victory · you own both lines':'Defeat · your line was acquired'
 if((a.cash<0)!==(b.cash<0))return a.cash<0?'Insolvent · defeat':'Rival insolvent · victory'
 return seaValue(a)>seaValue(b)?'Victory by '+money(seaValue(a)-seaValue(b)):seaValue(a)===seaValue(b)?'Draw':'Defeat by '+money(seaValue(b)-seaValue(a))
}
function modal(body){
 book.innerHTML=btn('close','Close','close')+body
 if(!book.open){book.showModal();book.scrollTop=0}
}
function guide(){
 modal(`<h2>The shipowner’s brief</h2><p>Finish with a higher company value than your rival. Cash plus 70% of construction and ship costs, less loans. Negative cash after settlement ends the match.</p><h3>Try the Lancashire trade</h3><p>Buy a tramp for Bombay and expand Liverpool. Sail. Next turn, open Britain, connect Liverpool to Manchester and build the cotton mill. Watch your forecast. Is more cotton worth a second ship?</p><p>Each half year you may place two orders or sail with fewer. Docks serve ships in purchase order. Extra ships still cost money even if their holds are empty. In Fleet you can move a ship to another line. Bank shows your rival’s assets.</p><h3>Two Britains</h3><p>Both companies face the same sequence of fictional markets in separate versions of Britain. The computer follows continental policy. Friends choose their own, then submit simultaneously. Send the invitation privately. Rooms expire after seven inactive days. Keep your link and use the same browser to return.</p><p>Use Britain vs history to test policy against exactly the same completed orders. Changing an assumption there leaves the live game alone.</p><a href="https://www.naturalearthdata.com/about/terms-of-use/">Map by Natural Earth</a> · Simplified routes, modern coastlines. <a href="/rail">Railway Age</a> · <a href="/">August Cabinet</a>`)
}
function inputs(c,compare=false){
 const spin=(id,label,max,disabled=false)=>`<div><label for="${id}">${label}</label><input type="number" min="0" max="${max}" id="${id}" value="${c[id]}" ${disabled?'disabled':''}></div>`
 const effect=seaTerms(c,0).freight-100-[0,9,17][c.policy]
 return `<div class="cols">${compare?'':field('era','Campaign',['August 1914 to 1919','September 1939 to 1946'],c.era,!!join)}${field('world','European outcome',seaWorld,c.world,!compare&&!!join)}${field('policy','British commitment',seaPolicies,c.policy)}${field('navy','Pre-war naval investment',seaCapital,c.navy)}</div>
 <p>${['Britain sends an expeditionary force.','Britain enters the war but keeps its army home.','Britain stays out of the war.'][c.policy]} ${c.navy?'Reallocation costs £4k per turn. Assumed freight effect '+(effect>0?'+':'')+effect+' points.':'No additional naval charge.'}</p>
 <details ${compare?'open':''}><summary>Change the model assumptions</summary><div class="cols">${spin('penalty','Access loss after year one (%)',80,!c.policy||!!join&&!compare)}${spin('loss','Military deaths (% of record)',150,!c.policy)}${spin('burden','Debt increase (% of record)',150,!c.policy)}${compare&&c.navy?'<div><label for="effect">Naval freight effect (±25)</label><input type="number" min="-25" max="25" id="effect" value="'+effect+'"></div>':''}</div></details>`
}
function setup(c=seaConfig(),host=false){
 if(c.era===2)return longSetup(c)
 trial=c;setupMode=host
 modal(`<small>Pax Britannica · Merchant Lines</small><h2>${join?'Join a friend':host?'Challenge a friend':'Found a shipping company'}</h2><a class="campaign" href="/campaign">Play 1914–1946 · Will there be a second war? →</a><p>Start with £340k and a Liverpool berth. Build the more valuable company over ${seaHistory[c.era].rounds} half years. Test the national consequences separately.</p>${inputs(c)}<div class="flex">${join?btn('join','Join match','go'):btn('solo','Race Cunard AI',host?'':'go')+btn('create','Create friend room',host?'go':'ink')}</div><p>Each era starts independently. Alternative outcomes are editable hypotheses. A new solo game replaces your previous solo save.</p>${localStorage[save]&&!join?btn('resume','Resume solo'):''}`)
}
function compare(c={...state.me.c}){
 trial=c
 const s=state.me,h=seaHistory[c.era],base=seaReplay(seaConfig(c.era,0,0,c.world),s.history),alt=seaReplay(c,s.history)
 const line=(label,fmt)=>`<tr><td>${label}</td>${[base,s,alt].map(v=>'<td>'+fmt(v)+'</td>').join('')}</tr>`
 const gap=v=>Math.max(0,-v.cash,...v.ledger.map(l=>l.gap))
 let ceiling=-1
 if(c.policy&&s.r>2)for(let x=0;x<=80;x++){
 let v=seaReplay({...c,penalty:x},s.history)
 if(!gap(v)&&seaValue(v)>=seaValue(base))ceiling=x
 }
 modal(`<h2>Britain, ${h.year} to ${h.end}</h2><p>Replaying ${s.r} completed ${s.r===1?"turn":"turns"} under three policies. The historical column uses recorded national totals and a simulated company. Trial deaths and borrowing come from adjustable assumptions. National totals cover the entire period.</p>
 <table><tr><th>Company · turn ${s.r}</th><th>Historical</th><th>Playing</th><th>Trial</th></tr>
 ${line('Business value',v=>money(seaValue(v)))}${line('Peak funding gap',v=>money(gap(v)))}${line('Food loads',v=>v.food.toFixed(1))}${line('Processed exports',v=>v.exports.toFixed(1))}
 <tr><th>National · ${h.end}</th><th colspan="3">Record and assumed outcomes</th></tr>${line(c.era?'Forces killed in combat':'Forces deaths',v=>num(seaNational(v.c).deaths))}${line('Nominal debt',v=>'£'+num(seaNational(v.c).debt)+'m')}${line('Late market access',v=>seaTerms(v.c,3).access+'%')}</table>
 <p>${s.r?'Trial difference in company value '+delta(seaValue(alt)-seaValue(base))+'.':'Sail to see how your business fares.'} ${c.policy&&s.r>2?(ceiling<0?'Even full access cannot match the baseline without extra credit.':'Your trial matches or beats the baseline without extra credit up to '+ceiling+'% lost access.') :''} ${gap(base)||gap(alt)?'A funding gap means these orders needed emergency credit. Replay charges 8% on negative balances per turn.':''}</p>
 <details><summary>Compare all nine strategies · company value</summary>
 <p>Each row uses the same completed orders. The historical naval mix is the first column. An asterisk indicates a funding gap. This table uses default assumptions for each strategy under the trial European outcome.</p>
 <table><tr><th>Commitment</th><th>Mix</th><th>Aviation</th><th>Battleships</th></tr>
 ${['Send BEF','Channel','Neutral'].map((label,i)=>'<tr><td>'+label+'</td>'+[0,1,2].map(n=>{
 const v=seaReplay(seaConfig(c.era,i,n,c.world),s.history)
 return '<td>'+money(seaValue(v))+(gap(v)?'*':'')+'</td>'
 }).join('')+'</tr>').join('')}</table></details>
 <h3>Try another policy</h3>${inputs(c,true)}
 <details><summary>What drives the results?</summary><p>Continental policy fixes national totals at the historical record. Other totals simply multiply recorded deaths and the debt rise by your chosen percentages. These inputs do not predict lives saved. Company profits do not determine national wealth, social stability or political influence.</p>
 <p>Channel defence adds 9 points to freight income and neutrality adds 17, assuming more commercial capacity. Both risk lost market access after year one and an extra 0, 2 or 6 percentage points on loans. The three European outcomes are stress tests, not forecasts. Lost access cuts receipts and delivered volumes. Running costs remain. Public charges are £14k times the debt rise fraction, rounded, plus naval reallocation.</p>
 <p>Naval aviation and battleship priorities are alternative allocations of a fixed pre-war budget. Illustrative freight adjustments are −6 and +4 points in 1914, +6 and −5 in 1939. Change them above to test the opposite case. Neither changes national losses automatically. The two wars are independent scenarios.</p></details>
 <details><summary>Historical record &amp; sources</summary><p><a href="https://www.parliament.uk/business/publications/research/olympic-britain/crime-and-defence/the-fallen/">UK Parliament, The Fallen</a> uses different military definitions across wars. Around ${num(h.civil)} civilian deaths are excluded here, along with losses abroad outside the British series.</p><p><a href="https://escoe-website.s3.amazonaws.com/wp-content/uploads/2018/10/13143850/ONS-History-of-debt-measures.pdf#page=2">ONS, History of debt measures</a>. National debt rose from £${num(h.opening)}m to £${num(h.debt)}m in current money. Debt is not the total cost of war.</p><p><a href="https://escoe-website.s3.amazonaws.com/wp-content/uploads/2018/10/19184612/Fighting-with-Figures.pdf#page=83">Fighting with Figures</a> covers wartime imports. <a href="https://api.parliament.uk/historic-hansard/written-answers/1949/apr/14/foreign-investments-realisation">Hansard</a> records overseas asset sales. Our freight rates, cargo units, company accounts and market events are invented.</p></details>`)
}
let compareMode=false
document.addEventListener('change',e=>{
 const id=e.target.id,x=Number(e.target.value)
 if(book.open){
 if(full){
 if(['opening','theory'].includes(id)&&!join)return longSetup({...trial,[id]:x})
 if(id==='scenario')return longSetup({...trial,seed:x?1+Math.floor(Math.random()*999999):46})
 if(!['policy','navy','budget','diplomacy','treaty',...planningKeys].includes(id))return
 const config=book.querySelector('[data-a="apply"]')?state.me.c:trial
 if(id==='army'||id==='fleet'){
 const other=id==='army'?'fleet':'army'
 config[id]=10+5*x
 config[other]=Math.min(config[other],95-config[id])
 $(other).value=(config[other]-10)/5
 }else config[id]=x
 if(['estimates','army','fleet'].includes(id))$('allocation').innerHTML=budgetBar(config)
 if(config===state.me.c){if(state.me.city&&!exchangePlan(state.me,orders)){orders=[];toast('Credit changed. Please review your orders.')}render();if(!state.id)localStorage[save]=JSON.stringify(state)}
 return
 }
 let c={...trial,[id]:x}
 if(!Number.isInteger(x)||x<Number(e.target.min||0)||e.target.max&&x>Number(e.target.max)){e.target.value=trial[id]??0;return}
 if(['policy','era'].includes(id))c={...seaConfig(c.era,c.policy,c.navy,c.world),penalty:c.penalty}
 if(id==='world')c.penalty=[0,12,35][x]
 if(id==='navy')delete c.effect
 let open=book.querySelector('details')?.open
 if(compareMode)compare(c);else setup(c,setupMode)
 if(open)book.querySelector('details').open=true
 return
 }
 if(id==='market')m=x
 if(id==='port')p=x
 if(id==='town')t=x
 render()
})
function reset(s,freshTime=false){
 startedClock=false;state=s;if(s.cabinet)s.me.c=s.cabinet;orders=s.own||[];p=0;m=4;t=page=0;join=''
 history.replaceState(null,'',location.pathname+(s.id?'#join='+s.id:''))
 book.close();render();beginClock(freshTime)
}
async function api(op,id=state.id){
 let res=await fetch('/empire/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key,op,exchange:op==='new'&&full,q:state.me.q,c:op==='turn'?state.me.c:trial,r:state.me.r,orders:op==='turn'?freightOrders():orders})})
 let data=await res.json()
 if(!res.ok)throw Error(data)
 return data
}
function invite(){
 const url=location.origin+(state.me.w?'/campaign':'/empire')+'#join='+state.id
 modal('<h2>Invite a shipowner</h2><p>Share this link privately. The first guest takes the second seat. Bookmark it to resume in this browser.</p><input id="url" readonly value="'+url+'">'+btn('clipboard','Copy invitation','go'))
}
let polling=false
async function sync(op){
 const poll=op==='get',prior=state
 if(busy||poll&&polling)return
 if(poll)polling=true
 else busy=true
 try{
 const next=await api(op)
 if(poll&&(prior!==state||busy))return
 if(next.me.w&&next.me.r===state.me.r&&next.me.q===state.me.q)next.me.c=next.cabinet||state.me.c
 if(next.me.r!==state.me.r||next.me.q!==state.me.q||next.own)orders=next.own||[]
 if(JSON.stringify(next)!==JSON.stringify(state)){state=next;render();if(next.me.r!==prior.me.r)afterYear()}
 }catch(e){toast(e.message)}finally{if(poll)polling=false;else busy=false}
}
document.addEventListener('click',async e=>{
 let a=e.target.closest('[data-a]')?.dataset.a
 if(!a||busy&& !['close','guide','compare'].includes(a))return
 const [k,z]=a.split(':'),x=Number(z)
 try{
 if(k==='close'){if(join)join='';return book.close()}
 if(k==='guide')return state.me.w?longGuide():guide()
 if(k==='returnLeg')return returnLeg()
 if(k==='time')return timePanel()
 if(k==='pauseClock'){pausedClock=!pausedClock;tick();return book.close()}
 if(k==='independent')return independence()
 if(k==='cabinet')return cabinet()
 if(k==='apply'){book.close();render();return}
 if(k==='journal')return longReport()
 if(k==='powers')return foreignOffice()
 if(k==='audit')return auditOffice()
 if(k==='fast')return advanceYears()
 if(k==='compare'){if(state.me.w)return longReport();compareMode=true;return compare()}
 if(k==='new'||k==='host'){compareMode=false;join='';return full?longSetup():setup(seaConfig(),k==='host')}
 if(k==='resume')return reset(JSON.parse(localStorage[save]))
 if(k==='solo'||k==='exchange'){let s=fresh(trial,k==='exchange');localStorage[save]=JSON.stringify(s);reset(s,true);if(k==='exchange')cabinet();return}
 if(k==='create'||k==='join'){
 busy=true
 try{reset(await api(k==='create'?'new':'join',join));if(k==='create')invite()}finally{busy=false}
 return
 }
 if(k==='copy')return invite()
 if(k==='clipboard'){ $('url').select();await navigator.clipboard.writeText($('url').value);e.target.textContent='Copied';return }
 if(k==='tab'&&x===6&&ended())return policyBridge()
 if(k==='tab'||k==='m')$('desk').scrollTop=0
 if(k==='tab')page=x
 if(k==='m'){m=x;page=0}
 if(k==='p'){p=x;page=1}
 if(k==='t'){t=x;page=1}
 if(k==='clerk'){
 localStorage['pax.clerk']=localStorage['pax.clerk']==='on'?'off':'on'
 render();return
 }
 if(k==='bridge')return policyBridge()
 if(k==='manifest')return manifests()
 if(k==='buy'&&state.me.q!=null&&!state.own&&choicesList[x]?.k==='bid')orders=orders.filter(o=>o.k!=='bid')
 if(k==='buy'&&!state.own&&orders.length<2&&choicesList[x])orders.push(choicesList[x])
 if(k==='undo'&&!state.own)orders.pop()
 if(k==='turn'&&!ended()&&!state.own){
 if(!state.rival)return invite()
 if(state.id)return sync('turn')
 if(state.me.q!=null){
 sailQuarter()
 if(state.me.city?.offer){page=6;$('desk').scrollTop=0}
 localStorage[save]=JSON.stringify(state);render()
 if(!state.me.q)afterYear()
 return
 }
 state.me=seaStep(state.me,orders);state.rival=seaStep(state.rival,seaBot(state.rival));orders=[]
 localStorage[save]=JSON.stringify(state)
 if(state.me.w){render();return afterYear()}
 }
 render()
 }catch(e){if(book.open){let err=document.createElement('p');err.textContent=e.message;book.append(err)}else toast(e.message)}
})
setInterval(()=>{if(state.id&&!document.hidden&&!ended()&&!book.open)sync('get')},3500)
for(const signal of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(signal,()=>{lastAction=Date.now()},{passive:true})
setInterval(tick,1000)
async function boot(){
 if(full){state.me.c={...planningDefaults,...state.me.c};$('switch').href='/empire';$('switch').textContent='Short games';document.title='Pax Britannica | The Long Campaign'}

 render()
 if(location.hash.startsWith('#join=')){
 join=location.hash.slice(6)
 try{let data=await api('info',join)
 if(data.me)reset(data)
 else if(data.era===2)longSetup({...longConfig(data.seed),opening:data.opening??0,theory:data.theory??0})
 else setup({...seaConfig(data.era,1,0,data.world),penalty:data.penalty})
 }catch(e){toast(e.message)}
 }else if(!localStorage[save])full?longSetup():setup();else if(full)beginClock()
}
boot()

function steamRoutes(v){
 const rival=state.rival
 const paths=[],vessels=[]
 for(const [company,enemy] of [[rival,true],[v,false]]){
  if(!company)continue
  const colour=enemy?'#ff8b72':'#71f5dc'
  company.ships.forEach(({m:i,p:home,n},k)=>{
   const d=route(i,home),points=d.slice(1).split(' L')
   const loop=d+' L'+points.reverse().slice(1).join(' L')
   const name=(enemy?state.id?'Friend':'Cunard':'Your fleet')+' · '+seaPorts[home][0]+' ⇄ '+seaMarkets[i][0]
   const duration=14+seaMarkets[i][4]*2-(n?3:0)
   paths.push('<path d="'+d+'" fill="none" stroke="'+colour+'" stroke-width="'+(enemy?3:2)+'" opacity=".77" '+(enemy?'stroke-dasharray="5 5"':'')+'/>')
   vessels.push(`<g data-a="m:${i}" class="packet"><title>${name}</title>
    <animateMotion path="${loop}" rotate="auto" dur="${duration}s" begin="-${(k*7.3+(enemy?5:1.8))%duration}s" repeatCount="indefinite"/>
    <g transform="translate(0 ${enemy?5:-5}) scale(${n?1.17:1})">
    <path d="M-7 0L-34 -6L-22 0L-34 6Z" fill="${colour}" opacity=".38"/>
    <path d="M-10 -5L6 -5L15 0L6 5L-10 5Z" stroke="#092538" stroke-width="2" fill="${colour}"/>
    <path d="M-6 -3H4V3H-6Z" fill="#fff3cd"/><circle r="2.6" fill="#183440"/>
    </g></g>`)
  })
 }
 return paths.join('')+vessels.join('')
}
function exchangeDesk(v,b,f){
 const j=voyageNo(v),rival=state.id?'Friend':'Cunard'
 const item=f.board[m],lease=item.lease,last=state.me.cargoLog.at(-1)
 const bid=orders.find(o=>o.k==='bid'),action=orders.find(o=>o.k!=='bid')
 const lines=f.board.map((a,i)=>({i,...a,loss:Math.min(f.loads[i],a.lots)-f.shares[i]}))
 const pick=lines.find(a=>a.hot),threat=lines.filter(a=>a.loss>0).sort((a,b)=>Number(!!a.lease)-Number(!!b.lease)||b.loss*b.rate-a.loss*a.rate)[0]
 const concession=lease?(lease.seat===v.seat?'You':rival)+' · '+(lease.until-j)+' qtrs':'Open for bids'
 const label=i=>seaMarkets[i][0]
 const auction=v.city?.control?'<p>Under common ownership, free cargo is shared without new bids.</p>':`<div class="sale"><small>Priority · ${concession}</small>${lease?'':`<div class="bids">${[6,12,24,36].map(n=>{
  let id=choicesList.push({k:'bid',m,n})-1
  return btn('buy:'+id,money(n),bid?.m===m&&bid.n===n?'on':'',!!state.own||n>v.cash+(bid?.n||0))
 }).join('')}</div><small>First 3 loads for 4 quarters · losers refunded</small>`}</div>`
 const forecast=row('Cargo available',item.lots+' loads · '+money(item.rate)+'/load')+row('Your space / '+rival,f.loads[m]+' / '+f.theirs[m])+row('Expected aboard',f.shares[m]+(f.shares[m]===1?' load':' loads'))
 const portList=field('port','Home port',seaPorts.map(([n],i)=>n+(v.ports[i]?' · '+f.berths[i]+' free':' · unbuilt')),p)
 let html=''
 if(page===6)html=boardroom(v,b)
 else if(page===0){
  html=`<h2>Freight exchange</h2>${market()}${forecast}${auction}${portList}
  ${v.ports[p]?order(v,{k:'ship',p,m,n:0},'Tramp · 3 loads')+order(v,{k:'ship',p,m,n:1},'Liner · 5 loads'):''}
  ${order(v,{k:'port',p},v.ports[p]?'Expand docks':'Build docks')}
  ${v.ships.length?btn('tab:2','Move a ship here'):''}`
 }else if(page===2){
  html='<h2>Fleet orders</h2><p>Auto refit spends £32k on the oldest eligible ship when you leave an order free. It keeps £100k in reserve and checks payback before 1946 ends.</p>'+market()+portList+forecast+auction
  html+=v.ships.map((a,n)=>({a,n,...f.detail[n]})).sort((a,b)=>a.net-b.net).map(({a,n,units,net,age})=>
   '<h3>№ '+(n+1)+' · '+label(a.m)+' to '+seaPorts[a.p][0]+'</h3>'+row(units+' loaded · '+Math.floor(age/4)+' years',delta(net))+
   order(v,{k:'move',m,p,n},'Transfer to '+label(m))+order(v,{k:'refit',n},'Refit · save '+money(3*Math.floor(age/12))+'/qtr')).join('')||'<p>Buy your first ship under Shipping.</p>'
 }else if(page===4){
  html='<h2>Overseas terminals</h2>'+market()+(v.city?.ports.includes(m)?'Terminal in service':order(v,{k:'city',t:7,m},'Develop '+label(m))||'Assign a ship to this route first.')+'<p>Handling earns £6k extra per load before trade disruption. Both lines can develop facilities.</p><h2>Capital projects</h2>'+shippingProjects.map(([y,name,cost,desc],t)=>'<h3>'+name+'</h3><p>'+desc+'</p>'+(v.projects.includes(t)?'In service':order(v,{k:'project',t},'Invest in '+name)||'From '+y+' · '+money(cost))).join('')
 }else if(page===5){
  html='<h2>Market returns</h2><p>Select a port to trade. Columns show available loads, your capacity and the rival’s capacity.</p>'+
   lines.map(a=>btn('m:'+a.i,label(a.i)+(a.hot?' ✦':'')+' · '+money(a.rate)+'<span>'+[a.lots,f.loads[a.i],f.theirs[a.i]].join(' / ')+'</span>','order '+(a.loss?'danger':''))).join('')+
   '<h3>Recent sailings</h3>'+state.me.cargoLog.slice(-8).reverse().map(e=>row((1914+Math.floor(e.j/4))+' Q'+(1+e.j%4)+' · lost '+e.blocked,delta(e.net))).join('')
 }
 if(html)$('desk').innerHTML=html
 if(!action&&v.ships.length&&page===0){
  const worst=f.detail.slice().sort((a,b)=>a.net-b.net)[0]
  const boat=v.ships[worst.i],from=label(boat.m)
  const transfer={k:'move',n:worst.i,m:pick.i,p:boat.p}
  const refit={k:'refit',n:worst.i}
  const source=exchangePlan(v,[transfer])
  const gain=source?exchangeCargo(source,b||exchangeStart(v.c,1)).net-f.net:0
  const proposal=gain>3?order(v,transfer,'Move № '+(worst.i+1)+' to '+label(pick.i)):order(v,refit,'Refit № '+(worst.i+1))
  if(proposal)$('desk').innerHTML+='<div class="sale"><small>Broker · weakest ship · '+from+' '+money(worst.net)+'</small>'+proposal+'</div>'
 }
 $('tabs').innerHTML=['Shipping','Industry','Fleet','Bank','Works','Prices'].map((x,i)=>btn('tab:'+i,x,i===page?'on':'')).join('')
 const lost=last?.lost.map((a,i)=>a?label(i)+' '+a:'').filter(Boolean).join(', ')
 const result=last?.awards.map(a=>(a.seat===v.seat?'You':rival)+' won '+label(a.m)+' at '+money(a.n)).join(' · ')
 const move=b?.cargoLog.at(-1)?.orders.find(o=>o.k!=='bid')
 const notice=state.me.city?.events.filter(e=>e.j===j-1).map(e=>(e.i===v.seat?'You':rival)+' · '+e.text).join(' · ')
 const headline=last?[notice,result,lost?rival+' took '+lost:'',move&&move.k!=='city'?rival+' · '+(move.k==='move'?'Moved to '+label(move.m):title(move)):'',last.rescue?'Rescue '+money(last.rescue):''].filter(Boolean).join(' · ')||'Steady trading':'Select a port, buy a ship and sail. Watch rival routes in coral.'
 $('news').innerHTML='<div><small>'+(last?'Last quarter · '+money(last.net)+' operating profit':'First sailing')+'</small><b>'+headline+'</b></div>'+btn('m:'+pick.i,label(pick.i)+' boom · '+money(pick.rate))+(threat?btn('m:'+threat.i,label(threat.i)+' · '+threat.loss+' at risk','on'):'')
 const clerk=localStorage['pax.clerk']==='on'
 const pending=clerk&&!state.own&&standingRefit(state.me,orders)
 const autoText=pending?'Clerk · '+title(pending)+' · £32k':'One order available'
 const yard=btn('clerk','Auto refit · '+(clerk?'on':'off'),clerk?'on':'',!!state.own)
 $('submit').innerHTML='<div class="flex"><small>'+[action?title(action):autoText,bid?title(bid):v.city?.control?'Group fleet':'Optional bid'].join(' · ')+'</small>'+yard+'</div><div class="flex">'+btn('undo','Undo','',!orders.length||!!state.own)+btn('turn',!state.rival?'Invite friend':state.own?'Waiting for friend':state.id?'Seal quarter':'Sail Q'+(v.q+1)+' · '+(1914+v.r),'go',!!state.own)+'</div>'+
 (f.missed?'<b class="neg">'+f.missed+' empty spaces · '+f.blocked+' lost to competition</b>':'')
}
function freightOrders(){
 const auto=localStorage['pax.clerk']==='on'&&standingRefit(state.me,orders)
 return auto?[...orders,auto]:orders
}
function sailQuarter(){
 const {me,rival}=state
 const pair=settleExchange([me,rival],[freightOrders(),exchangeBot(rival,me)])
 if(!pair)throw Error('Check your sailing orders')
 ;[state.me,state.rival]=pair
 orders=[]
}
function manifests(){
 const s=state.me,b=state.rival
 const name=i=>i===s.seat?'You':state.id?'Friend':'Cunard'
 modal('<small>Board of Trade · freight exchange</small><h2>Shipping returns</h2>'+
 row('Your loads / rival loads',s.total+' / '+(b?.total||0))+row('Lost to competition',s.blocked+' loads')+
 row('Priority awards',s.won+' / '+(b?.won||0))+row('Refits',s.refits)+
 '<p>First call on three loads goes to the highest bidder for four quarters. Tied bids rotate by market and quarter.</p>'+
 '<div class="scroll"><table><tr><th>Quarter</th><th>Your order</th><th>Rival order</th><th>Bids · winner marked ✦</th><th>Lost</th><th>Operating profit</th></tr>'+
 s.cargoLog.slice().reverse().map(e=>'<tr><td>'+(1914+Math.floor(e.j/4))+' Q'+(e.j%4+1)+'</td><td>'+
 (e.orders.filter(o=>o.k!=='bid').map(title).join('')||'Idle')+'</td><td>'+(b?.cargoLog[e.j]?.orders.filter(o=>o.k!=='bid').map(title).join('')||'Idle')+'</td><td>'+
 e.bids.map((a,i)=>a?name(i)+' '+seaMarkets[a.m][0]+' '+money(a.n)+(e.awards.some(z=>z.seat===i)?' ✦':''):'').filter(Boolean).join('<br>')+
 '</td><td>'+e.blocked+'</td><td>'+money(e.net)+'</td></tr>').join('')+'</table></div>')
}

function cityBar(s,b){
 const a=s.city
 if(!a||!b)return ''
 const bid=a.offer,other=state.id?'Friend':'Cunard',attack=bid?.by===b.seat
 const clause=a.charter
 const msg=clause?(clause.warning?'Final warning · ':'')+serviceRoutes[clause.route][0]+' · '+Math.floor(clause.delivered)+'/'+clause.target+' · parent '+Math.floor(clause.lead||0)+'/'+(clause.minimum||0)+' by '+cityDate(clause.due):bid?(attack?'Hostile offer':'Offer lodged')+' · '+money(bid.price)+' · closes '+cityDate(bid.due):
 a.control===1?other+' acquired · dividends '+money(a.income):a.control===-1?other+' owns your line · paid '+money(a.paid):
 'Your stake in '+other+' '+a.stake+'%  ·  Their stake in you '+a.incoming+'%'
 const risk=clause?.warning||attack||!a.control&&a.incoming>=30
 return '<div class="citywire '+(risk?'warn':'')+'">'+btn('tab:6',ended()?'Final review':clause?'Group charter':risk?'Defend control':'Boardroom',page===6?'on':'')+'<strong>'+msg+'</strong>'+btn('bridge','Policy impact '+money(s.policyMargin||0))+'</div>'
}
function boardroom(v,other){
 const a=v.city
 if(!other||!a)return '<p>Waiting for a second company.</p>'
 const {j,rate,limit,tender,access,credit,crisis}=cityTerms(v),rival=state.id?'Friend':'Cunard'
 const offer=a.offer,attack=offer?.by===other.seat
 const block=(n,label=cityNames[n],port)=>{const o={k:'city',t:n,...(port==null?{}:{m:port})},price=cityPrice(v,n,port)
  if(price===null)return ''
  const id=choicesList.push(o)-1
  return btn('buy:'+id,'<span>'+(price<0?'+':'')+(price?money(Math.abs(price)):'')+'</span>'+label,'order',price>v.cash||!!state.own||orders.some(o=>o.k!=='bid'))
 }
 const rivalName=i=>i===v.seat?'You':rival
 const pressure=a.incoming>=30&&!a.control
 let h='<small>London · '+cityDate(j)+'</small><h2>Boardroom</h2>'
 if(j<24)h+='<p>Share dealing opens in 1920. Build earnings and cash reserves now. Terminals are available under Works.</p>'
 if(a.control){
  const c=a.charter
  if(c){
   const [name,markets]=serviceRoutes[c.route],move=charterPlan(v),remaining=c.due-j+1
   const capacity=loadBook(v).loads,second=loadBook(other).loads
   const expected=markets.reduce((n,m)=>n+Math.min(freightBoard(v)[m].lots,capacity[m]+second[m]),0)
   h+='<div class="sale"><small>'+c.reason+' · '+remaining+' quarters left</small><h3>'+name+'</h3>'+
   row('Group delivered',Math.floor(c.delivered)+' / '+c.target)+row('Parent must carry',Math.floor(c.lead||0)+' / '+(c.minimum||0))+row('Group loads before disruption',expected)+
   markets.map(i=>row(seaMarkets[i][0]+' · your ships / theirs',capacity[i]+' / '+second[i])).join('')+
   '<p>'+(a.control===1?'Your own line must meet the parent minimum. ':'The parent has its own minimum. ')+(c.warning?'Final warning. A second shortfall forces a sale.':'Two consecutive shortfalls force a sale at 65% of the subsidiary quotation.')+' Delivered cargo counts after trade restrictions. Fictional merger rule.</p>'+
   (move?order(v,move,'Move № '+(move.n+1)+' to '+seaMarkets[move.m][0]):'')+btn('tab:2','Choose a ship')+'</div>'
  }
  h+='<div class="sale"><small>'+cityDate(a.closed.j)+' · completed</small><h3>'+(a.control===1?'You own '+rival:rival+' owns your line')+'</h3><p>The subsidiary continues trading. The parent receives '+(a.control===1?a.payout:other.city.payout)+'% of positive operating profits above a £150k cash reserve. Keep governing Britain through 1946.</p>'+row('Dividends to date',money(a.paid+a.income))+block(8,'Set dividend 65%')+block(9,'Set dividend 20%')+'</div>'
 }else{
  h+='<div class="stakes"><div><small>You own</small><strong>'+a.stake+'%</strong> of '+rival+'</div><div><small>They own</small><strong>'+a.incoming+'%</strong> of you</div></div>'
  if(offer)h+='<div class="sale"><small>'+ (attack?'Hostile offer':'Your cash offer')+'</small><h3>'+money(offer.price)+' in escrow</h3><p>Closes at the end of '+cityDate(offer.due)+'. '+(attack?(a.trusts<2?'Place shares with trustees to block the bid.':'Trustee placements exhausted. The board must accept.'):'The rival can use any remaining trustee placement.')+'</p></div>'
  else if(pressure)h+='<p class="neg">'+rival+' has the votes to launch an offer. Watch their cash.</p>'
  if(a.blocked>j)h+='<p>Protected until '+cityDate(a.blocked)+'.</p>'
  h+=block(3,'Block with trustees')
  if(a.incoming>=20)h+='<p>Trustees buy back 10 points and bar bids for eight quarters. You pay a 4% fee and lose five points of shareholder value. '+(2-a.trusts)+' placements left.</p>'
  h+=row('Your quotation',money(a.quote))+row(rival+' quotation',money(a.target))+row('Their cash',money(other.cash))
  if(a.freeze>j)h+='<p>Purchases suspended until '+cityDate(a.freeze)+'.</p>'
  if(!offer)h+=block(0,'Buy 10% of '+rival)+block(1)+block(2,'Buy out '+rival)+row('Remaining shares + 20% premium',money(tender))+
   '<p>Build a 30% stake to make a cash offer. A 40% stake reduces the final cheque. Both boards have two quarters to respond. Cross bids cancel. After purchase you must keep the group supplied. Two consecutive missed contracts force a sale. Final offers close for entry after 1946 Q2.</p>'
 }
 h+='<h3>Merchant bank</h3>'+row(credit,access+'% access')+row('Bonds outstanding / ceiling',money(a.bonds)+' / '+money(limit))+row('Annual floating interest',rate+'%')+
 block(5)+block(6)+block(4)+row('Founders retain',100-10*a.issues-5*a.trusts+'%')+
 '<p>Equity raises 10% of your quotation and dilutes founder value by ten points. Two issues allowed. '+(crisis?'The credit squeeze cuts lending. ':'')+'Bonds depend on British trade access and overseas credit. Interest accrues quarterly.</p>'+
 btn('bridge','Compare Britain with standard policy','ink')+
 '<details><summary>How control is scored</summary><p>Control wins the boardroom contest. Otherwise compare founder wealth. Quotes use cash, 70% of assets and 80% of the last four quarters of earnings less debts. Stakes are marked separately. After a takeover, cross holdings cancel and both lines trade separately. These are game rules, not historical company valuations.</p></details>'+
 '<h3>City notices</h3>'+a.events.slice(-10).reverse().map(e=>'<p><b>'+cityDate(e.j)+' · '+rivalName(e.i)+'</b><br>'+e.text+'</p>').join('')
 return h
}
function policyBridge(){
 const s=state.me,a=s.city,w=s.w,ref=s.reference||longStart(),d=cityTerms(s)
 const standard={...s,c:{...longConfig(s.c.seed),opening:s.c.opening,theory:s.c.theory},w:ref}
 const r=cityTerms(standard),deaths=w=>num(w.military+w.civilian)
 const compare=(name,x,y)=>'<tr><td>'+name+'</td><td>'+x+'</td><td>'+y+'</td></tr>'
 const total=s.cargoLog.filter(e=>e.benchmark!=null)
 const actual=total.reduce((t,e)=>t+e.net,0)
 modal(`<small>Cabinet &amp; commerce · ${total.length} quarters repriced</small><h2>What did British policy cost your line?</h2>
 <p>${money(Math.abs(s.policyMargin||0))} ${(s.policyMargin||0)<0?'lower':'higher'} cumulative operating profit under your policy. Same ships, ports, projects and cargoes. The comparison changes national conditions only.</p>
 <table><tr><th>Through ${s.r?1913+s.r:'opening 1914'}</th><th>Your Britain</th><th>Standard policy</th></tr>
 ${compare('Operating profit',money(actual),money(actual-(s.policyMargin||0)))}
 ${compare('Trade access now',d.access+'%',r.access+'%')}
 ${compare('Bond ceiling now',money(d.limit),money(r.limit))}
 ${compare('Bond interest now',d.rate+'%',r.rate+'%')}
 ${compare('Second war began',w.second||'None',ref.second||'None')}
 ${compare('UK deaths',deaths(w),deaths(ref))}
 ${compare('National debt',pounds(w.debt),pounds(ref.debt))}
 ${compare('Social cohesion',num(w.cohesion),num(ref.cohesion))}
 ${compare('Influence',num(w.influence),num(ref.influence))}</table>
 <p>Standard policy follows the continental commitment with the same world shocks. These figures come from the game. They cannot establish what would have happened historically. Credit comparisons hold the company quotation fixed. Operating profit includes financing costs, excludes share deals, concessions and dividends, and assumes the same orders were possible. National figures close once a year.</p>
 <p>${a.control===1?'You acquired the other line.':a.control===-1?'Your board lost control.':'Both firms remain independent.'} Your corporate result carries no bonus in the national accounts.</p>
 ${btn('journal','National accounts','go')} ${btn('audit','Test assumptions')}`)
}
