export function createCollection(ids){
 const all=[...ids]
 if(new Set(all).size!==all.length)throw new RangeError('Collection IDs must be unique')
 const known=new Set(all),found=new Set()
 function status(){return {found:found.size,total:all.length,complete:found.size===all.length}}
 return {
  collect(id){
   if(!known.has(id))throw new RangeError(`Unknown collection item: ${id}`)
   if(found.has(id))return false
   found.add(id)
   return true
  },
  has(id){return found.has(id)},
  status,
  reset(){found.clear()}
 }
}
