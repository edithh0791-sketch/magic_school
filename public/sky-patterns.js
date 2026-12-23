import {schools} from './skyways.js'

const point=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})
const mid={x:720,y:455}
const shift=(p,x,y)=>({x:p.x+x,y:p.y+y})
const pi=Math.PI
// Each shape is a normal combat zone. Its warning and its hit test share one footprint.
export function pattern(b,e){
 const h=b.hero,k=e.skyBoss,n=e.stage++,a=Math.atan2(h.y-e.y,h.x-e.x)
 const s=n%2?1:-1
 const drop=(kind,p,r,life,extra)=>b.zones.push({kind,x:p.x,y:p.y,r,life,max:life,damage:e.damage,...extra})
 const disk=(p,r,time)=>drop('lava',p,r,time)
 const ray=(p,angle,width,t)=>drop('beam',p,995,t,{angle,width})
 const ring=(p,inner,r,t)=>drop('ring',p,r,t,{inner})
 const safe=(p,t)=>{
    drop('shelter',p,116,t,{damage:e.damage*1.6})
    b.notify('hint','금빛 별 안으로 이동하세요!')
 }
 b.notify('news',schools[k].attack+'　·　'+schools[k].hint)
 switch(k){
  case 0:
   disk(h,88,1.1)
   for(let j=0;j<5;j++)disk(point(h,n+j*1.257,203),95,1.56+j*.25)
   if(e.phase)disk(h,177,2.95)
   break
  case 1:
   for(const sign of [-1,1]){
     ray(shift(h,0,sign*112),sign*s*.12,54,1.46)
     ray(shift(h,0,sign*29),0,55,2.32)
   }
   break
  case 2:{
   const gap=Math.floor(b.rand()*3)-1
   for(let j=-3;j<=3;j++)if(j!==gap){
     ray(shift(h,j*188,0),pi/2-.18*s,73,1.7)
     disk(shift(h,j*188,0),78,2.3)
   }
   break
  }
  case 3:
   for(const sign of [1,-1])ray(shift(mid,sign*s*311,0),pi/2,321,sign>0?1.66:2.86)
   break
  case 4:{
   for(let j=0;j<8;j++)disk(point(h,j*pi/4+n,249),101,1.31)
   for(let j=0;j<4;j++)disk(point(h,j*pi/2+n,140),85,1.98)
   disk(h,105,2.73)
   b.flowers.push({x:(720+h.x)/2,y:455,life:5})
   break
  }
  case 5:
   for(let j=0;j<9;j++)disk({x:h.x+183*Math.cos(j*2*pi/8+n),y:h.y+134*Math.sin(j*2*pi/8+n)},89,1.2+j*.24)
   disk(h,95,2.22)
   break
  case 6:
   ray(mid,0,79,1.14)
   for(const sign of [1,-1])ray(shift(mid,0,sign*152),0,84,2.22)
   if(e.phase)ray(mid,-.28*s,62,3.1)
   break
  case 7:
   ring(e,117,435,1.73)
   disk(e,189,2.8)
   break
  case 8:
   safe({x:720+252*(h.x>720?1:-1),y:455+s*84},2.71)
   break
  case 9:
   for(let j=0;j<4;j++){
     for(let m=-1;m<=1;m++)disk(shift(h,m*163+j*s*64,Math.sin(j*pi/2)*91),77,1.18+j*.51)
   }
   break
  case 10:
   for(let j=0;j<7;j++)ray(e,a+j*pi/7*s,48,1.45+j*.36)
   break
  case 11:
   for(let j=-1;j<=1;j++)ray(shift(h,177*j,0),.79*s,59,1.58+j*.45)
   ray(mid,0,66,2.96)
   break
  case 12:
   for(let j=-3;j<=3;j++){
     if(j===s)continue
     ray(shift(h,j*141,0),pi/2,69,2.3-Math.abs(j)*.31)
   }
   break
  case 13:
   for(const side of [1,-1]){
     disk({x:720+(h.x-720)*side,y:h.y},108,1.19)
     disk(shift(h,side*225,0),143,2.3)
   }
   if(e.phase)ring(h,94,380,2.92)
   break
  case 14:
   for(let j=-2;j<=2;j++)ray(shift(h,j*149*s,0),pi/2,72,2.16+j*.49)
   break
  case 15:
   for(let j=-1;j<=1;j++)ray(h,a+j*1.04,56,1.84+j*.57)
   disk(h,181,3.07)
   break
  case 16:
   ring(h,114,239,1.68)
   ring(h,356,614,1.68)
   disk(h,158,2.8)
   if(e.phase)ring(h,312,475,2.8)
   break
  case 17:
   for(const sign of [1,-1]){
     ray(shift(mid,0,sign*166),0,75,1.29)
     ray(shift(mid,0,sign*86),0,32,1.88)
   }
   safe(shift(mid,(h.x>720?1:-1)*112,0),2.91)
   break
  case 18:{
   const q={x:h.x>.5*1440?905:535,y:455+44*s}
   if(n%3===0){
     for(let j=0;j<7;j++)disk(point(mid,n+j*2*pi/7,202),101,1.2+.21*j)
     if(e.phase)ray(mid,0,51,1.88)
     safe(q,3.8)
   }else if(n%3===1){
      for(let j=0;j<5;j++)ray(e,a+j*pi/5,44,1.3+.55*j)
      if(e.phase)ring(e,193,306,2.89)
   }else{
     disk(h,124,1.38)
     for(const sign of [1,-1]){
       ray(shift(mid,sign*s*301,0),pi/2,314,sign>0?2.12:3.54)
     }
     if(e.phase)ray(mid,0,61,2.82)
   }
   break
  }
 }
}
