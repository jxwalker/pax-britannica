export const cities=['London','Paris'],countries=['Britain','France']
export const policies=[['Armed neutrality','Maritime commitment','Continental commitment'],['Cooperation','Independent credit','Seek mediation']]
export const details=[['Gain 1 confidence. Pledge at most 1 during wartime refinancing.','Pay 1. Gain 1 settlement if Paris chooses cooperation.','Pay 2. Gain 1 settlement and give Paris 1 confidence.'],['Pay 1. Gain 1 influence if Britain commits.','Gain 1 credit. Lose 1 settlement if Britain stays neutral.','Lose 1 confidence. Gain 1 settlement if talks open next round.']]
export const goals=[[['Treasury','Keep at least 3 credits'],['Broker','Lead 3 successful appeals']],[['Settlement','Finish at 7 or more settlement'],['Credit','Keep 2 credits and pass 4 appeals']]]
export const cases=[
['3 August 1914','The Cabinet divides','Germany has demanded passage through Belgium. The French fleet is concentrated in the Mediterranean. As Westminster debates intervention, the banks want a joint guarantee. Who will steady the markets?',2],
['September 1914','The cost of crossing','Underwriters have raised their premiums. Traders on both sides of the Channel are withholding cargo. Paris and London must decide how much risk the public purse should carry.',3],
['Winter 1914','A winter appeal','Relief committees report families arriving with little more than the clothes they wear. An international fund needs both governments behind it before the first frost.',2],
['Spring 1915','A debt falls due','The first emergency loans are maturing. Bankers demand a new guarantee. A government that promised to stay out may find its room for manoeuvre rather limited.',3,'The conversion loan','Peace has come, but the bills remain. The banks will turn the emergency loans into long-term bonds if both Treasuries underwrite the conversion.'],
['Autumn 1915','A neutral table','An intermediary offers to convene peace talks. A modest subscription could bring the parties together. Which Cabinet will be seen to have taken the initiative?',1,'A disputed clause','The settlement left competing claims on the same customs revenue. A joint commission could prevent the dispute spilling into the ports.'],
['Spring 1916','The final guarantee','A settlement is within reach. The delegates want firm financial guarantees before signing. This is the last appeal. Leave enough in the Treasury to answer to Parliament.',3,'The rebuilding fund','The delegates return to settle the cost of rebuilding. What will you promise abroad, and how much will you keep for the electorate at home?']]
export function start(){return {r:0,s:5,mod:0,peace:false,passed:0,log:[],p:[9,8].map((cash,i)=>({cash,trust:6+i,power:0,leads:0,used:false,goal:0,stance:i?0:1}))}}
export const demand=g=>cases[g.r][3]+g.mod
export function met(g,i){let p=g.p[i];return i?p.goal?p.cash>=2&&g.passed>=4:g.s>=7:p.goal?p.leads>=3:p.cash>=3}
export function score(g,i){let p=g.p[i];return p.cash+p.trust+p.power+(met(g,i)?3:0)}
export function choices(g,i){
 let p=g.p[i],list=[]
 for(let stance of g.r?[p.stance]:[0,1,2]){
 let c=p.cash+(g.r?0:i?[-1,1,0][stance]:-stance)
 for(let reserve of p.used||p.trust<3?[false]:[false,true])
 for(let n=0;n<=Math.min(c+2*Number(reserve),!i&&!stance&&g.r===3&&!g.peace?1:2);n++)list.push({stance,reserve,n})
 }return list
}
export function resolve(g,orders,signals){
 let x=structuredClone(g),target=demand(g),pass=orders[0].n+orders[1].n>=target
 let [a,b]=orders.map(o=>o.stance),[u,v]=x.p
 if(!g.r){u.cash-=a;v.cash+=[-1,1,0][b];if(!a)u.trust++;if(a===2){v.trust++;x.s++}if(!b&&a){v.power++;if(a===1)x.s++}if(!a&&b===1)x.s--;if(b===2)v.trust--}
 x.s=Math.max(0,Math.min(10,x.s+(pass?1:-2)));if(pass)x.passed++
 x.p.forEach((p,i)=>{let {n,stance,reserve}=orders[i];p.stance=stance
 if(reserve){p.cash+=2;p.trust-=2;p.used=true}
 p.cash-=n;if(n<signals[i])p.trust--
 if(pass){p.power+=n;if(n>orders[1-i].n){p.power++;p.leads++}}else p.trust--
 p.trust=Math.max(0,Math.min(10,p.trust))})
 x.r++;if(x.s>=8&&x.r>=3)x.peace=true
 x.mod=x.peace||x.r===6?0:!pass&&u.cash+v.cash<cases.slice(x.r).reduce((s,t)=>s+t[3],0)?1:x.s>=6&&orders.every(o=>o.n>0)?-1:0
 if(x.r===1&&b===2&&x.mod===-1)x.s=Math.min(10,x.s+1)
 if(!x.s||(!u.trust&&!v.trust))x.end='Joint defeat'
 else if(!u.trust||!v.trust)x.end=cities[u.trust?0:1]+' wins'
 else if(x.r===6){let d=score(x,0)-score(x,1);x.end=d?cities[d>0?0:1]+' wins':x.s>=7?'Shared victory':'Draw'}
 x.log.push({target,pass,orders,signals,s:x.s,peace:g.peace,points:[score(x,0),score(x,1)],stats:x.p.map(p=>[p.cash,p.power,p.trust])})
 return x
}
export function robot(g,i,kind,signal){
 let options=choices(g,i),others=choices(g,1-i).filter(o=>!o.reserve),n=signal??Math.ceil(demand(g)/2)
 let best=-Infinity,move=options[0]
 for(let a of options){let total=0,w=0
 for(let b of others){let weight=b.n===n?5:1;let x=resolve(g,i?[b,a]:[a,b],[null,null])
 let val=x.end?(x.end===cities[i]+' wins'?50:x.end==='Joint defeat'?-70:x.end.includes('wins')?-50:0):score(x,i)-score(x,1-i)+(x.log.at(-1).pass?[6,2,0.8][kind]:0)+Math.min(4,x.s)+Math.min(x.p[i].cash,6-g.r)*[.25,1,.1][kind]+(kind===2?x.p[i].leads*.65:0)-(a.reserve?1:0)
 total+=weight*val;w+=weight}
 if(total/w>best){best=total/w;move=a}}
 return move
}
