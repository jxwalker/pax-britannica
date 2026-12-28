import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import app from './dist/server/index.js'
import http from 'node:http'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_big_hydra.sql','utf8'))
const DB={prepare(q){let s=db.prepare(q);return {bind(...x){return {first:()=>s.get(...x),run:()=>({meta:s.run(...x)})}}}}}
http.createServer(async(req,res)=>{let d='';for await(let c of req)d+=c;let out=await app.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:d||undefined}),{DB});res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))}).listen(4714,'127.0.0.1',()=>console.log('http://127.0.0.1:4714'))
