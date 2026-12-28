const warChoices=[...seaPolicies,'Follow first policy','Neutral · disengage & self-finance']
const paceNames=['Express · fewer reviews','Standard','Cabinet · shorter classic advances','Paired campaigns']
const targets=[60,90,120,120]
const agenda={
 1914:['The continental commitment','Will Britain send an army, enter the war at sea, or declare neutrality? Consider whether France can survive without British backing.','policy'],
 1917:['Who owns aviation?','Preserve existing institutions, invest in research and technical colleges, or expand aircraft factories. A production drive can leave later designs starved of research.','air'],
 1920:['The peace dividend','Cut annual estimates to 2% of output, maintain 4%, or expand to 7%. Lower spending releases resources today. Industrial capacity takes years to recover.','estimates'],
 1924:['What survives demobilisation?','Keep a professional core, retain the wartime training schools or disperse staff to imperial duties. Training capacity decays when instructors leave.','school'],
 1929:['The credit squeeze','Seek outside credit, negotiate Dominion contracts or fund essential imports from British reserves. Commercial partners can remain indispensable to a neutral country.','partners'],
 1931:['Mass unemployment','Fund relief, keep the existing programme or retrench. The choice affects the Treasury, households and political stress.','budget'],
 1935:['What will Britain pay to preserve the peace?','Consider European guarantees, conventional diplomacy or disengagement. Commitments cost money. Other capitals respond to your position.','diplomacy'],
 1937:['Aviation and the fleet','Review the allocation between the services and the direction of naval investment. The annual industrial base reflects earlier Cabinet decisions.','navy'],
 1939:['The European guarantee','Review the commitment for a second war. This is a policy review, not a scripted declaration of war. If a conflict has already begun, changes apply from now.','next'],
 1941:['The price of independence','If credit dries up, will Britain concede commercial rights, seek a funding pact or abandon neutrality? Check your reserves first.','response']
}
function budgetBar(c){
 const air=100-c.army-c.fleet,rate=spendingRates[c.estimates]
 return `<div class="allocation">${[c.fleet,c.army,air].map((v,i)=>`<span style="width:${v}%"></span>`).join('')}</div><div class="flex"><b>Navy ${c.fleet}%</b><b>Army ${c.army}%</b><b>Air ${air}%</b></div><small>Annual estimates · ${rate}% of national output</small>`
}
function planningFields(c){
 const shares=Array.from({length:15},(_,i)=>(10+5*i)+'%')
 return `<div class="plan">
 ${field('estimates','Annual defence estimates',['Economy · 2%','Maintain · 4%','Expand · 7%'],c.estimates)}
 <div id="allocation">${budgetBar(c)}</div>
 <div class="cols">${field('fleet','Royal Navy',shares,(c.fleet-10)/5)}${field('army','Army',shares,(c.army-10)/5)}</div>
 <p>Aviation gets the remainder, at least 5%. Increasing one service reduces the other if necessary. War expenditure is additional.</p>
 <div class="cols">${field('school','Army organisation',['Professional core','Keep joint training schools','Imperial garrisons'],c.school)}
 ${field('air','Aircraft industry',['Balanced development','Research & colleges','Factory expansion'],c.air)}
 ${field('partners','Imports and finance',['International credit','Dominion contracts','Self-finance imports'],c.partners)}
 ${field('response','If neutrality is challenged',['Concede market rights','Accept finance pact','Enter for Channel defence'],c.response)}</div></div>`
}
function readiness(w){
 const a=w.plan||initialPlan()
 return `<div class="stocks">${[['Shipyards',a.marine],['Army capacity',a.land],['Training',a.training],['Research',a.labs],['Aircraft industry',a.aircraft],['Import reserves',a.cover]].map(([name,v])=>`<div>${name} <b>${num(v)}</b><meter min="0" max="100" value="${v}"></meter></div>`).join('')}</div>`
}
function briefing(s){
 const w=s.w,y=1914+s.r
 if(s.q!=null&&(y-1914)%4===0&&!agenda[y]&&w.armistice+1!==y&&w.second!==y)return ['The Commons votes','Choose a commercial programme for the next four years. A stressed electorate can leave you dependent on coalition partners.']
 if(w.second===y)return ['A second war begins','Reconsider your second-war policy now. Neutrality can preserve trading links. Full isolation cuts access to external finance as well.']
 if(w.armistice+1===y)return ['What sort of peace?','Reconstruction costs 5.5% of output. Under a German peace the British proposal carries less weight.']
 return agenda[y]||[longStage(w),'Review the budget before the next annual settlement.']
}
function independence(){
 const s=state.me,w=s.w,a=w.plan||initialPlan(),c={...longConfig(s.c.seed),...s.c}
 const trials=independenceCases.map(([name,variant])=>{
 const v=independenceTrial(c,{diplomacy:0,...variant})
 return `<tr><td>${name}</td><td>${v.war}</td><td>${v.shortSecond}</td><td>${v.short}</td><td>${v.credit}</td><td>${v.pressure}</td><td>${v.regional}</td></tr>`
 }).join('')
 const last=s.ledger.at(-1)
 modal(`<small>Board of Trade · ${s.r?1913+s.r:'August 1914'}</small><h2>Can Britain go it alone?</h2>
 <p>Food and industrial inputs depend on imports and the ability to pay for them. Staying out of a war does not require refusing credit. Self-finance still permits foreign trade.</p>
 ${readiness(w)}
 ${row('Food / industrial supply',num(a.food)+' / '+num(a.materials))}${row('Years below supply threshold',a.gaps)}${row('Lowest reserve index',num(a.creditLow))}${row('Commercial concessions',a.concessions)}${row('External pact / entry decision',(a.pact||'None')+' / '+(a.forced||'None'))}
 ${row('Net programme change · 1914 £',pounds(a.extra))}${row('Pacific trade crisis',a.regional||'None yet')}
 <p>${last?.plan?'Last year’s reserve inflow from partners was '+last.plan.credit.toFixed(1)+' points. ':''}Supply below 80 in either category counts as a shortage. These are game indices, not observed quantities.</p>
 <h3>Six strategies under identical shocks</h3>
 <p>Each row runs 100 full campaigns. The policies below replace your commitments, financing and diplomacy. Other settings stay at their current values from 1914. These runs are separate from your save.</p>
 <div class="scroll"><table class="experiments"><tr><th>Strategy</th><th>War II</th><th>Short in II</th><th>Short ever</th><th>Empty reserves</th><th>Coercion</th><th>Pacific crisis</th></tr>${trials}</table></div>
 <p>Read “Short in II” out of the campaigns that actually had a second European war. Other columns count campaigns out of 100. Isolation adds diplomatic disengagement and self-finance. In the second-only case they begin at the outbreak and continue through 1946 unless a pact restores credit.</p>
 <details><summary>What can these numbers establish?</summary><p>They show how assumptions interact. Only Britain’s policy changes. The first European war starts in every campaign. The world slump is imposed. Pacific commercial tensions can emerge without another European war. No result represents the prevention of dictatorship, genocide, revolution or other global disasters. Those outcomes require separate evidence and models.</p>
 <p>After two consecutive strained years a neutral government can face a demand. A concession costs influence and access. A pact restores access to credit. Refusal changes the next wartime year to Channel defence. A pact lasts for the campaign. Coercion is counted once per affected campaign.</p>
 <p>The 4% base is included in the original primary balance. Only changes enter the ledger. Training schools cost 0.4% of annual output above the core, dispersed garrisons save 0.2%, a naval reprioritisation costs 0.4%, Dominion contracts 0.6% and self-finance 0.9%. Costs are game assumptions. The industrial indices depreciate and research reaches factories with a lag.</p></details>
 <details><summary>Historical background</summary><p><a href="https://www.rafmuseum.org.uk/london/exhibition-items/report-by-general-smuts/">Smuts and air organisation</a> · <a href="https://api.parliament.uk/historic-hansard/commons/1939/mar/31/european-situation-1">March 1939 guarantee</a> · <a href="https://www.historians.org/resource/how-did-the-idea-of-lend-lease-get-started-and-why/">External finance</a> · <a href="https://encyclopedia.ushmm.org/content/en/article/the-nazi-rise-to-power">The rise of Nazism</a></p></details>
 ${btn('journal','National accounts')} ${btn('powers','Foreign Office')}`)
 book.scrollTop=0
}
let startedClock=false,activeTime=0,pausedClock=false,lastTick=0,lastAction=0,clockSave=''
function tick(){
 if(!startedClock)return
 const now=Date.now(),gap=now-lastTick
 const waiting=state.id&&(!state.rival||state.own)
 const inactive=document.hidden||now-lastAction>120000
 if(!waiting&&!inactive&&!pausedClock&&gap>0&&gap<5000&&!ended())activeTime+=gap
 lastTick=now
 const face=$('timeFace')
 if(face)face.textContent=`${Math.floor(activeTime/60000)}:${String(Math.floor(activeTime/1000)%60).padStart(2,'0')}${ended()?' · final':waiting?' · waiting':pausedClock||inactive?' · paused':''}`
 localStorage[clockSave]=String(activeTime)
}
function beginClock(fresh=false){
 if(!state.me.w)return
 clockSave='pax.time.'+(state.id||'solo')
 activeTime=fresh?0:Number(localStorage[clockSave]||0)
 lastTick=lastAction=Date.now();startedClock=true;pausedClock=false;tick()
}
function timePanel(){
 const pace=state.me.c.pace??1
 book.scrollTop=0
 modal(`<small>Campaign clock</small><h2>${paceNames[pace]}</h2><p>${Math.floor(activeTime/60000)} minutes of active play · ${state.me.r} of 33 years settled.</p>
 <p>Each year closes after four sailings in Freight Exchange or a single turn in Classic. Paired campaigns let you replay the same shocks.</p>
 <p>No deadline. Time pauses while waiting for your opponent, when this tab is hidden and after two minutes without interaction. Time is personal to this browser. No timing data is sent to a server.</p>
 ${btn('pauseClock',pausedClock?'Resume clock':'Pause clock','go')}`)
}
function reviewDue(s){
 return !!s.w&&((s.q!=null&&s.r%4===0)||s.w.second===1914+s.r||s.w.armistice===1913+s.r||
 ((s.c.pace??1)>0&&!!agenda[1914+s.r])||s.ledger.at(-1)?.plan?.demand)
}
function afterYear(){
 const s=state.me
 if(!s.w)return
 tick()
 if(ended())return longReport()
 if(s.w.foreign?.fall===1913+s.r)return foreignOffice()
 if(reviewDue(s))cabinet()
}
function sessionReport(s){
 const pace=s.c.pace??1
 const minutes=Math.floor(activeTime/60000)
 const target=targets[pace]
 const old=state.firstLeg
 let html=row('Active time · this browser',minutes+' min '+Math.floor(activeTime/1000%60)+' sec')
 if(!ended()||pace!==3)return html
 if(state.id)return html+'<p>For a second game, create another room with the same reference sequence and reverse your policies.</p>'
 if(!old)return html+btn('returnLeg','Play the return game · same world','go')+'<p>Start again in 1914 under the same shocks. Your first result is retained for comparison. You can change policies in Cabinet before trading.</p>'
 return html+'<h3>Two campaigns · '+(minutes+old.minutes)+' active minutes</h3><table><tr><th>Through 1946</th><th>First</th><th>Return</th></tr>'+[
 ['Second war',old.second||'None',s.w.second||'None'],
 ['British deaths',num(old.deaths),num(s.w.military+s.w.civilian)],
 ['Debt',pounds(old.debt),pounds(s.w.debt)],
 ['Shortage years',old.gaps,s.w.plan.gaps],
 ['Company value',money(old.value),money(seaValue(s))]
 ].map(x=>'<tr>'+x.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
}
function returnLeg(){
 const s=state.me,w=s.w
 if(!ended()||state.id||state.firstLeg||s.c.pace!==3)return
 const start=fresh({...s.ledger[0].policy},s.q!=null)
 start.firstLeg={minutes:Math.floor(activeTime/60000),second:w.second,deaths:w.military+w.civilian,debt:w.debt,gaps:w.plan.gaps,value:seaValue(s)}
 localStorage[save]=JSON.stringify(start)
 reset(start,true);cabinet()
}
