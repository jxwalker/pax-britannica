const pounds=n=>'£'+num(n)+'m'
function longStage(w){
 return w.war===1?'Great War':w.war===2?'Second war · '+w.second:w.second?'Recovery':w.treaty||'Peace conference'
}
function cabinetFields(c,peace){
 return `<div class="cols">${field('policy','If Europe is at war',seaPolicies,c.policy)}${field('navy','Naval spending',seaCapital,c.navy)}${field('budget','Domestic budget',['Balanced programme','Employment & relief','Retrenchment'],c.budget)}${field('diplomacy','European diplomacy',['Conventional diplomacy','Collective guarantees','Disengagement'],c.diplomacy)}</div>${peace?field('treaty','Peace conference · decide this year',['Press for reparations','Fund reconstruction','Walk away'],c.treaty):''}`
}
function longSetup(c=longConfig()){
 trial=c
 modal(`<small>Merchant Lines · The long campaign</small><h2>${join?'Join a friend':'Britain, 1914–1946'}</h2>
 <p>War has begun in Europe. You have £340k, a berth at Liverpool and 33 annual decisions. Can you build a trading empire and keep Britain prosperous through the peace?</p>
 ${cabinetFields(c,false)}
 ${field('scenario','World events',['Reference sequence','New sequence'],Number(c.seed!==46),!!join)}
 <p>Reference events reproduce the two war dates under the standard policy. You can change history. A fresh sequence changes economic shocks and political crises for both players.</p>
 <div class="flex">${join?btn('join','Join match','go'):btn('solo','Begin in August 1914','go')+btn('create','Play a friend','ink')}</div>
 <p>Cabinet decisions carry forward until you change them. Solo progress saves annually. Starting again replaces the long campaign save.</p>${!join&&localStorage[save]?btn('resume','Resume campaign'):''} <a href="/empire">Short games</a>`)
}
function nationalBar(s,over){
 const w=s.w,last=s.ledger.at(-1),lock=!!state.own
 $('nation').hidden=false
 $('nation').innerHTML=`<div class="bulletin"><div><small>${longStage(w)} · ${over?'Final edition':1914+s.r}</small><strong>${last?.note||'Europe at war. Will Britain send the BEF?'}</strong></div><div>${over?btn('journal','1946 verdict','on'):btn('cabinet','Cabinet','on',lock)} ${!state.id&&!over?btn('fast','Up to 5 years'):''}</div></div>
 <div class="numbers">${[['UK deaths',num(w.military+w.civilian)],['National debt',pounds(w.debt)],['Trade access',w.trade+'%'],['Cohesion',num(w.cohesion)],['Influence',num(w.influence)]].map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>`
}
function cabinet(){
 const s=state.me,w=s.w,y=1914+s.r,peace=y===w.armistice+1
 modal(`<small>Cabinet minutes · ${y}</small><h2>${peace?'What sort of peace?':w.second===y?'Europe is at war again':longStage(w)}</h2>
 <p>${peace?'The balance at the armistice limits your influence. Reconstruction costs 5.5% of output this year and reduces resentment. Withdrawal saves money and weakens trust.':w.war?'Your commitment changes mobilisation, public spending and exposure to loss. Neutrality still leaves merchant trade exposed.':'The commitment you choose will apply if war returns. You can reconsider when a crisis breaks.'}</p>
 ${cabinetFields(s.c,peace)}
 <p>Guarantees cost 0.9% of output annually and build trust. Relief costs 1.6% and eases distress. Retrenchment raises revenue but strains households. Naval investment takes years to change shipping conditions.</p>
 ${row('Economic distress / diplomatic trust',num(w.stress)+' / '+num(w.trust))}${row('European radicalisation',num(w.radical)+' / 100')}
 <p>Changes take effect as you select them. Your trading orders are separate.</p>${btn('apply','Return to the chart','go')} ${btn('journal','National accounts')}`)
}
function advanceYears(){
 if(state.id||ended())return
 for(let i=0;i<5&&!ended();i++){
 const s=state.me
 if(i&&s.w.armistice===1913+s.r)break
 state.me=seaStep(s,orders);orders=[]
 state.rival=seaStep(state.rival,seaBot(state.rival))
 if(state.me.w.war!==s.w.war||[1929,1939].includes(1914+state.me.r))break
 }
 localStorage[save]=JSON.stringify(state);render()
 if(ended())longReport()
 else if(state.me.w.armistice===1913+state.me.r||state.me.w.second===1914+state.me.r)cabinet()
}
function longGuide(){
 modal(`<h2>Two balance sheets</h2><p>Build the more valuable company by the end of 1946. The national accounts show separately whether that success was good for Britain. A receivership keeps the timeline going, but each pound of rescue money costs two pounds of equity.</p>
 <h3>First orders</h3><p>Buy a Bombay tramp and expand Liverpool. End the year. Under Industry, connect Liverpool to Manchester and build a cotton mill. Fleet lets you reassign ships. You have two orders a year. Each overseas market supplies six loads, allocated in purchase order.</p>
 <h3>Steer Britain</h3><p>Open Cabinet to change policy before any year. Up to 5 years executes your orders once and carries your policy forward without buying anything else. It pauses at war transitions and major dates. Friends play one year at a time with sealed orders.</p>
 <p>Britain vs history shows the annual accounts and tests your choices against 100 alternative worlds. The charts use <a href="https://www.naturalearthdata.com/">Natural Earth</a> coastlines. The shipping company experiences national conditions but is too small to determine them.</p>${btn('journal','Read the accounts','go')}`)
}
function longReport(){
 const {me:s,rival}=state,w=s.w,rows=s.ledger,y=1913+s.r
 const base=longReplay(rows,s.c.seed,true),a=base.w
 const verdict=x=>x.second?x.second+'–'+(x.end||'ongoing'):y===1946?'No second war':'None yet'
 const pair=(k,fn)=>`<tr><td>${k}</td><td>${fn(w)}</td><td>${fn(a)}</td></tr>`
 const deaths=x=>x.military+x.civilian
 const first=rows.filter(x=>x.war===1).reduce((n,x)=>n+x.military,0)
 const chart=rows.length>1?'<div class="trend">'+rows.map(x=>'<span title="'+x.y+' · £'+num(x.debt)+'m" class="phase'+x.war+'" style="height:'+Math.max(3,Math.round(x.debt*100/Math.max(...rows.map(q=>q.debt))))+'%"></span>').join('')+'</div><div class="flex"><small>1914 · Nominal debt</small><small>Red indicates war · '+y+'</small></div>':''
 const diff=(n,unit)=>num(Math.abs(n))+' '+(n<=0?'fewer':'more')+' '+unit
 let sweep=[0,0],better=0
 for(let seed=1;seed<=100;seed++){
 const alt=longReplay(rows,seed).w,ref=longReplay(rows,seed,true).w
 sweep[0]+=!!alt.second;sweep[1]+=!!ref.second
 if(deaths(alt)<deaths(ref)&&alt.debt<ref.debt)better++
 }
 const ledger=rows.slice().reverse().map(v=>`<tr><td>${v.y}</td><td>${num(v.military+v.civilian)}</td><td>${num(v.cost)}</td><td>${num(v.interest)}</td><td>${num(v.aid)}</td><td>${num(v.revenue)}</td><td>${num(v.debt)}</td></tr>`).join('')
 const timeline=rows.map(v=>`<tr><td>${v.y}</td><td>${v.stress}</td><td>${v.trust}</td><td>${v.radical}</td><td>${v.risk}%</td><td>${v.note}</td></tr>`).join('')
 const last=rows.at(-1)
 const checkpoints=[[1919,7400],[1939,7100],[1946,24700]].map(([d,n])=>{
 const ix=d===1939?24:d-1914
 return `<tr><td>${d===1939?'Opening 1939':d}</td><td>${rows[ix]?pounds(rows[ix].debt):'…'}</td><td>${base.rows[ix]?pounds(base.rows[ix].debt):'…'}</td><td>${pounds(n)}</td></tr>`
 }).join('')
 modal(`<small>National accounts · ${s.r?'Through '+y:'Opening 1914'} · sequence ${s.c.seed}</small><h2>${w.second?'Second war · '+verdict(w):y===1946?'Peace held through 1946':'Will there be a second war?'}</h2>
 <p>${w.armistice?'First armistice in '+w.armistice+'. '+(w.treaty||'Settlement pending')+'. ':'The first war continues. '}${s.r?deaths(w)===deaths(a)&&w.debt===a.debt?'Deaths and debt match standard policy.':diff(deaths(w)-deaths(a),'UK deaths')+' and '+pounds(Math.abs(w.debt-a.debt))+(w.debt<=a.debt?' less':' more')+' debt than standard policy.':'Settle a year to see the consequences.'}</p>
 ${chart}<table><tr><th>Simulated Britain</th><th>Your path</th><th>Standard policy</th></tr>
 ${pair('Second war',verdict)}${pair('Military deaths',x=>num(x.military))}${pair('Civilian deaths',x=>num(x.civilian))}${pair('War outlay · 1914 prices',x=>pounds(x.spent))}${pair('Debt · current money',x=>pounds(x.debt))}${pair('Debt / output',x=>num(100*x.debt/x.output/x.prices)+'%')}${pair('Real output · 1914 = 100',x=>num(x.output/24.5))}${pair('Social cohesion / influence',x=>num(x.cohesion)+' / '+num(x.influence))}</table>
 ${last?`<p>${last.y} · ${num(last.forces)} mobilised at year end. ${num(last.military)} military and ${num(last.civilian)} civilian deaths. ${last.note}.</p>`:''}
 ${rival?row(ended()?result():'Company · you / rival',money(seaValue(s))+' / '+money(seaValue(rival))):''}
 ${state.id&&rival?row('Friend’s Britain · '+verdict(rival.w),num(deaths(rival.w))+' deaths · '+pounds(rival.w.debt)):''}
 <h3>Would it happen again?</h3><p>Across 100 matched shock sequences through this point, a second war broke out or was declared for the following year in <b>${sweep[0]} of your runs</b> and ${sweep[1]} standard runs. You had both fewer deaths and lower debt in ${better}. These are model counts, not historical probabilities.</p>
 <details><summary>Compare with the historical record</summary><table><tr><th>Debt</th><th>You</th><th>Standard</th><th>Recorded</th></tr>${checkpoints}</table>
 <p><a href="https://escoe-website.s3.amazonaws.com/wp-content/uploads/2018/10/13143850/ONS-History-of-debt-measures.pdf#page=2">ONS national debt</a> is in nominal pounds. <a href="https://www.parliament.uk/business/publications/research/olympic-britain/the-economy/some-total/">Parliament</a> reports 252% of GDP in 1946. Output includes public war production and is distinct from living standards. The 1939 comparison uses the last pre-war year end in the reference case.</p>
 <p><a href="https://www.parliament.uk/business/publications/research/olympic-britain/crime-and-defence/the-fallen/">Parliament</a> reports 880,000 British forces deaths in the first war and 384,000 killed in combat in the second, with around 2,000 and 70,000 civilian deaths respectively. Your path has ${num(first)} military deaths in the first conflict and ${num(w.military-first)} in the second so far. Definitions differ. Our totals cover UK war deaths only, excluding other countries and wider imperial losses.</p></details>
 <details><summary>Annual Treasury ledger · £m</summary><p>Closing debt equals opening debt plus war spending, interest and programmes, less the primary surplus before these items. Negative surplus means a deficit. Opening debt was £650m.</p><div class="scroll"><table><tr><th>Year</th><th>Deaths</th><th>War</th><th>Interest</th><th>Extra</th><th>Surplus</th><th>Debt</th></tr>${ledger}</table></div></details>
 <details><summary>Why war broke out or peace held</summary><p>Distress feeds resentment and radicalisation. Trust offsets them. After a rebuilding period, radicalisation and low trust raise the annual risk of renewed war. A crisis drawn below that risk starts war the following year.</p><div class="scroll"><table><tr><th>Year</th><th>Stress</th><th>Trust</th><th>Radical</th><th>Risk</th><th>Dispatch</th></tr>${timeline}</table></div></details>
 <details><summary>How your decisions enter the model</summary><p>The first war ends when cumulative exhaustion reaches 4.25 units. Commitment and foreign shocks affect both exhaustion and the balance of power. A balance below −1.25 leaves a continental bloc, above or equal to 1.25 gives the Allies the initiative, and the middle produces compromise. The peace terms affect resentment, public spending and trust.</p><p>By the armistice Britain's balance was ${w.armistice?w.balance.toFixed(2):'still undecided'}. Current resentment is ${num(w.resentment)}, distress ${num(w.stress)}, radicalisation ${num(w.radical)} and trust ${num(w.trust)}. After six years of rebuilding, every radicalisation point above 40 adds half a percentage point of annual risk, and each trust point above 50 removes 0.16 points. The effect builds over ten years. Risk is bounded between zero and 66%.</p><p>Fiscal choices change output and social cohesion. Naval priorities alter commercial access gradually. Political influence and cohesion are indicators, not inputs to the war decision. <a href="https://github.com/jxwalker/pax-britannica/blob/main/empire/model.mjs">Inspect all equations</a>.</p></details>
 <details><summary>Assumptions and limits</summary><p>Standard policy means continental commitment, historical naval mix, conventional diplomacy, a balanced programme and reparations. Reference sequence 46 was selected to match the historical war dates. Policy comparisons reuse identical shocks. The 100 replays use sequences 1–100 and repeat your decisions by calendar year, even when the world changes.</p>
 <p>Military deaths are the average mobilised population times wartime exposure and a loss rate varying by conflict, commitment and intensity. Civilian deaths use exposure, intensity and trade disruption. Borrowing accumulates from annual budgets. Rates are illustrative and calibrated against the historical scale, not independently estimated. See <a href="https://www.nam.ac.uk/explore/peace-and-commemoration">1918 strength</a> and <a href="https://hansard.parliament.uk/Commons/1946-12-03/debates/d4fc844f-42a8-4645-a739-6298fae8e292/Strengths%28VE-Day%29">1945 strength</a>.</p>
 <p>The <a href="https://encyclopedia.ushmm.org/content/en/article/the-great-depression">Depression</a> occurs in every run at varying intensity. European politics is simplified. A second European war stands in for WWII. Asia, genocide, occupation, decolonisation and independent foreign governments are outside this model. Cohesion and influence are illustrative indices out of 100. Avoiding war here cannot establish what would have happened historically.</p></details>`)
}
