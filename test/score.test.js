import test from 'node:test'
import assert from 'node:assert/strict'
import {scores,cues,selectScore} from '../public/score.js'
import {preferences} from '../public/savebook.js'
import {Battle,loadProfile} from '../public/game.js'

test('All score parts align over two passes and contain playable, bounded notes',()=>{
  const names=new Set()
  for(const song of Object.values(scores)){
    names.add(song.title)
    assert.equal(song.chords.length,song.bars.length)
    const length=song.meter*song.bars.length
    for(const bar of song.bars){
      assert.equal(bar.length,song.meter)
      assert.match(bar,/^[0-9.-]+$/)
    }
    for(let t=0;t<2*length;t++){
      for(const note of cues(song,t)){
        assert.ok(note.hz>20&&note.hz<3200)
        assert.ok(note.duration>0&&note.duration<5)
        assert.ok(Math.abs(note.pan)<=1)
        assert.ok(note.volume>0&&note.volume<.25)
      }
    }
    assert.deepEqual(cues(song,0),cues(song,2*length))
  }
  assert.equal(names.size,15)
})

test('Scores follow the region, night, story and encounters. Keep silence during the recital.',()=>{
 const b=new Battle(loadProfile())
 assert.equal(selectScore(b,''),'exam')
 b.field={z:0,date:690}
 assert.equal(selectScore(b,''),'school')
 b.field.date=1211
 assert.equal(selectScore(b,''),'dusk')
 b.field.ocean=true
 assert.equal(selectScore(b,''),'palace')
 b.enemies[0].boss=true
 assert.equal(selectScore(b,''),'boss')
 b.enemies[0].final=true
 assert.equal(selectScore(b,''),'eclipse')
 assert.equal(selectScore(b,'tideGame'),'')
 assert.equal(selectScore(b,'story',{id:108}),'credits')
 assert.equal(selectScore(b,'story',{id:104}),'echo')
 assert.equal(selectScore(b,'rail'),'rail')
 for(let id=0;id<110;id++)assert.ok(scores[selectScore(b,'story',{id})])
})
test('Soundtrack and effect settings are local and validate independently',()=>{
  const prefs=preferences({musicVolume:25,effectsVolume:110})
  assert.equal(prefs.musicVolume,25)
  assert.equal(prefs.effectsVolume,undefined)
  assert.equal(preferences({effectsVolume:0}).effectsVolume,0)
})
