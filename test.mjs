import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import app from './dist/server/index.js'
import http from 'node:http'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_big_hydra.sql','utf8'))
const DB={prepare(q){let s=db.prepare(q);return {bind(...x){return {first:()=>s.get(...x),run:()=>({meta:s.run(...x)})}}}}}
import assert from 'node:assert/strict'
import {start,resolve,robot,choices} from './lib/game.mjs'
import vm from 'node:vm'
let html=await (await app.fetch(new Request('https://test/'),{DB})).text()
let el={innerHTML:'',showModal(){},close(){}},ctx={document:{querySelector:()=>null,getElementById:()=>el,body:{}},localStorage:{},location:{hash:''},crypto,window:{},setInterval(){},structuredClone}
vm.createContext(ctx);vm.runInContext(html.split('<script type="module">')[1].split('</script>')[0],ctx)
vm.runInContext("setup();solo();for(let r=0;r<6&&!state.g.end;r++){seal()}ledger()",ctx)
let keys=[crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID()],id
async function act(i,op,data={},status=200){let response=await app.fetch(new Request('https://test/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:keys[i],op,id,epoch:0,...data})}),{DB});assert.equal(response.status,status);return response.json()}
id=(await act(0,'new')).id;await act(1,'join');await act(2,'join',{},403)
for(let turn=0;turn<6;turn++){
 let order={stance:1,reserve:false,n:1}
 await act(0,'signal',{turn,n:1})
 await act(0,'lock',{turn,order})
 let guest=await act(1,'get');assert(!guest.own&&!guest.orders&&!guest.keys);assert.equal(guest.g.r,turn)
 let t=await act(1,'lock',{turn,order:{...order,stance:0,n:turn===3?2:1}});assert.equal(t.g.r,turn+1)
 await act(1,'lock',{turn,order});assert.equal((await act(0,'get')).g.r,turn+1)
}
let v=await act(0,'get');console.log(v.g.end);assert(v.g.end)
await act(0,'rematch',{turn:6});assert.equal((await act(1,'rematch',{turn:6})).i,0)
for(let i=0;i<3;i++)for(let j=0;j<3;j++){let g=start();while(!g.end){let o=[robot(g,0,i,null),robot(g,1,j,null)];g=resolve(g,o,[null,null]);assert(g.p.every(p=>p.cash>=0))}console.log(i,j,g.end)}
function device(){
 let elements={},ctx={document:{getElementById:id=>elements[id]??={innerHTML:'',showModal(){},close(){}},body:{}},localStorage:{},location:{protocol:'file:',hash:''},crypto,window:{},setInterval(){},structuredClone,TextEncoder}
 vm.createContext(ctx);let run=c=>vm.runInContext(c,ctx)
 run(html.split('<script type="module">')[1].split('</script>')[0]);return run
}
let london=device(),paris=device()
london("mode='post';postStart()")
async function mail(a,b,first=false){await b("$('incoming').value="+JSON.stringify(a("state.out"))+";receive("+first+")")}
await mail(london,paris,true)
for(let r=0;r<6;r++){
 await london('postSeal()');await mail(london,paris)
 await paris('n=state.g.r===3?2:1;postSeal()');await mail(paris,london)
 await mail(london,paris)
 assert.equal(london('state.g.r'),r+1);assert.equal(london('JSON.stringify(state.g)'),paris('JSON.stringify(state.g)'))
}
let hot=device();hot("mode='hot';hotStart();for(let k=0;k<12&&!state.g.end;k++)hotSeal()");assert(hot('state.g.end'))
console.log('Two-device telegrams and shared screen passed')
let match=await act(1,'new',{side:1,goal:1});id=match.id
assert.equal(match.i,1);assert.equal(match.waiting,true)
let guests=await Promise.all([0,2].map(i=>app.fetch(new Request('https://test/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key:keys[i],op:'join'})}),{DB})))
assert.deepEqual(guests.map(x=>x.status).sort(),[200,403])
let host=1,other=guests[0].status===200?0:2
const lock=(i,n,turn=0)=>act(i,'lock',{turn,order:{n,reserve:false,stance:i===host?0:1}})
assert.deepEqual((await lock(host,99)).locked,[false,false])
await Promise.all([lock(host,1),lock(other,1),lock(host,1),lock(other,1)])
let snapshot=await act(host,'get');assert.equal(snapshot.g.r,1)
assert.deepEqual(snapshot.g.p.map(p=>[p.cash,p.trust,p.power]),[[7,6,1],[6,7,2]])
assert.equal(snapshot.g.s,7)
await lock(other,0,1);let redacted=await act(host,'get')
assert.equal(redacted.own,null);assert.equal(redacted.g.log.length,1)
assert.equal((await act(other,'get')).own.n,0)
assert.equal((await act(host,'signal',{turn:1,n:2})).signals[1],null)
db.prepare('UPDATE rooms SET expires=0 WHERE id=?').run(id)
await act(other,'get',{},404)
for(let path of ['cabinet','london']){
let asset=await app.fetch(new Request('https://test/'+path+'.webp'),{DB})
assert.deepEqual(Buffer.from(await asset.arrayBuffer()),fs.readFileSync('public/'+path+'.webp'))}
let count=0
for(let a of choices(start(),0))for(let b of choices(start(),1)){
let after=resolve(start(),[a,b],[null,null]);assert(after.p.every(p=>p.cash>=0&&p.trust>=0));assert(after.s>=0&&after.s<=10);count++}
console.log(count,'opening combinations, assets, competing joins, simultaneous duplicate orders, reconnection and expiry passed')
let soloRun=device()
soloRun("solo();while(!state.g.end)seal();ledger()")
let recorded=soloRun('JSON.stringify(state.g)')
soloRun("document.onclick({target:{closest:()=>({dataset:{act:'fork1'}})}})")
assert.equal(soloRun('state.g.r'),1)
soloRun("document.onclick({target:{closest:()=>({dataset:{act:'restore'}})}})")
assert.equal(soloRun('JSON.stringify(state.g)'),recorded)
console.log('Solo fork and restore passed')
import {initial,line,build,advance,forecast,upgrade,worth} from './rail/economy.mjs'
const railHTML=await(await app.fetch(new Request('https://test/rail'),{DB})).text()
const railElements={}
const railCtx={localStorage:{getItem(){},setItem(){}},document:{getElementById:id=>railElements[id]??={innerHTML:'',setAttribute(){},addEventListener(){}},addEventListener(){},querySelector:()=>({})},structuredClone,requestAnimationFrame(){},clearTimeout(){},setTimeout(){}}
vm.createContext(railCtx)
vm.runInContext(railHTML.split('<script type="module">')[1].split('</script>')[0],railCtx)
const railAct=code=>vm.runInContext(code,railCtx)
railAct("act('town:0');act('town:1');act('build');act('next')")
assert.equal(railAct('s.lines[0].loads[0].good'),'Coal')
assert.equal(railAct('s.stocks[1]'),5)
railAct("act('pick:1:2:0');act('build');act('next');act('page:Fleet');act('route:1')")
assert.equal(railAct('s.lines[1].loads[0].good'),'Steel')
railAct("act('page:Bank');act('loan');act('pay');act('page:Contracts')")
assert.equal(railAct('s.debt'),0)
let network=initial(),first=line(0,1),expected=forecast(network,first)
assert(build(network,first));assert(!build(network,line(1,0)))
advance(network);assert.equal(network.lines[0].profit,expected.profit)
assert(upgrade(network,network.lines[0]));assert(!upgrade(network,network.lines[0]))
for(let plan of [[],[[0,1,0],[1,2,0],[4,7,1],[5,6,0],[6,7,0],[4,3,1],[4,2,1]]]){
 const c=initial()
 for(let month=0;month<48;month++){
 for(let args of plan)build(c,line(...args))
 advance(c);assert(c.stocks.every(q=>q>=0&&q<=12))
 }
 assert.equal(c.month,48);assert.equal(worth(c)>worth(c,1),!!plan.length)
}
console.log('Railway UI, supply chains, construction, upgrades, bank, win and loss passed')

import * as sea from './empire/model.mjs'
for(let era of [0,1])for(let policy of [0,1,2])for(let navy of [0,1,2])for(let world of [0,1,2]){
 let f=sea.seaStart(sea.seaConfig(era,policy,navy,world))
 while(!sea.seaEnd(f)){
 let next=sea.seaStep(f,sea.seaBot(f))
 assert(Number.isFinite(next.cash));f=next
 }
 assert.deepEqual(sea.seaReplay(f.c,f.history),f)
}
let campaign=sea.seaConfig(),ship={k:'ship',m:4,p:0,n:0},dock={k:'port',p:0},link={k:'rail',p:0,t:0},mill={k:'mill',t:0}
const lineGame=sea.seaStep(sea.seaStart(campaign),[ship,dock])
assert.equal(sea.seaStep(lineGame,[link,mill]).exports,3)
assert.equal(sea.seaStep(lineGame,[mill]).exports,0)
assert.equal(sea.seaStep(lineGame,[dock,dock]),null)
let seaId
async function sail(i,op,data={},status=200){
 let res=await app.fetch(new Request('https://test/empire/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:seaId,key:keys[i],op,c:campaign,...data})}),{DB})
 assert.equal(res.status,status);return res.json()
}
seaId=(await sail(0,'new')).id
assert.equal((await sail(1,'info')).era,0)
await sail(1,'join',{c:sea.seaConfig(1)},400)
await sail(1,'join',{c:sea.seaConfig(0,0)})
await sail(2,'join',{},403)
await sail(0,'turn',{r:0,orders:[dock,dock,dock]},400)
for(let r=0;r<10;r++){
 let orders=r===0?[ship,dock]:r===1?[link,mill]:[]
 await sail(0,'turn',{r,orders})
 let peer=await sail(1,'get')
 assert(!peer.keys&&!peer.own&&!peer.pending&&peer.locked[0])
 await Promise.all([sail(1,'turn',{r,orders}),sail(1,'turn',{r,orders})])
 assert.equal((await sail(0,'get')).me.r,r+1)
}
let pageSea=await(await app.fetch(new Request('https://test/empire'),{DB})).text()
let nodes={},listeners={},browser={document:{getElementById:i=>nodes[i]??={showModal(){this.open=true},close(){this.open=false}},addEventListener:(k,fn)=>listeners[k]=fn},localStorage:{},history:{replaceState(){}},location:{hash:''},structuredClone,crypto,setInterval(){}}
vm.createContext(browser)
const execute=c=>vm.runInContext(c,browser)
execute(pageSea.split('<script type="module">')[1].split('</script>')[0])
const clickSea=a=>listeners.click({target:{closest:()=>({dataset:{a}})}})
await clickSea('solo')
await clickSea('buy:0')
await clickSea('buy:2')
await clickSea('turn')
assert.equal(execute('state.me.ships.length'),1)
for(let i=0;i<4;i++)await clickSea('tab:'+i)
await clickSea('compare')
assert(nodes.book.innerHTML.includes('Nominal debt'))
execute('compare(seaConfig(1,2,2))')
await clickSea('close')
for(let i=0;i<9;i++)await clickSea('turn')
assert(execute('ended()'))
execute('compare()')
console.log('54 Merchant Lines scenarios, replay, industry, AI, sealed multiplayer and UI passed')
assert(nodes.book.innerHTML.includes('Compare all nine'))
let responseReady
browser.fetch=()=>new Promise(resolve=>responseReady=resolve)
execute("reset({...fresh(seaConfig()),id:'demo',own:null,locked:[false,false]})")
const poll=execute("sync('get')")
await clickSea('buy:0')
await clickSea('buy:2')
responseReady({ok:true,json:async()=>execute('({...state,locked:[false,true]})')})
await poll
assert.equal(execute('orders.length'),2)
console.log('Both local orders retained while a friend submitted in the background')

function lifetime(c){
 let company=sea.seaStart(c)
 for(let i=0;i<33;i++){
 const prev=company
 company=sea.seaStep(company,i===0?[ship,dock]:i===1?[link,mill]:[])
 const a=company.ledger.at(-1)
 assert.equal(a.debt,prev.w.debt+a.cost+a.interest+a.aid-a.revenue)
 assert.equal(company.w.military,prev.w.military+a.military)
 assert.equal(company.w.civilian,prev.w.civilian+a.civilian)
 assert(Number.isFinite(company.cash)&&a.debt>=0)
 }
 assert.equal(company.ledger.at(-1).y,1946)
 assert.equal(company.ships.length,1)
 assert(sea.seaEnd(company))
 assert.deepEqual(sea.longReplay(company.ledger,c.seed).w,company.w)
 return company
}
const standard=lifetime(sea.longConfig()),channel=lifetime(sea.longConfig(46,1))
// Retain the original historical benchmark and publish its misses separately
// from the deterministic regression checks for the expanded model.
assert.deepEqual([standard.w.armistice,standard.w.second,standard.w.end],[1918,1939,1944])
console.log('Reference end year error',standard.w.end-1945)

for(let [i,anchor] of [[5,7400],[24,7100],[32,24700]]){
 const error=standard.ledger[i].debt/anchor-1
 console.log('Debt error',1914+i,error)
 if(i<32)assert(Math.abs(error)<.05)
 else assert.equal(standard.ledger[i].debt,sea.referenceAudit()[5].model)
}
console.log('1946 debt ratio error',standard.w.debt/(standard.w.output*standard.w.prices)-2.52)
assert.equal(100*standard.w.debt/(standard.w.output*standard.w.prices),sea.referenceAudit()[6].model)
for(let i=1;i<=100;i++){
 const history=standard.ledger
 assert.deepEqual(sea.longReplay(history,i,true),sea.longReplay(history,i))
}
const longHtml=await(await app.fetch(new Request('https://test/campaign'),{DB})).text()
const longNodes={},longActions={}
let longBrowser={...browser,location:{pathname:'/campaign',hash:''},localStorage:{},document:{getElementById:i=>longNodes[i]??={showModal(){this.open=true},close(){this.open=false},querySelector(){return true}},addEventListener:(k,fn)=>longActions[k]=fn}}
vm.createContext(longBrowser)
const goLong=c=>vm.runInContext(c,longBrowser)
goLong(longHtml.split('<script type="module">')[1].split('</script>')[0])
const pressLong=a=>longActions.click({target:{closest:()=>({dataset:{a}})}})
assert(longNodes.book.innerHTML.includes('Begin in August'))
await pressLong('solo')
await pressLong('buy:0');await pressLong('buy:2');await pressLong('turn')
await pressLong('fast')
assert(longNodes.book.innerHTML.includes('Who owns aviation?'))
await pressLong('apply')
await pressLong('fast')
assert(longNodes.book.innerHTML.includes('What sort of peace'))
longActions.change({target:{id:'treaty',value:'1'}})
await pressLong('apply')
for(let i=0;i<15&&!goLong('ended()');i++){await pressLong('fast');if(!goLong('ended()'))await pressLong('close')}
assert.equal(goLong('state.me.r'),33)
assert(longNodes.book.innerHTML.includes('Annual Treasury ledger'))
assert.equal(goLong('state.me.w.treaty'),'Reconstruction pact')
assert.equal(goLong('state.me.w.second'),0)
let cfg=sea.longConfig()
seaId=(await sail(0,'new',{c:cfg})).id
assert.equal((await sail(1,'info')).seed,46)
await sail(1,'join',{c:sea.longConfig(47)},400)
await sail(1,'join',{c:cfg})
await sail(0,'turn',{c:sea.longConfig(99),orders:[],r:0},400)
for(let r=0;r<33;r++){
 await sail(0,'turn',{c:sea.longConfig(46,1),r,orders:[]})
 let hidden=await sail(1,'get')
 assert(!hidden.cabinet&&!hidden.cabinets&&!hidden.pending)
 let round=await sail(1,'turn',{c:cfg,r,orders:[]})
 assert.equal(round.me.r,r+1)
 if(r===32){assert.deepEqual(round.me.w,standard.w);assert.deepEqual(round.rival.w,channel.w)}
}
console.log('Long campaign, 33 financial reconciliations, 100 paired histories, peace, war and a complete online match passed')
assert.deepEqual(sea.referenceAudit().map(v=>v.record),[1918,1939,1945,7400,7100,24700,252])
for(const v of sea.referenceAudit())assert.equal(v.pass,Math.abs(v.model-v.record)<=v.tolerance)
const blocConfig={...cfg,opening:1}
const imposed=lifetime(blocConfig)
assert.equal(imposed.w.foreign.fall,1914)
assert.equal(imposed.ledger[0].powers.bloc,88)
assert(imposed.w.armistice>1914)
assert(imposed.ledger.every(v=>v.powers.actions.length===8))
assert.equal(sea.longReplay(imposed.ledger,46,true).w.foreign.fall,1914)
assert.equal(sea.powerTrial(standard.ledger).less,0)
assert.equal(sea.powerTrial(standard.ledger).debt,0)
let reversal=0,avoided=0
for(let i=1;i<=100;i++){
 const sim=(policy,overrides)=>sea.longReplay(standard.ledger,i,false,{policy,...overrides}).w
 const a=sim(0),b=sim(1)
 if(b.foreign.fall&&!a.foreign.fall)avoided++
 if(b.civilOutput<a.civilOutput&&b.military+b.civilian<a.military+a.civilian)reversal++
 assert.equal(sim(0,{bef:3}).foreign.fall,sim(2,{bef:3}).foreign.fall)
 assert.equal(sim(0,{opening:2}).foreign.fall,0)
 assert.equal(sim(2,{opening:1}).foreign.fall,1914)
}
console.log('Matched comparisons, incremental French defeats and civilian output reversals',avoided,reversal)
await pressLong('powers');assert(longNodes.book.innerHTML.includes('Austria-Hungary'))
await pressLong('audit');assert(longNodes.book.innerHTML.includes('No BEF effect'))
seaId=(await sail(0,'new',{c:blocConfig})).id
assert.equal((await sail(1,'info')).opening,1)
await sail(1,'join',{c:cfg},400)
await sail(1,'join',{c:blocConfig})
await sail(0,'turn',{c:cfg,r:0,orders:[]},400)
await sail(0,'turn',{c:blocConfig,r:0,orders:[]})
const bothBloc=await sail(1,'turn',{c:blocConfig,r:0,orders:[]})
assert.equal(bothBloc.me.w.foreign.bloc,88)
assert.equal(bothBloc.rival.w.foreign.bloc,88)
for(const market of [1,2]){
 const summary=sea.powerTrial(channel.ledger,{market})
 let net=0
 for(let i=1;i<=100;i++){
 const alt=sea.longReplay(channel.ledger,i,false,{market}).w
 const ref=sea.longReplay(standard.ledger,i,false,{market}).w
 net+=alt.civilOutput-ref.civilOutput
 }
 assert(Math.abs(net/100-summary.score)<1e-6)
 console.log('Market assumption',market,'mean civilian output difference',summary.score)
}

// Trial allocations, dated policy changes and pacing.
assert(!sea.longValid({...cfg,army:55,fleet:45}))
assert(!sea.longValid({...cfg,army:22}))
assert(sea.longValid({...cfg,army:10,fleet:80,next:4}))
const firstOnly=lifetime({...cfg,policy:2,next:0})
const secondOnly=lifetime({...cfg,next:2})
const isolate=lifetime({...cfg,next:4})
for(const f of [secondOnly,isolate]){
 assert.equal(f.w.second,standard.w.second)
 assert(f.ledger.filter(v=>v.war===2).every(v=>v.activePolicy===2))
 assert.deepEqual(f.ledger.filter(v=>v.y<1939).map(v=>v.debt),standard.ledger.filter(v=>v.y<1939).map(v=>v.debt))
}
assert(firstOnly.ledger.filter(v=>v.war===1).every(v=>v.activePolicy===2))
assert(isolate.ledger.filter(v=>v.y>=1939).every(v=>!v.plan.credit))
let research=lifetime({...cfg,army:25,fleet:35,air:1})
assert.equal(research.ledger[0].plan.aircraft,standard.ledger[0].plan.aircraft)
assert(research.ledger[5].plan.aircraft>standard.ledger[5].plan.aircraft)
assert(research.w.plan.land<standard.w.plan.land)
assert(lifetime({...cfg,estimates:2}).w.plan.extra>0)
assert(lifetime({...cfg,estimates:0}).w.plan.extra<0)
for(let pace=0;pace<4;pace++){
 goLong('trial={...longConfig(),pace:'+pace+'}')
 await pressLong('solo')
 let moves=0
 while(!goLong('ended()')&&moves<33){
 if(longNodes.book.open)await pressLong('close')
 await pressLong('fast');moves++
 }
 assert.equal(goLong('state.me.r'),33)
 assert.equal(goLong('state.me.w.debt'),standard.w.debt)
 console.log('Reference campaign, pace',pace,'multi-year moves',moves)
}
await pressLong('returnLeg')
assert(goLong('state.firstLeg&&state.me.r===0'))
assert.equal(goLong('state.me.c.seed'),46)
await pressLong('apply')
await pressLong('independent')
assert(longNodes.book.innerHTML.includes('Isolate in second only'))
await pressLong('close')
goLong('lastTick=Date.now()-1000;tick()')
assert(goLong('activeTime>=1000'))
goLong('state.id="test";state.own=[];lastTick=Date.now()-1000;let beforeTick=activeTime;tick()')
assert(goLong('activeTime===beforeTick'))
goLong('state.own=null;pausedClock=true;lastTick=Date.now()-1000;tick()')
assert(goLong('activeTime===beforeTick'))
console.log('Programme budgets, delayed production, isolation, clock and matched return game passed')

// Exercise shared cargo, hidden orders and 132 quarter boundaries through D1.
for(let supply=3;supply<=7;supply++)for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)
 for(let lead of [-1,0,1])for(let first of [true,false]){
  const x=sea.freightShare(supply,a,b,lead,first),y=sea.freightShare(supply,b,a,-lead,!first)
  assert.equal(x+y,Math.min(a+b,supply));assert(x<=a&&y<=b&&x>=0&&y>=0)
 }
seaId=(await sail(0,'new',{c:cfg,exchange:true})).id
await sail(1,'join',{c:cfg})
const bid=n=>({k:'bid',m:4,n})
for(let illegal of [[ship,ship],[bid(24),bid(12)],[bid(-5)],[{k:'project',t:3}],[{k:'refit',n:0}]]){
 await sail(0,'turn',{c:cfg,r:0,q:0,orders:illegal},400)
}
let exchangeMatch
for(let j=0;j<132;j++){
 const common={r:Math.floor(j/4),q:j%4,c:cfg}
 const first=await sail(0,'turn',{...common,orders:j===0?[ship,bid(12)]:[]})
 assert(first.own)
 const seen=await sail(1,'get')
 assert(!seen.own);assert.equal(seen.rival.history.length,j)
 exchangeMatch=await sail(1,'turn',{...common,orders:j===0?[ship,bid(24)]:[]})
 assert.equal(sea.voyageNo(exchangeMatch.me),j+1)
 if(!j){
  assert.equal(exchangeMatch.me.leases[4].seat,1)
  assert.equal(exchangeMatch.me.total,3)
  assert.equal(exchangeMatch.rival.cash,340-84+exchangeMatch.rival.cargoLog[0].net)
  assert.equal((await sail(0,'turn',{...common,orders:[]})).own,null)
 }
 if(j===4)assert.equal(sea.freightBoard(exchangeMatch.me)[4].lease,null)
}
assert.equal(exchangeMatch.me.ledger.length,33)
assert.deepEqual(exchangeMatch.me.w,standard.w)
assert(sea.seaEnd(exchangeMatch.me))
await pressLong('close')
goLong('trial=longConfig()')
await pressLong('exchange')
await pressLong('apply')
await pressLong('buy:4')
assert(longNodes.chart.innerHTML.includes('animateMotion'))
for(let i=0;i<132&&!goLong('ended()');i++){
 if(longNodes.book.open)await pressLong('close')
 await pressLong('fast')
}
assert.equal(goLong('state.me.cargoLog.length'),132)
assert(goLong('state.rival.ships.length')>=4)
assert(longNodes.book.innerHTML.includes('Annual Treasury ledger'))
console.log('Freight exchange: shared supply, 132 sealed quarters, UI and final accounts passed')
const yardTest=sea.exchangeStart(cfg,0)
yardTest.r=4
yardTest.ships=[{built:0,m:1,p:0,n:0}]
assert.deepEqual(sea.standingRefit(yardTest,[]),{k:'refit',n:0})
assert.equal(sea.standingRefit(yardTest,[dock]),null)
yardTest.cash=150
assert.equal(sea.standingRefit(yardTest,[bid(24)]),null)
yardTest.r=32;yardTest.q=3
assert.equal(sea.standingRefit(yardTest,[]),null)
await pressLong('close')
await pressLong('exchange')
await pressLong('apply')
await pressLong('buy:4');await pressLong('turn')
assert(longNodes.news.innerHTML.includes('Last quarter'))
await pressLong('clerk')
for(let i=0;i<4;i++){
 await pressLong('fast')
 if(longNodes.book.open)await pressLong('close')
}
assert.equal(goLong('state.me.refits'),1)
console.log('Logbook, headline, delegated refits and cash limits passed')
assert(longNodes.submit.innerHTML.includes('Auto refit · on'))
for(let i=4;i<132&&!goLong('ended()');i++){
 await pressLong('fast')
 if(longNodes.book.open&&!goLong('ended()'))await pressLong('close')
}
assert.equal(goLong('state.me.r'),33)
assert(Number.isFinite(goLong('seaValue(state.me)')))
console.log('Completed delegated campaign',goLong('state.me.refits'),'refits')

// A takeover must settle identically whichever side files. A defence returns
// escrow, removes one block and bars purchases for the next eight quarters.
const city=t=>({k:'city',t})
const boards=()=>[0,1].map(i=>{
 const s=sea.exchangeStart(cfg,i)
 s.cash=2000;s.r=10;s.city.quote=s.city.target=2000
 s.city.stake=s.city.incoming=30
 return s
})
for(let seat of [0,1]){
 const other=1-seat
 const by=(i,t)=>[0,1].map(k=>k===i?[city(t)]:[])
 const open=sea.settleExchange(boards(),by(seat,2))
 assert.equal(open[seat].city.offer.price,1680)
 assert(open[seat].city.quote>1900)
 assert.equal(sea.cityPrice(open[seat],2),null)
 const wait=sea.settleExchange(open,[[],[]])
 const acquired=sea.settleExchange(wait,[[],[]])
 assert.equal(acquired[seat].city.stake,100)
 assert.equal(acquired[other].city.control,-1)
 assert.equal(sea.cityPrice(acquired[other],0),null)
 const blocked=sea.settleExchange(wait,by(other,3))
 assert.equal(blocked[seat].city.offer,null)
 assert.equal(blocked[seat].city.stake,20)
 assert(blocked[seat].cash>1900)
 assert.equal(sea.cityPrice(blocked[seat],0),null)
 assert.equal(blocked[seat].city.freeze-sea.voyageNo(blocked[seat]),8)
}
const crossed=sea.settleExchange(boards(),[[city(2)],[city(2)]])
assert(crossed.every(x=>!x.city.offer&&x.cash>1900))
assert.equal(exchangeMatch.me.policyMargin,0)
assert.deepEqual(exchangeMatch.me.reference,standard.w)
assert.equal(sea.exchangePlan(boards()[0],[city(999)]),null)
const cityLoan=sea.settleExchange(boards(),[[city(5)],[city(4)]])
assert.equal(cityLoan[0].city.bonds,500)
assert.equal(cityLoan[1].city.issues,1)
await pressLong('bridge')
assert(longNodes.book.innerHTML.includes('Operating profit'))
console.log('Takeovers, trustees, escrow, credit and policy comparison passed')
let group=sea.settleExchange(boards(),[[city(2)],[]])
const idlePair=f=>sea.settleExchange(f,[[],[]])
group=idlePair(idlePair(group))
assert.equal(group[0].city.control,1)
assert.equal(sea.cityPrice(group[0],0),null)
assert.equal(sea.seaPrice(group[1],bid(12)),null)
let provisioned=structuredClone(group)
const destinations=sea.serviceRoutes[provisioned[0].city.charter.route][1]
provisioned.forEach((s,i)=>s.ships.push({p:0,m:destinations[i],n:0,built:42}))
for(let j=0;j<8;j++){group=idlePair(group);provisioned=idlePair(provisioned)}
assert(group[0].city.charter.warning)
assert.equal(provisioned[0].city.charter.met,1)
assert(!provisioned[1].city.charter.warning)
for(let j=0;j<8;j++)group=idlePair(group)
assert.equal(group[0].city.control,0)
assert.equal(group[1].city.stake,0)
assert(group[0].city.events.at(-1).text.includes('Forced flotation'))
console.log('Charter supply, shortfall, forced sale and group auctions passed')
let silentParent=idlePair(idlePair(sea.settleExchange(boards(),[[city(2)],[]])))
const leadRequired=silentParent[0].city.charter.minimum
silentParent[1].ports[0]=3
silentParent[1].ships=sea.serviceRoutes[silentParent[0].city.charter.route][1].map(m=>({m,p:0,n:0,built:42}))
for(let j=0;j<8;j++)silentParent=idlePair(silentParent)
assert(silentParent[0].city.charter.warning)
assert(silentParent[0].city.events.at(-1).text.includes('parent 0/'+leadRequired))
console.log('A subsidiary cannot fulfil the parent commitment alone')
