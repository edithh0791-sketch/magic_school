import {chromium} from 'playwright'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createApp} from '../server/index.js'
const server=createApp({enabled:false}).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.goto(url)
  await page.waitForSelector('#hud')
  const result=await page.evaluate(async()=>{
    const {Renderer}=await import('./render.js'),{Battle,loadProfile}=await import('./game.js')
    const {Expedition}=await import('./expedition.js'),{guardianMove}=await import('./patterns.js')
    const {regions}=await import('./atlas.js')
    const {worldPanel}=await import('./journey.js')
    const renderer=new Renderer(document.getElementById('world'))
    const b=new Battle(loadProfile({level:18}))
    const f=new Expedition(b)
    f.enter()
    f.t.visited.fill(true);f.t.enrolled=true
    const themes=[]
    for(const [i,r] of regions.entries()){
      f.warp(i)
      b.profile.student=b.hero.student=i%6
      for(const time of [0,111,366]){
        f.t.time=time
        b.hero.awake=time===111?5:0
        b.hero.move=time===366
        renderer.draw(b,null)
      }
      themes.push(f.z)
      if(!i)continue
      f.t.progress[i]=r.goal
      f.current=f.byId['guard'+i]
      if(!worldPanel('challenge',b).includes('수호자'))throw new Error('missing description')
      Object.assign(b.hero,{x:f.current.x,y:f.current.y})
      if(!f.challenge(i))throw new Error('unable to spawn')
      guardianMove(f,f.guardian)
      renderer.draw(b,null)
      f.clearBoss()
    }
    const {rivalBattle}=await import('./heirlooms.js')
    for(let student=0;student<6;student++){
      b.profile.student=b.hero.student=student
      f.t.memories[student]=2
      const site=f.byId['memory'+student]
      Object.assign(b.hero,{x:site.x,y:site.y})
      if(!rivalBattle(f))throw new Error('missing rival')
      renderer.draw(b,null)
      f.clearBoss()
    }
    const {promote}=await import('./classes.js')
    for(let student=0;student<6;student++){
      b.profile.student=student
      for(const first of [1,2]){
        b.start(0)
        promote(b.profile,first)
        f.t.training[student]=3
        if(!promote(b.profile,first+2))throw new Error('invalid class')
        b.enemies[0].x=b.hero.x+77
        b.enemies[0].y=b.hero.y
        b.enemies[0].hp=50000
        b.enemies[0].max=50000
        b.hero.energy=100
        for(const code of [4,7,8,0,1,2]){
          if(!b.cast(code))throw new Error('cannot cast '+b.title+' '+code)
          renderer.draw(b,null)
          renderer.draw(b,null,true)
        }
        for(let j=0;j<4;j++){
          b.hero.move=j%2===1
          b.hero.back=j===3
          b.hero.attack=j===2?.21:0
          renderer.draw(b,null)
          for(let i=0;i<20;i++)b.update(1/60,{x:0,y:0,fire:false})
        }
        renderer.draw(b,null)
      }
    }
    f.enter()
    f.t.seals.fill(true,1);f.t.exams.fill(true)
    Object.assign(b.hero,{x:f.byId.rift8.x,y:f.byId.rift8.y})
    if(!f.challenge(9))throw new Error('rift not open')
    guardianMove(f,f.guardian);guardianMove(f,f.guardian)
    renderer.draw(b,null)
    f.clearBoss()
    f.t.finale=2
    const {swapRealm}=await import('./nouvel.js')
    const {preloadOcean}=await import('./art.js')
    const {tidePattern}=await import('./tide-patterns.js')
    await preloadOcean()
    const sea=swapRealm(f,true)
    sea.enter()
    sea.sea.joined=true
    sea.sea.visited.fill(true)
    for(const [i,r] of sea.areas.entries()){
      if(!sea.warp(i))throw new Error('cannot warp')
      for(const time of [0,111,366]){
        sea.t.time=time
        renderer.draw(b,null)
      }
      themes.push(sea.z)
      if(!i)continue
      sea.sea.steps[i]=r.goal
      sea.current=sea.byId['ward'+i]
      for(let k=0;k<3;k++){
        const mob=sea.all.find(e=>e.wild===(i-1)*3+k)
        Object.assign(b.hero,mob.home)
        sea.activeMobs()
        renderer.draw(b,null)
      }
      Object.assign(b.hero,{x:sea.current.x,y:sea.current.y})
      if(!worldPanel('ward',b).includes('수호자')||!sea.challenge(i))throw new Error('missing ward')
      tidePattern(sea,sea.guardian)
      renderer.draw(b,null)
      sea.clearBoss()
    }
    sea.sea.stamps.fill(true,1)
    const door=sea.byId.chronometer
    Object.assign(b.hero,{x:door.x,y:door.y})
    if(!sea.challenge(9))throw new Error('missing final encounter')
    for(let i=0;i<3;i++){tidePattern(sea,sea.guardian);renderer.draw(b,null)}
    sea.clearBoss()
    const again=swapRealm(sea,false,f.map)
    again.enter()
    renderer.draw(b,null)
    return themes
  })
  assert.deepEqual(result,[0,1,2,3,4,5,6,7,8,0,1,2,3,4,5,6,7,8])
  assert.deepEqual(errors,[])
  console.log('Canvas · all biomes in sunlight, dusk and night, six students, twelve classes, special effects and twenty-four major battles passed')
}finally{
  await browser.close()
  server.close()
}
