import {referenceAudit} from '../empire/model.mjs'
const checks=referenceAudit()
console.table(checks)
if(checks.some(x=>!x.pass))process.exitCode=1
