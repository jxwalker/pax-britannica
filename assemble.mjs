import fs from 'node:fs'
fs.mkdirSync("worker",{recursive:true})
let read=p=>fs.readFileSync(p,'utf8'),game=read('lib/game.mjs').replaceAll('export ','')
let page=read('index.html').replace('/*style*/',read('style.css')).replace('/*code*/',()=>game+'\n'+read('client.js'))
let pictures=Object.fromEntries(['cabinet','london'].map(x=>['/'+x+'.webp',fs.readFileSync('public/'+x+'.webp').toString('base64')]))
fs.writeFileSync('worker/index.js',game+'\nconst page='+JSON.stringify(page)+', pictures='+JSON.stringify(pictures)+';\n'+read('backend.js'))
