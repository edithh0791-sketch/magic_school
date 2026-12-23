// Combat effects use elapsed simulation time. No random samples are taken from the game.
// All geometry is local to the caster, the missile, or its actual impact point.
import {glow,star,oval,PI,TAU} from './art.js'

const {cos,sin,sqrt}=Math
const paths=new Map()
function shape(c,d,fill,edge,w=2){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  const path=paths.get(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(edge){
    c.lineWidth=w
    c.strokeStyle=edge
    c.stroke(path)
  }
}
function stroke(c,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function beam(c,x,y,length,width,angle,col){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  const g=c.createLinearGradient(0,0,0,-length)
  g.addColorStop(0,'#fffff2')
  g.addColorStop(.13,col+'ec')
  g.addColorStop(.62,col+'73')
  g.addColorStop(1,col+'00')
  c.fillStyle=g
  c.beginPath()
  c.moveTo(-width,0);c.lineTo(-width*.3,-length)
  c.lineTo(width*.3,-length);c.lineTo(width,0);c.fill()
  c.fillRect(-2,-length,4,length)
  star(c,0,0,width*.8,'#fffce7')
  c.restore()
}
function ribbon(c,x,y,angle,r,wide,col){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(r/100,wide/100)
  shape(c,'M-107 -26Q6 87 95 -44Q42 75 -107 -26Z',col,'#fff4da',2)
  shape(c,'M-60 22Q14 61 70 2Q29 63 -60 22Z','#ffffec')
  c.restore()
}
function burst(c,r,col,p,count=13){
  for(let j=0;j<count;j++){
    const a=j*2.4+p*.48,d=r*(.1+sqrt(p)*(.55+.035*(j%14))),x=cos(a)*d,y=sin(a)*d*.69-52*p
    star(c,x,y,(j%4?7:15)*(1-p*.5),j%2?'#fffdee':col,4,a)
    if(!(j%3))oval(c,x,y,3,3,'#fff')
  }
}
function wheel(c,r,p,col,n=8){
  c.save()
  c.scale(1,.63)
  c.rotate(-p*.82)
  const d=r*(.74+.26*Math.min(1,p*5))
  oval(c,0,0,d,d,col+'16',col,4)
  oval(c,0,0,d*.92,d*.92,null,'#fffadd',1.8)
  for(let i=0;i<n;i++){
    c.rotate(TAU/n)
    c.beginPath()
    c.arc(0,0,d*.78,0,TAU/(n*1.38))
    stroke(c,col+'ba',6)
    star(c,0,d*.93,d*.083,col,4,0,.45)
    star(c,0,d*.93,d*.053,'#fffff4')
  }
  c.restore()
}
function snow(c,x,y,r,t){
  c.save();c.translate(x,y);c.rotate(t)
  const m=r/47
  c.scale(m,m)
  for(let j=0;j<6;j++){
    c.rotate(PI/3)
    shape(c,'M0 -47L4 -34L2 -26L12 -34L8 -24L3 -21L0 -6L-3 -21L-8 -24L-12 -34L-2 -26L-4 -34Z','#edfffe','#32c5ff',1.5)
  }
  star(c,0,0,14,'#b3fffe',6,0,.67)
  c.restore()
}
function gear(c,x,y,r,t,col){
  c.save();c.translate(x,y);c.rotate(t)
  const m=r/48
  c.scale(m,m)
  for(let j=0;j<10;j++){
    c.rotate(TAU/10)
    shape(c,'M-12 -37L-8 -39L-6 -48L6 -48L8 -39L12 -37L10 -32L-10 -32Z',col,'#ffffed',1.3)
  }
  oval(c,0,0,35,35,col+'49','#193a68',8)
  oval(c,0,0,35,35,null,col,5)
  for(let j=0;j<5;j++){
    c.rotate(TAU/5)
    shape(c,'M-2 -30L0 -19L2 -30Z','#fff')
  }
  c.restore()
}
function bud(c,x,y,r,t,col){
  c.save()
  c.translate(x,y);c.rotate(t)
  const m=r/42
  c.scale(m,m)
  for(let j=0;j<5;j++){
    c.rotate(TAU/5)
    shape(c,'M0 0C-28 -16 -15 -48 0 -37C15 -48 28 -16 0 0Z',col,'#fff2c3',2.2)
  }
  star(c,0,0,22,'#ffd668',5,t,.55)
  oval(c,0,0,8,8,'#ffffb5')
  c.restore()
}
function musicNote(c,x,y,r,t,col){
  c.save()
  c.translate(x,y);c.rotate(t)
  const m=r/36
  c.scale(m,m)
  shape(c,'M-6 14V-34C14 -24 24 -12 8 4Q13 -11 0 -13V20C0 37 -31 34 -24 20Q-20 11 -6 14Z','#fffdeb',col,3.5)
  c.restore()
}
function blade(c,x,y,a,z,col){
  c.save()
  c.translate(x,y);c.rotate(a);c.scale(z,z)
  shape(c,'M0 -96L13 -33L8 -24L32 -31L26 -18L6 -14L5 12L0 21L-5 12L-6 -14L-26 -18L-32 -31L-8 -24L-13 -33Z',col,'#fffee3',2.2)
  shape(c,'M0 -90L1 -24L-9 -32Z','#ffffff')
  shape(c,'M0 -73L10 -33L5 -26Z','#47378279')
  star(c,0,-20,9,'#ffee87')
  c.restore()
}
function shield(c,x,y,a,z,col){
  c.save()
  c.translate(x,y);c.rotate(a);c.scale(z,z)
  shape(c,'M0 -60Q9 -45 43 -45L37 10Q27 42 0 60Q-27 42 -37 10L-43 -45Q-9 -45 0 -60Z','#425392bd',col,5)
  shape(c,'M0 -49L0 47Q-19 32 -28 8L-32 -35Q-13 -35 0 -49Z',col+'98','#fff5cb')
  star(c,0,-4,31,'#fff7ac')
  c.restore()
}
function sigil(c,s,p,col){
  // Six different constellations rise behind the student during awakening.
  const lines=[
    [[-54,-17],[-61,-72],[-22,-36],[0,-44],[22,-36],[61,-72],[54,-17],[66,1],[0,55],[-66,1],[-54,-17],[-19,0],[0,55],[19,0],[54,-17]],
    [[-65,-40],[-24,-14],[-32,-71],[0,-48],[32,-71],[24,-14],[65,-40],[51,2],[66,14],[0,63],[-66,14],[-51,2],[-65,-40]],
    [[-58,-27],[-11,-50],[43,-40],[62,-61],[52,2],[21,43],[-32,56],[-58,-27],[72,70],[-9,-11],[14,-14]],
    [[-13,-64],[-55,-27],[-67,15],[-39,54],[14,59],[60,28],[8,28],[-30,-10],[-13,-64],[43,-16],[75,-6],[43,-16],[33,-48],[43,-16],[13,-6],[43,-16],[53,7]],
    [[-72,-52],[-63,-10],[-25,21],[-52,-51],[-25,21],[0,61],[25,21],[52,-51],[25,21],[63,-10],[72,-52],[63,-10],[33,-7],[0,61],[-33,-7],[-63,-10]],
    [[0,-61],[-15,-32],[-88,-57],[-55,-6],[-14,19],[-27,57],[0,35],[27,57],[14,19],[55,-6],[88,-57],[15,-32],[0,-61],[0,35]]
  ][s]
  c.save()
  c.translate(0,-176-40*p)
  c.scale(1.65+.36*p,1.65+.36*p)
  c.beginPath()
  for(const pt of lines)c.lineTo(...pt)
  stroke(c,col,5)
  stroke(c,'#fffde7',1.75)
  for(const [x,y] of lines){
    glow(c,x,y,11,col)
    star(c,x,y,5,'#fffdeb')
  }
  c.restore()
}

function skyFire(c,r,p,col,sun,strong){
  const a=sun?.17:-.24
  const s=1.2-p*.65
  if(sun){
    const y=-r*(.42+p*.36)
    glow(c,0,y,r*.6,'#ffaf28cb')
    star(c,0,y,r*.43,col,12,a+p,.66)
    star(c,0,y,r*.368,'#ffffad',12,a+p,.66)
    oval(c,0,y,r*.2,r*.2,'#ffd458','#fffdea',5)
    for(let j=0;j<3;j++)beam(c,(j-1)*r*.35,0,r*1.4,r*.1*s,(j-1)*.2,col)
  }else{
    beam(c,0,-24,r*(1.4-p),r*.15*s,a,col)
    star(c,0,-35,r*.43*s,'#ff8c248c',8,p,.42)
    star(c,0,-35,r*.33*s,'#ffffb0',8,p,.42)
  }
  const n=strong?10:6
  for(let j=0;j<n;j++){
    const theta=TAU*j/n,h=r*(.07+p*.6),d=(.21+sqrt(p)*.68)*r
    const x=d*cos(theta),y=d*.62*sin(theta)
    if(sun)star(c,x,y,h*.41,'#fff7a8',4,p,.25)
    else{
      c.save()
      c.translate(x,y-108*sin(PI*p))
      c.rotate(j+p*4)
      shape(c,'M-7 1L-2 -24L8 4L-2 11Z',j%2?'#ffeb78':'#ff9661','#fef1c0')
      c.restore()
    }
  }
}
function hail(c,r,p,col,beat){
  for(let j=0;j<8;j++){
    const a=j*PI/4+p*.38+beat*.39
    const d=r*(.6+.32*p),x=cos(a)*d,y=sin(a)*d*.65
    const s=r*(.13+.19*sin(j*18+p)*.5)
    const g=c.createLinearGradient(0,y,0,y-175)
    g.addColorStop(0,'#3e6eeebb');g.addColorStop(.63,col+'51');g.addColorStop(1,'#58fff100')
    c.fillStyle=g
    c.beginPath();c.moveTo(x-36,y);c.lineTo(x+28,y+4);c.lineTo(x+35,y-193);c.lineTo(x-15,y-178);c.fill()
    snow(c,x,y-s*.5-91*p,s,p+(j%2)*.25)
  }
}
function thorns(c,r,p,col,form,beat){
  const outer=form==='bloom'
  for(let j=0;j<(outer?13:7);j++){
    const a=2.399*j+beat*.69+(outer?2*p:.33*p),d=r*(.45+.12*(j%4))*(.82+.37*p)
    const x=d*cos(a),y=d*.73*sin(a)
    if(outer){
      ribbon(c,x,y-70*p,a+PI/2,r*.3,52,j%2?col:'#db78fa')
    }else{
      c.beginPath()
      c.moveTo(x*.7,y*.74)
      c.quadraticCurveTo(x-47,y-72,x,y-109*p)
      stroke(c,'#276441',9)
      stroke(c,'#7fe49e',5)
    }
    bud(c,x,outer?y-70*p:y-109*p,r*(.09+j%3*.025)*(.72+sin(PI*p)*.55),a+p,j%3===2?'#fff7d9':col)
  }
}
function concert(c,r,p,col,hymn,beat){
  c.save()
  c.scale(1,.64)
  for(let j=0;j<4;j++){
    c.beginPath()
    const d=r*(.34+.58*p)-9*j
    c.arc(0,0,d,beat+p*1.3,beat+p*1.3+5.6)
    stroke(c,j===0?col:'#fffee2',j===0?6:1.6)
  }
  c.restore()
  for(let j=0;j<8;j++){
    const a=PI*j/4+p*.9+beat*.67,d=r*(.4+.5*p)
    const x=cos(a)*d,y=sin(a)*d*.63
    if(hymn&&j%2===1)beam(c,x,y,240,27,0,col)
    else musicNote(c,x,y-p*70,r*.11,p-.55,col)
  }
}
function wave(c,r,p,col,beat){
  for(let j=0;j<9;j++){
    const a=j*TAU/9+p*.9+beat
    const x=cos(a)*r*.62,y=sin(a)*r*.43
    c.save()
    c.translate(x,y-p*71)
    c.rotate(a+PI/2)
    const z=(.43+.5*sqrt(p))*(r/222)
    c.scale(z,z)
    shape(c,'M-80 11Q-25 23 -11 -31Q2 -85 42 -52Q9 -37 61 -4Q22 -13 5 10Q-25 43 -80 11Z','#177cdeaf','#b1faff',3)
    shape(c,'M-29 1Q-9 -58 12 -52Q-2 -26 26 -20Q3 -11 -29 1Z','#56f9f7')
    for(let k=0;k<4;k++)oval(c,7+19*k,-66+sin(k-p)*27,5+k,5+k,col+'5c','#fff',2)
    c.restore()
  }
}
function thunder(c,r,p,col){
  const jolt=Math.floor(p*13)
  for(let j=0;j<5;j++){
    const x=cos(j*TAU/5)*r*(.51+.24*p),y=sin(j*TAU/5)*r*.55
    c.beginPath()
    c.moveTo(x,y)
    for(let k=1;k<=9;k++)c.lineTo(x+sin(jolt+j*90+k*37)*34,y-k*(j%2?34:24))
    stroke(c,'#5569fc',13)
    stroke(c,col,8)
    stroke(c,'#ffffff',3)
    star(c,x,y,25,'#fffefa')
  }
}
function blades(c,r,p,col,beat,form){
  const night=form==='eclipse'||form==='flash'
  const n=form==='crimson'||form==='eclipse'?3:2
  const dir=beat%2?1:-1
  for(let j=0;j<n;j++){
    const a=(TAU*j/n+beat*1.53+dir*p*2.15)
    c.save()
    c.translate(0,-55)
    c.rotate(sin(beat*2.2+j)*.71)
    c.scale(1,.64)
    const d=r*(.53+sqrt(p)*.28)
    const x=cos(a)*d,y=sin(a)*d
    ribbon(c,x,y,a-PI/2,r*.73,r*.69,col)
    if(night){
      ribbon(c,x*.86,y*.86,a-PI/2,r*.57,r*.59,'#5540a2')
      blade(c,x,y,a+PI*.23,.94,col)
    }else{
      star(c,x,y,r*.1,'#ffe4a3')
      star(c,x,y,r*.065,'#fffdf3')
    }
    c.restore()
  }
}
function fortress(c,r,p,col,royal,beat){
  for(let j=0;j<6;j++){
    const a=j*PI/3+.27*p+beat*.41,d=r*(.74+.17*p),x=cos(a)*d,y=sin(a)*d*.65-43
    if(royal){
      beam(c,x,y,337,45,0,col)
      blade(c,x,y-49,-PI,1.24,col)
    }else shield(c,x,y-27*p,cos(a)*.24,1.19,col)
  }
}

// The effect pass sits below enemy telegraphs and figures. Reduced motion keeps a
// single radius marker, so a player can still judge the reach of multi-hit casts.
export function drawSpell(c,f,reduce){
  const {x,y,r,color:col,beat,angle,form}=f
  const p=1-f.life/f.max
  c.save()
  c.translate(x,y)
  c.lineJoin='round'
  c.globalAlpha=Math.min(1,(1-p)*2.35)
  if(reduce){
    if(form!=='strike')oval(c,0,0,r,r*.72,col+'28',col,3)
  }else if(form==='strike'){
    c.translate(0,-53)
    c.rotate(angle)
    ribbon(c,0,0,-PI*.25,r,r*.38,col)
    star(c,0,0,r*.59*(1-p),'#fff4b4')
    burst(c,r,col,p,5)
  }else{
    const edge=r*(.39+.61*sqrt(p))
    glow(c,0,-38,r*.76,col+'99')
    oval(c,0,0,edge,edge*.64,col+'24',col,3)
    if(!['flash','scarlet','crimson','eclipse','bomb','fleet','flare','strike'].includes(form))wheel(c,r,p,col)
    switch(form){
      case 'soul':
        for(let j=0;j<8;j++){
          const a=PI*.25*j+p*.68
          beam(c,cos(a)*r*.71,sin(a)*r*.42,272,31,cos(a)*.61,col)
        }
        sigil(c,beat,p,col)
        break
      case 'suns':case 'dawn':case 'flare':case 'fleet':case 'bomb':case 'meteor':
        skyFire(c,r,p,col,form==='suns'||form==='dawn',form==='dawn'||form==='fleet')
        break
      case 'ice':case 'aurora':hail(c,r,p,col,beat);break
      case 'thunder':thunder(c,r,p,col);break
      case 'bastion':case 'crown':fortress(c,r,p,col,form==='crown',beat);break
      case 'flash':case 'scarlet':case 'crimson':case 'eclipse':
        blades(c,r,p,col,beat,form);break
      case 'brambles':case 'bloom':case 'thorn':thorns(c,r,p,col,form,beat);break
      case 'hymn':case 'chorus':case 'echo':concert(c,r,p,col,form==='hymn',beat);break
      case 'foam':case 'tide':wave(c,r,p,col,beat);break
      case 'watch':case 'fortress':
        for(let j=0;j<3;j++){
          const a=j*TAU/3+p
          gear(c,cos(a)*r*.69,sin(a)*r*.39-55,form==='watch'?34:51,-p*3,col)
        }
        break
      case 'rain':case 'polaris':
        c.rotate(angle)
        for(let j=0;j<3;j++){
          const dx=(j-1)*42+80*p
          oval(c,dx,-47,13,r*(.62-j*.1),col+'29',col,5)
          star(c,dx,-37-r*(.59-j*.1),17,'#fff')
        }
        break
      case 'mirror':case 'dirks':
        for(let j=0;j<6;j++){
          const a=j*TAU/6+p*1.8,d=r*(1-.35*p)
          blade(c,sin(a)*d,-cos(a)*d*.59-53,a,1,col)
        }
        break
    }
    burst(c,r,col,p,form==='soul'?25:13)
  }
  c.restore()
}

export function specialMissile(c,m,t){
  const col=m.color
  switch(m.form){
    case 'rain':case 'polaris':{
      const large=m.form==='polaris'
      if(large){
        c.scale(1.42,1.42)
        c.fillStyle='#fffdd4';c.fillRect(-162,-1.75,161,3.5)
      }
      shape(c,'M-6 0L-19 -10L22 0L-19 10Z',large?'#faff9e':'#eafff1','#007c83',1.6)
      shape(c,'M-68 -10L-50 -8L-40 -1L-6 -1L-6 1L-40 1L-50 8L-68 10L-58 0Z','#ffffe3')
      if(large)star(c,7,0,18,'#fff',4,t,.21)
      break
    }
    case 'dirks':case 'mirror':
      blade(c,-12,0,PI*.5,.57,col)
      break
    case 'foam':
      oval(c,0,0,19,19,'#0a96bc93','#bcffff',2)
      oval(c,6,-8,7,4,'#eeffff')
      oval(c,-17,11,8,8,'#2fd7ff6b','#e2ffff',2)
      break
    case 'ice':
      snow(c,0,0,25,t*4)
      break
    case 'fortress':case 'watch':case 'lark':
      gear(c,-4,0,16,t*6,col)
      star(c,-4,0,13,'#fffad8',5,t,.5)
      break
    default:return false
  }
  return true
}
export function deviceBody(c,device,t){
  const {form,color}=device
  if(form==='mirror')return false
  const main=form==='fortress'
  const wing=form==='lark'
  gear(c,0,0,main?43:36,t*1.9,color)
  c.rotate(-.12+sin(t*3)*.11)
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    c.translate(14,0)
    c.rotate(wing?sin(11*t)*.24:-.1)
    if(wing)shape(c,'M0 -3Q9 -15 39 -18Q33 -6 19 -5L30 -4Q25 5 12 6L21 10Q17 18 0 8Z','#f7fcff','#a76b2a')
    else shape(c,'M3 -16L28 -13L39 -18L40 4L9 7Z','#244765',color,3)
    c.restore()
  }
  oval(c,0,0,26,24,'#fff1a7','#673c3c',3)
  oval(c,0,3,23,18,'#101d38','#bc9b7c',2)
  for(const x of [-8,8])oval(c,x,1,3.8,6.1,color)
  star(c,0,-23,10,'#ff9a33',5,t*.3,.6)
  star(c,0,-23,7,'#ffffd6',5,t*.3,.6)
  return true
}
