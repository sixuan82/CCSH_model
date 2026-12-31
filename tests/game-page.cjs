const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const options of [{viewport:{width:960,height:600}},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]){
   const page=await browser.newPage(options)
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   await page.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
   assert.equal((await page.locator('#collectStatus').textContent()).trim(),'已找到 0／10')
   const hints=new Set()
   for(let i=0;i<10;i++){
    hints.add(await page.locator('#personHint').textContent())
    await page.locator('#nextHint').click()
   }
   assert.equal(hints.size,10)
   await page.locator('#mode').click()
   assert.equal(await page.locator('#collect').isVisible(),false)
   await page.locator('#mode').click()
   assert.deepEqual(errors,[])
   await page.close()
  }
  console.log('game page: desktop and mobile hints and modes OK')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
