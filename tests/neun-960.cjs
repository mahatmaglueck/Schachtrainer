/* Die Aufstellungen aus src/app/46b-schach960.js für die Tests am Server: genau die Funktionen, die auch im Browser laufen. */
const fs=require('node:fs'),path=require('node:path')
const s=fs.readFileSync(path.join(__dirname,'../src/app/46b-schach960.js'),'utf8'),a=s.indexOf('function neunReihe'),e=s.indexOf('// Die Nummer zu einer Startstellung')
if(a<0||e<a)throw Error('neunReihe fehlt')
module.exports=new Function(s.slice(a,e)+';return{neunReihe,neunFen}')()
