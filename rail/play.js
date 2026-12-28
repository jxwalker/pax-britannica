const el=id=>document.getElementById(id),map=el('map'),popup=el('popup'),currency=n=>(n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB')+'k'
const action=(a,title,cl='',off=false)=>'<button data-do="'+a+'" class="'+cl+'" '+(off?'disabled':'')+'>'+title+'</button>'
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
const name=l=>towns[l.a].name+' – '+towns[l.b].name
const delta=n=>'<strong class="'+(n>=0?'pos':'neg')+'">'+currency(n)+'</strong>'
const key='pax.rail.v1'
let s=JSON.parse(localStorage.getItem(key)||'null')||initial(),page='Build',a=null,b=null,type=0,speed=0,progress=0,lineID=null,zoom=1,lastTime=0,delay,previous=0
function save(){localStorage.setItem(key,JSON.stringify(s))}
function say(t){el('message').textContent=t;clearTimeout(delay);delay=setTimeout(()=>el('message').textContent='',3300)}
function calendar(){return new Date(Date.UTC(1914,7+s.month,1)).toLocaleString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'})}
function update(){
 el('calendar').innerHTML='<div><small>Company clock</small><b>'+calendar()+'</b></div>'
 el('funds').innerHTML=[['Cash',currency(s.cash[0])],['Net / month','<span class="'+(s.last[0]>=0?'mint':'red')+'">'+currency(s.last[0])+'</span>'],['Your value',currency(worth(s))],['Rival',currency(worth(s,1))]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')
 el('clock').innerHTML=[0,1,2,4].map(v=>action('speed:'+v,['Pause','1×','2×','','4×'][v],v===speed?'active':'',!!s.end)).join('')+action('next','+1 month','',!!s.end)
 el('wire').textContent=(s.end||event(s)[0])+'  ◆  '+s.news[0]
 el('tools').innerHTML=action('help','Guide')+action('restart','New game')+'<a href="/empire">Empire shipping ↗</a>'
 el('zoom').innerHTML=action('minus','−')+action('fit','Fit')+action('plus','+')
 el('pages').innerHTML=['Build','Fleet','Contracts','Bank'].map(v=>action('page:'+v,v,v===page?'active':'')).join('')
}
function nodeDescription(i){let t=towns[i];return '<b>'+t.name+'</b><span>'+t.job+' · '+(t.product?s.stocks[i]+' '+t.product+' ready':'Passengers')+'</span>'}
function draw(){
 let h='<image width="1200" height="800" preserveAspectRatio="none" href="/shire.webp"/>'
 let candidate=a!==null&&b!==null?line(a,b,type):null
 let geometry=[]
 for(let l of candidate?[...s.lines,candidate]:s.lines){
 let u=towns[l.a],v=towns[l.b],dx=v.x-u.x,dy=v.y-u.y,curve='M'+u.x+' '+u.y+' Q'+((u.x+v.x)/2-dy*.085)+' '+((u.y+v.y)/2+dx*.085)+' '+v.x+' '+v.y
 let path=(col,w,d='')=>'<path fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+d+'" d="'+curve+'"/>'
 if(!l.id){h+=path('#1e242990',10)+path('#ffe78e',6,'14 6');continue}
 let col=l.owner?'#9e3427':'#005062',q=l.level===2?4:0
 h+=path('#322a20ac',13+q)+path('#e5ca94',9+q)+path(col,7+q)+path('#ffe6b5',4+q,'2 6')+'<path data-do="route:'+l.id+'" class="hit" d="'+curve+'"/>'
 geometry.push({l,u,v,dx,dy,col})
 }
 for(let {l,u,v,dx,dy,col} of geometry){
 for(let j=0;j<l.level;j++){
 h+='<g pointer-events="none" id="l'+l.id+'x'+j+'"><g fill="'+col+'" stroke="#ffebaf" stroke-width="1.6"><rect x="-14" y="-7" width="28" height="14" rx="3"/><rect x="-31" y="-6" width="15" height="12" rx="2"/><rect x="-48" y="-6" width="15" height="12" rx="2"/><rect x="-13" y="-6" width="9" height="12" fill="#151b1b"/><circle cx="8" r="4" fill="#222"/></g><g fill="#fff9ed" opacity=".8"><circle r="4" cx="4" cy="-5"/><circle r="6" cx="-3" cy="-12"/><circle r="8" cx="-14" cy="-17" opacity=".6"/><circle r="10" cx="-26" cy="-20" opacity=".35"/></g></g>'
 }}
 towns.forEach((t,i)=>{
 let picked=i===a||i===b,fill=picked?'#ffdf8b':'#fff4d9',bg=picked?'#823822':'#0b3036',y=t.above?-56:19
 let ww=Math.max(132,t.name.length*13+24)
 h+='<g tabindex="0" role="button" aria-label="'+t.name+' '+t.job+'" data-do="town:'+i+'" class="stop" transform="translate('+t.x+' '+t.y+')"><circle r="16" fill="'+fill+'" stroke="'+bg+'" stroke-width="4"/><circle r="7" fill="'+bg+'"/><rect x="'+(-ww/2)+'" y="'+y+'" width="'+ww+'" height="37" rx="4" fill="'+bg+'" stroke="'+fill+'" stroke-width="1.7"/><text y="'+(y+26)+'" fill="'+fill+'" font-size="23" text-anchor="middle" font-family="Georgia" font-weight="bold">'+t.name+'</text></g>'
 })
 map.innerHTML=h
 animate()
}
function animate(){
 for(let l of s.lines){
 let u=towns[l.a],v=towns[l.b],dx=v.x-u.x,dy=v.y-u.y
 for(let j=0;j<l.level;j++){
 let f=((s.month+progress)*[.5,.6,.85][l.type]+l.id*.17+j*.5)%1,rev=f>.5,t=rev?2-2*f:f*2
 let m=.17*t*(1-t),x=u.x+dx*t-dy*m,y=u.y+dy*t+dx*m,angle=Math.atan2(dy+.17*(1-2*t)*dx,dx-.17*(1-2*t)*dy)*180/Math.PI
 el('l'+l.id+'x'+j)?.setAttribute('transform','translate('+x+' '+y+') rotate('+(angle+(rev?180:0))+')')
 }}
}
function show(){
 let h='',heading=(label,t)=>'<div class="tag">'+label+'</div><h2>'+t+'</h2>'
 if(s.end)h+=heading('July 1918 · Final accounts',s.end)+row('Your railway',currency(worth(s)))+row('Northern & Eastern',currency(worth(s,1)))+action('restart','Play again','primary')
 else if(page==='Build'){
 if(a===null){
 h=heading('August 1914 – July 1918','Lay your railway')+'<p>Build a company worth more than the red Northern &amp; Eastern by July 1918. Select two towns to open a line.</p>'
 if(!s.lines.some(l=>!l.owner))h+='<div class="tag">Suggested first lines</div>'+[[0,1,0,'Supply the steelworks'],[5,6,0,'Start the brewing trade'],[4,7,1,'Carry passengers & mail']].map(([x,y,k,label])=>action('pick:'+x+':'+y+':'+k,'<b>'+name(line(x,y))+'</b><span>'+label+' · '+currency(line(x,y,k).cost)+'</span>','item')).join('')
 else h+='<div class="tag">Freight waiting</div>'+towns.map((t,i)=>t.product?action('town:'+i,nodeDescription(i),'item'):'').join('')
 h+='<p class="detail">Blue lines belong to you. Red lines belong to your rival. Each link can only be built once.</p>'
 }else if(b===null){
 let t=towns[a];h=heading(t.job,t.name)+'<p>'+(t.product?'Produces '+t.product.toLowerCase()+' · '+s.stocks[a]+' loads ready. ':'')+(t.input?'Supply '+t.input.toLowerCase()+' to keep it working. ':'')+(t.wants.length?'Buys '+t.wants.join(', ')+'.':'')+'</p>'+action('clear','Change origin')+'<h3 style="margin-top:15px">Choose destination</h3>'
 towns.forEach((d,i)=>{if(i===a)return;let l=line(a,i),f=routes(l).map(r=>r.good);h+=action('town:'+i,'<b>'+d.name+'</b><span>'+(existing(s,a,i)?'Line already built':f.join(', ')||'Passengers only')+'</span>','item')})
 }else{
 let l=line(a,b,type),f=forecast(s,l),goods=routes(l)
 h=heading(l.miles+' miles • '+(l.cross?'Bridge £17k':'Overland'),name(l))+'<p>'+ (goods.map(r=>r.good+' from '+towns[r.a].name).join(', ')||'Passenger traffic only')+'</p>'
 h+=engines.map((e,k)=>action('engine:'+k,'<b>'+e.name+' · '+currency(e.cost)+'</b><span>'+['3 loads · no passengers','2 loads plus passengers','Passengers only · double fares'][k]+'</span>','item '+(type===k?'active':''))).join('')
 h+=row('Track, stations & engine',currency(l.cost))+row('Next month’s net',delta(f.profit))+row('Cash left',currency(s.cash[0]-l.cost))
 if(f.profit<=0)h+='<p class="neg">No profit at present. Check the available freight or switch engines.</p>'
 h+=action('build',s.cash[0]<l.cost?'Insufficient funds':'Open line · '+currency(l.cost),'primary',s.cash[0]<l.cost)+action('clear','Cancel')+' '+action('page:Bank','Bank')
 }}
 if(page==='Fleet'&&!s.end){
 let l=s.lines.find(l=>l.id===lineID)
 if(l){
 h=heading(l.owner?'Northern & Eastern':'Your railway',name(l))+'<p>'+engines[l.type].name+' · '+(l.level===2?'Double track':'Single track')+'</p>'+row('Passenger fares',currency(l.fares||0))+l.loads.map(r=>row(r.units+' × '+r.good,currency(r.income))).join('')+row('Running cost',currency(l.expenses||0))+row('Last month',delta(l.profit))+row('Lifetime net',delta(l.total))
 if(!l.owner){
 if(l.level===1)h+=action('upgrade','Double track & fleet · '+currency(doubles(l)),'primary',s.cash[0]<doubles(l))
 h+='<p class="detail">Two engines share the same local supply. Check stocks before doubling.</p><div class="tag">Refit for £20k</div><div class="group">'+engines.map((e,k)=>action('refit:'+k,e.name,'',l.type===k||s.cash[0]<20)).join('')+'</div>'+action('sell','Sell for '+currency(Math.floor(l.cost*.7)))}
 h+=' '+action('page:Fleet','All lines')
 }else h=heading('Company register','Railway services')+(s.lines.length?s.lines.map(l=>action('route:'+l.id,'<b>'+name(l)+'</b><span>'+(l.owner?'Rival':'Yours')+' · '+engines[l.type].name+' · '+currency(l.profit)+'/mo</span>','item')).join(''):'<p>You have no railway yet. Open your first service in Build.</p>')
 }
 if(page==='Contracts'&&!s.end)h=heading('Automatic awards','Freight contracts')+'<p>Deliver the required loads before the deadline. Payment is automatic.</p>'+contracts.map(([g,n,end,reward])=>'<div class="entry"><b>'+g+' · '+currency(reward)+'</b><br>'+Math.min(n,s.totals[g])+' / '+n+' loads · '+(s.won.includes(g)?'Paid':s.month>=end?'Expired':(end-s.month)+' months left')+'</div>').join('')+'<p>'+event(s)[1]+'</p>'
 if(page==='Bank'&&!s.end)h=heading('Capital & debt','Bank of London')+row('Cash',currency(s.cash[0]))+row('Resale value',currency(worth(s)-s.cash[0]+s.debt))+row('Borrowed',currency(s.debt))+row('Interest / month',currency(s.debt/25))+row('Company value',currency(worth(s)))+action('loan','Borrow £50k','primary',s.debt>=150)+action('pay','Repay £50k','',s.debt<50||s.cash[0]<50)+'<p>Each £50k costs £2k a month. Negative cash at month end means bankruptcy.</p><h3>Latest accounts</h3>'+s.history.slice(-5).reverse().map((v,i)=>row('Month '+(s.month-i),delta(v[0]))).join('')
 el('panel').innerHTML=h
}
function refresh(){update();draw();show();save()}
function clear(){a=b=null;page='Build';lineID=null}
function pause(){speed=0;update()}
function tick(){
 if(s.end)return
 advance(s);progress=0
 if(s.end){speed=0;clear()}
 if(a!==null&&b!==null&&existing(s,a,b)){clear();say('The rival secured that line first.')}
 refresh()
}
function frame(now){
 if(speed&&!document.hidden&&!s.end){progress+=Math.min(180,now-lastTime)*speed/8000;if(progress>=1)tick();else animate()}
 lastTime=now;requestAnimationFrame(frame)
}
function choose(i){
 pause();page='Build'
 if(a===null||b!==null){a=i;b=null}
 else if(a===i){clear()}
 else {let l=existing(s,a,i);if(l){clear();lineID=l.id;page='Fleet'}else{b=i;type=routes(line(a,b)).length?0:2}}
}
function dialog(h){previous=speed;pause();popup.innerHTML=h+action('close','Back to railway','primary');popup.showModal()}
function act(code){
 if(!code)return
 let [cmd,v,w,k]=code.split(':'),i=Number(v),l=s.lines.find(q=>q.id===lineID)
 if(cmd==='close'){popup.close();speed=previous}
 if(cmd==='help')return dialog('<div class="tag">Company handbook</div><h2>How to win</h2><p>Finish month 48 ahead of the Northern & Eastern. Company value is cash plus 70% of railway investment less debt. You lose immediately if cash falls below zero at settlement.</p><p>Pick two towns, select an engine and open the line. It starts running automatically. Pause to plan or use +1 month. Red routes are taken.</p><p>Take coal to Brasswick to make steel, then ship steel to a port. Take grain to Maltby to brew beer. Factories turn one input into one load for next month. Kingswell produces mail.</p><p>Passenger receipts fall as rival services crowd a station. Supply is shared, with priority rotating each month. Forecasts assume current conditions. Select a railway under Fleet to refit, double or sell it.</p><p>The geography and prices are fictional. This is a solo campaign with a computer rival. Your progress saves in this browser.</p>')
 if(cmd==='restart')return dialog('<h2>Start a new company?</h2><p>This replaces the railway saved in this browser.</p>'+action('confirm','Start afresh'))
 if(cmd==='confirm'){popup.close();clear();s=initial();progress=0;speed=0}
 if(cmd==='plus'||cmd==='minus'||cmd==='fit'){zoom=cmd==='fit'?1:Math.min(2.5,Math.max(1,zoom+(cmd==='plus'?.5:-.5)));let t=el('terrain');t.style.width=t.style.height=zoom*100+'%';t.style.minWidth=innerWidth<=820?570*zoom+'px':'';return}
 if(s.end&&cmd!=='confirm')return
 if(cmd==='speed'){speed=i;if(speed&&!s.lines.length)say('Select two towns to build your first service.');update();return}
 if(cmd==='next'){pause();tick();return}
 if(cmd==='page'){if(v==='Build')clear();page=v;lineID=null}
 if(cmd==='town')choose(i)
 if(cmd==='route'){clear();page='Fleet';lineID=i}
 if(cmd==='pick'){pause();a=i;b=Number(w);type=Number(k)}
 if(cmd==='engine')type=i
 if(cmd==='clear')clear()
 if(cmd==='build'&&a!==null&&b!==null){
 let o=line(a,b,type)
 if(build(s,o)){clear();speed=1;s.news.unshift(name(o)+' is open for traffic.');say('Service started · 1× speed')}
 }
 if(cmd==='loan'&&s.debt<150){s.cash[0]+=50;s.debt+=50}
 if(cmd==='pay'&&s.debt>=50&&s.cash[0]>=50){s.cash[0]-=50;s.debt-=50}
 if(l&&!l.owner){
 if(cmd==='upgrade')upgrade(s,l)
 if(cmd==='refit'&&i!==l.type&&s.cash[0]>=20){s.cash[0]-=20;l.type=i}
 if(cmd==='sell'){s.cash[0]+=Math.floor(l.cost*.7);s.lines=s.lines.filter(x=>x!==l);lineID=null}
 }
 refresh()
 if(['route','page','pick','town','clear'].includes(cmd))document.querySelector('aside').scrollTop=0
}
document.addEventListener('click',e=>act(e.target.closest('[data-do]')?.dataset.do))
document.addEventListener('keydown',e=>{if(popup.open)return;if(e.key==='Enter'&&e.target.matches('.stop'))act(e.target.dataset.do);if(e.code==='Space'&&e.target===document.body){e.preventDefault();speed=speed?0:1;update()}})
popup.addEventListener('cancel',()=>{speed=previous;update()})
refresh();requestAnimationFrame(frame)
