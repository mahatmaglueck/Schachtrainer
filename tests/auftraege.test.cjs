// Geheimauftrag (#245): Jeder Auftrag passt zu seiner Eröffnung, und in jeder Länge gibt es für beide Farben einen.
const test=require('node:test'),assert=require('node:assert/strict'),{LINIEN,lesen,fehler}=require('../tools/auftraege.cjs')
test('Aufträge passen zu den Eröffnungen',()=>{
 const D=lesen();assert.deepEqual(fehler(D),[]);assert.equal(Object.keys(D).length,LINIEN.length)
 // Kein Auftrag ist ein Zug, den eine andere Eröffnung der App an derselben Stelle lehrt.
 const k=f=>f.split(' ').slice(0,4).join(' '),lehrt=new Set(LINIEN.flatMap(({l})=>l.uci.map((u,i)=>k(l.fen[i])+u)))
 for(const {k:n,l} of LINIEN)for(const [i,u,,ok] of D[n]){assert.ok(!lehrt.has(k(l.fen[i])+u),n+' '+u);assert.ok(ok.split(' ').length<=5,n+' '+u+': zu viele richtige Antworten')}
 // Die Prüfung findet auch wirklich etwas
 assert.ok(fehler({...D,[LINIEN[0].k]:[[2,'a1a5',1,'e7e5','att']]}).length)
})
