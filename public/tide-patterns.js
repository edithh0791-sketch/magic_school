// Spatial attacks are telegraphed with the same geometry used to resolve their damage.
export const tides=[
  ['마지막 교정','먹물을 피해 이동하고 금빛 시곗바늘이 멈추면 별 안쪽으로 들어가세요.'],
  ['등대의 춤','두 등대의 빛이 엇갈려요. 바깥으로 달리거나 두 빛 사이로 빠져나가세요.'],
  ['봉오리','밖에서부터 꽃잎이 모여요. 중앙을 벗어나 초록 십자가로 회복하세요.'],
  ['넘어가는 책장','순서대로 접히는 페이지예요. 처음 지나간 줄로 되돌아가세요.'],
  ['고음과 저음','첫 박자의 안쪽에 섰다가 바깥으로 피하세요.'],
  ['고래의 꿈','금빛 별에 모여 잠든 고래를 보호하세요.'],
  ['쏟아지는 비','거꾸로 솟는 빗줄기 사이에 비어 있는 길이 생겨요.'],
  ['급행 열차','열차 세 대가 시차를 두고 달려옵니다. 넘어간 선로가 안전해요.'],
  ['자정 12분 전','시곗바늘이 한 바퀴를 돌 때까지 전투 구역을 넓게 쓰세요.']
]
const point=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r})
export function tidePattern(f,e){
  const b=f.b,h=b.hero,n=e.stage++,z=e.final?0:e.region
  const a=Math.atan2(h.y-e.y,h.x-e.x)
  const drop=(kind,p,r,life,extra)=>b.zones.push({kind,x:p.x,y:p.y,r,life,max:life,damage:e.damage*(e.phase?1.12:1),...extra})
  const pool=(p,r,t)=>drop('lava',p,r,t)
  const beam=(p,angle,width,delay)=>drop('beam',p,693,delay,{angle,width})
  const ring=(p,inner,r,t)=>drop('ring',p,r,t,{inner})
  function safe(p){
    drop('shelter',f.nav.nearest(p),125,2.85,{damage:e.damage*1.54})
    b.notify('hint','금빛 별을 찾아 들어가세요!')
  }
  if(!n||e.final)b.notify('hint',tides[z][0])
  switch(z){
    case 0:
      if(n%3===2){safe(point(h,a+1.14,231));break}
      if(n%3===1){
        ring(e,100,307,1.35)
        ring(e,281,543,2.06)
        for(let j=0;j<5;j++)beam(e,a+j*.628,37,2.8)
        break
      }
      for(let j=0;j<(e.phase?15:10);j++){
        const p=point(h,a+j*.84,j*24)
        pool(p,88,1.23+j*.16)
      }
      break
    case 1:
      for(let j=-1;j<=1;j+=2){
        const p=point(h,a+j*1.57,163)
        for(let k=0;k<3;k++)beam(p,a+j*(k-1)*.7,34,1.37+k*.55)
      }
      break
    case 2:
      for(let j=0;j<8;j++)pool(point(h,j*.785+n,255),96,1.3)
      for(let j=0;j<5;j++)pool(point(h,j*1.257+n,132),76,1.88)
      pool(h,123,2.54)
      b.flowers.push({...f.nav.nearest(point(h,a,334)),life:6})
      break
    case 3:
      for(let j=0;j<5;j++)beam(point(h,a,(j-2)*142),a+Math.PI/2,69,1.13+j*.38)
      break
    case 4:
      ring(h,112,384,1.39)
      pool(h,184,2.36)
      if(e.phase)ring(h,210,440,3.13)
      break
    case 5:
      safe(point(h,a+.82,192))
      break
    case 6:{
      const gap=Math.floor(b.rand()*7)-3
      for(let i=-4;i<5;i++){
        if(i===gap)continue
        for(let j=-1;j<2;j++)pool({x:h.x+123*i,y:h.y-141*j},71,1.62+j*.44)
      }
      break
    }
    case 7:
      for(let j=0;j<3;j++)beam({x:h.x,y:h.y+(j-1)*(n%2?165:-165)},0,81,1.45+j*.55)
      if(e.phase)beam(h,Math.PI/2,65,2.88)
      break
    case 8:
      for(let i=0;i<6;i++)beam(h,i*Math.PI/6+n*.19,36,1.22+i*.45)
      pool(h,124,2.9)
      break
  }
}
