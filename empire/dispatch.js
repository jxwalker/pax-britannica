const pounds=n=>'£'+num(n)+'m'
function longStage(w){
 return w.war===1?'Great War':w.war===2?'Second war · '+w.second:w.second?'Recovery':w.treaty||'Peace conference'
}
function cabinetFields(c,peace){
 return `<div class="cols">${field('policy','First war · 1914',seaPolicies,c.policy)}${field('next','If war returns',warChoices,c.next)}${field('navy','Naval priority',seaCapital,c.navy)}${field('budget','Domestic budget',['Balanced programme','Employment & relief','Retrenchment'],c.budget)}${field('diplomacy','European diplomacy',['Conventional diplomacy','Collective guarantees','Disengagement'],c.diplomacy)}</div>${peace?field('treaty','Peace conference · decide this year',['Press for reparations','Fund reconstruction','Walk away'],c.treaty):''}`
}
function longSetup(c=longConfig()){
 book.scrollTop=0
 trial={...planningDefaults,...c};c=trial
 modal(`<small>Merchant Lines · The long campaign</small><h2>${join?'Join a friend':'Britain, 1914–1946'}</h2>
 <p>Freight exchange · 132 quarterly sailings. Compete for cargo, open terminals and buy out Cunard or a friend. The Boardroom opens for dealing in 1920. Cabinet meets annually. Classic keeps the original 33 annual turns.</p>
 ${field('pace','Cabinet reviews',paceNames,c.pace)}
 ${cabinetFields(c,false)}
 <details><summary>Service budgets, aircraft and overseas credit</summary>${planningFields(c)}</details>
 ${field('opening','France in 1914',openings,c.opening,!!join)}
 <div class="cols">${field('theory','Modelling assumptions',hypotheses,c.theory,!!join)}${field('scenario','World events',['Reference sequence','New sequence'],Number(c.seed!==46),!!join)}</div>
 <p>${c.opening===1?'France accepts German terms in 1914. Berlin starts with 88 out of 100 influence. Russia can continue the war and the bloc can fracture.':c.opening===2?'France remains in the war through 1914, regardless of Britain’s decision.':'Eight governments respond each year. France may fall even if Britain sends the BEF.'} Reference sequence 46 repeats the same shocks. Friends share the opening and assumptions.</p>
 <div class="flex">${join?btn('join','Join match','go'):btn('exchange','Begin in August 1914','go')+btn('solo','Classic · annual')+btn('create','Play a friend','ink')}</div>
 <p>Cabinet decisions carry forward until you change them. Solo progress saves after each move. Starting again replaces the long campaign save.</p>${!join&&localStorage[save]?btn('resume','Resume campaign'):''} <a href="/empire">Short games</a>`)
}
function nationalBar(s,over){
 const w=s.w,last=s.ledger.at(-1),lock=!!state.own
 $('nation').hidden=false
 $('nation').innerHTML=`<div class="bulletin"><div><small>${longStage(w)} · ${over?'Final edition':1914+s.r}</small><strong>${last?.note||'Europe at war. Will Britain send the BEF?'}</strong></div><div>${over?btn('journal','1946 verdict','on'):btn('cabinet','Cabinet','on',lock)} ${!state.id&&!over?btn('fast',s.q!=null?'Sail to year end':s.c.pace>=2?'Up to 2 years':'Up to 5 years'):''}</div></div>
 <div class="wire">${btn('time','<span id="timeFace">Clock</span>')} ${btn('independent','Can we go it alone?')}<span>Berlin <b>${num(w.foreign?.bloc||0)}/100</b> · ${w.foreign?.fall?'France defeated in 1914':last?'France held in 1914':'French decision pending'}</span>${btn('powers','Foreign Office')} ${btn('audit','Test assumptions')}</div>
 <div class="numbers">${[['UK deaths',num(w.military+w.civilian)],['National debt',pounds(w.debt)],['Trade access',w.trade+'%'],['Cohesion',num(w.cohesion)],['Influence',num(w.influence)]].map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>`
}
function cabinet(){
 book.scrollTop=0
 const s=state.me,w=s.w,y=1914+s.r,peace=y===w.armistice+1
 s.c={...planningDefaults,...s.c}
 const [title,question]=briefing(s)
 const party=w.coalition
 modal(`<small>Cabinet minutes · ${y}</small><h2>${title}</h2>
 <p>${question}</p>
 ${s.ledger.at(-1)?.plan?.demand?'<p class="neg">'+s.ledger.at(-1).note+'</p>':''}
 ${s.q==null?'':`<div class="sale"><small>Commons · ${party?(party.minority?'Minority':'Majority')+' · confidence '+party.confidence:'Opening session'}</small>${(y-1914)%4===0?field('mandate','Election platform',['No programme','Treasury restraint','Labour compact'],s.c.mandate):'Next vote in '+(y+4-(y-1914)%4)}<p>Four-year terms. Treasury restraint saves 0.5% of output at a cost of 0.6 cohesion annually. Labour buys one cohesion point for 0.9% of output. Wages cost £1.25k per ship each quarter and mills earn £2k extra per load. A minority pays 1.2% of output to break its spending pledge. Election dates and blocs are fictional.</p></div>`}
 ${cabinetFields(s.c,peace)}
 <h3>Service estimates</h3>
 ${planningFields(s.c)}
 <details><summary>Industrial capacity and financing</summary>${readiness(w)}<p>Guarantees cost 0.9% of output annually. Relief costs 1.6%. Research, training and factory capacity take several years to accumulate. The second-war isolation option overrides diplomacy and credit from the outbreak.</p></details>
  ${row('Economic distress / diplomatic trust',num(w.stress)+' / '+num(w.trust))}${row('European radicalisation',num(w.radical)+' / 100')}
 <p>Changes take effect as you select them. Your trading orders are separate.</p>${btn('apply','Return to the chart','go')} ${btn('independent','Independence test')} ${btn('journal','National accounts')}`)
}
function advanceYears(){
 if(state.id||ended())return
 if(state.me.q!=null){
 const until=state.me.city?.charter?.due
 do{sailQuarter()}while(state.me.q&&!state.me.city?.offer&&until===state.me.city?.charter?.due)
 if(state.me.city?.offer||until!==state.me.city?.charter?.due)page=6
 localStorage[save]=JSON.stringify(state);render();if(!state.me.q)afterYear();return
 }
 for(let i=0;i<(state.me.c.pace>=2?2:5)&&!ended();i++){
 const s=state.me
 if(i&&s.w.armistice===1913+s.r)break
 state.me=seaStep(s,orders);orders=[]
 state.rival=seaStep(state.rival,seaBot(state.rival))
 if(reviewDue(state.me)||state.me.w.foreign?.fall===1913+state.me.r||state.me.w.war!==s.w.war||[1929,1939].includes(1914+state.me.r))break
 }
 localStorage[save]=JSON.stringify(state);render()
 afterYear()
}
function longGuide(){
 if(state.me.q!=null)return modal('<h2>Beat the rival by 1946</h2><p>Win by acquiring your opponent, or finish with more founder wealth if both remain independent. From 1920 open Boardroom to buy shares. At 30% you can offer cash for the rest. Defend your own line with trustees. After acquisition, Group charter displays both fleets’ supply obligations. The parent must carry part of the cargo itself. Missing two consecutive terms forces a flotation at 65% of the subsidiary quotation. This is a fictional rule. Policy impact compares the same voyages under standard British choices. Britain has a separate national verdict.</p><h3>First sailing</h3><p>Pick a port in Prices, buy a tramp in Shipping and sail. You get one business order plus one optional sealed bid each quarter. Sail to year end skips later orders while Cunard keeps trading. Auto refit uses any spare order for the oldest eligible ship at £32k, keeping £100k in reserve. Switch it off to hold cash.</p><h3>Compete for cargo</h3><p>Both fleets draw on the same supply. A winning bid reserves first call on three loads for four quarters including this one. The rest is shared, with unused loads redistributed. Ties rotate by port and quarter. Only winners pay. Forecasts assume unchanged rival orders and exclude the pending auction. Watch the logbook for the actual outcome.</p><h3>Invest</h3><p>Fleet lets you transfer or refit ships. Age adds £3k per quarter every three years. Connect a British factory by rail to the correct landing port to increase revenue. Works unlocks capital projects. Receivers charge double the value of any rescue. National policy settles at year end.</p>')

 modal(`<h2>Two balance sheets</h2><p>Build the more valuable company by the end of 1946. The national accounts show separately whether that success was good for Britain. A receivership keeps the timeline going, but each pound of rescue money costs two pounds of equity.</p>
 <h3>First orders</h3><p>Buy a Bombay tramp and expand Liverpool. End the year. Under Industry, connect Liverpool to Manchester and build a cotton mill. Fleet lets you reassign ships. You have two orders a year. Each overseas market supplies six loads, allocated in purchase order.</p>
 <h3>Steer Britain</h3><p>Open Cabinet to change policy before any year. Multi-year advance executes your orders once and carries your policy forward without buying anything else. It pauses at war transitions and major dates. Friends play one year at a time with sealed orders.</p>
 <p>Britain vs history shows the annual accounts and tests your choices against 100 alternative worlds. The charts use <a href="https://www.naturalearthdata.com/">Natural Earth</a> coastlines. The shipping company experiences national conditions but is too small to determine them.</p>${btn('journal','Read the accounts','go')}`)
}
function longReport(){
 book.scrollTop=0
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
 <div class="flex">${btn('powers','Foreign Office','ink')}${btn('audit','Test assumptions','go')}</div>
 ${s.q!=null&&rival?'<h3>'+(ended()?result():'Shipping returns')+'</h3>'+row('Freight carried · you / rival',s.total+' / '+rival.total)+row('Loads lost to competition',s.blocked+' / '+rival.blocked)+row('Priority bids won',s.won+' / '+rival.won)+btn('manifest','Open shipping logbook'):''}
 ${s.city?btn('bridge','Policy impact · '+money(s.policyMargin||0),'ink')+(s.city.closed?'<p>'+cityDate(s.city.closed.j)+' · closing payment '+money(s.city.closed.price)+' · dividends '+money(s.city.paid+s.city.income)+'</p>':''):''}
 ${sessionReport(s)}
 ${btn('independent','Supply, credit and isolation scenarios')}
 ${chart}<table><tr><th>Simulated Britain</th><th>Your path</th><th>Standard policy</th></tr>
 ${pair('France in 1914',x=>x.foreign?.fall?'Defeated':s.r?'Held':'Pending')}${pair('Years of German dominance',x=>x.foreign?.yearsDominant||0)}${pair('Second war',verdict)}${pair('Years of shortages',x=>x.plan?.gaps??0)}${pair('Pacific trade crisis',x=>x.plan?.regional||'None yet')}${pair('Net programme change · 1914 £',x=>pounds(x.plan?.extra||0))}${pair('Military deaths',x=>num(x.military))}${pair('Civilian deaths',x=>num(x.civilian))}${pair('War outlay · 1914 prices',x=>pounds(x.spent))}${pair('External security · 1914 £',x=>pounds(x.security||0))}${pair('Civilian output · 1914 £',x=>pounds(x.civilOutput||0))}${pair('Debt · current money',x=>pounds(x.debt))}${pair('Debt / output',x=>num(100*x.debt/x.output/x.prices)+'%')}${pair('Real output · 1914 = 100',x=>num(x.output/24.5))}${pair('Social cohesion / influence',x=>num(x.cohesion)+' / '+num(x.influence))}</table>
 ${last?`<p>${last.y} · ${num(last.forces)} mobilised at year end. ${num(last.military)} military and ${num(last.civilian)} civilian deaths. ${last.note}.</p>`:''}
 ${rival?row(ended()?result():'Company · you / rival',money(seaValue(s))+' / '+money(seaValue(rival))):''}
 ${state.id&&rival?row('Friend’s Britain · '+verdict(rival.w),num(deaths(rival.w))+' deaths · '+pounds(rival.w.debt)):''}
 <h3>Would it happen again?</h3><p>Across 100 matched shock sequences through this point, a second war broke out or was declared for the following year in <b>${sweep[0]} of your runs</b> and ${sweep[1]} standard runs. You had both fewer deaths and lower debt in ${better}. These are model counts, not historical probabilities.</p>
 <details><summary>Compare with the historical record</summary><table><tr><th>Debt</th><th>You</th><th>Standard</th><th>Recorded</th></tr>${checkpoints}</table>
 <p><a href="https://escoe-website.s3.amazonaws.com/wp-content/uploads/2018/10/13143850/ONS-History-of-debt-measures.pdf#page=2">ONS national debt</a> is in nominal pounds. <a href="https://www.parliament.uk/business/publications/research/olympic-britain/the-economy/some-total/">Parliament</a> reports 252% of GDP in 1946. Output includes public war production and is distinct from living standards. The 1939 comparison uses the last pre-war year end in the reference case.</p>
 <p><a href="https://www.parliament.uk/business/publications/research/olympic-britain/crime-and-defence/the-fallen/">Parliament</a> reports 880,000 British forces deaths in the first war and 384,000 killed in combat in the second, with around 2,000 and 70,000 civilian deaths respectively. Your path has ${num(first)} military deaths in the first conflict and ${num(w.military-first)} in the second so far. Definitions differ. Our totals cover UK war deaths only, excluding other countries and wider imperial losses.</p></details>
 <details><summary>Annual Treasury ledger · £m</summary><p>Closing debt equals opening debt plus war spending, interest and programmes, less the primary surplus before these items. Negative surplus means a deficit. Opening debt was £650m. Extra includes external security spending. Surplus is net of changes to the service estimates and trade programmes, and includes an emergency levy above 250% debt to output, capped at 9% of output.</p><div class="scroll"><table><tr><th>Year</th><th>Deaths</th><th>War</th><th>Interest</th><th>Extra</th><th>Surplus</th><th>Debt</th></tr>${ledger}</table></div></details>
 <details><summary>Why war broke out or peace held</summary><p>Distress feeds resentment and radicalisation. Trust offsets them. After a rebuilding period, radicalisation and low trust raise the annual risk of renewed war. A crisis drawn below that risk starts war the following year.</p><div class="scroll"><table><tr><th>Year</th><th>Stress</th><th>Trust</th><th>Radical</th><th>Risk</th><th>Dispatch</th></tr>${timeline}</table></div></details>
 <details><summary>How your decisions enter the model</summary><p>Ordinarily the first war ends when cumulative exhaustion reaches 4.25 units. Commitment and foreign shocks affect both exhaustion and the balance of power. A French defeat and a separate Russian peace can end it earlier. A French defeat or a balance below −1.25 gives Berlin the initiative. At +1.25 or above the Allies set terms. In between comes compromise. The peace terms affect resentment, public spending and trust.</p><p>By the armistice Britain's balance was ${w.armistice?w.balance.toFixed(2):'still undecided'}. Current resentment is ${num(w.resentment)}, distress ${num(w.stress)}, radicalisation ${num(w.radical)} and trust ${num(w.trust)}. After six years of rebuilding, every radicalisation point above 40 adds half a percentage point of annual risk, and each trust point above 50 removes 0.16 points. The effect builds over ten years. Great power rivalry, resistance to the bloc and US commitments also shift risk before the rebuilding adjustment. The annual range is zero to 66%.</p><p>Fiscal choices change output and social cohesion. Naval priorities alter commercial access gradually. Political influence and cohesion are indicators, not inputs to the war decision. <a href="https://github.com/jxwalker/pax-britannica/blob/main/empire/model.mjs">Inspect all equations</a>.</p></details>
 <details><summary>Assumptions and limits</summary><p>Standard policy means continental commitment, historical naval mix, conventional diplomacy, a balanced programme and reparations. Reference sequence 46 was selected for the earlier model. With the new powers the standard replay ends the second war in 1944, a year early. The historical comparison is a calibration check only. Policy comparisons reuse identical shocks. The 100 replays use sequences 1–100 and repeat your decisions by calendar year, even when the world changes.</p>
 <p>Military deaths are the average mobilised population times wartime exposure and a loss rate varying by conflict, commitment and intensity. Civilian deaths use exposure, intensity and trade disruption. Borrowing accumulates from annual budgets. Rates are illustrative and calibrated against the historical scale, not independently estimated. See <a href="https://www.nam.ac.uk/explore/peace-and-commemoration">1918 strength</a> and <a href="https://hansard.parliament.uk/Commons/1946-12-03/debates/d4fc844f-42a8-4645-a739-6298fae8e292/Strengths%28VE-Day%29">1945 strength</a>.</p>
 <p>The <a href="https://encyclopedia.ushmm.org/content/en/article/the-great-depression">Depression</a> occurs in every run at varying intensity. European politics is simplified. A second European war stands in for WWII. The powers use simplified decision rules. Pacific trade pressure is included, but a separate Asian war, atrocities, occupation losses and decolonisation are outside this model. Cohesion and influence are illustrative indices out of 100. Avoiding war here cannot establish what would have happened historically.</p></details>`)
}
function foreignOffice(){
 const {ledger:rows,w,c,r}=state.me,f=w.foreign||foreignStart(),last=rows.at(-1)
 const briefing=['Customs union or access to foreign credit','Sovereignty or accommodation','Coalition support or a separate peace','Foreign credit or domestic retrenchment','Balance Berlin or share its market','Regional preferences or open trade','Support Berlin or seek autonomy','Continental ties or commercial access']
 const powers=v=>capitals.map((name,i)=>`<tr><td>${name}</td><td>${v?.powers?.actions[i]||'Pending'}</td><td>${briefing[i]}</td></tr>`).join('')
 const title=!r?'The August crisis':f.bloc>=50?'Berlin dominates Europe':f.fall?'A contested German peace':'The European balance'
 modal(`<small>Foreign Office · ${r?1913+r:'August 1914'}</small><h2>${title}</h2>
 <p>${openings[c.opening??0]}. ${f.fall?'France accepted German terms. '+(f.russiaOut?'Russia left the war in '+f.russiaOut+'.':'Russia has yet to seek separate terms.'):r?'France held through the opening crisis.':'End the first year to receive the diplomatic telegrams.'}</p>
 <div class="gauge"><i style="width:${f.bloc}%"></i></div>
 ${row('German influence · dominance at 50',num(f.bloc)+' / 100')}
 ${row('Years dominant / peak influence',f.yearsDominant+' / '+num(f.peak))}
 ${row('Trade barriers · next year',num(f.barriers)+' points')}
 ${row('US credit / Pacific pressure',num(f.credit)+' / '+num(f.pacific))}
 ${row('Extra security spending this year',pounds(last?.insurance||0))}
 ${row('Emergency levy this year',pounds(last?.levy||0))}
 <h3>Decisions in ${r?1913+r:1914}</h3>
 <table class="diplomats"><tr><th>Power</th><th>Choice</th><th>Interest</th></tr>${powers(last)}</table>
 <p>Russia represents the Russian state across regimes. The eight governments reassess each year using the previous balance, their own pressures and a separate shock. Germany can offer access. France, Russia, Italy and America can resist the bloc. Japan affects trade pressure. Vienna and Constantinople can lose their independence.</p>
 <details><summary>Earlier telegrams</summary>${rows.slice(0,-1).reverse().map(v=>`<details><summary>${v.y} · Berlin ${v.powers?.bloc??0}/100</summary><p>${v.note}</p><table class="diplomats">${powers(v)}</table></details>`).join('')||'No earlier decisions.'}</details>
 <details><summary>Evidence behind the choices</summary><p>Germany’s <a href="https://comms.wp.worc.ac.uk/files/email-images/taster-presentations/history-virtual-taster-24-nov.pdf#page=18">September memorandum</a> contemplated a customs association. It establishes an ambition, not the feasibility or permanence of a German bloc.</p><p>Background on <a href="https://www.theworldwar.org/learn/about-wwi/italy-enters-world-war-i">Italian neutrality</a>, <a href="https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/958322/pdf/1914-1918-Online-brest-litovsk_treaty_of-2014-11-30.pdf">Russia’s separate peace</a> and <a href="https://history.state.gov/historicaldocuments/frus1915/d67">Japan’s demands in China</a>. All decision thresholds are hypotheses.</p></details>
 ${btn('audit','Test assumptions','go')} ${btn('journal','National accounts')}`)
 book.scrollTop=0
}
function auditOffice(){
 const {ledger,c}=state.me
 const rows=Array.from({length:33},(_,i)=>ledger[i]||{policy:c})
 const path=opening=>longReplay(rows,c.seed,false,{opening}).w
 const held=path(2),lost=path(1),both=(name,fn)=>`<tr><td>${name}</td><td>${fn(held)}</td><td>${fn(lost)}</td></tr>`
 const check=(title,options)=>{
 const a=powerTrial(rows,{opening:0,...options})
 return `<tr><td>${title}</td><td>${a.fall}</td><td>${a.war}</td><td>${a.both}</td><td>${a.debt}</td><td class="${a.score<0?'neg':'pos'}">${a.score<0?'−':a.score>0?'+':''}${pounds(Math.abs(a.score))}</td></tr>`
 }
 modal(`<small>Cabinet research · matched replays</small><h2>What if France fell?</h2>
 <p>Two runs through 1946 with the same shocks and British policy. Only the 1914 outcome changes. ${ledger.length<33?'Future years keep your current choices.':'Each decision repeats by calendar year.'}</p>
 <table><tr><th>Britain in 1946</th><th>France holds</th><th>German victory</th></tr>
 ${both('First armistice',x=>x.armistice)}${both('Years Berlin dominant',x=>x.foreign.yearsDominant)}${both('Second war begins',x=>x.second||'None')}
 ${both('UK deaths',x=>num(x.military+x.civilian))}${both('National debt',x=>pounds(x.debt))}${both('Cumulative civilian output',x=>pounds(x.civilOutput))}${both('Trade access',x=>x.trade+'%')}${both('UK influence',x=>num(x.influence))}</table>
 <p>Civilian output is cumulative production less war, additional security spending and net programme changes in 1914 pounds. It does not measure household welfare. Debt is nominal. Extreme debt ratios are outside the model’s reliable range. It has no sovereign default mechanism. The forced victory assumes a bloc at 88/100 in 1914 only.</p>
 <details><summary>Calibration check · ${referenceAudit().filter(v=>!v.pass).length} misses against seven benchmarks</summary><p>Standard policy, sequence 46, unconstrained opening. Tests use exact years, ±5% for nominal debt and ±10 percentage points for the debt ratio. The earlier model was fitted to these figures. This is not independent validation.</p><table><tr><th>Measure</th><th>Model</th><th>Record</th><th>Check</th></tr>${referenceAudit().map(v=>'<tr><td>'+v.name+'</td><td>'+num(v.model)+'</td><td>'+num(v.record)+'</td><td>'+(v.pass?'Within':'Miss')+'</td></tr>').join('')}</table></details>
 <h3>Does the conclusion survive?</h3>
 <p>100 paired runs per row. France is free to fall. Each row compares your policy with continental commitment and standard Cabinet choices under identical assumptions. Counts describe model runs, not historical odds.</p>
 <div class="scroll"><table><tr><th>Change one assumption</th><th>France falls</th><th>War II</th><th>Trade-off</th><th>More debt</th><th>Mean output Δ</th></tr>
 ${check('As selected',{})}${check('No BEF effect in 1914',{bef:3})}${check('Strong BEF effect',{bef:2})}${check('Open German market',{market:1})}${check('Closed German market',{market:2})}</table></div>
 <p><b>Mean output Δ</b> is your average gain or loss in cumulative civilian output relative to standard policy, in 1914 pounds. A few large losses can reverse the average. <b>Trade-off</b> counts runs with fewer UK deaths but lower civilian output than standard policy. More debt also compares with standard policy. France falls and War II count events on your path. Identical policies should give zero comparative differences.</p>
 <details open><summary>Where bias remains</summary><p>Sending fewer people abroad directly lowers exposure and the assumed loss rate. A German bloc can raise borrowing, cut trade and reduce living standards, but the model does not simulate occupation of Britain, deaths outside the UK or political invasion of Britain. Neutrality still has a lower assumed direct loss rate. Prolonged import distress can trigger a demand for concessions or entry. A British death count cannot settle the moral or strategic question.</p>
 <p>The three assumptions set British support in the French crisis to 0.19, 0.035 or 0.34 on a unit shock scale. Channel defence gets 28% of that effect, neutrality zero. The corresponding barrier coefficients are 0.32, 0.07 and 0.56. The null test removes only the opening effect. The annual rules remain in force.</p></details>
 ${btn('powers','Foreign Office','ink')} ${btn('journal','National accounts')}`)
 book.scrollTop=0
}
