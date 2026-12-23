import {art,oval,star,glow,TAU} from './art.js'
import {label,sprite} from './sprites.js'
import {visibleGoals} from './sky-battle.js'

export function classroom(c,b,t){
 const id=b.sky.id
 const img=art['pages'+(9+Math.floor(id/4))],w=img.width/2,h=img.height/2
 c.drawImage(img,w*(id%2)+4,h*(Math.floor(id/2)%2)+4,w-8,h-8,-3,-3,1446,816)
 const tint=c.createLinearGradient(0,0,0,810)
 tint.addColorStop(0,'#000e3788')
 tint.addColorStop(.27,'#13143508')
 tint.addColorStop(.75,'#08164111')
 tint.addColorStop(1,'#0c183678')
 c.fillStyle=tint
 c.fillRect(-3,-3,1446,816)
 if(b.sky.weather===4){
   c.strokeStyle='#d6edff86'
   c.lineWidth=1.5
   c.beginPath()
   for(let i=0;i<94;i++){
     const y=(47*i+t*(330+16*(i%5)))%847,x=(i*122.9)%1560-y*.12
     c.moveTo(x,y)
     c.lineTo(x-3,y+18)
   }
   c.stroke()
 }
 if(b.sky.weather===3){
   for(let i=0;i<16;i++)glow(c,124*i,75+47*Math.sin(i+t),189,i%2?'#bd75ff40':'#55fff03d')
 }
}
export function lessonCircles(c,b,t){
 const {lesson:m}=b.sky
 if(m.kind===4&&b.wave===1&&m.progress<m.goal){
    c.save()
    c.lineWidth=5
    c.setLineDash([8,11])
    c.strokeStyle='#194669aa'
    c.lineDashOffset=-t*36
    c.beginPath()
    c.moveTo(m.cart.x,m.cart.y)
    m.points.slice(m.progress).forEach(p=>c.lineTo(p.x,p.y))
    c.stroke()
    c.restore()
    const goal=m.points.at(-1)
    star(c,goal.x,goal.y,20,'#ffe468',5)
 }
 for(const g of visibleGoals(b)){
   const {x,y,r,active,charge,cart}=g
   c.save()
   const tint=active?cart||b.enemies[0]?.lock?.kind===1?'#67ffd1':m.kind===2&&!m.bag?'#95fbff':'#ffe07a':'#d4e8f2'
   if(!active)c.globalAlpha=.64
   oval(c,x,y,r,r,'#11235952','#18335cbb',7)
   oval(c,x,y,r,r,cart?'#12b89d42':'#ffb13531',tint,3)
   c.setLineDash([6,8])
   c.lineDashOffset=t*22
   oval(c,x,y,r-8,r-8,null,tint,2)
   c.setLineDash([])
   if(charge){
     c.strokeStyle='#7affdc'
     c.lineWidth=9
     c.beginPath()
     c.arc(x,y,r,-Math.PI/2,TAU*charge-Math.PI/2)
     c.stroke()
   }
   if(cart)sprite(c,'railcast',3,x,y+18,61,m.progress<3)
   else{
     glow(c,x,y,59,tint+'78')
     for(let i=0;i<4;i++){
       const a=t*.8+i*Math.PI/2
       star(c,x+r*Math.cos(a),y+r*Math.sin(a),active?10:5,tint)
     }
   }
   label(c,g.label,x,cart?y-56:y,m.kind===0?34:22,tint,'#182144')
   c.restore()
 }
}
