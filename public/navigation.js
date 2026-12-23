import {W,H,inside,dist} from './atlas.js'
// One grid for click-to-move, keyboard collisions, companions and quest guidance.
const size=24, cols=W/size, rows=H/size, N=cols*rows
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const index=p=>Math.floor(p.y/size)*cols+Math.floor(p.x/size)
const center=i=>({x:(i%cols+.5)*size,y:(Math.floor(i/cols)+.5)*size})

export class Navigation {
  constructor(world){
    this.blocked=new Uint8Array(N)
    this.cost=new Float32Array(N)
    this.parent=new Int32Array(N)
    this.seen=new Uint8Array(N)
    for(const o of [...world.walls,...world.ponds]){
      const rx=Math.ceil((o.rx+15)/size),ry=Math.ceil((o.ry+15)/size)
      const col=Math.floor(o.x/size),row=Math.floor(o.y/size)
      for(let y=Math.max(0,row-ry);y<=Math.min(rows-1,row+ry);y++)
        for(let x=Math.max(0,col-rx);x<=Math.min(cols-1,col+rx);x++){
          const i=y*cols+x
          if(inside(center(i),o,15))this.blocked[i]=1
        }
    }
    for(let i=0;i<N;i++) if(i%cols<3||i%cols>=cols-3||i<cols*3||i>=N-cols*3)this.blocked[i]=1
  }
  free(p){return p.x>=0&&p.x<W&&p.y>=0&&p.y<H&&this.blocked[index(p)]===0}
  nearest(p){
    if(this.free(p))return {x:p.x,y:p.y}
    const x=clamp(Math.floor(p.x/size),3,cols-4),y=clamp(Math.floor(p.y/size),3,rows-4)
    for(let r=0;r<60;r++){
      let best=null
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
        const q={x:(x+i+.5)*size,y:(y+j+.5)*size}
        if(this.free(q)&&(!best||dist(p,q)<dist(p,best)))best=q
      }
      if(best)return best
    }
    throw new Error('Unable to find walkable ground')
  }
  resolve(mover,old){
    if(this.free(mover))return
    const y=mover.y
    mover.y=old.y
    if(this.free(mover))return
    mover.x=old.x;mover.y=y
    if(!this.free(mover))mover.y=old.y
  }
  sight(a,b){
    // Visit every grid cell the segment crosses. Spaced samples could miss a clipped
    // corner and leave a player walking in place forever at some frame rates.
    if(!this.free(a)||!this.free(b))return false
    let x=Math.floor(a.x/size),y=Math.floor(a.y/size)
    const gx=Math.floor(b.x/size),gy=Math.floor(b.y/size)
    const sx=Math.sign(b.x-a.x),sy=Math.sign(b.y-a.y)
    const dx=sx?size/Math.abs(b.x-a.x):Infinity,dy=sy?size/Math.abs(b.y-a.y):Infinity
    let tx=sx?((x+(sx>0?1:0))*size-a.x)/(b.x-a.x):Infinity
    let ty=sy?((y+(sy>0?1:0))*size-a.y)/(b.y-a.y):Infinity
    while(x!==gx||y!==gy){
      if(x!==gx&&y!==gy&&Math.abs(tx-ty)<1e-9){
        if(this.blocked[y*cols+x+sx]||this.blocked[(y+sy)*cols+x])return false
        x+=sx;y+=sy;tx+=dx;ty+=dy
      }else if(x===gx||y!==gy&&ty<tx){y+=sy;ty+=dy}
      else{x+=sx;tx+=dx}
      if(this.blocked[y*cols+x])return false
    }
    return true
  }
  path(from,to){
    const goal=this.nearest(to)
    if(this.sight(from,goal))return [goal]
    const start=index(this.nearest(from)),end=index(goal)
    const {cost,parent,seen,blocked}=this
    seen.fill(0);cost.fill(Infinity);cost[start]=0
    const queue=[]
    const push=(idx,priority)=>{
      let at=queue.length
      while(at){
        const above=(at-1)>>1
        if(queue[above].priority<=priority)break
        queue[at]=queue[above]
        at=above
      }
      queue[at]={idx,priority}
    }
    function pop(){
      const first=queue[0],last=queue.pop()
      if(queue.length){
        let i=0
        while(2*i+1<queue.length){
          let j=i*2+1
          if(j+1<queue.length&&queue[j+1].priority<queue[j].priority)j++
          if(queue[j].priority>=last.priority)break
          queue[i]=queue[j];i=j
        }
        queue[i]=last
      }
      return first.idx
    }
    push(start,0)
    const steps=[1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1]
    while(queue.length){
      const i=pop()
      if(seen[i])continue
      seen[i]=1
      if(i===end)break
      for(let k=0;k<8;k++){
        const j=i+steps[k]
        if(seen[j]||blocked[j])continue
        if(k>=4&&(blocked[i+(k%2?-1:1)]||blocked[i+(k<6?cols:-cols)]))continue
        const score=cost[i]+(k<4?1:Math.SQRT2)
        if(score>=cost[j])continue
        parent[j]=i
        cost[j]=score
        const dx=Math.abs(j%cols-end%cols),dy=Math.abs(Math.floor(j/cols)-Math.floor(end/cols))
        push(j,score+Math.max(dx,dy)+.4142*Math.min(dx,dy))
      }
    }
    if(!seen[end])return []
    const raw=[]
    for(let j=end;j!==start;j=parent[j])raw.push(center(j))
    raw.push(center(start))
    raw.reverse()
    raw.push(goal)
    const route=[]
    let anchor=from
    for(let i=0;i<raw.length;){
      let j=i
      while(j+1<raw.length&&this.sight(anchor,raw[j+1]))j++
      route.push(raw[j])
      anchor=raw[j];i=j+1
    }
    return route
  }
}
