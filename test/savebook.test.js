import assert from 'node:assert/strict'
import test from 'node:test'
import {SaveBook,exportProfile,importProfile,preferences,fileLimit} from '../public/savebook.js'
import {loadProfile} from '../public/game.js'
function memory(){
  const map=new Map()
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))}
}
test('Existing saves stay in slot one and each new adventure has separate progress',()=>{
  const db=memory(),p=loadProfile({level:8,student:5})
  const prefs=preferences({music:false,ai:false})
  db.setItem('astel-v1',JSON.stringify({profile:p,prefs}))
  const s=new SaveBook(db)
  assert.deepEqual(s.read(),{profile:p,prefs})
  assert.equal(s.switchTo(3),undefined)
  for(const slot of [1,2]){
    const fresh=s.switchTo(slot)
    assert.deepEqual(fresh,loadProfile())
    fresh.student=slot
    s.save(fresh,prefs)
  }
  assert.deepEqual(s.switchTo(0),p)
  assert.equal(s.switchTo(2).student,2)
  assert.equal(s.read(1).profile.student,1)
  const resumed=new SaveBook(db)
  assert.equal(resumed.active,2)
  assert.equal(resumed.read().profile.student,2)
})
test('Portable saves omit account and device preferences, validate before replacing, and can be undone',()=>{
  const db=memory(),s=new SaveBook(db),prefs=preferences()
  const a=loadProfile({level:12,student:4,travel:{paths:[0,0,0,0,3],training:[0,0,0,0,3]}})
  const b=loadProfile({level:18,student:2})
  const raw=exportProfile(b)
  assert.ok(!raw.includes('prefs'))
  s.save(a,prefs)
  for(const invalid of [null,'null','{',JSON.stringify({profile:a}),raw+'x',' '.repeat(fileLimit+1)])assert.equal(s.stage(invalid),false)
  assert.ok(s.stage(raw))
  assert.deepEqual(s.read().profile,a)
  assert.deepEqual(s.restore(a,prefs),b)
  assert.deepEqual(s.read(-1).profile,a)
  assert.deepEqual(new SaveBook(db).read().profile,b)
  s.pending=s.read(-1).profile
  assert.deepEqual(s.restore(b,prefs),a)
  assert.deepEqual(s.read(-1).profile,b)
  const forged=JSON.parse(raw)
  forged.profile.travel.paths=[4,88,99]
  forged.profile.level=2
  forged.profile.travel.bookmark={id:88,index:-100}
  const normalized=importProfile(JSON.stringify(forged))
  assert.ok(!normalized.travel.paths.some(Boolean))
  assert.equal(normalized.travel.bookmark,null)
  assert.deepEqual(preferences({music:'loud',shake:'true',auto:true},true),{shake:false,auto:true,music:true,sound:true,ai:true})
})
test('If backup cannot be committed the active game stays intact',()=>{
  const db=memory(),s=new SaveBook(db)
  const a=loadProfile({level:12}),b=loadProfile({level:19})
  s.save(a,preferences())
  db.setItem=()=>{throw new Error('quota')}
  assert.ok(s.stage(exportProfile(b)))
  assert.equal(s.restore(a,preferences()),undefined)
  assert.deepEqual(s.read().profile,a)
  assert.equal(s.switchTo(2),undefined)
  assert.equal(s.active,0)
  assert.equal(new SaveBook(null).save(a,preferences()),false)
})

test('Importing on the admission screen preserves recovery and never presents a fictitious save',()=>{
  const s=new SaveBook(memory()),a=loadProfile({student:4,level:5}),b=loadProfile({student:5,level:7})
  s.save(a,preferences())
  s.stage(exportProfile(b))
  assert.deepEqual(s.restore(a,preferences()),b)
  const blank=s.switchTo(1)
  const empty=s.html('saves',blank,true)
  assert.doesNotMatch(empty,/파일로 저장|플레이 중|루미/)
  assert.match(empty,/입학 화면으로/)
  s.stage(exportProfile(b))
  assert.doesNotMatch(s.html('restore',blank,true),/루미|교체/)
  assert.deepEqual(s.restore(null,preferences()),b)
  assert.deepEqual(s.read(-1).profile,a)
})
