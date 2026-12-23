import {button,row} from './ui.js'
import {students} from './game.js'
import {clockText} from './atlas.js'
import {ingredients,rooms,furniture,pairOf,bondLevel,columns,cells,plantedLimit,friendCount} from './household.js'
import {tableTitles} from './table-stories.js'
import {duets,ensemble,harmony} from './duets.js'

export const dormTitles={hall:'별빛 기숙사',furnish:'방 꾸미기',table:'친구와 저녁 식사',farm:'창가 텃밭',kitchen:'기숙사 부엌'}
const picture=(sheet,i)=>`<canvas width="180" height="180" data-sprite="${sheet} ${i}"></canvas>`
const decor=i=>picture(i<9?'decor1':'decor2',i%9)
const food=i=>picture('kitchen',i)
const sum=list=>list.reduce((a,b)=>a+b,0)
const mature=d=>d.beds.filter(b=>b?.left===0).length
const home=()=>`<div class="split">${button('기숙사','hall')}${button('텃밭','farm')}${button('부엌','kitchen')}${button('초대','table')}</div>`
const stage=(f,edit=false)=>{
  const d=f.t.dorm
  return `<section class="loft"><canvas id="roomStage" width="1280" height="720" aria-label="${rooms[d.room][0]}"></canvas>
    <div class="roomTitle">${rooms[d.room][0]}　·　${clockText(f.date)}</div>
    ${edit?`<div class="floorTiles">${Array.from({length:cells},(_,n)=>{
      const occupant=d.plan.indexOf(n)
      const title=(Math.floor(n/columns)+1)+'열 '+(n%columns+1)+'번'+(occupant>=0?' · '+furniture[occupant].name:'')
      return `<button data-act="tile-${n}" aria-label="${title}" title="${title}" aria-pressed="${d.plan[f.decor??0]===n}"><i></i></button>`
     }).join('')}</div>`:''}</section>`
}
const link=(act,image,title,caption)=>`<button class="roomLink" data-act="${act}">${image}<div><strong>${title}</strong><small>${caption}</small></div><b>›</b></button>`
export function mealStatus(d){
  const meal=ingredients[d.dish]
  return meal?row(meal.dish+' · '+meal.effect,Math.ceil(d.remaining)+'초'):''
}
function welcome(f){
  const p=f.b.profile,t=f.t,d=t.dorm,guest=ensemble(p)
  return `<div class="loftLayout">
    <div>${stage(f)}<div class="roomNote"><h3>${students[p.student].name}${guest?' · '+students[guest.j].name:''}</h3>
    <small>${guest?guest.skill.name+'　·　우정 '+guest.rank+'단계　·　전투 중 공명 [2]':'부엌에서 한 접시 준비하고 식탁에 친구를 초대해 보세요.'}</small></div></div>
    <div class="roomLinks">
    ${link('table',decor(7),'친구 초대','저녁 이야기 '+friendCount(t)+' / 15')}
    ${link('kitchen',food(6),'요리하기','재료 '+sum(d.pantry)+'개 · 요리 '+sum(d.meals)+'개')}
    ${link('farm',food(0),'창가 텃밭',mature(d)?'수확할 작물 '+mature(d)+'개':'재배 중 '+d.beds.filter(Boolean).length+' / '+plantedLimit(d))}
    ${link('furnish',decor(2),'방 꾸미기','가구 '+d.owned.filter(Boolean).length+' / 18')}
    </div></div>
    ${mealStatus(d)}
    <div class="split hallNav">${button('아침까지 쉬기','sleep',true,f.fighting)}${button('학생 교대','student')}${button('마굿간','stable')}${button('교내 의뢰','jobs')}</div>
    <small>아침까지 쉬면 체력과 마나가 가득 차요. 전투 중이 아닐 때 O로 언제든 돌아올 수 있어요.</small>`
}
function furnishings(f){
  const d=f.t.dorm,gold=f.b.profile.gold,id=f.decor??0,picked=furniture[id]
  const allowed=picked.ready(f.t)
  return `<div class="floorLayout">
    <div class="design"><div class="themeList">${rooms.map(([name,hint,ready],i)=>
      `<button class="action ${i===d.room?'primary':''}" data-act="theme-${i}" ${ready(f.t)?'':'disabled'}>${name}${ready(f.t)?'':'<small>'+hint+'</small>'}</button>`).join('')}</div>
    ${stage(f,true)}
    <small>가구를 고른 뒤 놓을 칸을 누르세요. 다른 가구가 있으면 위치를 바꿔요.</small></div>
    <aside class="roomStore"><div class="storeTitle"><b>가구 ${d.owned.filter(Boolean).length} / 18</b><span>${gold} 골드</span></div>
    <div class="collection">${furniture.map(({name},i)=>`<button data-act="decor-${i}" title="${name}" aria-label="${name}" aria-pressed="${i===id}" class="${d.owned[i]?'owned':''}">${decor(i)}<i>${d.owned[i]?d.plan[i]!==-1?'✓':'':'+'}</i></button>`).join('')}</div>
    <div class="shelfPick"><div><h3>${picked.name}</h3>
    <small>${d.owned[id]?d.plan[id]!==-1?'방에 배치됨':'보관 중':!allowed?picked.how:picked.price?picked.price+' 골드':'기념 선물'}</small></div>
    ${d.owned[id]?button('보관','putAway',false,d.plan[id]===-1):button(picked.price?'구매':'받기','buyDecor-'+id,true,!allowed||gold<picked.price)}</div>
    ${button('꾸미기 완료','hall',true)}</aside>
  </div>`
}
function garden(f){
  const d=f.t.dorm,limit=plantedLimit(d)
  const growing=d.beds.filter(plant=>plant?.left>0).length
  const empty=limit-d.beds.filter(Boolean).length
  return `${home()}
    <div class="bedGrid">${d.beds.map((bed,i)=>{
      const herb=ingredients[bed?.seed]
      const ready=bed?.left===0
      return `<section class="newBed ${ready?'mature':''}">${herb?
        food(bed.seed)+'<b>'+herb.name+'</b><small>'+(ready?'수확 가능':Math.ceil(bed.left)+'초 남음')+'</small><meter min="0" max="'+herb.time+'" value="'+(herb.time-bed.left)+'"></meter>':
        i<limit?'<div>＋</div><b>빈 화분</b><small>씨앗 선택</small>':'<div>✧</div><b>잠김</b><small>가구 '+(9+(i-3)*3)+'개</small>'}</section>`
    }).join('')}</div>
    <div class="split">${button('별꽃 1개로 모두 키우기 · '+f.b.profile.flowers+'개 보유','fertilize',false,!growing||!f.b.profile.flowers)}${button('함께 수확 · '+mature(d)*2+'개','harvest',true,!mature(d))}</div>
    <h3>씨앗 상자　·　빈 화분 ${empty}개</h3>
    <div class="seedGrid">${ingredients.map((v,i)=>`<button data-act="plant-${i}" ${!empty?'disabled':''}>${food(i)}<div><b>${v.name} 심기</b><small>${v.time}초 · 보유 ${d.pantry[i]}개</small></div></button>`).join('')}</div>
    <small>씨앗은 무료예요. 모험하는 동안 자라며 화분마다 재료를 두 개씩 얻어요. 가구를 모으면 화분이 늘어납니다.</small>`
}
function kitchen(f){
  const t=f.t,d=t.dorm
  return `${home()}
    <small>한 접시를 만들려면 재료가 하나 필요해요. 직접 먹으면 8분 동안 효과가 나요. 다른 요리를 먹으면 효과가 바뀌고 생선구이는 별도로 적용돼요.</small>
    ${mealStatus(d)}
    <div class="recipeGrid">${ingredients.map((v,i)=>`<article>
      ${food(i+6)}<h3>${v.dish} × ${d.meals[i]}</h3>
      <b>${v.effect}</b>
      <small>${students[i].name}의 단골 메뉴</small>
      <span>${food(i)} ${v.name} × ${d.pantry[i]}</span>
      <div class="split">${button('만들기','bake-'+i,true,!d.pantry[i])}${button('먹기','taste-'+i,false,!d.meals[i])}</div>
    </article>`).join('')}</div>
    <div class="fishMeal"><div><b>신선한 생선 × ${t.fish}</b>${t.food?'　·　'+Math.ceil(t.food)+'초':''}<small>체력 35% 회복 · 5분간 공격 배율 +15% · 최대 15분</small></div>
    ${button('생선구이 먹기','cook',false,!t.fish||t.food>600)}</div>`
}
function supper(f){
  const p=f.b.profile,t=f.t,d=t.dorm,i=p.student
  return `${home()}<div class="seatLead"><i class="voiceFace face${i}"></i><div>
    <h3>${students[i].name}의 식탁　·　${friendCount(t)} / 15</h3>
    <small>좋아하는 요리 한 접시로 초대하세요. 첫 식사에는 이야기가 열리고 두 학생 모두 공명 마법을 배워요.</small></div>
    ${button('학생 교대','student')}</div>
    <div class="supper">${students.map(({name},j)=>{
      if(i===j)return ''
      const k=pairOf(i,j),level=bondLevel(d,k),equipped=d.partner[i]===j,skill=duets[k],recipe=ingredients[j]
      return `<article class="${equipped?'bonded':''}"><div class="pairArt"><i class="voiceFace face${j}"></i>${food(6+j)}</div>
        <div><h3>${name}　<span>${level?'♥ '+level+'단계':'첫 초대'}</span></h3>
        <b>${tableTitles[k]}</b><small>${recipe.dish} × ${d.meals[j]}${!d.meals[j]?'　·　'+recipe.name+' × '+d.pantry[j]:''}</small></div>
        <div class="pairSpell"><b>✦ ${skill.name}</b><small>범위 ${2*skill.n}연타 · ${skill.detail}</small></div>
        <div class="pairButtons">
        ${level===5?'':d.meals[j]?button('한 접시 대접','invite-'+j,true):d.pantry[j]?button('요리 준비','bake-'+j,true):button('재료 기르기','farm')}
        ${level?button(equipped?'공명 해제':'공명 선택','partner-'+j,!equipped):''}</div></article>`
    }).join('')}</div>
    <small>${harmony}회 명중한 뒤 2를 누르면 친구가 나타나 6초간 함께 싸워요. 식사를 한 번 더 하거나 공명을 세 번 쓸 때마다 우정이 깊어집니다. 5단계까지 단계별로 공명 피해가 17%씩 올라요.</small>
    ${button('별의 서고　·　저녁 이야기 다시 읽기','shelf-4')}`
}

export function dormPanel(kind,f){
  return {hall:welcome,furnish:furnishings,farm:garden,kitchen,table:supper}[kind](f)
}
