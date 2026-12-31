const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:640,height:480}})
  await page.setContent(fs.readFileSync('index.html','utf8').replace('<script src="campus.js"></script>',''))
  const source=fs.readFileSync('src/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
  window.checkWalk=()=>{
   const step=.5,x0=-90,z0=-65,cols=361,rows=261,total=cols*rows
   const results=[]
   for(let floor=0;floor<4;floor++){
    const seen=new Uint8Array(total),queue=new Int32Array(total)
    let head=0,tail=0
    function add(i,j){
     if(i<0||j<0||i>=cols||j>=rows)return
     const n=j*cols+i
     if(seen[n])return
     seen[n]=1;queue[tail++]=n
    }
    for(const [name,u,v,yaw,pitch,h,level=0,upper=false] of views){
     if(level||(!upper&&h)|| (upper?Math.round((h-1.65)/3.7):0)!==floor)continue
     const i=Math.round((u-x0)/step),j=Math.round((v-z0)/step)
     for(const di of [-1,0,1])for(const dj of [-1,0,1]){
      const x=x0+(i+di)*step,z=z0+(j+dj)*step
      const m=walker.resolve(floor,null,u,v,x,z)
      if(m&&m.deck===floor&&m.active===null)add(i+di,j+dj)
     }
    }
    while(head<tail){
     const n=queue[head++],i=n%cols,j=Math.floor(n/cols),u=x0+i*step,v=z0+j*step
     for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const a=i+di,b=j+dj
      if(a<0||b<0||a>=cols||b>=rows||seen[b*cols+a])continue
      const m=walker.resolve(floor,null,u,v,x0+a*step,z0+b*step)
      if(m&&m.deck===floor&&m.active===null)add(a,b)
     }
    }
    for(const p of allPeople.filter(p=>p.floor===floor+1)){
     const [u,,v]=p.position
     let nearest=Infinity
     const i=Math.round((u-x0)/step),j=Math.round((v-z0)/step)
     for(let a=i-5;a<=i+5;a++)for(let b=j-5;b<=j+5;b++){
      if(a<0||b<0||a>=cols||b>=rows||!seen[b*cols+a])continue
      const x=x0+a*step,z=z0+b*step
      const height=walker.height(floor,null,x,z)
      if(Math.abs(height-(p.object.position.y-(p.pose==='lying'?.105*(floor===0?.72:.78):0)))<.7)
       nearest=Math.min(nearest,Math.hypot(x-u,z-v))
     }
     results.push({id:p.id,hint:p.hint,nearest:Number.isFinite(nearest)?+nearest.toFixed(2):null})
    }
   }
   return results
  }`
  const js=require('esbuild').buildSync({stdin:{contents:source,resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
  await page.addScriptTag({content:js})
  const results=await page.evaluate(()=>window.checkWalk())
  console.log(JSON.stringify(results,null,2))
  const failed=results.filter(p=>p.nearest===null||p.nearest>2)
  if(failed.length){console.error('Needs review:',failed.map(p=>p.id).join(', '));process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
