export const engines=[
 {name:'Goods engine',cost:22,cap:3,fare:0,run:3},
 {name:'Mixed traffic',cost:36,cap:2,fare:1,run:4},
 {name:'Express',cost:46,cap:0,fare:2,run:5}]
export const events=[
 ['The August rush','Holiday traffic fills the carriages. Passenger receipts rise by half.', 'people'],
 ['Coal shortage','Factories are competing for fuel. Coal rates rise by half.','Coal'],
 ['Harvest market','The harvest is in. Grain rates rise by half.','Grain'],
 ['Port congestion','A shortage of berths halves freight capacity at both ports.','ports'],
 ['Building boom','A shipyard order lifts steel rates by half.','Steel'],
 ['The excursion season','Holidaymakers head for the coast. Passenger receipts rise by half.','people'],
 ['A thirsty summer','Publicans will pay half as much again for beer.','Beer'],
 ['Final dividend','The board assesses your railway after this half-year. All rates return to normal.','none']]
export const event=s=>events[Math.floor(s.month/6)%events.length]
export const initial=()=>({month:0,cash:[185,185],debt:0,lines:[],stocks:towns.map(x=>x.raw?6:x.product?2:0),totals:{Coal:0,Steel:0,Grain:0,Beer:0,Mail:0},won:[],last:[0,0],news:['Your charter has been granted. Select a town on the map.'],history:[],serial:0})
export function worth(s,i=0){return s.cash[i]+s.lines.filter(x=>x.owner===i).reduce((v,x)=>v+Math.floor(x.cost*.7),0)-(i?0:s.debt)}
export const distance=(a,b)=>Math.round(Math.hypot(towns[a].x-towns[b].x,towns[a].y-towns[b].y)/7)
export const existing=(s,a,b)=>s.lines.find(x=>x.a===a&&x.b===b||x.a===b&&x.b===a)
export function line(a,b,type=0,owner=0){
 let miles=distance(a,b),e=engines[type],cross=towns[a].side!==towns[b].side?17:0
 return {a,b,type,owner,miles,cost:12+Math.round(miles*.74)+cross+e.cost,cross,level:1,profit:0,total:0,loads:[],age:0}
}
export function build(s,l){
 if(l.a===l.b||existing(s,l.a,l.b)||s.cash[l.owner]<l.cost)return false
 s.cash[l.owner]-=l.cost;s.lines.push({...l,id:++s.serial});return true
}
export function routes(l){
 let r=[]
 for(let a of [l.a,l.b]){let b=a===l.a?l.b:l.a,t=towns[a];if(t.product&&towns[b].wants.includes(t.product))r.push({a,b,good:t.product})}
 return r
}
export const doubles=l=>Math.ceil(l.cost*.58)
export function upgrade(s,l){
 let amount=doubles(l);if(l.level!==1||s.cash[l.owner]<amount)return false
 s.cash[l.owner]-=amount;l.level=2;l.cost+=amount;return true
}
export const contracts=[['Coal',15,9,45],['Grain',24,15,55],['Steel',24,23,80],['Beer',32,32,95],['Mail',30,41,100]]
export function settle(s){
 let input=towns.map(()=>0),rates={Coal:4,Grain:4,Beer:6,Steel:7,Mail:5},ev=event(s)[2]
 let demand=towns.map(t=>Object.fromEntries(t.wants.map(x=>[x,t.port&&ev==='ports'?2:t.product&&!t.raw?4:5])))
 let lines=s.lines.slice(),traffic=towns.map((t,a)=>Math.max(1,lines.reduce((v,l)=>v+((l.a===a||l.b===a)&&l.type?l.level:0),0)))
 s.last=[s.debt/50*-2,0]
 if(lines.length)lines=lines.slice(s.month%lines.length).concat(lines.slice(0,s.month%lines.length))
 for(let l of lines){
 let e=engines[l.type],available=e.cap*l.level,passengers=Math.floor((towns[l.a].pop/Math.sqrt(traffic[l.a])+towns[l.b].pop/Math.sqrt(traffic[l.b]))*e.fare*l.level*(ev==='people'?1.5:1)),cost=(e.run+Math.floor(l.miles/35))*l.level
 let money=passengers-cost;l.loads=[];l.fares=passengers;l.expenses=cost
 for(let r of routes(l)){
 let units=Math.min(available,demand[r.b][r.good],s.stocks[r.a])
 if(!units)continue
 demand[r.b][r.good]-=units;available-=units;s.stocks[r.a]-=units
 if(towns[r.b].input===r.good)input[r.b]+=units
 let income=Math.round(units*(rates[r.good]+Math.floor(l.miles/50))*(ev===r.good?1.5:1))
 l.loads.push({...r,units,income});money+=income
 if(!l.owner)s.totals[r.good]+=units
 }
 l.profit=money;l.total+=money;l.age++;s.last[l.owner]+=money
 }
 towns.forEach((t,i)=>s.stocks[i]=Math.min(12,s.stocks[i]+(t.raw||input[i])))
 s.cash=s.cash.map((v,i)=>v+s.last[i]);s.month++
 for(let [g,n,end,reward] of contracts)if(!s.won.includes(g)&&s.month<=end&&s.totals[g]>=n){
 s.cash[0]+=reward;s.won.push(g);s.news.unshift(g+' contract paid £'+reward+',000.')
 }
 s.history.push([...s.last])
}
export function forecast(s,l){
 let next=structuredClone(s);if(!l.id)next.lines.push({...l,id:-1});settle(next)
 return next.lines.find(x=>x.id===(l.id||-1))
}
export function rival(s){
 let best=null,high=0
 for(let a=0;a<towns.length;a++)for(let b=0;b<a;b++){
 if(existing(s,a,b))continue
 for(let k=0;k<3;k++){
 let l=line(a,b,k,1);if(l.cost>s.cash[1])continue
 let score=forecast(s,l).profit/l.cost
 if(score>high){best=l;high=score}
 }}
 if(best){build(s,best);s.news.unshift('Northern & Eastern has opened '+towns[best.a].name+' – '+towns[best.b].name+'.')}
}
export function advance(s){
 if(s.end)return
 settle(s)
 if(s.month<48&&s.month%6===0)s.news.unshift(event(s)[1])
 if(s.month<46&&s.month%5===2)rival(s)
 if(s.cash[0]<0)s.end='Receivers appointed'
 else if(s.month===48)s.end=worth(s)>worth(s,1)?'Railway magnate':worth(s)===worth(s,1)?'Honours even':'Outbid by your rival'
}
export const towns=[
 ['Ashpit',212,136,'Colliery','Coal',[],1,4],
 ['Brasswick',538,164,'Steelworks','Steel',['Coal'],2,0,'Coal'],
 ['Northport',897,147,'Shipyard',null,['Steel','Grain','Beer','Mail'],4,0,null,true],
 ['Millford',199,367,'Textile town',null,['Coal','Beer','Mail'],4,0],
 ['Kingswell',570,404,'County capital','Mail',['Coal','Grain','Beer'],6,3],
 ['Barley End',144,650,'Wheat farms','Grain',[],1,4],
 ['Maltby',492,674,'Brewery','Beer',['Grain','Coal'],2,0,'Grain'],
 ['Southport',901,650,'Export docks',null,['Steel','Coal','Beer','Mail'],5,0,null,true]
].map(([name,x,y,job,product,wants,pop,raw,input,port],i)=>({name,x,y,job,product,wants,pop,raw,input,port,side:[0,3,5].includes(i)?0:1}))
