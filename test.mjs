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
