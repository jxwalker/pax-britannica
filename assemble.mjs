import fs from 'node:fs'
fs.mkdirSync("worker",{recursive:true})
let read=p=>fs.readFileSync(p,'utf8'),game=read('lib/game.mjs').replaceAll('export ','')
let page=read('index.html').replace('/*style*/',read('style.css')).replace('/*code*/',()=>game+'\n'+read('client.js'))
let pictures=Object.fromEntries(['cabinet','london','shire'].map(x=>['/'+x+'.webp',fs.readFileSync('public/'+x+'.webp').toString('base64')]))
let rail=read('rail/index.html').replace('/*railcss*/',()=>read('rail/style.css')).replace('/*railjs*/',()=>read('rail/economy.mjs').replaceAll('export ','')+'\n'+read('rail/play.js'))
let sea=read('empire/model.mjs').replaceAll('export ','')
let atlas=read('empire/index.html').replace('/*css*/',()=>read('empire/style.css')).replace('/*code*/',()=>[sea,read('empire/coasts.js'),read('empire/strategy.js'),read('empire/dispatch.js'),read('empire/play.js')].join('\n'))
fs.writeFileSync('worker/index.js',game+'\n'+sea+'\n'+read('empire/server.js')+'\nconst atlas='+JSON.stringify(atlas)+';'+'\nconst rail='+JSON.stringify(rail)+', page='+JSON.stringify(page)+', pictures='+JSON.stringify(pictures)+';\n'+read('backend.js'))
