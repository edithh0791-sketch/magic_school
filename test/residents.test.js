import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,loadProfile} from '../public/game.js'
import {Expedition} from '../public/expedition.js'
import {seeded} from '../public/events.js'
import {accept,finish,puzzle,residentGoal,solve,solveAsWalk,villagers} from '../public/residents.js'
function solvePuzzle(a){
  if(a.z===2){
    assert.equal(solve(a,9),false)
    assert.equal(solve(a,(a.board[0]+1)%4),false)
    assert.ok(a.show)
    for(let stage=0;stage<3;stage++){
      assert.equal(a.board.length,stage+3)
      assert.equal(solve(a,9),false)
      for(const i of a.board)solve(a,i)
    }
  }
  if(a.z===4)for(let i=0;i<3;i++)for(let j=0;j<4&&a.board[i];j++)solve(a,i)
  if(a.z===5)for(const i of [0,4,3,8])solve(a,i)
  if(a.z===7){
    const copy=a.board.slice()
    solve(a,0)
    assert.deepEqual(a.board,copy)
    for(const i of [7,4,1,2,5,4,3,0,1,4,7,8])solve(a,i)
  }
  if(a.z===8){
    assert.equal(solve(a,0),false)
    a.value=0
    assert.equal(solve(a,0),false)
    for(let i=0;i<3;i++){a.value=a.goal;solve(a,0)}
  }
  assert.equal(a.solved,true)
  assert.equal(solve(a,0),false)
}
test('All five village puzzles have legal solutions, including mistakes and retries',()=>{
  for(const z of [2,4,5,7,8])solvePuzzle(puzzle(z,seeded(2701)))
})
test('Field errands, puzzle rewards, discoverable companions and friendship survive saving',()=>{
  const p=loadProfile(),b=new Battle(p,()=>{},seeded(175)),f=new Expedition(b)
  f.enter()
  f.t.enrolled=true
  const interact=o=>{
    Object.assign(b.hero,{x:o.x,y:o.y})
    f.interact(o)
  }
  for(let z=1;z<=8;z++){
    const person=f.byId['resident'+z]
    interact(person)
    assert.equal(f.current,person)
    assert.equal(b.befriend(z),false)
    assert.equal(finish(f,z),false)
    assert.ok(accept(f,z))
    assert.equal(finish(f,z),false)
    if(solveAsWalk(z)){
      assert.equal(f.t.side,z)
      for(let i=0;i<3;i++){
        const target=residentGoal(f).target
        assert.equal(f.objective().target,target)
        assert.notEqual(target,person)
        interact(target)
        if(z===3)assert.ok(f.catchFish(f.fishing.center))
      }
      assert.equal(residentGoal(f).target,person)
      interact(person)
    }else solvePuzzle(f.activity)
    const prev=p.gold
    assert.ok(finish(f,z))
    assert.equal(f.t.side,0)
    assert.equal(finish(f,z),false)
    assert.equal(accept(f,z),false)
    assert.equal(p.gold-prev,80+20*z)
    assert.equal(p.travel.favors[z],2)
    assert.ok(b.befriend(z))
    assert.equal(b.pet.wild,villagers[z].buddy)
    assert.equal(b.pet.event.element,villagers[z].element)
    const another=new Battle(loadProfile(JSON.parse(JSON.stringify(p))))
    assert.equal(another.pet.wild,villagers[z].buddy)
    assert.ok(b.befriend(z))
    assert.equal(b.pet,null)
  }
  assert.equal(f.t.post,7)
  assert.equal(f.t.cubs,7)
  assert.equal(f.t.rescued,3)
  assert.equal(f.t.bag.length,5)
  assert.ok([...f.t.equipped,...f.t.bag].every(item=>item.rarity>=2))
})
