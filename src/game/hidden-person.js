import * as T from 'three'

export const hiddenPersonPalettes=Object.freeze({
 grass:Object.freeze({body:0x5c7048,limbs:0x48593b,head:0x566742}),
 cement:Object.freeze({body:0x77746d,limbs:0x615f59,head:0x706d67}),
 brick:Object.freeze({body:0x80594a,limbs:0x69483e,head:0x765244}),
 tree:Object.freeze({body:0x66533a,limbs:0x4e3f2d,head:0x5c4932}),
 garden:Object.freeze({body:0x64684a,limbs:0x4c563e,head:0x74664a}),
 building:Object.freeze({body:0x928b7b,limbs:0x706e64,head:0x847d70})
})

// A compact, low-detail silhouette that can take colours from its hiding spot.
// Keep it as ordinary meshes: the campus renderer batches static architecture.
export function createHiddenPerson({setting='grass',colors={}}={}){
 const base=hiddenPersonPalettes[setting]
 if(!base)throw new RangeError(`Unknown hidden person setting: ${setting}`)
 const {body,limbs,head}=Object.assign({},base,colors)
 const person=new T.Group()
 person.name='hidden-person'
 const materials={
  body:new T.MeshStandardMaterial({color:body,roughness:.96}),
  limbs:new T.MeshStandardMaterial({color:limbs,roughness:.98}),
  head:new T.MeshStandardMaterial({color:head,roughness:.96})
 }
 function capsule(name,radius,length,material,x,y,z,angle=0){
  const mesh=new T.Mesh(new T.CapsuleGeometry(radius,length,3,8),materials[material])
  mesh.name=name
  mesh.position.set(x,y,z)
  mesh.rotation.z=angle
  mesh.castShadow=true
  mesh.receiveShadow=true
  person.add(mesh)
  return mesh
 }
 capsule('body',.105,.19,'body',0,.455,0)
 capsule('left-arm',.037,.17,'limbs',-.143,.445,0,-.2)
 capsule('right-arm',.037,.17,'limbs',.143,.445,0,.2)
 capsule('left-leg',.044,.172,'limbs',-.061,.13,0)
 capsule('right-leg',.044,.172,'limbs',.061,.13,0)
 const face=new T.Mesh(new T.SphereGeometry(.091,12,8),materials.head)
 face.name='head'
 face.position.set(0,.686,0)
 face.castShadow=face.receiveShadow=true
 person.add(face)
 return person
}
