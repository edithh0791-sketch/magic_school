import {button as btn} from './ui.js'
export const fragments=[
  '먼 옛날, 도시 하나가 빗물 웅덩이에 빠졌다.',
  '웅덩이 옆을 지나던 거인은 도시를 떠 마시고 말았다.',
  '도시를 삼킨 거인이 배를 열고 조심스레 불렀다. “누구 없나요?”',
  '그때부터 누벨에는 천둥이 치면 서로 안부를 묻는 풍습이 생겼다.'
]
export const keys=['D','F','J','K']
const phrase=[0,2,1,3,2,2,1,0,1,3,2,0]
const source=[0,1,-1,-1, 1,1,1,0, -1,0,-1,0, 1,0,1,-1]
export function lightPath(board){
  let x=-1,y=2,d=0
  const points=[[-.1,y+.5]],visited=[]
  for(let i=0;i<70;i++){
    x+=[1,0,-1,0][d]
    y+=[0,1,0,-1][d]
    points.push([x+.5,y+.5])
    if(x<0||x>=4||y<0||y>=4)break
    const k=y*4+x
    visited.push(k)
    if(board[k]===0)d=3-d
    else if(board[k]===1)d^=1
  }
  return {points,visited,escaped:x===4&&y===0}
}
export function oceanGame(z){
  const a={z,done:false,notice:'',board:[],score:0,index:0,playing:false,attempt:0}
  if(z===3)a.board=[2,0,3,1]
  if(z===8)a.board=source.slice()
  return a
}
export const targetTime=(a,k)=>2+k*a.rate
export function startSong(a){
  if(!a||a.z!==4||a.playing||a.done)return
  a.clock=0
  a.playing=true
  a.score=0
  a.index=0
  a.rate=a.assist?1.15:Math.min(1.07,.72+a.attempt*.105)
  a.window=a.assist?.56:Math.min(.5,.29+a.attempt*.083)
  a.notice=''
}
function endIfFinished(a){
  if(a.index!==phrase.length)return
  a.playing=false
  a.done=a.score>=(a.assist?5:8)
  if(!a.done){
    a.attempt++
    a.notice='이번 연주 '+a.score+' / 12　·　다시 시작하면 조금 더 느려져요.'
  }
}
export function advanceSong(a,dt){
  if(!a?.playing)return
  a.clock+=dt
  while(a.index<phrase.length&&a.clock>targetTime(a,a.index)+a.window){
    a.index++
    a.notice='다음 음을 노려요'
  }
  endIfFinished(a)
}
export function moveGame(a,k){
  if(!a||a.done||!Number.isInteger(k))return false
  if(a.z===3&&a.board.includes(k)){
    if(k===a.score){a.score++;a.notice='';a.done=a.score===4}
    else a.notice='앞 문장과 자연스레 이어지는 대목을 찾아요.'
  }
  if(a.z===4&&a.playing&&k>=0&&k<4){
    const error=Math.abs(a.clock-targetTime(a,a.index))
    if(error<=a.window){
      if(phrase[a.index]===k){a.score++;a.notice=error<.11?'완벽해요!':'좋아요!'}
      else a.notice='건반을 확인해요'
      a.index++
      endIfFinished(a)
    }
  }
  if(a.z===8&&a.board[k]>=0&&k>=0&&k<16){
    a.board[k]^=1
    a.score++
    a.done=lightPath(a.board).escaped
  }
  return a.done
}

export function gamePanel(a){
  if(a.z===3)return `<h3>도시를 삼킨 거인</h3><p>찾은 조각을 옛이야기의 순서대로 엮어 주세요.</p>
    <div class="record"><small>이어 붙인 문장　${a.score} / 4</small><p>${fragments.slice(0,a.score).join(' ')}</p></div>
    ${a.board.filter(k=>k>=a.score).map(k=>btn(fragments[k],'seaKey-'+k)).join('')}
    <p class="special">${a.notice}</p>`
  if(a.z===8){
    const path=lightPath(a.board)
    return `<h3>첫 새벽을 비추는 거울</h3><p>왼쪽의 별빛을 오른쪽 위 출구로 보내세요. 거울을 누르면 방향이 바뀌어요.</p>
      <div class="prism"><em>✦</em><strong>➜</strong>
      ${a.board.map((mirror,i)=>`<button data-act="seaKey-${i}" class="${path.visited.includes(i)?'ray':''}" aria-label="${i+1}번 거울" ${mirror<0?'disabled':''}>${mirror<0?'':mirror===0?'╱':'╲'}</button>`).join('')}
      <svg viewBox="0 0 400 400" aria-hidden="true"><polyline points="${path.points.map(([x,y])=>x*100+','+y*100).join(' ')}" fill="none" stroke="#ffdf71" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      ${a.score>=13?'<small>빛이 아래로 갔다가 위로 돌아와야 해요. 아래쪽 거울 세 개를 이용하세요.</small>':''}
      ${btn('처음 배치로','reshuffle')}`
  }
  return `<h3>진주 극장　·　바닷속 왈츠</h3>
    <small>물방울이 금빛 선에 닿을 때 아래 건반을 누르세요. 열두 음 중 ${a.assist?'다섯':'여덟'} 음을 맞히면 성공해요.</small>
    <div class="organ"><div class="track">
      <hr>${phrase.map((v,i)=>`<i data-note="${i}" class="tone${v}" style="left:${12.5+25*v}%"></i>`).join('')}
    </div>
    <div class="keyboard">${keys.map((k,i)=>`<button class="tone${i}" data-act="seaKey-${i}">${k}</button>`).join('')}</div></div>
    <div class="row"><span id="songLabel">${a.notice}</span><strong id="songScore">${a.score} / 12</strong></div>
    ${btn(a.playing?'연주 중…':a.attempt?'다시 연주':'연주 시작','recital',true,a.playing)}`
}
export function showSong(panel,a){
  const notes=panel.querySelectorAll('[data-note]')
  for(let i=0;i<notes.length;i++){
    const y=83-((targetTime(a,i)-a.clock)*51)
    notes[i].hidden=i<a.index||y< -8
    notes[i].style.top=y+'%'
  }
  const label=panel.querySelector('#songLabel')
  if(label.textContent!==a.notice)label.textContent=a.notice
  const score=panel.querySelector('#songScore')
  const text=a.score+' / 12'
  if(score.textContent!==text)score.textContent=text
}
