// All names in the economic model are prefixed to isolate the Cabinet rules.
export const seaPorts=[
 ['Liverpool',-2.99,53.4],['London',0.04,51.5],['Cardiff',-3.17,51.48],['Glasgow',-4.25,55.86]
]
export const seaTowns=[['Manchester',-2.24,53.48,'Cotton mill','Cotton'],['Birmingham',-1.9,52.49,'Rubber works','Rubber'],['Leeds',-1.55,53.8,'Woollen mill','Wool'],['Bristol',-2.59,51.45,'Flour mill','Grain']]
export const seaMarkets=[
 ['Halifax',-63.57,44.65,'Grain',3,15,[-4,-25]],
 ['Kingston',-76.79,17.97,'Sugar',4,21,[5,27]],
 ['Lagos',3.39,6.45,'Palm oil',4,20,[0,-26]],
 ['Cape Town',18.42,-33.91,'Fruit',5,26,[-30,31]],
 ['Bombay',72.84,18.94,'Cotton',5,27,[6,-25]],
 ['Colombo',79.86,6.93,'Tea',5,25,[-27,34]],
 ['Singapore',103.82,1.27,'Rubber',6,32,[-24,34]],
 ['Hong Kong',114.17,22.3,'Tea',7,34,[42,-23]],
 ['Sydney',151.21,-33.86,'Wool',8,42,[24,29]],
 ['Wellington',174.78,-41.29,'Meat',9,44,[-20,40]],
 ['Fremantle',115.75,-32.05,'Grain',7,36,[-38,27]],
 ['Mombasa',39.67,-4.04,'Coffee',5,26,[-14,30]]
]
export const seaPolicies=['Continental commitment','Channel defence · no BEF','Armed neutrality']
export const seaCapital=['Historical mix','Naval aviation priority','Battleship priority']
export const seaWorld=['Negotiated access','Prolonged disruption','Hostile settlement']
export const seaHistory=[{year:1914,end:1919,rounds:10,deaths:880000,opening:650,debt:7400,civil:2000},{year:1939,end:1946,rounds:14,deaths:384000,opening:7100,debt:24700,civil:70000}]
export const seaEvents=[
 ['The insurance squeeze','Underwriters raise premiums on every sailing.',-6],
 ['The bread queue','Grain cargoes earn a premium of £9k per load.',0,'Grain',9],
 ['Shortage of dockers','Each terminal loses one handling slot.',0],
 ['Lancashire orders','Cotton earns another £9k per load.',0,'Cotton',9],
 ['Australian clip','Wool prices rise by £10k per load.',0,'Wool',10],
 ['Asian demand','Rubber earns another £11k per load.',0,'Rubber',11],
 ['Freight slump','Every voyage earns £5k less per load.',-5],
 ['A good tea auction','Tea cargoes earn another £10k per load.',0,'Tea',10],
 ['Food imports','Every food cargo earns an extra £8k per load.',0,'Food',8],
 ['A buyers’ market','Every load earns £4k less than usual.',-4],
 ['Renewed orders','Imported materials earn £8k extra per load.',0,'Material',8],
 ['The sugar trade','Sugar earns £12k extra per load.',0,'Sugar',12],
 ['Restocking','Every cargo earns £4k extra per load.',4],
 ['Final accounts','The dividend is due. Regular rates apply.',0]]
export const seaFood=m=>[0,1,3,5,7,9,10,11].includes(m)
export function seaConfig(era=0,policy=1,navy=0,world=1){
 return {era,policy,navy,world,loss:policy===0?100:policy===1?(era?72:32):12,burden:policy===0?100:policy===1?72:30,penalty:[0,12,35][world]}
}
export const seaValid=c=>c&&[0,1].includes(c.era)&&['policy','navy','world'].every(k=>[0,1,2].includes(c[k]))&&['loss','burden','penalty'].every(k=>Number.isInteger(c[k])&&c[k]>=0&&c[k]<=(k==='penalty'?80:150))&&(c.policy!==0||(c.burden===100&&c.loss===100))
export function seaNational(c){
 const h=seaHistory[c.era],rise=h.debt-h.opening
 return {deaths:Math.round(h.deaths*c.loss/100),debt:h.opening+Math.round(rise*c.burden/100)}
}
export function seaStart(c){
 return {c,r:0,cash:340,loan:0,ports:[1,0,0,0],ships:[],rail:[],mills:[],total:0,food:0,exports:0,missed:0,ledger:[],history:[],cost:0}
}
export const seaValue=s=>s.cash-s.loan+Math.floor(s.cost*.7)
export const seaShipCost=(m,size)=> (size?108:64)+seaMarkets[m][4]*4
export const seaRailCost=(p,t)=>Math.round(24+Math.hypot((seaPorts[p][1]-seaTowns[t][1])*6,(seaPorts[p][2]-seaTowns[t][2])*10))
export function seaPrice(s,o){
 let {k,m,p,t,n}=o||{}
 if(k==='skip')return 0
 if(k==='bank'&&s.loan<300)return -100
 if(k==='repay'&&s.loan>0)return 100
 if(k==='mill'&&seaTowns[t]&&Number.isInteger(t)&&!s.mills.includes(t))return 76
 if(!Number.isInteger(p)||!seaPorts[p])return null
 if(k==='port'&&s.ports[p]<3)return s.ports[p]?52:68
 if(!s.ports[p])return null
 if(k==='rail'&&Number.isInteger(t)&&seaTowns[t]&&!s.rail.some(l=>l.p===p&&l.t===t))return seaRailCost(p,t)
 if(k==='ship'&&Number.isInteger(m)&&seaMarkets[m]&&[0,1].includes(n))return seaShipCost(m,n)
 if(k==='move'&&Number.isInteger(m)&&seaMarkets[m]&&Number.isInteger(n)&&s.ships[n]&&(s.ships[n].p!==p||s.ships[n].m!==m))return 9
 return null
}
export function seaApply(s,o,credit=false){
 const price=seaPrice(s,o)
 if(price===null||(!credit&&price>s.cash))return false
 const {k,m,p,t,n}=o
 s.cash-=price
 if(['mill','port','ship','rail'].includes(k))s.cost+=price
 if(k==='bank'||k==='repay')s.loan-=price
 if(k==='port')s.ports[p]++
 if(k==='rail')s.rail.push({p,t})
 if(k==='mill')s.mills.push(t)
 if(k==='ship')s.ships.push({p,m,n})
 if(k==='move')Object.assign(s.ships[n],{m,p})
 return true
}
// Counterfactual parameters are teaching assumptions. They are not casualty estimates.
export function seaTerms(c,r){
 const late=r>=2,stress=c.policy&&late?c.penalty:0
 const mix=c.effect??(c.navy===0?0:c.navy===1?(c.era?6:-6):(c.era?-5:4))
 return {access:100-stress,freight:100+[0,9,17][c.policy]+mix,publicCost:Math.round(14*c.burden/100)+(c.navy?4:0),finance:5+(c.policy&&late?[0,2,6][c.world]:0)}
}
export function seaCargo(s){
 let c=s.c,r=s.r,terms=seaTerms(c,r),ev=seaEvents[r],berths=s.ports.map(v=>v?3*v+1-Number(r===2):0)
 let usage=seaMarkets.map(()=>0),millLeft=seaTowns.map(()=>4),food=0,exports=0,missed=0
 const detail=s.ships.map(({p,m,n},i)=>{
 const [, , ,good,days,rate]=seaMarkets[m]
 const offered=n?5:3
 const units=Math.min(offered,berths[p],Math.max(0,6-usage[m]))
 usage[m]+=units;berths[p]-=units;missed+=offered-units
 if(seaFood(m))food+=units*terms.access/100
 const bonus=[good,seaFood(m)?'Food':'Material'].includes(ev[3])?ev[4]:0
 const gross=Math.round(units*(rate+ev[2]+bonus)*terms.access*terms.freight/10000)
 const costs=days*(n?16:10)+4
 let processed=0
 for(const t of s.mills)if(seaTowns[t][4]===good&&s.rail.some(l=>l.p===p&&l.t===t)){
 processed=Math.min(units,millLeft[t]);millLeft[t]-=processed
 }
 exports+=processed*terms.access/100
 const sales=Math.round(processed*16*terms.access/100)
 return {i,units,gross,costs,sales,processed,net:gross+sales-costs}
 })
 let overhead=terms.publicCost+Math.ceil(s.loan*terms.finance/100)+Math.ceil(Math.max(0,-s.cash)*.08)+s.rail.length*2+s.mills.length*3+s.ports.reduce((a,b)=>a+b,0)*2
 let net=detail.reduce((a,b)=>a+b.net,0)-overhead
 return {net,detail,overhead,food,exports,missed,berths,terms}
}
export function seaPlan(s,orders,credit=false){
 if(!Array.isArray(orders)||orders.length>2||s.r>=seaHistory[s.c.era].rounds||s.cash<0&&!credit)return null
 const v=structuredClone(s)
 for(let o of orders)if(!seaApply(v,o,credit))return null
 return v
}
export function seaStep(s,orders,credit=false){
 const v=seaPlan(s,orders,credit);if(!v)return null
 const {net,food,exports,missed,detail,overhead}=seaCargo(v)
 v.ledger.push({net,food,exports,missed,overhead,gap:Math.max(0,-v.cash),value:seaValue(v)+net})
 v.r++;v.cash+=net;v.food+=food;v.exports+=exports;v.missed+=missed;v.total+=detail.reduce((a,b)=>a+b.units,0);v.history.push(orders)
 return v
}
export function seaReplay(c,orders){
 let s=seaStart(c)
 for(let pair of orders)s=seaStep(s,pair,true)
 return s
}
export const seaEnd=s=>s.cash<0||s.r>=seaHistory[s.c.era].rounds
export function seaBot(s){
 let o=[],v=structuredClone(s)
 for(let slot=0;slot<2;slot++){
 let trials=[]
 for(let p=0;p<4;p++){
 trials.push({k:'port',p})
 if(v.ports[p])for(let m=0;m<12;m++)for(let n of [0,1])trials.push({k:'ship',m,p,n})
 }
 let best=0,pick
 for(let x of trials){
 let trial=seaPlan(v,[x]);if(!trial)continue
 let merit=(seaCargo(trial).net-seaCargo(v).net)*Math.min(4,seaHistory[s.c.era].rounds-s.r)-seaPrice(v,x)*.35
 if(x.k==='port'&&seaCargo(v).berths.every(k=>k<2)&&s.r<seaHistory[s.c.era].rounds-2&&v.cash>130)merit+=44
 if(merit>best){best=merit;pick=x}
 }
 if(!pick)break
 o.push(pick);seaApply(v,pick)
 }
 return o
}
