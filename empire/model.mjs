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
export function seaValue(s){
 const a=s.city,assets=s.cash-s.loan-(s.rescue||0)+Math.floor(s.cost*.7)
 if(!a)return assets
 const escrow=a.offer?.by===s.seat?a.offer.price:0
 return Math.round((assets-a.bonds+a.stake*a.target/100+escrow)*(1-a.issues*.10-a.trusts*.05))
}
export const seaShipCost=(m,size)=> (size?108:64)+seaMarkets[m][4]*4
export const seaRailCost=(p,t)=>Math.round(24+Math.hypot((seaPorts[p][1]-seaTowns[t][1])*6,(seaPorts[p][2]-seaTowns[t][2])*10))
export function seaPrice(s,o){
 let {k,m,p,t,n}=o||{}
 if(k==='city')return cityPrice(s,t,m)
 if(s.q!=null&&k==='project'&&Number.isInteger(t)&&shippingProjects[t]&&1914+s.r>=shippingProjects[t][0]&&!s.projects.includes(t))return shippingProjects[t][2]
 if(s.q!=null&&!s.city?.control&&k==='bid'&&Number.isInteger(m)&&seaMarkets[m]&&[6,12,24,36].includes(n)&&!freightBoard(s)[m].lease)return n
 if(s.q!=null&&k==='refit'&&Number.isInteger(n)&&s.ships[n]&&voyageNo(s)-s.ships[n].built>=12)return 32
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
 if(k==='city')s.city.bill=price
 if(['mill','port','ship','rail'].includes(k))s.cost+=price
 if(k==='bank'||k==='repay')s.loan-=price
 if(k==='port')s.ports[p]++
 if(k==='rail')s.rail.push({p,t})
 if(k==='mill')s.mills.push(t)
 if(k==='ship')s.ships.push(s.q!=null?{p,m,n,built:voyageNo(s)}:{p,m,n})
 if(k==='project'){s.projects.push(t);s.cost+=price}
 if(k==='refit'){s.ships[n].built=voyageNo(s);s.refits++}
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
// A policy is a choice, not an outcome. Foreign decisions are simultaneous:
// read last year's standings, then update the shared settlement and rivalries.
export const openings=['Let the powers decide','France defeated · German bloc in 1914','France holds in 1914']
export const hypotheses=['Contested influence','Weak BEF effect · open markets','Strong BEF effect · closed markets']
export const capitals=['Germany','France','Russia','United States','Italy','Japan','Austria-Hungary','Ottoman Empire']
export function foreignStart(){
 return {fall:0,bloc:0,peak:0,barriers:0,pacific:0,credit:0,exhaustion:0,russiaOut:0,
 union:true,ottoman:true,cooperation:0,challenge:0,burden:0,unrest:0,yearsDominant:0}
}
export function foreignYear(w,c,y,rnd){
 const f=w.foreign,first=w.war===1,peace=!w.war,uk=c.policy,allies=c.diplomacy===1,remote=c.diplomacy===2
 const hypothesis=c.theory??0,old=f.bloc,dominant=old>=50,defeated=!!f.fall
 const order=!!w.armistice,stress=w.stress/100
 const actions=[]
 const decide=(yes,a,b)=>{actions.push(yes?a:b);return yes}
 // Germany can prefer commercial access to exclusion. A French government
 // facing isolation can seek terms even with Britain in the war.
 const german=decide(rnd(7)+old/270+w.radical/220+f.challenge/550> .65+(f.credit>50?.13:0),
  first?'Demand primacy':dominant?'Tighten customs bloc':'Challenge settlement',
  first?'Offer limited terms':'Offer trade accord')
 const resistance=decide(rnd(8)+(allies?.12:0)+f.credit/300+(defeated?f.unrest/200:0)>.34+old/300,
  defeated?'Seek outside guarantees':first?'Continue war':'Organise coalition',
  defeated?'Accept economic terms':first?'Explore an armistice':'Seek accommodation')
 const east=decide(first?!f.russiaOut&&rnd(9)+.56>f.exhaustion/90:
  rnd(9)+old/230+(allies?.14:0)>.61+stress*.2,
  first?'Sustain coalition':'Counter German influence',first?'Seek separate peace':'Seek bilateral accord')
 const usa=decide(rnd(10)+old/280+f.pacific/350+(allies?.10:0)>.63+stress*.28,
  first?'Extend credit':'Back open markets','Restrict foreign commitments')
 const italy=decide(rnd(11)+old/350+(allies?.08:0)>.69+stress*.18,
  first?'Support Entente':'Join counterweight',dominant?'Join customs bloc':'Stay uncommitted')
 const japan=decide(rnd(12)+stress*.28+f.pacific/290>.77+f.credit/350,
  'Claim regional preferences','Accept commercial parity')
 const vienna=f.union&&decide(rnd(13)+old/240>.37+stress*.36,
  'Back Berlin','Seek autonomy')
 if(!f.union)actions.push('Dissolved')
 const porte=f.ottoman&&decide(rnd(14)+old/300>.58+stress*.2,
  'Align with Berlin','Keep markets open')
 if(!f.ottoman)actions.push('Dissolved')
 let headline=''
 if(first){
 f.exhaustion+=16+9*rnd(15)+(defeated?13:0)-(usa?3:0)
 if(!east&&!f.russiaOut)f.russiaOut=y
 if(f.russiaOut&&y>f.russiaOut)actions[2]='Remain outside war'
 if(y===1914){
 // Shared shock, alternative assumptions about the marginal British contribution.
 const margin=rnd(16)+.12*german+.09*vienna-.11*east-.14*resistance-.06*usa
 const support=[.19,.035,.34,0][c.bef??hypothesis]*[1,.28,0][uk]
 if(c.opening===1||(c.opening!==2&&margin>.68+support)){
 actions[1]='Accept defeat';if(c.opening===1)actions[0]='Impose customs union'
 f.fall=y;f.bloc=c.opening===1?88:german?73:45
 headline='France accepts German terms in 1914. '+(f.bloc>=50?'Berlin leads a customs bloc.':'Berlin offers a commercial settlement.')
 }
 }
 }
 if(order&&w.armistice===y-1){
 if(w.balance< -1.25||defeated)f.bloc=Math.max(old,german?70:48)
 if(!defeated&&w.balance>=1.25){f.union=false;f.ottoman=false}
 }
 const coalition=Number(resistance)+Number(east)+Number(usa)+Number(italy)+Number(allies)-Number(remote)
 if(y>1914&&(f.fall||old>0||f.bloc>0)){
 const delta=3*german+2*vienna+porte+1.5*(!italy)-1.65*coalition-f.unrest*.033+(rnd(17)-.5)*6
 f.bloc=bound(f.bloc+delta)
 if(old>=50&&f.bloc<50)headline='The German bloc loses its majority influence.'
 if(old<50&&f.bloc>=50)headline='Berlin consolidates a continental bloc.'
 }
 f.unrest=bound(.89*f.unrest+old*.055+stress*5+(resistance?2:0))
 f.peak=Math.max(f.peak,f.bloc)
 if(f.bloc>=50)f.yearsDominant++
 f.credit=bound(.75*f.credit+(usa?18:0))
 f.pacific=bound(.79*f.pacific+(japan?16:0)-(usa?3:0))
 const closure=[.32,.07,.56][c.market??hypothesis]
 f.barriers=bound(.66*f.barriers+.34*f.bloc*closure*(german?1.22:.68),0,60)
 f.cooperation=coalition
 f.challenge=bound(.72*f.challenge+(german?9:0)+(resistance&&dominant?8:0)+(japan?3:0))
 // Budgetary exposure is continuous even if Britain remains neutral.
 f.burden=bound(f.bloc*.40+f.barriers*.58+f.pacific*.15-f.credit*.16,0,100)
 const align=.19*east+.12*resistance+.09*italy+.07*usa-.16*german-.12*vienna-.08*porte
 // In the second conflict use deviations from the midpoint of available
 // coalition choices. No automatic bonus for states that no longer exist.
 const tilt=align-(.19+.12+.09+.07-.16-.12*f.union-.08*f.ottoman)/2
 const crisis=order&&peace?(f.challenge-20)*.0014+(f.bloc/100)*(resistance||east?.067:-.04)-(usa&&east?.013:0):0
 return {actions,align,tilt,crisis,headline,bloc:Math.round(f.bloc),barriers:Math.round(f.barriers),pacific:Math.round(f.pacific),credit:Math.round(f.credit)}
}

// Strategic planning uses industrial capacity and financing, not combat resolution.
// The base budget is already in the primary balance. Only the difference is booked.
export const planningDefaults={mandate:0,pace:1,next:3,estimates:1,army:40,fleet:40,school:0,air:0,partners:0,response:0}
export const planningKeys=Object.keys(planningDefaults)
export const spendingRates=[2,4,7]
export function planningValid(c){
 const v={...planningDefaults,...c}
 return [0,1,2,3].includes(v.pace)&&[0,1,2,3,4].includes(v.next)&&['mandate','estimates','school','air','partners','response'].every(k=>[0,1,2].includes(v[k]))&&
 ['fleet','army'].every(k=>Number.isInteger(v[k])&&v[k]>=10&&v[k]<=80&&v[k]%5===0)&&v.army+v.fleet<=95
}
export function initialPlan(){
 return {land:40,marine:40,labs:20,aircraft:20,training:50,food:100,materials:100,cover:75,
 importLow:100,creditLow:75,gaps:0,distress:0,concessions:0,forced:0,pact:0,escalated:0,
 regional:0,regionalYears:0,dislocation:0,extra:0,study:0,production:0,tradeShock:0,dependency:0}
}
export function commitment(w,c){
 const planned=w.war===2&&c.next!=null&&c.next!==3?Math.min(2,c.next):c.policy
 return w.war&&w.plan?.escalated===w.war&&planned===2?1:planned
}
export function planTerms(w,c){
 const a=w.plan||initialPlan()
 const noCredit=(c.partners===2||c.next===4&&w.second)&&!a.pact
 const network=c.partners===1&&!a.pact&&!noCredit
 const shortfall=Math.max(0,50-a.cover)
 return {noCredit,network,shortfall,
 shipping:(a.marine-40)*.22+(a.aircraft-20)*.06-(noCredit?5:network?2:0)-shortfall*.15-a.tradeShock-2*a.concessions,
 finance:Math.round(shortfall*.12)+(noCredit?2:0)}
}
export function planningYear(w,c,y,rnd,access,note){
 const a=w.plan??=initialPlan(),f=w.foreign,war=w.war
 const {noCredit,network}=planTerms(w,c),rate=spendingRates[c.estimates],scale=rate/4
 const share=100-c.army-c.fleet
 // Money voted today cannot improve today's capacity. Skills and production lag.
 const oldAir=a.aircraft,oldTraining=a.training
 a.land=bound(.82*a.land+.18*c.army*scale)
 a.marine=bound(.85*a.marine+.15*c.fleet*scale)
 a.training=bound(.82*a.training+.18*[50,80,35][c.school]*Math.sqrt(scale))
 a.labs=bound(.78*a.labs+.22*share*scale*[1,1.55,.55][c.air])
 a.aircraft=bound(.76*a.aircraft+.24*(a.pipeline??20))
 a.pipeline=bound(a.labs*[1,.82,1.08][c.air]+(c.air===2?share*scale*.46:0))
 a.study+=a.labs/20
 a.production+=oldAir/20
 // Regional economic crises can develop without another European war.
 const pacificRisk=bound((f.pacific-14)/210+w.stress/1000,0,.45)
 if(!a.regional&&rnd(21)<pacificRisk){
 a.regional=y;note.push('A Pacific trade crisis begins')
 }
 const regional=!!a.regional&&y-a.regional<4
 if(regional)a.regionalYears++
 a.tradeShock=regional?Math.round(4+f.pacific*.1):0
 const credit=noCredit?0:network?6:Math.min(16,f.credit*.3)
 const pressure=(100-access)*.38+(war?[8,6,3][c.policy]:0)+(regional?8:0)+w.stress*.09
 a.cover=bound(a.cover+7+credit-pressure)
 a.creditLow=Math.min(a.creditLow,a.cover)
 const funding=bound(55+a.cover*.9,50,100)
 const arrivals=access*funding/100
 a.food=bound(44+.60*arrivals+(network?5:0)+(noCredit?Math.min(6,(y-1913)*.4):0))
 a.materials=bound(24+.81*arrivals+(network?2:0))
 a.importLow=Math.min(a.importLow,a.food,a.materials)
 const shortage=Math.max(0,80-Math.min(a.food,a.materials))
 a.gaps+=Number(shortage>0)
 a.dependency+=Number(!noCredit&&credit>0)
 a.dislocation+=Number(w.stress>=35)
 a.distress=shortage>0||a.cover<15?a.distress+1:0
 // Political coercion is contingent on an external crisis and repeated strain.
 let demand=false
 if(war&&c.policy===2&&!a.pact&&a.escalated!==war&&a.distress>=2&&
 rnd(22)<bound((f.bloc+f.pacific+shortage)/125,0,.9)){
 demand=true
 if(c.response===0){a.concessions++;note.push('Britain concedes market rights to remain neutral')}
 if(c.response===1){a.pact=y;note.push('Britain accepts an external finance pact')}
 if(c.response===2){a.escalated=war;a.forced=y;note.push('Britain abandons neutrality for Channel defence next year')}
 a.distress=0
 }
 const penalty=demand&&c.response===0?9:0
 const preparedness=(a.land-40)*.002+(oldTraining-50)*.001
 const trainingCost=c.school===1?.004:c.school===2?-.002:0
 const adjustment=(rate-4)/100+trainingCost+(network?.006:noCredit?.009:0)+(c.navy?.004:0)
 return {rate,share,credit,regional,shortage,penalty,adjustment,preparedness,demand,
 food:Math.round(a.food),materials:Math.round(a.materials),cover:Math.round(a.cover),
 aircraft:Math.round(a.aircraft),labs:Math.round(a.labs),training:Math.round(a.training)}
}
// Paired choices, made at the first or second outbreak, not a fixed 1939 switch.
export const independenceCases=[
 ['Continental in both',{policy:0,next:0,partners:0}],
 ['Neutral in first only',{policy:2,next:0,partners:0}],
 ['Neutral in second only',{policy:0,next:2,partners:0}],
 ['Isolate in second only',{policy:0,next:4,partners:0}],
 ['Neutral in both',{policy:2,next:2,partners:0}],
 ['Go it alone throughout',{policy:2,next:2,partners:2,diplomacy:2}]
]
export function independenceTrial(c,variant,count=100){
 const hist=Array(33).fill({policy:c})
 const totals={war:0,peace:0,shortSecond:0,coverSecond:0,short:0,credit:0,pressure:0,deaths:0,output:0,regional:0}
 for(let i=1;i<=count;i++){
 const {w,rows}=longReplay(hist,i,false,variant)
 const during=rows.filter(r=>r.war===2)
 totals.shortSecond+=during.some(r=>r.plan.shortage>0)
 totals.coverSecond+=during.some(r=>r.plan.cover===0)
 totals.war+=!!w.second;totals.peace+=!w.second
 totals.short+=w.plan.gaps>0;totals.credit+=w.plan.creditLow<=0
 totals.pressure+=!!(w.plan.concessions||w.plan.pact||w.plan.forced)
 totals.deaths+=(w.military+w.civilian)/count;totals.output+=w.civilOutput/count
 totals.regional+=!!w.plan.regional
 }
 return totals
}

export const longConfig=(seed=46,policy=0,navy=0)=>({...planningDefaults,era:2,seed,policy,navy,opening:0,theory:0,treaty:0,budget:0,diplomacy:0})
export const longValid=c=>c?.era===2&&planningValid(c)&&Number.isInteger(c.seed)&&c.seed>0&&c.seed<=999999&&['policy','navy','treaty','budget','diplomacy','opening','theory'].every(k=>[0,1,2].includes(c[k]))
export const longClean=c=>Object.fromEntries(Object.keys(longConfig()).map(k=>[k,c[k]??planningDefaults[k]]))
export function longStart(){
 return {plan:initialPlan(),foreign:foreignStart(),civilOutput:0,security:0,war:1,years:0,pressure:0,balance:0,armistice:0,treaty:'',second:0,end:0,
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
 const p=commitment(w,c),pt=planTerms(w,c)
 const y=1914+r,active=w.war>0,share=bound((y-1914)/24,0,1)
 const service=(w.aviation*share+w.ships*(1-share))*.10
 const access=bound(100-w.stress*.16-(active?[9,6,4][p]:0)-(w.foreign?.barriers??0)-(w.foreign?.pacific??0)*.10+service+pt.shipping,25,100)
 return {access:Math.round(access),freight:active?[109,112,106][p]:108,
 publicCost:Math.round(5+w.debt/(w.output*w.prices)*3+(active?[8,5,1][p]:0)),
 finance:4+pt.finance+Math.round(w.stress/20+(w.foreign?.burden??0)/18)}
}
export function longYear(w,chosen,y){
 const config={...planningDefaults,...chosen}
 const c={...config,policy:commitment(w,config)}
 if(config.next===4&&w.second&&y>=w.second){c.partners=2;c.diplomacy=2}
 const rnd=k=>weather(c.seed,y,k),war=w.war,p=c.policy,late=war===2
 const hit=y===1921?16:y>=1929&&y<=1932?[14,24,22,10][y-1929]:0
 const relief=c.budget===1,thrift=c.budget===2,aids=c.diplomacy===1,apart=c.diplomacy===2
 const shock=Math.round(hit*(.6+rnd(0)*.8))
 const access=longTerms(c,w,y-1914).access
 const note=[]
 // Optional commercial mandates in the exchange game, with a four-year term.
 if(!c.mandate&&(y-1914)%4===0&&w.coalition)delete w.coalition
 if(c.mandate&&((y-1914)%4===0||!w.coalition)){
  const confidence=Math.round(w.cohesion-w.stress*.55-Math.max(0,w.debt/(w.output*w.prices)-1)*7+12*(rnd(501)-.5))
  w.coalition={party:c.mandate,confidence,minority:confidence<52,year:y}
  note.push((confidence<52?'Minority cabinet':'Majority government')+' · '+(c.mandate===1?'Treasury':'Labour compact'))
 }
 const f=w.foreign??=foreignStart()
 const powers=foreignYear(w,c,y,rnd)
 const plan=planningYear(w,c,y,rnd,access,note)
 const a=w.plan
 if(powers.headline)note.push(powers.headline)
 if(hit)note.push('World demand shock +'+shock)
 if(w.armistice===y-1){
 const bloc=!!f.fall||w.balance< -1.25,draw=w.balance<1.25
 w.treaty=bloc?(f.bloc>=50?'German-led peace':'German commercial accord'):draw?'Compromise peace':['Reparations','Reconstruction pact','British withdrawal'][c.treaty]
 const leverage=bloc?.25:draw?.65:1
 w.resentment=(bloc?48:draw?30:53)+leverage*[0,-18,7][c.treaty]+Math.max(0,w.years-5)*3
 w.trust=bound(w.trust+leverage*[0,15,-12][c.treaty]-(bloc?12:0))
 note.push(w.treaty+' agreed')
 }
 w.stress=bound(w.stress*.8+plan.shortage*.13+f.barriers*.065+shock+(war?6:0)+(w.resentment>45?2:0)-(relief?3:0)+(thrift?2:0))
 w.trust=bound(w.trust+(aids?2.2:apart?-2.3:0)+(rnd(1)-.5)*7-(w.stress>40?2:0))
 w.aviation=.85*w.aviation+[6,13,2][c.navy]*a.aircraft/20
 w.ships=.85*w.ships+[8,2,13][c.navy]*a.marine/40
 let outbreakRisk=0
 if(!war&&w.armistice&&!w.second){
 w.resentment=bound(w.resentment+.09*w.stress-(aids?2.6:apart?0:1.1))
 w.radical=bound(.8*w.radical+.15*w.resentment+.16*w.stress-.08*w.trust+3+7*(rnd(2)-.5))
 const rebuilding=bound((y-w.armistice-6)/10,0,1)
 outbreakRisk=bound((w.radical-40)*.005+(50-w.trust)*.0016+powers.crisis,0,.66)*rebuilding
 if(y===1946)outbreakRisk=0
 if(rnd(3)<outbreakRisk){
 w.second=y+1;w.war=2;w.pressure=0;w.years=0
 note.push('Diplomacy collapses. A second European war begins in '+w.second)
 }
 }
 const fraction=y===1914?5/12:y===w.second?4/12:1
 const target=war?(late?[5150000,2090000,650000]:[4230000,1150000,410000])[p]:330000+Math.round(11500*f.burden)
 const initial=w.forces
 w.forces=Math.round(w.forces+(target-w.forces)*(war?.63:.65)*fraction)
 const exposure=(initial+w.forces)/2*fraction
 const intensity=.83+.34*rnd(4)
 const military=war?Math.round(exposure*intensity*bound(1-plan.preparedness,0.8,1.2)*(late?[.015,.009,.0006]:[.060,.015,.0005])[p]):0
 const civilian=war?Math.round((late?9800:405)*[1,.92,.045][p]*fraction*intensity*(1+(100-access)/100)*bound(1-(a.aircraft-20)*.003,0.8,1.1)):0
 w.military+=military;w.civilian+=civilian
 const oldGDP=w.output*w.prices
 w.prices*=war?1+(late?.054:.145)*fraction:1+(w.stress>26?-.021:.009)
 // Gross production includes public wartime output. It is not household welfare.
 const mobilisation=war?[.015,.004,-.003][p]*fraction:0
 w.output*=1+.021+(relief?.005:0)-.00035*w.stress-plan.shortage*.00065+(a.labs-20)*.00006+mobilisation+.0003*(access-94)-f.barriers*.00045
 const gdp=w.output*w.prices
 const interest=Math.round(w.debt*((war?.044:.036)+f.burden*.00012))
 const cost=war?Math.round((exposure*(late?620:540)/1e6+oldGDP*[.113,.078,.012][p]*fraction)*intensity):0
 // An external insurance programme competes with civilian uses of output.
 const party=w.coalition?.party
 const concession=w.coalition?.minority&&((party===1&&(relief||c.estimates===2))||(party===2&&thrift))
 const extra=Math.round(gdp*(plan.adjustment+(party===2?.009:party===1?-.005:0)+(concession?.012:0)))
 if(concession)note.push('Coalition concessions cost 1.2% of output')
 a.extra+=extra/w.prices
 const insurance=Math.round(gdp*f.burden*.00072)
 w.security=(w.security??0)+insurance/w.prices
 w.civilOutput=(w.civilOutput??0)+(gdp-cost-insurance-extra)/w.prices
 const aid=insurance+Math.round(gdp*((aids?.009:0)+(relief?.016:0)+(y===w.armistice+1&&c.treaty===1?.055:0)))
 // Rising debt service prompts additional taxation, capped at 9% of output.
 const levy=Math.round(gdp*bound((w.debt/gdp-2.5)*.08,0,.09))
 const available=levy-extra+Math.round((war?gdp*([.143,.108,.029][p]*fraction+.042):w.debt*.038+Math.min(gdp*.013,w.debt*.025))+gdp*((thrift?.016:0)-w.stress*.0004))
 const opening=w.debt,revenue=Math.min(available,opening+cost+interest+aid)
 w.debt=Math.max(0,opening+cost+interest+aid-revenue)
 w.spent+=cost/w.prices
 w.cohesion=bound(w.cohesion-plan.shortage*.15-levy/gdp*55+.055*(80-w.cohesion)-w.stress*.045-(military+civilian)/65000+(relief?1.7:thrift?-1:0))
 w.influence=bound(w.influence-plan.penalty-f.burden*.018+.04*(w.trust-w.influence)+(access-92)*.065+(aids?.85:apart?-.7:0)-(war&&p===2?1:0))
 if(party===2)w.cohesion=bound(w.cohesion+1)
 if(party===1)w.cohesion=bound(w.cohesion-.6)
 w.trade=access
 if(war){
 w.years++
 w.pressure+=(.74+rnd(5)*.55+[.09,.01,-.055][p]+(late?(powers.tilt*.35+(f.credit-32)/600):0))*fraction
 if(war===1)w.balance+=([.49,.11,0][p]+(p===0?plan.preparedness:0)+powers.align+(rnd(6)-.5)*1.25)*fraction
 if(w.pressure>=(late?5.65:4.25)||(war===1&&f.fall&&f.russiaOut)){
 if(war===1&&f.fall)w.balance=Math.min(-1.26,w.balance)
 if(late)w.end=y
 else w.armistice=y
 w.war=0
 note.push(late?'Second armistice':'Armistice. Peace conference follows')
 }
 }
 if(!note.length&&outbreakRisk>.05)note.push('Crisis averted · '+Math.round(outbreakRisk*100)+'% model risk')
 if(!note.length)note.push(war?'Mobilisation continues':w.second?'Post-war recovery':w.radical>45?'European tensions rising':'Diplomatic talks continue')
 return {plan,extra,activePolicy:p,powers,insurance,levy,y,war,military,civilian,interest,cost,aid,revenue,debt:w.debt,gdp:Math.round(gdp),opening,access,forces:w.forces,
 stress:Math.round(w.stress),trust:Math.round(w.trust),radical:Math.round(w.radical),risk:Math.round(outbreakRisk*100),note:note.join('. '),policy:longClean(config)}
}
export function longReplay(history,seed,standard=false,override={}){
 const w=longStart(),rows=[]
 for(let i=0;i<history.length;i++){
 const {opening=0,theory=0}=history[i].policy||{}
 const c={...(standard?{...longConfig(seed),opening,theory}:{...history[i].policy,seed}),...override}
 rows.push(longYear(w,c,1914+i))
 }
 return {w,rows}
}

// Vary only ONE mechanism at a time, with paired annual shocks across strategies.
// No ordering of British strategies is assumed in the aggregation.
export function powerTrial(history,override={},count=100){
 const tally={fall:0,bloc:0,war:0,less:0,debt:0,lives:0,both:0,score:0}
 for(let seed=1;seed<=count;seed++){
 const x=longReplay(history,seed,false,override).w
 const b=longReplay(history,seed,true,override).w
 tally.fall+=Number(!!x.foreign.fall)
 tally.bloc+=Number(x.foreign.bloc>=50)
 tally.war+=Number(!!x.second)
 tally.less+=Number(x.civilOutput<b.civilOutput)
 tally.debt+=Number(x.debt>b.debt)
 const saved=x.military+x.civilian<b.military+b.civilian
 tally.lives+=Number(saved)
 tally.both+=Number(saved&&x.civilOutput<b.civilOutput)
 tally.score+=(x.civilOutput-b.civilOutput)/count
 }
 return tally
}

// Keep the pre-expansion calibration tolerances separate from regression tests.
export function referenceAudit(){
 const {rows,w}=longReplay(Array(33).fill({}),46,true)
 return [['First armistice',w.armistice,1918,0],['Second war starts',w.second,1939,0],
 ['Second war ends',w.end,1945,0],['1919 debt (£m)',rows[5].debt,7400,370],
 ['Opening 1939 debt (£m)',rows[24].debt,7100,355],['1946 debt (£m)',w.debt,24700,1235],
 ['1946 debt / output (%)',w.debt*100/w.output/w.prices,252,10]].map(([name,model,record,tolerance])=>({name,model,record,tolerance,pass:Math.abs(model-record)<=tolerance}))
}

// Freight exchange. One market book shared by both firms. All prices in £000.
// Explicit quarter and seat also make a sealed multiplayer round replayable.
export function exchangeStart(c,seat){
 return {...seaStart(c),q:0,seat,city:cityStart(),projects:[],leases:[],cargoLog:[],quarterNet:0,blocked:0,won:0,refits:0}
}
export const voyageNo=s=>4*s.r+s.q
export function freightBoard(s){
 const j=voyageNo(s),seed=s.c.seed
 const crisis=s.r>=16&&s.r<=19,season=j%4
 const bonus=Math.floor(weather(seed,j,500)*12)
 return seaMarkets.map((a,m)=>{
  const wave=Math.floor((j+m%4)/4)
  const trend=weather(seed,wave,70+m)
  const rate=Math.max(5,Math.round(a[5]*(.84+.44*trend)+
   (bonus===m?11:0)+(season===m%4?3:0)-(crisis?6:0)+(s.r===7? -3:0)))
  const lots=(crisis?3:4)+Math.floor(weather(seed,wave,30+m)*4)
  const lease=s.leases[m]
  return {rate,lots,hot:m===bonus,lease:lease?.until>j?lease:null}
 })
}
export function loadBook(s){
 let space=s.ports.map(level=>level?level*3+1+(s.projects.includes(1)?2:0):0),loads=seaMarkets.map(()=>0)
 const queue=s.ships.map(({p,m,n})=>{
  const units=Math.min(space[p],n?5:3)
  space[p]-=units;loads[m]+=units
  return units
 })
 return {loads,queue,space}
}
// Split spare freight evenly after reserving three loads for the franchise.
// Rotate the odd load between seats to avoid a permanent first-player advantage.
export function freightShare(lots,mine,theirs,priority,first){
 const reserved=Math.min(3,priority>0?mine:priority<0?theirs:0)
 const rest=lots-reserved
 const ours=Math.floor((rest+Number(first))/2)+(priority>0?reserved:0)
 return Math.min(mine,Math.max(ours,lots-theirs))
}
export function exchangeCargo(s,other,board=freightBoard(s),theirs=loadBook(other).loads){
 const j=voyageNo(s),terms=longTerms(s.c,s.w,s.r)
 const {loads,queue,space}=loadBook(s)
 const shares=board.map(({lots,lease},m)=>freightShare(lots,loads[m],theirs[m],
  !lease?0:lease.seat===s.seat?1:-1,(j+m)%2===s.seat))
 const left=shares.slice(),mill=seaTowns.map(()=>4)
 let food=0,exports=0,missed=0,blocked=0
 const detail=s.ships.map(({p,m,n,built=0},i)=>{
  const units=Math.min(left[m],queue[i]);left[m]-=units
  const age=j-built
  const costs=Math.ceil((seaMarkets[m][4]*(n?16:10)+4)/4)+Math.floor(age/12)*3-(s.projects.includes(2)?2:0)-(s.projects.includes(5)?2:0)
  const gross=Math.round(units*board[m].rate*terms.freight*terms.access*(s.projects.includes(4)?1.12:1)/40000)+(seaFood(m)&&s.projects.includes(0)?units:0)
  let processed=0
  for(const t of s.mills)if(seaTowns[t][4]===seaMarkets[m][3]&&s.rail.some(l=>l.p===p&&l.t===t)){
   processed=Math.min(mill[t],units);mill[t]-=processed
  }
  const terminal=s.city?.ports.includes(m)?Math.round(units*6*terms.access/100):0
  const sales=terminal+Math.round(processed*((s.projects.includes(3)?10:6)+(s.w.coalition?.party===2?2:0))*terms.access/100)
  missed+=(n?5:3)-units
  if(seaFood(m))food+=units*terms.access/400
  exports+=processed*terms.access/400
  return {i,units,gross,sales,processed,costs,age,net:gross+sales-costs}
 })
 loads.forEach((n,m)=>blocked+=Math.min(n,board[m].lots)-shares[m])
 const overhead=(s.city?.bonds?Math.ceil(s.city.bonds*cityTerms(s).rate/400):0)+Math.ceil(((s.w.coalition?.party===2?s.ships.length*5:0)+terms.publicCost+s.loan*terms.finance/100+s.rail.length*2+
  s.mills.length*4+s.ports.reduce((a,b)=>a+b,0)*3)/4)
 return {net:detail.reduce((a,b)=>a+b.net,-overhead),detail,food,exports,overhead,terms,
  missed,blocked,shares,loads,berths:space,board,theirs}
}
export function exchangePlan(s,orders){
 if(!Array.isArray(orders)||orders.length>2||seaEnd(s))return null
 let v=structuredClone({...s,history:[],ledger:[],cargoLog:[]})
 let bid=false,action=false
 for(const o of orders){
  if(!o||!['ship','mill','port','rail','move','bank','repay','refit','bid','project','city'].includes(o.k))return null
  if(o.k==='bid'){
   if(bid)return null
   bid=true
  }else{
   if(action)return null
   action=true
  }
  if(!seaApply(v,o))return null
 }
 return v
}
export function settleExchange(firms,orders){
 const v=firms.map((s,i)=>exchangePlan({...s,city:s.city||cityStart()},orders[i]))
 if(!v[0]||!v[1]||voyageNo(v[0])!==voyageNo(v[1]))return null
 const j=voyageNo(v[0]),bids=orders.map(os=>os.find(o=>o.k==='bid'))
 const awards=[]
 for(let i=0;i<2;i++){
  const bid=bids[i],other=bids[1-i]
  if(!bid)continue
  const {m,n}=bid
  if(other?.m===m&&(other.n>n||other.n===n&&(j+m)%2!==i)){
   v[i].cash+=n
   continue
  }
  awards.push({m,n,seat:i})
  v[i].won++
  for(const f of v)f.leases[m]={seat:i,until:j+4}
 }
 const settled=v.map((s,i)=>{
  const old=firms[i],f=exchangeCargo(s,v[1-i])
  // Reprice the same ships, loads and concessions in a standard-policy Britain.
  const ref=s.reference??=old.r?longReplay(old.ledger,s.c.seed,true).w:longStart()
  const policy={...longConfig(s.c.seed),opening:s.c.opening,theory:s.c.theory}
  const baseline=exchangeCargo({...s,w:ref,c:policy},v[1-i])
  s.policyMargin=(s.policyMargin||0)+f.net-baseline.net
  const entry={j,delivered:f.shares.map(n=>n*f.terms.access/100),net:f.net,benchmark:baseline.net,blocked:f.blocked,awards,bids,orders:orders[i],
   loads:f.shares.reduce((a,b)=>a+b,0),lost:f.loads.map((n,m)=>Math.min(n,f.board[m].lots)-f.shares[m])}
  s.cargoLog=[...old.cargoLog,entry];s.history=[...old.history,orders[i]];s.ledger=old.ledger.slice()
  s.cash+=f.net;s.blocked+=f.blocked;s.food+=f.food;s.exports+=f.exports;s.total+=entry.loads;s.missed+=f.missed
  s.quarterNet+=f.net
  if(s.cash<0){const rescue=100-s.cash;s.cash=100;s.rescue+=2*rescue;entry.rescue=rescue}
  s.q=(s.q+1)%4
  if(s.q===0){
   longYear(ref,policy,1914+s.r)
   const year=longYear(s.w,s.c,1914+s.r)
   s.ledger.push({...year,net:s.quarterNet,missed:s.cargoLog.slice(-4).reduce((a,x)=>a+x.blocked,0),value:seaValue(s)})
   s.quarterNet=0;s.r++
  }
  return s
 })
 return closeBooks(settled,orders,j)
}
export function exchangeBot(s,other){
 // Neither the human's current orders nor the human's bid are available here.
 const j=voyageNo(s),board=freightBoard(s),theirs=loadBook(other).loads
 const base=exchangeCargo(s,other,board,theirs),remaining=132-j
 const horizon=Math.min(8,remaining),rand=k=>weather(s.c.seed,j,900+k)
 let pick,score=0
 const consider=(o,bonus=0)=>{
  let price=seaPrice(s,o)
  if(price===null||price>s.cash)return
  const trial={...s,projects:s.projects.slice(),ports:s.ports.slice(),ships:s.ships.map(a=>({...a})),mills:s.mills.slice(),rail:s.rail.slice()}
  seaApply(trial,o)
  const f=exchangeCargo(trial,other,board,theirs)
  const merit=(f.net-base.net)*horizon-price*(o.k==='move'?1:.42)+bonus
  if(merit>score){pick=o;score=merit}
 }
 for(let p=0;p<4;p++){
  if(base.berths.every(x=>x<3)&&remaining>5&&s.cash>100)consider({k:'port',p},55)
  if(!s.ports[p])continue
  if(base.berths[p]>=3)for(let m=0;m<12;m++)for(let n=0;n<=1;n++)
   consider({k:'ship',m,p,n},theirs[m]&&board[m].lots>=6?12:0)
  for(let t=0;t<4;t++)if(s.ships.some(a=>a.p===p&&seaMarkets[a.m][3]===seaTowns[t][4])){
   if(s.rail.some(l=>l.p===p&&l.t===t))consider({k:'mill',t})
   else if(remaining>8)consider({k:'rail',t,p},50)
  }
 }
 base.detail.forEach(({i,net,age})=>{
  if(age>=12)consider({k:'refit',n:i},Math.min(remaining,8)*Math.floor(age/12))
  if(net<2)for(let m=0;m<12;m++)consider({k:'move',n:i,m,p:s.ships[i].p},-25)
 })
 for(let t=0;t<shippingProjects.length;t++){
  const price=seaPrice(s,{k:'project',t})
  if(price&&s.cash>price+80&&remaining>10)consider({k:'project',t},price*.42+(t===1?40:10))
 }
 if(!pick&&s.cash<80&&s.loan<200&&remaining>12)pick={k:'bank'}
 if(!pick&&s.cash>260&&s.loan)pick={k:'repay'}
 pick=cityBot(s,other)||pick
 const orders=pick?[pick]:[],v=exchangePlan(s,orders)
 const loads=loadBook(v).loads
 let best=0,bid
 board.forEach(({lots,lease,rate},m)=>{
  if(!loads[m]||lease)return
  const tight=loads[m]+theirs[m]>lots
  const n=tight?(rate>=34&&lots<=5&&rand(m)>.72?36:rate>30&&rand(m)>.5?24:12):6
  const value=(tight?rate:theirs[m]?8:0)+rand(m)*3
  if(value>best&&v.cash>=n&&remaining>1&&(tight||theirs[m]&&rand(m+22)<.25)){best=value;bid={k:'bid',n,m}}
 })
 if(bid&&!s.city?.control)orders.push(bid)
 return orders
}

export const shippingProjects=[
 [1916,'Cold stores',220,'Food earns £1k more per load each sailing.'],
 [1921,'Electric cranes',370,'Two additional berths at each developed port.'],
 [1927,'Diesel programme',640,'Cut each ship’s quarterly bills by £2k.'],
 [1933,'Standard cargo boxes',850,'Each processed load earns £4k more.'],
 [1938,'Overseas agencies',980,'Raise receipts on every cargo by 12%.'],
 [1925,'Clyde shipyard',720,'Own the yard. Reduce quarterly operating costs by £2k per ship.']
]

// Standing order never displaces a manual order or ties up the last £100k.
export function standingRefit(s,orders){
 if(s.q==null||orders.some(o=>o.k!=='bid')||s.cash-(orders[0]?.n||0)<132)return null
 const age=s.ships.map(a=>voyageNo(s)-a.built)
 const oldest=Math.max(0,...age)
 if(oldest<12||Math.floor(oldest/12)*3*(132-voyageNo(s))<=32)return null
 return {k:'refit',n:age.indexOf(oldest)}
}

// City of London. A block is ten percentage points of the other company.
// Each closing price is based on stand-alone assets and observed earnings.
// Cross-holdings are excluded from the quote to avoid circular valuations.
export const cityNames=['Buy 10%','Sell 10%','Offer for all remaining shares','Place shares with trustees','Issue equity','Issue bonds','Redeem bonds','Build overseas terminal','High dividend','Retain earnings']
export const cityStart=()=>({stake:0,incoming:0,quote:340,target:340,blocked:0,freeze:0,
 issues:0,trusts:0,bonds:0,paid:0,income:0,bill:0,offer:null,control:0,ports:[],events:[],payout:40})
export const cityDate=j=>(1914+Math.floor(j/4))+' Q'+(1+j%4)
export function cityTerms(s){
 const a=s.city,j=voyageNo(s),pt=planTerms(s.w,s.c),terms=longTerms(s.c,s.w,s.r)
 const crisis=s.r>=15&&s.r<=19
 const credit=pt.noCredit?.12:pt.network?.28:.42
 const rate=terms.finance+2+(crisis?4:0)+(s.w.war?2:0)
 const limit=Math.floor(a.quote*credit*(crisis?.55:1)*terms.access/100/100)*100
 const block=Math.ceil(a.target*(.10+a.stake*.0003))
 const tender=Math.ceil(a.target*(100-a.stake)*1.20/100)
 const placement=Math.ceil(.04*a.quote)
 return {j,rate,limit,block,tender,placement,access:terms.access,credit:pt.noCredit?'Self-financed':pt.network?'Dominion credit':'International credit',crisis}
}
export function cityPrice(s,t,m){
 const a=s.city
 if(!a||!Number.isInteger(t))return null
 const {j,limit,block,tender,placement}=cityTerms(s)
 if(t===7&&Number.isInteger(m)&&seaMarkets[m]&&s.ships.some(x=>x.m===m)&&!a.ports.includes(m))return 180+seaMarkets[m][4]*20
 if(j<24)return null
 if(t===5&&a.bonds+100<=limit&&a.control>=0)return -Math.min(500,limit-a.bonds)
 if(t===6&&a.bonds)return Math.min(500,a.bonds)
 if(a.control===1&&[8,9].includes(t)&&a.payout!==(t===8?65:20))return 0
 if(a.control)return null
 if(t===3&&a.incoming>=20&&a.trusts<2&&j>=a.blocked)return placement
 if(a.offer)return null
 if(t===0&&a.stake<40&&j>=a.freeze&&j<130)return block
 if(t===1&&a.stake)return -Math.floor(a.target*.09)
 if(t===2&&a.stake>=30&&j>=a.freeze&&j<130)return tender
 if(t===4&&a.issues<2&&j<120)return -Math.floor(a.quote*.10)
 return null
}
function cityQuote(s){
 const profits=s.cargoLog.slice(-4).reduce((n,e)=>n+e.net,0)
 const assets=s.cash-s.loan-s.rescue-s.city.bonds+s.cost*.7+(s.city.offer?.by===s.seat?s.city.offer.price:0)
 return Math.max(200,Math.round(assets+Math.max(-.25*assets,profits*.8)))
}
function closeBooks(pair,orders,j){
 const a=pair.map(s=>s.city),old=a[0].offer
 const ops=orders.map(row=>row.find(o=>o.k==='city'))
 const owners=pair.map((_,i)=>i)
 const event=(i,text)=>{for(const c of a)c.events.push({j,i,text})}
 for(const i of owners){
  const s=pair[i],c=a[i],o=ops[i]
  if(!o)continue
  const {t,m}=o,price=c.bill
  if(t===0)c.stake+=10
  if(t===1)c.stake-=10
  if(t===4)c.issues++
  if(t===5||t===6)c.bonds-=price
  if(t===7){c.ports.push(m);s.cost+=price}
  if(t===8||t===9)c.payout=t===8?65:20
  if(t!==2&&t!==3)event(i,[c.stake+'% held',c.stake+'% held','','','Equity issued','Bonds issued','Debt repaid',seaMarkets[m]?.[0]+' terminal opened','Dividend 65%','Dividend 20%'][t]+' · £'+Math.abs(price)+'k')
 }
 // A simultaneous trustees' placement has precedence over a tender.
 for(const i of owners)if(ops[i]?.t===3){
  const c=a[i],b=a[1-i]
  c.trusts++;c.blocked=j+9
  if(b.stake){b.stake-=10;pair[1-i].cash+=Math.floor(c.quote*.1)}
  event(i,'Trustees took 10% · bids barred for 8 quarters')
 }
 for(const i of owners)a[i].freeze=a[1-i].blocked
 let offer=old
 if(old&&a[old.by].freeze>j){
  pair[old.by].cash+=old.price
  event(old.by,'Offer defeated · escrow returned')
  offer=null
 }else if(old&&j>=old.due){
  const i=old.by
  a[i].stake=100;a[1-i].stake=0
  a[i].control=1;a[1-i].control=-1
  a[i].closed=a[1-i].closed={...old,j}
  event(i,'Acquired 100% · £'+old.price+'k released')
  offer=null
 }else if(!old){
  const tenders=owners.filter(i=>ops[i]?.t===2)
  for(const i of tenders){
   if(a[i].freeze>j||tenders.length===2){
    pair[i].cash+=a[i].bill
    event(i,'Offer cancelled · '+(tenders.length===2?'cross bids':'trustees intervened'))
   }else{
    offer={by:i,price:a[i].bill,due:j+2}
    event(i,'Cash bid · decision '+cityDate(j+2))
   }
  }
 }
 for(const i of owners){
  const c=a[i],other=a[1-i]
  c.offer=offer;c.incoming=other.stake
  const entry=pair[i].cargoLog.at(-1)
  // Only a subsidiary pays out, preserving a working capital buffer.
  if(c.control===-1){
   const dividend=Math.max(0,Math.min(pair[i].cash-150,Math.floor(entry.net*other.payout/100)))
   pair[i].cash-=dividend;pair[1-i].cash+=dividend
   other.income+=dividend;c.paid+=dividend
   entry.dividend=dividend
  }
 }
 auditCharter(pair,j,event)
 for(const s of pair)s.city.quote=cityQuote(s)
 for(const i of owners){
  a[i].target=a[1-i].quote
  if(!pair[i].q)pair[i].ledger.at(-1).value=seaValue(pair[i])
 }
 return pair
}
export function cityBot(s,other){
 const a=s.city
 if(!a)return null
 const {j,rate,limit,tender}=cityTerms(s)
 const order=(t,m)=>{const price=cityPrice(s,t,m);return price!==null&&price<=s.cash?{k:'city',t,...(m==null?{}:{m})}:null}
 if(a.offer?.by===other.seat&&a.offer.due===j)return order(3)
 if(a.offer||j<24)return null
 if(a.bonds&&s.cash>850&&(a.control||rate>=13||j>=122))return order(6)
 if(a.control===1&&a.charter&&s.cash>=9){
  const c=a.charter,remaining=c.due-j+1
  const flow=serviceRoutes[c.route][1].reduce((n,m)=>n+Math.min(freightBoard(s)[m].lots,loadBook(s).loads[m]+loadBook(other).loads[m]),0)
   const own=serviceRoutes[c.route][1].reduce((n,m)=>n+loadBook(s).loads[m],0)
  if(flow*remaining*.94+c.delivered<c.target||own*remaining*.9+(c.lead||0)<(c.minimum||0)){
   const action=charterPlan(s)
   if(action)return action
  }
 }
 if(a.control===1&&a.bonds&&a.payout!==65)return order(8)
 if(a.control||s.ships.length<3)return null
 if(a.stake>=30&&a.freeze<=j){
  if(s.cash>=tender+80)return order(2)
  if(rate<13&&s.cash+limit-a.bonds>=tender+80&&j<129)return order(5)
 }
 if(j>=28&&j%5===s.seat&&s.cash>cityTerms(s).block+150&&a.stake<40)return order(0)
 if(j%9===4&&s.cash>600){
  const top=s.ships.find(ship=>!a.ports.includes(ship.m)&&seaMarkets[ship.m][4]>=5)
  if(top)return order(7,top.m)
 }
 return null
}

// Fictional public service clauses in the merger charter. A missed term gives
// the operator an eight-quarter recovery period before a compulsory flotation.
export const serviceRoutes=[
 ['Atlantic provisions',[0,1]],['Indian Ocean trade',[4,5]],['Pacific supply',[8,9]],
 ['West African and Cape trade',[2,3]],['Asian manufactures',[6,7]],['Eastern provisions',[10,11]]
]
export function nextCharter(s,j,prior){
 const war=s.w.war!==0,stress=s.w.trade<85
 let route=Math.floor(weather(s.c.seed,j,621)*6)
 if(stress||war)route=[0,2,5][route%3]
 if(route===prior?.route)route=(route+1)%6
 const term=Math.min(8,131-j)
 if(!term)return null
 const target=term*(war?5:4)
 return {route,term,target,lead:0,minimum:term*(war?2.5:2),delivered:0,due:j+term,warning:prior?.warning||false,
  met:prior?.met||0,reason:war?'Wartime priority':stress?'Restricted trade':'Peacetime contract'}
}
export function charterPlan(s){
 const c=s.city?.charter
 if(!c)return null
 const routes=serviceRoutes[c.route][1],loads=loadBook(s).loads
 const board=freightBoard(s)
 const m=routes.slice().sort((x,y)=>(board[y].lots-loads[y])-(board[x].lots-loads[x]))[0]
 const sources=s.ships.map((a,index)=>({...a,index})).filter(a=>!routes.includes(a.m))
 sources.sort((a,b)=>(s.city.ports.includes(a.m)-s.city.ports.includes(b.m))||loads[b.m]-loads[a.m])
 const boat=sources[0]
 if(!boat)return null
 return {k:'move',m,p:boat.p,n:boat.index}
}
function auditCharter(pair,j,event){
 const parent=pair.find(s=>s.city.control===1)
 if(!parent)return
 const child=pair[1-parent.seat],a=parent.city,b=child.city
 if(!a.charter){
  a.charter=b.charter=nextCharter(parent,j)
  return
 }
 const c=a.charter,ports=serviceRoutes[c.route][1]
 const units=pair.reduce((n,f)=>n+ports.reduce((v,m)=>v+f.cargoLog.at(-1).delivered[m],0),0)
 c.delivered=Math.round((c.delivered+units)*100)/100
 const own=ports.reduce((v,m)=>v+parent.cargoLog.at(-1).delivered[m],0)
 c.lead=Math.round(((c.lead||0)+own)*100)/100
 c.latest=units
 b.charter=c
 if(j!==c.due)return
 const pass=c.delivered>=c.target&&c.lead>=(c.minimum||0)
 event(parent.seat,serviceRoutes[c.route][0]+(pass?' fulfilled':' short')+' · '+Math.floor(c.delivered)+'/'+c.target+' · parent '+Math.floor(c.lead)+'/'+(c.minimum||0))
 if(!pass&&c.warning){
  const proceeds=Math.floor(b.quote*.65)
  parent.cash+=proceeds
  for(const x of [a,b]){
   x.control=x.stake=x.incoming=0
   x.charter=null;x.closed=null;x.blocked=x.freeze=j+5
  }
  event(parent.seat,'Forced flotation · £'+proceeds+'k received')
  return
 }
 c.warning=!pass
 c.met+=Number(pass)
 a.charter=b.charter=nextCharter(parent,j,c)
}
