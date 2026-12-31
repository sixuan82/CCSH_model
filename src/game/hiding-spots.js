import {northLevels} from '../routes/north-levels.js'

// Anchors sit beside the walking line. Heights follow the local gallery datum.
// Rotation points the shallow side of the figure towards the wall.
const north=(floor,x,landmark,setting='tile')=>({
 floor,position:[x,northLevels[floor-1]+.02,-29.08],
 yaw:[17,35].includes(x)?Math.PI:Math.PI/2,
 pose:[17,35].includes(x)?'wall':'lying',
 setting:[17,35].includes(x)?setting:'cement',
 hint:floor+' 樓，信義樓／教資中心外廊，靠教室側的'+landmark+([17,35].includes(x)?'':'地板邊緣')
})
const east=(floor,z,landmark,setting='renai')=>({
 floor,position:[48.04,northLevels[floor-1]+.02,z],yaw:Math.PI/2,pose:'wall',setting,
 hint:floor+' 樓，仁愛樓外廊，靠窗側的'+landmark
})
const south=(floor,x,landmark,setting='tile')=>({
 floor,position:[x,[0,3.7,7.4,11.1][floor-1]+.02,34.23],yaw:Math.PI/2,pose:'lying',setting,
 hint:floor+' 樓，忠孝樓東棟連廊，靠校門側的'+landmark
})
const ground=(x,z,landmark,setting,y=0,yaw=0)=>({
 floor:1,position:[x,y,z],yaw,setting,pose:setting==='yellow'?'wall':'lying',hint:'一樓，'+landmark
})
export const hidingSpots=[
 ground(44.686,-22.107,'圖書館黃色入口旁的門柱','yellow',1.129,3*Math.PI/4),
 ground(39.0,-12,'圖書館木花架柱旁的地板','cement',0,0),
 ground(5.5,35.42,'穿堂東側的公告板底座旁','cement',0,Math.PI/2),
 ground(-16,50.55,'忠孝樓西棟紅磚路邊緣','brick',0,Math.PI/2),
 ground(7.8,28.4,'穿堂出口階梯西側邊緣','cement',0,0),
 ground(40.2,-15.9,'圖書館木花架南端旁的地板','cement',0,Math.PI/2),
 north(2,-5.5,'西段圓窗'),north(2,1,'西段圓窗東側'),
 north(2,7.3,'教室門邊'),north(2,12.8,'教資中心轉角'),
 east(2,-20.3,'北端窗框'),east(2,8,'長廊中段窗框'),
 north(3,-5.5,'西段圓窗'),north(3,.8,'圓窗東側'),
 north(3,12.8,'教資中心轉角'),north(3,22.8,'洗手槽旁'),
 east(3,-20.3,'北端窗框'),east(3,15.53,'南側長廊窗框'),
 north(4,-5.5,'西段圓窗'),north(4,12.8,'教資中心轉角'),
 north(4,17,'洗手槽西側'),north(4,35,'花架東側'),
 east(4,-20.3,'北端窗框'),east(4,15.53,'南側長廊窗框'),
 ...[2,3,4].map(f=>south(f,20,'東側欄牆旁的地板','cement')),
 ...[2,3,4].map(f=>south(f,30.8,'花盆旁的地板','cement'))
]

function shuffle(items,random){
 const out=[...items]
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}

// Allocate 2–3 per floor and prefer spots unused in the previous round.
export function chooseHidingSpots(previous=[],random=Math.random){
 const floors=shuffle([1,2,3,4],random),old=new Set(previous),chosen=[]
 for(const [i,floor] of floors.entries()){
  const pool=hidingSpots.filter(s=>s.floor===floor)
  const available=shuffle(pool.filter(s=>!old.has(s)),random)
  const fallback=shuffle(pool.filter(s=>old.has(s)),random)
  chosen.push(...available.concat(fallback).slice(0,i<2?3:2))
 }
 return shuffle(chosen,random)
}
