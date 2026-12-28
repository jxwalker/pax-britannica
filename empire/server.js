async function seaRoom(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply('Invalid request',400)
 let raw=await req.text(),b
 try{if(raw.length<1400)b=JSON.parse(raw)}catch{}
 const valid=x=>typeof x==='string'&&/^[0-9a-f-]{36}$/.test(x)
 if(!valid(b?.key))return reply('Invalid message',400)
 let {op,id,key,c,r,orders}=b,now=Date.now(),expires=now+604800000
 const view=(s,i)=>reply({id,i,me:s.firms[i],rival:s.firms[1-i],own:s.pending[i],cabinet:s.cabinets?.[i],locked:s.pending.map(Boolean)})
 if(['new','join'].includes(op)){
 if(!seaValid(c)&&!longValid(c))return reply('Invalid campaign',400)
 c=longValid(c)?longClean(c):Object.fromEntries(Object.keys(seaConfig()).map(k=>[k,c[k]]))
 }
 if(op==='new'){
 id=crypto.randomUUID()
 let s={keys:[key,null],firms:[b.exchange&&c.era===2?exchangeStart(c,0):seaStart(c),null],pending:[null,null]}
 await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run()
 await db.prepare('INSERT INTO rooms VALUES(?,?,?,?)').bind('sea-'+id,JSON.stringify(s),0,expires).run()
 return view(s,0)
 }
 if(!valid(id))return reply('Invalid invitation',400)
 for(let j=0;j<5;j++){
 const row=await db.prepare('SELECT data, rev FROM rooms WHERE id=? AND expires>?').bind('sea-'+id,now).first()
 if(!row)return reply('Invitation expired or missing',404)
 let s=JSON.parse(row.data),i=s.keys.indexOf(key)
 if(i<0){
 const {era,world,penalty,seed,opening,theory}=s.firms[0].c
 if(s.keys[1])return reply('Both seats taken. Resume in your original browser.',403)
 if(op==='info')return reply({era,world,penalty,seed,opening,theory})
 if(op!=='join'||c.era!==era||c.seed!==seed||c.opening!==opening||c.theory!==theory||c.world!==world||c.penalty!==penalty)return reply('Use the same market conditions as the host',400)
 i=1;s.keys[i]=key;s.firms[i]=s.firms[0].q!=null?exchangeStart(c,1):seaStart(c)
 }else if(op==='turn'&&s.firms[1]&&!s.firms.some(seaEnd)&&s.firms[i].r===r&&s.firms[i].q===b.q&&!s.pending[i]){
 if(s.firms[i].w){
 if(!longValid(c)||['seed','opening','theory'].some(k=>c[k]!==s.firms[i].c[k]))return reply('Invalid cabinet',400)
 s.cabinets??=[null,null];s.cabinets[i]=longClean(c)
 }
 if(!(s.firms[i].q!=null?exchangePlan:seaPlan)(s.firms[i],orders))return reply('Check your orders',400)
 s.pending[i]=orders.map(({k,p,m,t,n})=>({k,p,m,t,n}))
 if(s.pending.every(Boolean)){
 if(s.cabinets){s.firms.forEach((f,a)=>f.c=s.cabinets[a]);delete s.cabinets}
 s.firms=s.firms[0].q!=null?settleExchange(s.firms,s.pending):s.firms.map((f,a)=>seaStep(f,s.pending[a]))
 s.pending=[null,null]
 }
 }else return view(s,i)
 let result=await db.prepare('UPDATE rooms SET data=?,rev=rev+1,expires=? WHERE id=? AND rev=?').bind(JSON.stringify(s),expires,'sea-'+id,row.rev).run()
 if(result.meta.changes)return view(s,i)
 }
 return reply('Please submit again',409)
}
