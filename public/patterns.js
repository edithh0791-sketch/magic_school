import {dist} from './atlas.js'
import {pick} from './events.js'
export const patterns=[
  null,
  ['바람개비','네 방향의 회오리 사이로 파고드세요.'],
  ['꽃비','발밑에 피는 꽃봉오리에서 벗어나고 초록 십자가로 회복하세요.'],
  ['밀려오는 파도','파란 고리 안쪽이나 바깥으로 피하세요.'],
  ['초침 돌리기','시계방향으로 차례차례 터지는 마법진을 피하세요.'],
  ['초승달 갈기','수호자가 순간이동한 뒤 남긴 별의 궤적에서 벗어나세요.'],
  ['눈꽃 소나기','기둥 사이를 걸어 얼음비를 피하세요.'],
  ['교차하는 태엽','엇갈리는 두 광선의 틈으로 도망치세요.'],
  ['화구 폭발','고리와 운석이 겹치기 전에 이동하세요.'],
  ['별자리 연주','별비가 그치면 금빛 음표로 들어가서 노래를 멈추세요.']
]
export function insideZone(h,z){
  if(z.kind==='beam'){
    const x=h.x-z.x,y=h.y-z.y,s=Math.sin(z.angle),c=Math.cos(z.angle)
    return Math.abs(x*c+y*s)<z.r&&Math.abs(y*c-x*s)<z.width
  }
  const d=dist(h,z)
  if(z.kind==='shelter')return d>z.r
  if(z.kind==='ring')return d<z.r&&d>z.inner
  return d<z.r
}
const rad=Math.PI/180
const pt=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})
export function guardianMove(f,e){
  const b=f.b,h=b.hero
  const region=e.final?9:e.region
  const n=e.stage++
  const strength=e.phase?1.12:1
  const zone=(kind,p,r,d,extra={})=>b.zones.push({
    x:p.x,y:p.y,r,life:d,max:d,kind,damage:e.damage*strength,guardian:true,...extra
  })
  const beam=(p,a,d,w=43)=>zone('beam',p,493,d,{angle:a,width:w})
  const blast=(p,r,d)=>zone('lava',p,r,d)
  const a=Math.atan2(h.y-e.y,h.x-e.x)
  if(!n||e.final)b.notify('hint',patterns[region][0]+'!')
  switch(region){
    case 1:
      for(let i=0;i<2;i++)for(let j=0;j<2;j++)
        beam(e,a+j*Math.PI/2+i*38*rad,1.42+i*.86,35)
      break
    case 2:
      blast(h,113,1.3)
      for(let i=0;i<5;i++)blast(pt(h,a+i*72*rad,174),78,1.88)
      b.flowers.push({...f.nav.nearest(pt(h,a+1,203)),life:5})
      break
    case 3:
      zone('ring',e,231,1.2,{inner:91})
      zone('ring',e,392,1.88,{inner:207})
      zone('ring',e,528,2.52,{inner:380})
      break
    case 4:
      for(let i=0;i<12;i++)blast(pt(h,rad*i*30,140),73,1+i*.155)
      blast(h,105,2.9)
      break
    case 5:{
      const prev={x:e.x,y:e.y}
      const next=f.nav.nearest(pt(h,a,173))
      for(let i=0;i<6;i++)blast({x:e.x+(next.x-e.x)*i/6,y:e.y+(next.y-e.y)*i/6},79,1.1+i*.16)
      if(dist(e.home,next)<733){b.burst(prev,'#ffb3fa',119);Object.assign(e,next);b.burst(e,'#ffa3ff',110)}
      break
    }
    case 6:
      for(let i=-2;i<=2;i++){
        for(let j=-1;j<=1;j++){
          blast({x:h.x+197*i+49*j,y:h.y+109*j},53,1.6+j*.45)
        }
      }
      break
    case 7:
      for(let j=0;j<3;j++)beam(h,(n%2?1:-1)*j*60*rad,1.38+.6*j,55)
      break
    case 8:
      zone('ring',e,340,1.68,{inner:160})
      for(let j=0;j<5;j++)blast(pt(h,a+rad*j*142,j*48),79,1.25+j*.41)
      break
    case 9:{
      if(n%2===1){
        const q=f.nav.nearest(pt(h,a+Math.PI*.5,174))
        zone('shelter',q,112,3.2,{damage:e.damage*1.5})
        b.notify('hint','금빛 음표 안으로 들어오세요!')
        break
      }
      const vertical=n%4===2,gap=pick([-2,-1,1,2],b.rand)
      for(let i=-4;i<=4;i++)if(i!==gap){
        for(let j=0;j<(e.phase?3:2);j++){
          const x=i*109,y=j*120-78
          blast({x:h.x+(vertical?y:x),y:h.y+(vertical?x:y)},60,1.55+j*.42)
        }
      }
      break
    }
  }
}
