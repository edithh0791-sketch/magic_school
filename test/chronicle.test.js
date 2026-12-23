import test from 'node:test'
import assert from 'node:assert/strict'
import {loadProfile,students} from '../public/game.js'
import {episode,decide,decisionNames,secretAvailable} from '../public/chronicle.js'
import {library,Reader,scenesFor} from '../public/reader.js'
import {chapterCount} from '../public/chapters.js'
const reload=p=>loadProfile(JSON.parse(JSON.stringify(p)))

test('Every illustrated chapter, speaker, and alternative student opening is readable',()=>{
  const intros=new Set()
  for(const student of students.keys()){
    const p=loadProfile({student})
    const t=p.travel
    const reader=new Reader(p)
    intros.add(episode(p,0).pages[0].text)
    for(let id=0;id<chapterCount;id++){
      const scene=episode(p,id)
      assert.ok(scene?.pages.length>=3,'chapter '+id)
      assert.ok(scene.title&&scene.volume)
      assert.equal(reader.begin([id],'library'),true)
      let panel='story'
      let read=0
      while(panel==='story'){
        assert.ok(reader.page?.text?.length>0)
        assert.doesNotMatch(reader.html(),/undefined|NaN/)
        assert.equal(reader.index,read++)
        assert.equal(t.narrator[id],student)
        panel=reader.needsChoice?reader.pick(1):reader.move('forward')
        assert.ok(read<=scene.pages.length)
      }
      assert.equal(read,scene.pages.length)
      assert.equal(panel,'library')
      assert.equal(t.bookmark,null)
    }
    assert.deepEqual(t.decisions,[1,1,1,1])
    assert.doesNotMatch(library(p),/undefined|NaN/)
    assert.deepEqual(reload(p),p)
  }
  assert.equal(intros.size,students.length)
})

test('Skip and reload retain the next mandatory decision and the original narrator',()=>{
  let p=loadProfile({student:5})
  let r=new Reader(p)
  assert.equal(r.begin([0,17,18,19,23,24],'finale'),true)
  r.move('forward')
  const page=r.page
  p=reload(p)
  p.student=3
  r=new Reader(p)
  assert.ok(r.resume())
  assert.deepEqual(r.page,page)
  assert.match(r.page.text,/테오/)
  assert.equal(r.move('skip'),'story')
  for(let i=0;i<3;i++){
    assert.equal(r.id,17+i)
    r.move('skip')
    assert.ok(r.needsChoice)
    const index=r.index
    r.move('forward')
    r.move('skip')
    assert.equal(r.index,index)
    p=reload(p)
    r=new Reader(p)
    assert.ok(r.resume())
    assert.equal(r.index,index)
    assert.ok(r.needsChoice)
    assert.equal(r.pick(2),'story')
    r.move('back')
    assert.equal(r.needsChoice,false)
    assert.equal(r.pick(1),'story')
    assert.equal(p.travel.decisions[i],2)
    r.move('skip')
  }
  assert.equal(r.id,23)
  r.move('skip')
  r.move('skip')
  assert.ok(r.needsChoice)
  assert.equal(r.pick(3),'story')
  assert.ok(r.needsChoice)
  assert.equal(r.pick(1),'story')
  assert.equal(r.move('skip'),'finale')
  assert.deepEqual(p.travel.endings,[true,false,false])
  assert.equal(new Reader(reload(p)).resume(),false)
})

test('All decision combinations change later prose, and unlocked endings replay independently',()=>{
  const routes=new Set()
  const endings=new Set()
  for(let n=0;n<8;n++){
    const p=loadProfile(),t=p.travel
    for(let k=0;k<3;k++){
      assert.ok(decide(t,k,1+((n>>k)&1)))
      assert.ok(!decide(t,k,1))
    }
    const mixed=n!==0&&n!==7
    assert.equal(secretAvailable(t),mixed)
    routes.add(episode(p,23).pages[3].text)
    assert.equal(decide(t,3,3),mixed)
    t.favors.fill(2,1,4)
    assert.ok(secretAvailable(t))
    for(let i=1;i<=3;i++){
      assert.ok(decide(t,3,i))
      endings.add(episode(p,24).pages[3].text)
    }
    const r=new Reader(p)
    for(let i=1;i<=3;i++){
      assert.ok(r.begin([24],'library',true,i))
      r.move('forward')
      r.move('forward')
      assert.match(r.html(),new RegExp(decisionNames[3][i-1]))
      assert.equal(r.needsChoice,false)
      r.move('forward')
      assert.equal(r.page.text,episode(p,24,0,i).pages[3].text)
      assert.equal(r.move('skip'),'library')
      assert.equal(t.decisions[3],3)
    }
    assert.deepEqual(reload(p),p)
  }
  assert.equal(routes.size,8)
  assert.equal(endings.size,3)
})
test('Story triggers follow any regional order, then three exams, the rift, and graduation',()=>{
  const p=loadProfile(),t=p.travel,b={profile:p,stage:0},f={canFinish:false}
  const get=kind=>scenesFor(kind,b,f)
  assert.deepEqual(get('prologue'),[0])
  assert.deepEqual(get('rift'),[])
  assert.deepEqual(get('student'),[])
  t.chapters.push(0)
  let count=0
  for(const z of [3,8,1,6,2,5,4,7]){
    f.current={region:z}
    assert.deepEqual(get('chapter'),[z])
    t.chapters.push(z)
    assert.deepEqual(get('chapter'),[])
    f.lastSeal=z
    t.seals[z]=true
    count++
    const i=[2,5,8].indexOf(count)
    assert.deepEqual(get('seal'),[z+8,...(i===-1?[]:[17+i])])
    t.chapters.push(...get('seal'))
    if(i>-1){
      assert.deepEqual(get('seal'),[17+i])
      decide(t,i,1)
    }
    assert.deepEqual(get('seal'),[])
  }
  for(b.stage=0;b.stage<3;b.stage++){
    assert.deepEqual(get('won'),[20+b.stage])
    t.chapters.push(...get('won'))
  }
  f.canFinish=true
  assert.deepEqual(get('rift'),[23])
  t.chapters.push(23)
  assert.deepEqual(get('finale'),[24])
  assert.deepEqual(get('graduation'),[24,25])
  t.chapters.push(24)
  decide(t,3,2)
  assert.deepEqual(get('graduation'),[25])
  t.chapters.push(25)
  assert.equal(t.chapters.length,26)
})
test('Malformed bookmarks are discarded or constrained on load',()=>{
  const p=loadProfile({travel:{chapters:[0,17,17,chapterCount,-1],bookmark:{id:17,index:55,queue:[0,0,chapterCount,{},'a'],after:'arbitrary'}}})
  assert.deepEqual(p.travel.chapters,[0,17])
  const r=new Reader(p)
  assert.ok(r.resume())
  assert.ok(r.needsChoice)
  assert.equal(r.after,'library')
  assert.deepEqual(r.ids,[0])
  p.travel.bookmark.id=chapterCount
  assert.equal(reload(p).travel.bookmark,null)
  assert.equal(r.begin([chapterCount],'library'),false)
})
