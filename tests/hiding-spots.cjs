const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const lib={exports:{}}
Function('exports','module',buildSync({entryPoints:['src/game/hiding-spots.js'],bundle:true,write:false,platform:'node'}).outputFiles[0].text)(lib.exports,lib)
const {hidingSpots,chooseHidingSpots}=lib.exports
let previous=[]
for(let round=0;round<300;round++){
 const spots=chooseHidingSpots(previous)
 assert.equal(spots.length,10)
 assert.equal(new Set(spots).size,10)
 assert.equal(new Set(spots.map(s=>s.hint)).size,10)
 assert.ok(spots.every(s=>!previous.includes(s)))
 for(const floor of [1,2,3,4]){
  const count=spots.filter(s=>s.floor===floor).length
  assert.ok(count===2||count===3)
 }
 previous=spots
}
assert.ok(hidingSpots.every(s=>s.position.every(Number.isFinite)&&s.hint))
assert.ok(hidingSpots.every(s=>['wall','lying'].includes(s.pose)))
console.log('hiding spots: 300 rounds OK')
