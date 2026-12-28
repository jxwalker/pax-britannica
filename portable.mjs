import app from './dist/server/index.js'
import fs from 'node:fs'
let h=await(await app.fetch(new Request('https://test/'),{})).text()
for(let name of ['london','cabinet'])h=h.replaceAll('/'+name+'.webp','data:image/webp;base64,'+fs.readFileSync('public/'+name+'.webp').toString('base64'))
h=h.replace('<head>','<head>').replace('<html lang="en">','<html lang="en"><meta name="portable">')
fs.mkdirSync('outputs',{recursive:true});fs.writeFileSync('outputs/Pax_Britannica_1914.html',h)
