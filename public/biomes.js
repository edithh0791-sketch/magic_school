import {zoneOrder,W,H} from './atlas.js'

export const size=600
export const spacing=10
export const maskSize=size/spacing+1
export const bleed=spacing/2
const ease=n=>n<0?0:n>1?1:n*n*(3-2*n)
const cross=n=>ease((n+392)/784)

// The wandering transition is shared by all neighbouring chunks, including
// four-way corners. Sampling in world coordinates keeps the alpha values on
// opposite sides of a cache boundary identical.
export function terrainMasks(x,y){
  const midX=x+size/2,midY=y+size/2
  const col=Math.round(midX/(W/3)),row=Math.round(midY/(H/3))
  const cutX=col*(W/3),cutY=row*(H/3)
  const horizontal=col>0&&col<3&&Math.abs(cutX-midX)<size
  const vertical=row>0&&row<3&&Math.abs(cutY-midY)<size
  if(!horizontal&&!vertical)return null
  const left=horizontal?col-1:Math.floor(midX/(W/3)),top=vertical?row-1:Math.floor(midY/(H/3))
  const masks=[]
  for(let j=0;j<=(vertical?1:0);j++)for(let i=0;i<=(horizontal?1:0);i++){
    masks.push({z:zoneOrder[(top+j)*3+left+i],east:i,south:j,bytes:new Uint8ClampedArray(maskSize*maskSize)})
  }
  let index=0
  for(let j=0;j<maskSize;j++){
    const v=y+j*spacing
    for(let i=0;i<maskSize;i++){
      const u=x+i*spacing
      const a=horizontal?cross(u-cutX+81*Math.sin(v/315)+39*Math.sin(v/68+u/231)+17*Math.cos((v+u)/20)):0
      const b=vertical?cross(v-cutY+77*Math.cos(u/349)+36*Math.sin(u/75-v/111)+24*Math.cos((v-u)/27)):0
      let total=0
      for(const m of masks){
        const value=(m.east?a:1-a)*(m.south?b:1-b)
        const accumulated=Math.round(total)
        total+=value*255
        m.bytes[index]=Math.round(total)-accumulated
      }
      index++
    }
  }
  return masks
}
