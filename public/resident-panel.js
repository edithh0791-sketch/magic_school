import {button as btn,row,icon} from './ui.js'
import {villagers,solveAsWalk,residentGoal} from './residents.js'
import {wildlife} from './atlas.js'
import {bondEffects} from './events.js'
const tiny=(key,i)=>`<canvas width="200" height="200" data-sprite="${key} ${i}" class="smallArt"></canvas>`
const friend=(t,z)=>{
  const v=villagers[z]
  return `<div class="line">${tiny(v.buddy<12?'wild':'wild2',v.buddy%12)}
  <div><h3>${wildlife[v.buddy][0]}</h3><small>${bondEffects[v.element]}</small></div>
  ${btn(t.friend===z?'동행 해제':'동행하기','friend-'+z,t.friend!==z)}</div>`
}
export function friends(t){
  return villagers.map((v,z)=>v&&t.favors[z]===2?friend(t,z):'').join('')
}
export function talk(f){
  const z=f.current.region,v=villagers[z],{t}=f,status=t.favors[z]
  const intro=`<div class="line dialogue">${tiny('folk',z-1)}<div><small>${v.house}</small><h3>${v.name}</h3><p>${status===2?'또 보고 싶었어! 이 친구가 너랑 같이 떠나고 싶대.':v.story}</p></div></div>`
  if(status===2)return intro+friend(t,z)+btn('다시 만나요','close')
  const goal=residentGoal(f,z)
  const complete=goal&&goal.target===f.current
  return intro+`<div class="record"><h3>${v.title}</h3><p>${goal?goal.detail:v.hint}</p>
    <small>보상 · ${wildlife[v.buddy][0]} 동행, 영웅 이상 장비, ${80+z*20} 골드</small></div>
    ${btn(complete?'의뢰 마치기':!status?'도와줄게요':solveAsWalk(z)?'길 찾기':'다시 도전','favor-'+z,true)}
    ${btn('다음에 올게요','close')}`
}
export function activity(f){
  const a=f.activity,v=villagers[a.z]
  const title=`<h3>${v.title}</h3>`
  const action=(s,n)=>`<button data-act="move-${n}" class="tile ${a.z===5&&a.board[n]?'shine':''}" aria-label="${n+1}번">${s}</button>`
  const grid=body=>`<div class="puzzle">${body}</div>`
  const clocks=['12시','3시','6시','9시']
  let body=''
  if(a.z===2){
    const icons=[2,4,6,3]
    body=`${row('찻집 주문',(a.stage+1)+' / 3')}<p>${a.show?'향을 넣는 순서를 외워 주세요. 준비가 되면 아래 버튼을 눌러 따라 해 보세요.':'외운 순서대로 그림을 눌러 주세요.'}</p>
      <div class="brew">${a.board.map((n,i)=>a.show||i<a.index?icon(icons[n]):'<b>?</b>').join('')}</div>
      ${a.show?btn('기억했어요','move-9',true):`<div class="brew">${icons.map((n,i)=>action(icon(n),i)).join('')}</div>`}`
  }else if(a.z===4){
    body=`<p>시계를 누르면 그 시계와 오른쪽 이웃이 함께 세 시간씩 움직여요. 모두 12시로 맞춰 주세요.</p>${grid(a.board.map((n,i)=>action(clocks[n],i)).join(''))}`
  }else if(a.z===5||a.z===7){
    body=`<p>${v.story}</p>${grid(a.board.map((n,i)=>action(a.z===5?n?'✦':'✧':n||' ',i)).join(''))}`
  }else if(a.z===8){
    body=`${row('망치질',a.stage+' / 3')}<p>${v.hint}</p>
      <div id="gauge"><div style="background:#ffe46e;left:${(a.goal-.115)*100}%;width:23%"></div><i id="needle"></i></div>${btn('두드리기　[Space]','move-0',true)}`
  }
  return title+body+`<small>${a.feedback}</small>${btn('처음부터','favor-'+a.z)}`
}
export function thankYou(f){
  const z=f.current.region
  return `<h3>${villagers[z].title} 완료!</h3><p>${f.gift} · 강화 결정 2개, 경험치 95</p>${friend(f.t,z)}
    <small>마물 도감에서 언제든 새 동료를 선택할 수 있어요.</small>${btn('모험 계속하기','close')}`
}
