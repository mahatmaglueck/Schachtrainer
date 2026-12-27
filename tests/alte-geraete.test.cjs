/* Alte Handys: Was der Browser dort nicht kennt, darf nicht im Programm stehen. Das Ziel ist Safari ab iOS 15.4 (iPhone 7, 2016). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..'),lies=f=>fs.readFileSync(path.join(root,f),'utf8')
const FERTIG=['js/st-app.js','js/st-mehr.js','js/st-reference.js','js/st-pgn.js','js/personal.js','js/admin.js','templates/frame.html','templates/turnier.html']
test('Kein Rückblick in Suchmustern: Safari vor iOS 16.4 startet das ganze Programm sonst nicht',()=>{
 for(const f of FERTIG){const m=/.{0,40}\(\?<[=!].{0,40}/.exec(lies(f));assert.equal(m,null,f+': '+m?.[0])}
})
test('Nichts, was erst neuere Browser können, ohne Ersatz',()=>{
 const neu=/\b(?:structuredClone|Promise\.withResolvers|Object\.groupBy|Array\.fromAsync|URL\.canParse)\(|\.(?:toSorted|toReversed|toSpliced|isSubsetOf|union|intersection|difference)\(|\.checkVisibility\(|AbortSignal\.(?:timeout|any)\(|crypto\.randomUUID\(|scheduler\.|startViewTransition\(|requestIdleCallback\(/
 for(const f of FERTIG){const m=new RegExp('.{0,40}(?:'+neu.source+').{0,20}').exec(lies(f));assert.equal(m,null,f+': '+m?.[0])}
})
/* Die umgeschriebenen Muster in 31c-vorlesen.js geben dasselbe wie vorher, sonst fände kein Satz mehr seine Aufnahme. */
const Q=lies('src/app/31c-vorlesen.js'),stueck=(a,b)=>{const i=Q.indexOf(a),j=Q.indexOf(b,i);assert(i>=0&&j>i,a);return Q.slice(i,j)}
const PLS={de:'K D T L S',en:'K Q R B N',fr:'R D T F C',ru:'Кр Ф Л С К',pl:'K H W G S',ja:'K Q R B N',zh:'K Q R B N'}
for(const [LANG,z] of Object.entries(PLS))test('Sätze und Lücken wie vorher: '+LANG,()=>{
 const a=z.split(' '),PL={K:a[0],Q:a[1],R:a[2],B:a[3],N:a[4]}
 const neu=new Function('LANG','PL',stueck('const VL_L =','// Texte, in deren Lücken')+stueck('const VL_NUMMER =','// Den Namen des Spielers')+'return{VL_L,VL_ENG,vlLuecken,vlSaetze,vlDicht}')(LANG,PL),{VL_L,VL_ENG}=neu
 const zug=new RegExp(`O-O(-O)?[+#]?|(?<!\\w)${VL_L}?[a-h]?[1-8]?x?[a-h][1-8](=${VL_L})?[+#]?|\\d+`,'g')
 const satz=new RegExp(`(?<=[.!?…])(?<!(?:^|[\\s：（])\\d+[.…](?=\\s+(?:O-O|${VL_L}?[a-h]?[1-8]?x?[a-h][1-8])))\\s+|\\n|\\s·\\s`+(VL_ENG?'|(?<=[。！？])\\s*(?![」』）])':''))
 let r=7;const rnd=n=>(r=(r*1103515245+12345)%2147483648)%n
 const TEILE=['e4','Sf3','Dxh7#','O-O','O-O-O+','1.','12…','1. e4',' ','  ','\n',' · ','.','!','?','…','。','！','」','）','（','：','a','be4','x','12','e8=D+','Кр','Крe4','Ben','Дe4','#','+','4e5','(', ')','ä','_','王',...a,'h','1','8']
 for(let i=0;i<40000;i++){let t='';for(let k=1+rnd(9);k--;)t+=TEILE[rnd(TEILE.length)]
  assert.equal(neu.vlLuecken(t),t.replace(zug,'#'),'Lücken in '+JSON.stringify(t))
  assert.deepEqual(neu.vlSaetze(t).filter(Boolean),t.split(satz).filter(Boolean),'Sätze in '+JSON.stringify(t))
  const d=t.replace(/[\s·]+/g,' ').trim();assert.equal(neu.vlDicht(t),VL_ENG?d.replace(/(?<=[。！？…]) /g,''):d)}
})
test('Namen und gekürzte Titel wie vorher',()=>{
 const E=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 for(const t of ['Ben Ben','Ben, Ben!','Benjamin','äBen','Ben','(Ben)','Ben-Ben Ben','王Ben 王'])assert.equal(t.replace(new RegExp('(^|\\P{L})'+E('Ben')+'(?!\\p{L})','gu'),'$1#'),t.replace(new RegExp('(?<!\\p{L})'+E('Ben')+'(?!\\p{L})','gu'),'#'),t)
 const kurz=new Function('return '+/const tdKurz = (.*);/.exec(lies('src/app/40b-heute-liste.js'))[1])()
 for(const t of ['Italienisch (Giuoco Piano)','(nur Klammer)','Ab  (c) (d)','X（全）','ohne',null,'a(b','a (b) c'])assert.equal(kurz(t),String(t??'').replace(/(?<=\S)\s*[(（][^()（）]*[)）]$/,''),String(t))
})
