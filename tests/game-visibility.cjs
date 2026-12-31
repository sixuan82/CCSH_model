const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  await page.setContent(fs.readFileSync('index.html','utf8').replace('<script src="campus.js"></script>',''))
  const source=fs.readFileSync('src/main.js','utf8').trimEnd().replace(/requestAnimationFrame\(frame\)$/,'')+`
  window.checkSpots=(sheet)=>{
   r.setPixelRatio(1);r.setSize(240,160);r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false
   const gl=r.getContext(),testCam=new T.PerspectiveCamera(55,1.5,.06,600)
   const a=new Uint8Array(240*160*4),b=new Uint8Array(a.length),results=[]
   for(const p of allPeople)p.object.visible=false
   function pixels(out){drawCampus(testCam);gl.readPixels(0,0,240,160,gl.RGBA,gl.UNSIGNED_BYTE,out)}
   for(const p of allPeople){
    const center=new T.Vector3(0,.4,0).applyMatrix4(p.object.matrixWorld)
    const yaw=p.yaw
    const side=p.pose==='wall'?new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)):new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar((p.hint.includes('公告板')||p.hint.includes('信義樓'))?-1:1)
    testCam.position.copy(center).addScaledVector(side,2.15)
    testCam.position.y+=1.15
    testCam.lookAt(center);testCam.updateMatrixWorld()
    p.object.visible=true;pixels(a)
    const png=sheet?r.domElement.toDataURL('image/png'):null
    p.object.visible=false;pixels(b)
    let changed=0
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>9)changed++
    let approachable=false
    const floor=p.floor-1,base=p.object.position.y-(p.pose==='lying'?.105*(p.floor===1?.72:.78):0)
    for(const radius of [.5,1,1.5,2,2.5]){
     for(let i=0;i<16;i++){
      const angle=i*Math.PI/8,u=center.x+radius*Math.cos(angle),v=center.z+radius*Math.sin(angle)
      const move=walker.resolve(floor,null,u,v,u,v)
      if(move&&move.deck===floor&&move.active===null&&Math.abs(walker.height(floor,null,u,v)-base)<.65)approachable=true
     }
    }
    results.push({id:p.id,hint:p.hint,changed,approachable,...(png?{png}:{})})
   }
   return results
  }`
  const js=require('esbuild').buildSync({stdin:{contents:source,resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
  await page.addScriptTag({content:js})
  const sheet=process.argv.includes('--sheet')
  const results=await page.evaluate(sheet=>window.checkSpots(sheet),sheet)
  if(sheet){
   const cards=results.map(x=>'<div><img src="'+x.png+'"><p>'+x.hint+'</p></div>').join('')
   await page.setViewportSize({width:1280,height:900})
   await page.setContent('<style>body{margin:0;background:#222;color:white;font:13px sans-serif;display:grid;grid-template-columns:repeat(5,1fr)}img{width:100%;display:block}p{margin:5px 8px 14px}</style>'+cards)
   const dir=path.resolve('..','work')
   fs.mkdirSync(dir,{recursive:true})
   await page.screenshot({path:path.join(dir,'hiding-spots-sheet.png'),fullPage:true})
  }
  console.log(JSON.stringify(results.map(({png,...rest})=>rest),null,2))
  const low=results.filter(x=>x.changed<8||!x.approachable)
  if(low.length){console.error('Low visibility:',low.map(x=>x.id).join(', '));process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
