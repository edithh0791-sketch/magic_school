import assert from 'node:assert/strict'
import test from 'node:test'
import {size,terrainMasks,maskSize} from '../public/biomes.js'
import {W,H,regionAt} from '../public/atlas.js'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {Nouvel} from '../public/nouvel.js'
import {walkPin,clickMap,markers,mapPos,layerControls,mapPin} from '../public/worldmap.js'

test('Terrain layers remain normalized and meet at all internal edges and crossings',()=>{
 const cache=[]
 const count=maskSize*maskSize
 const id=(x,y)=>y/size*(W/size)+x/size
 for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){
   const masks=terrainMasks(x,y)||[{z:regionAt({x,y}),bytes:new Uint8Array(count).fill(255)}]
   const tile=cache[id(x,y)]=[]
   const sums=new Uint16Array(count)
   for(const {z,bytes} of masks){
     assert.ok(z>=0&&z<9)
     tile[z]=bytes
     for(let i=0;i<count;i++)sums[i]+=bytes[i]
   }
   assert.ok(sums.every(n=>n===255))
   for(let k=0;k<9;k++){
     const left=cache[id(x-size,y)]?.[k],up=cache[id(x,y-size)]?.[k]
     const side=tile[k]
     for(let i=0;i<maskSize;i++){
       if(x)assert.equal(side?.[maskSize*i]||0,left?.[maskSize*i+maskSize-1]||0)
       if(y)assert.equal(side?.[i]||0,up?.[count-maskSize+i]||0)
     }
   }
 }
})
for(const World of [Expedition,Nouvel]){
 test(World.name+' map projections, layers and navigation stay aligned with accessible points',()=>{
  const p=loadProfile({level:21,travel:{finale:2}})
  const b=new Battle(p)
  const f=new World(b)
  f.enter()
  const canvas={getBoundingClientRect:()=>({left:23,top:5,width:343,height:267})}
  f.layer=2
  assert.ok(markers(f).length>=22)
  f.layer=1
  const chests=markers(f)
  assert.equal(chests.length,f.ocean?27:36)
  for(const zoomed of [false,true]){
    f.zoomed=zoomed
    for(const o of chests){
      f.selection=regionAt(o)
      assert.match(layerControls(f),/aria-pressed="true">보물/)
      const rx=o.x/W*(zoomed?3:1),ry=o.y/H*(zoomed?3:1)
      const point=mapPos(canvas,{clientX:23+343*(rx%1),clientY:5+267*(ry%1)},f)
      f.pin=clickMap(f,point)
      assert.equal(f.pin,o)
      assert.ok(mapPin(f).includes('flag'))
      assert.equal(regionAt(f.pin),f.selection)
    }
  }
  const target=chests.find(o=>!regionAt(o))
  f.pin=target
  assert.ok(walkPin(f))
  assert.equal(f.guide,target)
  assert.ok(b.destination)
  f.cancel()
  f.pin=null
  assert.ok(!walkPin(f))
  assert.equal(mapPin(f),'')
 })
}
