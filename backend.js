const cache=new Map()
function picture(path){
 if(!cache.has(path)){
  const raw=atob(pictures[path]), bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  cache.set(path,bytes)
 }
 return cache.get(path)
}
function reply(x,status=200){return Response.json(x,{status,headers:{'Cache-Control':'no-store'}})}
function project(s,i,id){
 let g=s.g
 return reply({g,i,id,waiting:!s.keys[1-s.host],signals:s.signals,locked:s.orders.map(Boolean),own:s.orders[i],rematch:s.rematch,epoch:s.epoch})
}
const legal=(g,i,o)=>choices(g,i).find(a=>a.n===o?.n&&a.stance===o.stance&&a.reserve===o.reserve)
async function room(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply('Invalid request',400)
 let raw=await req.text();if(raw.length>1500)return reply('Message too long',400)
 let b
 try{b=JSON.parse(raw)}catch{return reply('Invalid message',400)}
 if(!b||typeof b!=='object')return reply('Invalid message',400)
 let {id,key,op}=b,now=Date.now()
 if(typeof key!=='string'||!/^[a-f0-9-]{36}$/.test(key))return reply('Missing room key',400)
 if(op==='new'){
 let i=b.side===1?1:0,s={host:i,keys:[null,null],orders:[null,null],signals:[null,null],g:start(),epoch:0,rematch:[false,false]}
 s.keys[i]=key;s.g.p[i].goal=Number(b.goal===1);id=crypto.randomUUID()
 await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run()
 await db.prepare('INSERT INTO rooms VALUES(?,?,?,?)').bind(id,JSON.stringify(s),0,now+604800000).run();return project(s,i,id)
 }
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return reply('Invalid invitation',400)
 for(let attempt=0;attempt<5;attempt++){
 let row=await db.prepare('SELECT data, rev FROM rooms WHERE id=? AND expires>?').bind(id,now).first()
 if(!row)return reply('This room has expired or does not exist.',404)
 let s=JSON.parse(row.data),i=s.keys.indexOf(key),g=s.g
 if(i===-1){
 if(op!=='join'||s.keys[1-s.host])return reply('This seat is unavailable. Open your original browser to resume.',403)
 i=1-s.host;s.keys[i]=key;g.p[i].goal=Number(b.goal===1)
 }else if(op==='get'||op==='join'||b.epoch!==s.epoch||b.turn!==g.r)return project(s,i,id)
 else if(op==='rematch'&&g.end){
 s.rematch[i]=true
 if(s.rematch.every(Boolean)){s.keys.reverse();s.host=1-s.host;s.epoch++;s.g=start();s.rematch=[false,false];i=1-i}
 }else if(!g.end&&s.keys[1-i]&&!s.orders[i]){
 if(op==='signal'&&!s.orders[1-i]&&[0,1,2].includes(b.n))s.signals[i]=b.n
 else if(op==='lock'&&legal(g,i,b.order)){
 s.orders[i]=legal(g,i,b.order)
 if(s.orders.every(Boolean)){s.g=resolve(g,s.orders,s.signals);s.signals=[null,null];s.orders=[null,null]}
 }else return project(s,i,id)
 }else return project(s,i,id)
 let res=await db.prepare('UPDATE rooms SET data=?,rev=rev+1,expires=? WHERE id=? AND rev=?').bind(JSON.stringify(s),now+604800000,id,row.rev).run()
 if(res.meta.changes)return project(s,i,id)
 }
 return reply('The table is busy. Try again.',409)
}
export default {async fetch(req,env){
 let path=new URL(req.url).pathname
 if(path==='/empire/room'){try{return await seaRoom(req,env.DB)}catch{return reply('Shipping office unavailable',503)}}
 if(path==='/room'){try{return await room(req,env.DB)}catch(e){console.error(e.message);return reply('The telegraph is unavailable. Please try again.',503)}}
 if(path in pictures&&Object.hasOwn(pictures,path))return new Response(picture(path),{headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=86400'}})
 return new Response(['/empire','/empire/','/campaign','/campaign/'].includes(path)?atlas:path==='/rail'||path==='/rail/'?rail:page,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}})
}}
