const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
module.exports=async function(browser,out){
 for(const [width,theme] of [[320,'light'],[390,'dark'],[430,'light'],[1280,'light']]){
  const page=await browser.newPage({viewport:{width,height:844},colorScheme:theme})
  page.setDefaultTimeout(5000)
  const html=fs.readFileSync(path.join(__dirname,'../templates/pgn.html'),'utf8').replace('__PGNCFG__',JSON.stringify({lang:'de',token:'test',dav:'/dav',files:'/files'}))
  let source='[Event "A"]\n[White "Vera"]\n[Black "René"]\n\n1. e4 e5 2. Nf3 {Der Springer greift e5 an.} Nc6 (2... d6) *\n\n[Event "B"]\n1. d4 d5 *',writes=0
  await page.route('https://cloud.example/**',async route=>{
   const req=route.request()
   if(req.url().includes('/pgn'))return route.fulfill({contentType:'text/html',body:html})
   if(req.method()==='PUT'){
    if(req.headers()['if-match']!=='"v1"'||writes++)return route.fulfill({status:412})
    source=req.postData()
   }
   await route.fulfill({status:200,body:source,headers:{ETag:'"v1"'}})
  })
  const visit=async write=>page.goto('https://cloud.example/pgn#'+encodeURIComponent(JSON.stringify(['/Vera.pgn',write])))
  try{
   await visit(true)
   await page.locator('#board cg-board piece').first().waitFor()
   assert.equal(await page.locator('#board cg-board piece').count(),32)
   assert.equal(await page.locator('#board coords coord').count(),16)
   assert.ok(await page.locator('#board cg-board').evaluate(b=>{
    const rect=b.getBoundingClientRect(),piece=b.querySelector('piece')
    return rect.width>200&&Math.abs(rect.width-rect.height)<2&&getComputedStyle(piece).backgroundImage.includes('svg')
   }))
   // Dieselben Figuren wie im Trainer
   assert.deepEqual(await page.evaluate(()=>{const look=()=>getComputedStyle(document.querySelector('#board piece.white.king')).backgroundImage,a=look();document.documentElement.dataset.pieces='bauernhain';const b=look();document.documentElement.dataset.pieces='geschnitzt';return[a!==b,a===look()]}),[true,true])
   await page.locator('#moves button').nth(3).click()
   await page.locator('#board square.last-move').first().waitFor()
   assert.equal(await page.locator('#board square.last-move').count(),2)
   await page.locator('#notes button').click()
   assert.equal(await page.locator('#comment').inputValue(),'Der Springer greift e5 an.')
   await page.screenshot({path:path.join(out,'pgn-'+width+'-'+theme+'.jpg'),fullPage:true})
   await page.locator('#comment').fill('Neue Idee')
   await page.locator('#save').click()
   await page.getByText('Notiz gespeichert',{exact:true}).waitFor()
   assert.ok(source.includes('Nf3 {Neue Idee}')&&source.includes('(2... d6)')&&source.includes('[Event "B"]'))
   await page.reload()
   await page.locator('#moves button').nth(3).click()
   await page.locator('#notes button').click()
   assert.equal(await page.locator('#comment').inputValue(),'Neue Idee')
   await page.locator('#games').selectOption('1')
   assert.equal(await page.locator('#moves button').count(),3)
   await page.locator('#comment').fill('Konflikt')
   await page.locator('#save').click()
   await page.locator('p[role=status]').filter({hasText:'extern'}).waitFor()
   assert.ok(!source.includes('Konflikt'))
   await page.locator('#comment').fill('')
   await page.goto('about:blank')
   await visit(false)
   await page.locator('#board cg-board piece').first().waitFor()
   assert.ok(await page.locator('#editor').isHidden())
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }finally{await page.close()}
 }
}
