import test from 'node:test'
import assert from 'node:assert/strict'
import { Battle, loadProfile, distance, xpGoal } from '../public/game.js'
import { localEvent, seeded, validEvent, missions } from '../public/events.js'
import { craft } from '../public/campus.js'

const empty = { x: 0, y: 0, fire: false }
function tick(b, seconds, input = empty) {
  for (let i = 0; i < seconds * 60; i++) b.update(1 / 60, input)
}
function game(student = 0) {
  return new Battle(loadProfile({ student }), () => {}, seeded(17))
}

test('waiting never starts combat. Movement stays on the field and dash dodges', () => {
  const b = game()
  tick(b, 30)
  assert.equal(b.state, 'ready')
  assert.equal(b.hero.hp, b.hpMax)
  const before = { ...b.hero }
  assert.ok(b.cast(5, { x: 1, y: 0 }))
  b.hurt(200)
  tick(b, 0.25)
  assert.equal(b.hero.hp, b.hpMax)
  assert.ok(distance(b.hero, before) > 170)
  assert.equal(b.cast(5), false)
  tick(b, 4, { x: 1, y: 1 })
  assert.ok(Math.hypot((b.hero.x - 720) / 605, (b.hero.y - 455) / 225) <= 1.001)
})

test('resources, cooldowns, healing, awakening and defeat', () => {
  const b = game()
  assert.equal(b.cast(4), false)
  assert.equal(b.cast(6), false)
  b.hero.mp = 0
  assert.equal(b.cast(1), false)
  b.hero.mp = 100
  b.cast(1)
  assert.equal(b.hero.mp, 80)
  assert.equal(b.cast(1), false)
  tick(b, 0.7)
  assert.ok(b.enemies.some((e) => e.freeze > 0))
  b.hurt(180)
  assert.ok(b.cast(6))
  assert.equal(b.profile.potions, 2)
  assert.ok(b.hero.hp > 200)
  b.hero.energy = 100
  b.cast(4)
  assert.equal(b.hero.energy, 0)
  assert.ok(b.hero.awake)
  tick(b, 80)
  assert.equal(b.state, 'lost')
  assert.equal(b.hero.hp, 0)
  assert.equal(b.cast(3), false)
})

test('wolf auto-approaches, cleaves, blocks once and counters', () => {
  const b = game(1)
  const start = { ...b.hero }
  tick(b, 1, { fire: true })
  assert.ok(distance(b.hero, start) > 10)
  assert.ok(b.combo > 0)
  b.hero.hp = 150
  b.cast(3)
  b.hurt(99)
  assert.ok(b.hero.hp > 150)
  const after = b.hero.hp
  b.hurt(99)
  assert.equal(b.hero.hp, after)
  assert.equal(b.hero.counter, 0)
})
test('campus materials cannot be collected twice, recipes, shops and persistence', () => {
  const b = game(),
    p = b.profile
  b.campus()
  assert.equal(craft(p, 'potion'), false)
  for (const point of b.points.slice(3)) {
    b.interact(point)
    tick(b, 5)
    b.interact(point)
    assert.equal(p[point.material], 1)
  }
  assert.equal(b.points.length, 3)
  assert.ok(craft(p, 'crystal'))
  assert.equal(craft(p, 'crystal'), false)
  assert.equal(p.crystals, 2)
  b.reward(90, 0, 100)
  assert.equal(p.level, 2)
  assert.ok(b.buy('wand'))
  assert.ok(b.buy('potion'))
  assert.equal(b.buy('potion'), false)
  assert.deepEqual(loadProfile(JSON.parse(JSON.stringify(p))), p)
  b.campus()
  assert.equal(b.points.length, 3)
  assert.equal(p.gold, 0)
  assert.equal(p.wand, 1)
  assert.equal(p.potions, 4)
})
test('corrupt or partial saves are bounded', () => {
  const p = loadProfile({
    level: -5,
    student: 94,
    xp: 10000000,
    potions: 'NaN',
    gold: -200,
    unlocked: 50,
  })
  assert.equal(p.level, 1)
  assert.equal(p.student, 5)
  assert.equal(p.xp, xpGoal(1) - 1)
  assert.equal(p.potions, 3)
  assert.equal(p.unlocked, 2)
  assert.equal(p.gold, 0)
})
test('local encounters are reproducible, avoid repeating elements and obey schema', () => {
  const b = game(),
    seen = new Set()
  for (let i = 0; i < 400; i++) {
    const ctx = b.context()
    ctx.lastElement = 'frost'
    const ev = localEvent(ctx)
    assert.ok(validEvent(ev))
    assert.deepEqual(ev, localEvent(ctx))
    assert.notEqual(ev.element, 'frost')
    seen.add(ev.mask + ev.tactic)
  }
  assert.equal(seen.size, 16)
})
for (const mission of Object.keys(missions))
  test(mission + ' side objective rewards exactly once', () => {
    const b = game()
    const event = { ...localEvent(b.context()), mission }
    b.spawn(2, event)
    b.begin()
    const m = b.mission
    if (mission === 'coin') b.combo = 12
    for (const point of [...m.points]) {
      Object.assign(b.hero, point)
      b.missionStep(4)
    }
    b.missionStep(4)
    b.missionStep(4)
    assert.ok(m.done)
    assert.equal(b.gold, 35)
    assert.equal(b.crystals, 1)
    assert.equal(b.context().completed, true)
  })
for (const student of [0, 1, 2, 3, 4, 5])
  test(
    'student ' + student + ' clears nine waves, choices, rewards and unlocks across all locations',
    () => {
      const b = game(student)
      for (let stage = 0; stage < 3; stage++) {
        b.start(stage)
        assert.equal(b.stage, stage)
        for (let i = 0; i < 60 * 120; i++) {
          if (b.state === 'choice') {
            const ctx = b.context()
            const event = localEvent(ctx)
            const n = b.wave
            const gift = event.giftA
            b.choose({ source: 'local', event }, 'A')
            assert.equal(b.context().previous, gift)
            assert.equal(b.wave, n + 1)
            assert.ok(b.enemies.some((e) => e.name === event.monster))
            assert.equal(b.event.element, event.element)
          }
          if (i % 15 === 0) {
            if (b.hero.hp < b.hpMax * 0.45) b.cast(6)
            if (student || b.hero.hp < b.hpMax * 0.7) b.cast(3)
            b.cast(1)
            b.cast(2)
            b.cast(4)
          }
          b.update(1 / 60, { ...empty, fire: true })
          if (['won', 'lost'].includes(b.state)) break
        }
        assert.equal(b.state, 'won')
        assert.equal(b.profile.wins, stage + 1)
        assert.equal(b.kills, 14)
        assert.equal(b.records.length, 2)
        assert.equal(b.profile.unlocked, Math.min(stage + 1, 2))
        assert.ok(b.exp >= 390)
        b.buy('wand')
      }
    }
  )
test('journal retains the equipped portrait, caps storage, and summons a combat companion', () => {
  const b = game()
  for (let i = 0; i < 21; i++) {
    const event = { ...localEvent(b.context()), element: 'ember', crest: String(12340000 + i) }
    b.spawn(2, event)
    b.records = [{ event, letter: 'A', source: 'codex' }]
    b.remember()
    if (i === 0) b.companion(event.crest)
  }
  const profile = loadProfile(JSON.parse(JSON.stringify(b.profile)))
  assert.equal(profile.album.length, 18)
  assert.equal(profile.pet, '12340000')
  const next = new Battle(profile)
  assert.equal(next.pet.event.crest, profile.pet)
  next.begin()
  next.petStep(2.1)
  assert.equal(next.projectiles[0].damage, 98)
  next.companion(null)
  assert.equal(next.profile.pet, null)
})

test('a repeated crest keeps separate events and the selected companion', () => {
  const b = game()
  const ev = localEvent(b.context())
  for (const title of ['별빛', '달빛']) {
    const event = { ...ev, title }
    b.spawn(2, event)
    b.records = [{ source: 'codex', event, letter: 'B' }]
    b.remember()
  }
  assert.equal(b.profile.album.length, 2)
  b.companion(b.profile.album[0].id)
  const resumed = new Battle(loadProfile(JSON.parse(JSON.stringify(b.profile))))
  assert.equal(resumed.pet.event.title, '달빛')
})
