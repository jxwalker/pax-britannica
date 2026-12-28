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
export const seaHistory=[{year:1914,end:1919,rounds:10,deaths:880000,opening:650,debt:7400,civil:2000},{year:1939,end:1946,rounds:14,deaths:384000,opening:7100,debt:24700,civil:70000},{year:1914,end:1946,rounds:33}]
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
 return {c,...(c.era===2?{w:longStart(),rescue:0}:{}),r:0,cash:340,loan:0,ports:[1,0,0,0],ships:[],rail:[],mills:[],total:0,food:0,exports:0,missed:0,ledger:[],history:[],cost:0}
}
export const seaValue=s=>s.cash-s.loan-(s.rescue||0)+Math.floor(s.cost*.7)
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
 let c=s.c,r=s.r,terms=s.w?longTerms(c,s.w,r):seaTerms(c,r),ev=s.w?longEvent(r):seaEvents[r],berths=s.ports.map(v=>v?3*v+1-Number(r===2):0)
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
 const year=v.w?longYear(v.w,v.c,1914+v.r):null
 v.ledger.push({...year,net,food,exports,missed,overhead,gap:Math.max(0,-v.cash),value:seaValue(v)+net})
 v.r++;v.cash+=net;
 if(v.w&&v.cash<0){
 const injection=100-v.cash
 v.rescue+=injection*2;v.cash=100
 v.ledger.at(-1).note+=' · Receivers inject £'+injection+'k for double the equity'
 v.ledger.at(-1).value=seaValue(v)
 }
 v.food+=food;v.exports+=exports;v.missed+=missed;v.total+=detail.reduce((a,b)=>a+b.units,0);v.history.push(orders)
 return v
}
export function seaReplay(c,orders){
 let s=seaStart(c)
 for(let pair of orders)s=seaStep(s,pair,true)
 return s
}
export const seaEnd=s=>s.cash<0||s.r>=seaHistory[s.c.era].rounds
export function seaBot(s){
 let o=[],v={...structuredClone(s),history:[],ledger:[]}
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
// Annual counterfactual. Stocks in £m current money, output index in 1914 money.
// No recorded end totals enter the update. One draw per year and process,
// independent of player order, so branches can be compared on identical shocks.
export const longConfig=(seed=46,policy=0,navy=0)=>({era:2,seed,policy,navy,treaty:0,budget:0,diplomacy:0})
export const longValid=c=>c?.era===2&&Number.isInteger(c.seed)&&c.seed>0&&c.seed<=999999&&['policy','navy','treaty','budget','diplomacy'].every(k=>[0,1,2].includes(c[k]))
export const longClean=c=>Object.fromEntries(Object.keys(longConfig()).map(k=>[k,c[k]]))
export function longStart(){
 return {war:1,years:0,pressure:0,balance:0,armistice:0,treaty:'',second:0,end:0,
 resentment:0,stress:0,trust:50,radical:0,cohesion:75,influence:75,trade:100,
 debt:650,output:2450,prices:1,forces:350000,military:0,civilian:0,spent:0,aviation:0,ships:0}
}
const bound=(x,lo=0,hi=100)=>Math.max(lo,Math.min(hi,x))
function weather(seed,y,k){
 let a=Math.imul((seed*43+y)*37+k,0x45d9f3b)
 a=Math.imul(a^(a>>>16),0x45d9f3b)
 return ((a^(a>>>16))>>>0)/4294967296
}
export function longEvent(r){
 const y=1914+r
 if(y>=1930&&y<=1933)return ['World slump','Falling world demand costs £3k per load.',-3]
 if(y===1921)return ['Post-war recession','Weak prices cost £2k per load.',-2]
 if(y===1929)return ['Credit crisis','Finance tightens. Freight falls £2k per load.',-2]
 return seaEvents[[0,1,2,3,4,12,5,7,8,10,11,13][r%12]]
}
export function longTerms(c,w,r){
 const y=1914+r,active=w.war>0,share=bound((y-1914)/24,0,1)
 const service=(w.aviation*share+w.ships*(1-share))*.10
 const access=bound(100-w.stress*.16-(active?[9,6,4][c.policy]:0)-(w.treaty==='Continental bloc'?8:0)+service,55,100)
 return {access:Math.round(access),freight:active?[109,112,106][c.policy]:108,
 publicCost:Math.round(5+w.debt/(w.output*w.prices)*3+(active?[8,5,1][c.policy]:0)),
 finance:4+Math.round(w.stress/20)}
}
export function longYear(w,c,y){
 const rnd=k=>weather(c.seed,y,k),war=w.war,p=c.policy,late=war===2
 const hit=y===1921?16:y>=1929&&y<=1932?[14,24,22,10][y-1929]:0
 const relief=c.budget===1,thrift=c.budget===2,aids=c.diplomacy===1,apart=c.diplomacy===2
 const shock=Math.round(hit*(.6+rnd(0)*.8))
 const access=longTerms(c,w,y-1914).access
 const note=[]
 if(hit)note.push('World demand shock +'+shock)
 if(w.armistice===y-1){
 const bloc=w.balance< -1.25,draw=w.balance<1.25
 w.treaty=bloc?'Continental bloc':draw?'Compromise peace':['Reparations','Reconstruction pact','British withdrawal'][c.treaty]
 w.resentment=(bloc?48:draw?30:53)+[0,-18,7][c.treaty]+Math.max(0,w.years-5)*3
 w.trust=bound(w.trust+[0,15,-12][c.treaty]-(bloc?12:0))
 note.push(w.treaty+' agreed')
 }
 w.stress=bound(w.stress*.8+shock+(war?6:0)+(w.resentment>45?2:0)-(relief?3:0)+(thrift?2:0))
 w.trust=bound(w.trust+(aids?2.2:apart?-2.3:0)+(rnd(1)-.5)*7-(w.stress>40?2:0))
 w.aviation=.85*w.aviation+[6,13,2][c.navy]
 w.ships=.85*w.ships+[8,2,13][c.navy]
 let outbreakRisk=0
 if(!war&&w.armistice&&!w.second){
 w.resentment=bound(w.resentment+.09*w.stress-(aids?2.6:apart?0:1.1))
 w.radical=bound(.8*w.radical+.15*w.resentment+.16*w.stress-.08*w.trust+3+7*(rnd(2)-.5))
 const rebuilding=bound((y-w.armistice-6)/10,0,1)
 outbreakRisk=bound((w.radical-40)*.005+(50-w.trust)*.0016,0,.66)*rebuilding
 if(y===1946)outbreakRisk=0
 if(rnd(3)<outbreakRisk){
 w.second=y+1;w.war=2;w.pressure=0;w.years=0
 note.push('Diplomacy collapses. A second European war begins in '+w.second)
 }
 }
 const fraction=y===1914?5/12:y===w.second?4/12:1
 const target=war?(late?[5150000,2090000,650000]:[4230000,1150000,410000])[p]:330000
 const initial=w.forces
 w.forces=Math.round(w.forces+(target-w.forces)*(war?.63:.65)*fraction)
 const exposure=(initial+w.forces)/2*fraction
 const intensity=.83+.34*rnd(4)
 const military=war?Math.round(exposure*intensity*(late?[.015,.009,.0006]:[.060,.015,.0005])[p]):0
 const civilian=war?Math.round((late?9800:405)*[1,.92,.045][p]*fraction*intensity*(1+(100-access)/100)):0
 w.military+=military;w.civilian+=civilian
 const oldGDP=w.output*w.prices
 w.prices*=war?1+(late?.054:.145)*fraction:1+(w.stress>26?-.021:.009)
 // Gross production includes public wartime output. It is not household welfare.
 const mobilisation=war?[.015,.004,-.003][p]*fraction:0
 w.output*=1+.021+(relief?.005:0)-.00035*w.stress+mobilisation+.0003*(access-94)
 const gdp=w.output*w.prices
 const interest=Math.round(w.debt*(war?.044:.036))
 const cost=war?Math.round((exposure*(late?620:540)/1e6+oldGDP*[.113,.078,.012][p]*fraction)*intensity):0
 const aid=Math.round(gdp*((aids?.009:0)+(relief?.016:0)+(c.navy?.004:0)+(y===w.armistice+1&&c.treaty===1?.055:0)))
 const available=Math.round((war?gdp*([.143,.108,.029][p]*fraction+.042):w.debt*.038+gdp*.013)+gdp*((thrift?.016:0)-w.stress*.0004))
 const opening=w.debt,revenue=Math.min(available,opening+cost+interest+aid)
 w.debt=Math.max(0,opening+cost+interest+aid-revenue)
 w.spent+=cost/w.prices
 w.cohesion=bound(w.cohesion+.055*(80-w.cohesion)-w.stress*.045-(military+civilian)/65000+(relief?1.7:thrift?-1:0))
 w.influence=bound(w.influence+.04*(w.trust-w.influence)+(access-92)*.065+(aids?.85:apart?-.7:0)-(war&&p===2?1:0))
 w.trade=access
 if(war){
 w.years++
 w.pressure+=(.74+rnd(5)*.55+[.09,.01,-.055][p])*fraction
 if(war===1)w.balance+=([.66,0,-.65][p]+(rnd(6)-.5)*1.25)*fraction
 if(w.pressure>=(late?5.65:4.25)){
 if(late)w.end=y
 else w.armistice=y
 w.war=0
 note.push(late?'Second armistice':'Armistice. Decide the peace terms next year')
 }
 }
 if(!note.length&&outbreakRisk>.05)note.push('Crisis averted · '+Math.round(outbreakRisk*100)+'% model risk')
 if(!note.length)note.push(war?'Mobilisation continues':w.second?'Post-war recovery':w.radical>45?'European tensions rising':'Diplomatic talks continue')
 return {y,war,military,civilian,interest,cost,aid,revenue,debt:w.debt,gdp:Math.round(gdp),opening,access,forces:w.forces,
 stress:Math.round(w.stress),trust:Math.round(w.trust),radical:Math.round(w.radical),risk:Math.round(outbreakRisk*100),note:note.join('. '),policy:longClean(c)}
}
export function longReplay(history,seed,standard=false){
 const w=longStart(),rows=[]
 for(let i=0;i<history.length;i++){
 const c=standard?longConfig(seed):{...history[i].policy,seed}
 rows.push(longYear(w,c,1914+i))
 }
 return {w,rows}
}
