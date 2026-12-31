import * as T from 'three'

export const hiddenPersonPalettes=Object.freeze({
 grass:Object.freeze({body:0x5c7048,limbs:0x48593b,head:0x566742}),
 cement:Object.freeze({body:0x77746d,limbs:0x615f59,head:0x706d67}),
 brick:Object.freeze({body:0x80594a,limbs:0x69483e,head:0x765244}),
 tree:Object.freeze({body:0x66533a,limbs:0x4e3f2d,head:0x5c4932}),
 garden:Object.freeze({body:0x64684a,limbs:0x4c563e,head:0x74664a}),
 building:Object.freeze({body:0x928b7b,limbs:0x706e64,head:0x847d70}),
 tile:Object.freeze({body:0xdad7c9,limbs:0xcac6b9,head:0xd4d0c3}),
 window:Object.freeze({body:0x596665,limbs:0x505e5c,head:0x606b68}),
 renai:Object.freeze({body:0xeaf0ee,limbs:0xdce3e1,head:0xe3e9e7}),
 yellow:Object.freeze({body:0xffb515,limbs:0xe7a715,head:0xf7ae15})
})

const textureCache=new Map(),geometryCache=new Map()
function sharedGeometry(key,create){
 if(!geometryCache.has(key))geometryCache.set(key,create())
 return geometryCache.get(key)
}
function surfaceTexture(seed,wall=false,muted=false){
 const key=[seed,wall,muted].join(':')
 if(textureCache.has(key))return textureCache.get(key)
 const size=16,data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const cell=(x>>1)+(y>>1)*8
  const n=(cell*37+seed*53+cell*cell*11)%19
  const grout=wall&&(x%8===0||y%6===0)
  const shade=wall?(grout?231:n<3?241:n>15?255:249):muted?(n<3?238:n>15?255:248):(n<3?190:n>15?230:211)
  const i=(y*size+x)*4
  data[i]=data[i+1]=data[i+2]=shade
  data[i+3]=255
 }
 const texture=new T.DataTexture(data,size,size,T.RGBAFormat)
 texture.colorSpace=T.SRGBColorSpace
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearFilter
 texture.generateMipmaps=false
 texture.needsUpdate=true
 textureCache.set(key,texture)
 return texture
}

// A compact, low-detail silhouette that can take colours from its hiding spot.
// Keep it as ordinary meshes: the campus renderer batches static architecture.
export function createHiddenPerson({setting='grass',colors={},scale=1,pose='standing'}={}){
 const base=hiddenPersonPalettes[setting]
 if(!base)throw new RangeError(`Unknown hidden person setting: ${setting}`)
 const {body,limbs,head}=Object.assign({},base,colors)
 const person=new T.Group()
 person.name='hidden-person'
 person.scale.setScalar(scale)
 const materials={
  body:new T.MeshStandardMaterial({color:body,map:surfaceTexture(1,pose==='wall',pose==='lying'),roughness:.96}),
  limbs:new T.MeshStandardMaterial({color:limbs,map:surfaceTexture(4,pose==='wall',pose==='lying'),roughness:.98}),
  head:new T.MeshStandardMaterial({color:head,map:surfaceTexture(7,pose==='wall',pose==='lying'),roughness:.96})
 }
 function capsule(name,radius,length,material,x,y,z,angle=0){
  const mesh=new T.Mesh(sharedGeometry('capsule:'+radius+':'+length,()=>new T.CapsuleGeometry(radius,length,3,8)),materials[material])
  mesh.name=name
  mesh.position.set(x,y,z)
  mesh.rotation.z=angle
  mesh.castShadow=true
  mesh.receiveShadow=true
  person.add(mesh)
  return mesh
 }
 if(pose==='wall'){
  // Arms reach up along the wall. The shallow depth keeps the figure close to it.
  person.scale.set(scale,scale,scale*.48)
  function limb(name,from,to,radius,material){
   const a=new T.Vector3(...from),b=new T.Vector3(...to),direction=b.clone().sub(a)
   const mesh=new T.Mesh(sharedGeometry('capsule:'+radius+':'+direction.length(),()=>new T.CapsuleGeometry(radius,direction.length(),3,8)),materials[material])
   mesh.name=name
   mesh.position.copy(a).add(b).multiplyScalar(.5)
   mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize())
   mesh.castShadow=mesh.receiveShadow=true
   person.add(mesh)
  }
  capsule('body',.105,.19,'body',0,.455,0)
  for(const side of [-1,1]){
   limb(side<0?'left-arm':'right-arm',[side*.09,.53,0],[side*.23,.60,0],.038,'limbs')
   limb(side<0?'left-forearm':'right-forearm',[side*.23,.60,0],[side*.25,.76,0],.034,'body')
   capsule(side<0?'left-leg':'right-leg',.044,.172,'limbs',side*.052,.13,0,side*.05)
  }
  const head=new T.Mesh(sharedGeometry('head',()=>new T.SphereGeometry(.091,12,8)),materials.head)
  head.name='head';head.position.set(0,.686,0)
  head.castShadow=head.receiveShadow=true
  person.add(head)
  return person
 }
 capsule('body',.105,.19,'body',0,.455,0)
 capsule('left-arm',.037,.17,'limbs',-.143,.445,0,-.2)
 capsule('right-arm',.037,.17,'limbs',.143,.445,0,.2)
 capsule('left-leg',.044,.172,'limbs',-.061,.13,0)
 capsule('right-leg',.044,.172,'limbs',.061,.13,0)
 const face=new T.Mesh(sharedGeometry('head',()=>new T.SphereGeometry(.091,12,8)),materials.head)
 face.name='head'
 face.position.set(0,.686,0)
 face.castShadow=face.receiveShadow=true
 person.add(face)
 return person
}


// Clones retain independent transforms and visibility while sharing GPU resources.
export function createPersonLibrary(){
 const templates=new Map()
 return function makePerson({setting='grass',pose='standing',scale=1}={}){
  const key=setting+':'+pose
  if(!templates.has(key))templates.set(key,createHiddenPerson({setting,pose}))
  const person=templates.get(key).clone(true)
  person.scale.multiplyScalar(scale)
  return person
 }
}
