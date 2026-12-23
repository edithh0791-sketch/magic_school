import { chromium } from 'playwright'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.js'
import { loadProfile } from '../public/game.js'
import { buildNouvel } from '../public/nouvel-atlas.js'
import { buildWorld } from '../public/atlas.js'
const server = createApp({enabled:false}).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port
const errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
page.setDefaultTimeout(10500)
page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
const key=code=>page.keyboard.press(code)
const panel=name=>page.waitForSelector('#panel[data-page="'+name+'"]')
const click=act=>page.click('[data-act="'+act+'"]')
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('astel-v1')).profile)
const shot=async name=>{
  if(!process.env.SCREENSHOTS)return
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(180)
  await page.screenshot({path:process.env.SCREENSHOTS+'/'+name+'.png'})
}
const reload=async p=>{
  if(p)await page.evaluate(p=>sessionStorage.setItem('scenario',JSON.stringify({profile:p})),p)
  await page.reload()
  await page.waitForSelector('#hud')
}
const esc=()=>key('Escape')
const surface=buildWorld(),ocean=buildNouvel()
const spot=(p,point)=>Object.assign(p.travel,{x:point.x,y:point.y})
const chapter=async t=>{
  await panel('story')
  if(t)assert.match(await page.innerText('.novel'),t)
}
try{
  // Install a scenario after the previous page's final checkpoint, before the next game boots.
  await page.addInitScript(()=>{
    const save=sessionStorage.getItem('scenario')
    if(save){
      localStorage.setItem('astel-v1',save)
      localStorage.setItem('astel-active','0')
      sessionStorage.removeItem('scenario')
    }
  })
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
  await page.goto(url)
  await page.waitForSelector('#hud')
  await click('saves')
  assert.doesNotMatch(await page.innerText('#panel'),/파일로 저장|플레이 중/)
  await esc()
  await page.click('.admitButton')
  await key('u')
  await shot('roster')
  await click('swap-4')
  await esc()
  await click('saves')
  const download=page.waitForEvent('download')
  await click('export')
  const file=await download
  const buffer=await readFile(await file.path())
  assert.equal(JSON.parse(buffer).profile.student,4)
  await click('slot-1')
  await click('pickStudent-3')
  await page.click('.admitButton')
  await esc()
  await click('saves')
  await page.setInputFiles('#savefile',{buffer,name:'student.json',mimeType:'application/json'})
  await panel('restore')
  await click('applysave')
  await reload()
  assert.match(await page.innerText('.who'),/이솔/)
  await esc()
  await click('saves')
  await click('backup')
  await click('applysave')
  await page.waitForFunction(()=>document.querySelector('.who').innerText.includes('노아'))
  await esc()
  await click('saves')
  await click('slot-0')
  await page.waitForFunction(()=>document.querySelector('.who').innerText.includes('이솔'))
  await key('v')
  await chapter(/이솔/)
  await key('Space')
  const line=await page.innerText('.prose')
  await reload()
  await chapter()
  assert.equal(await page.innerText('.prose'),line)
  await click('skip')
  await click('enroll')
  await esc()
  console.log('Book I · portable file, three characters, recovery and mid-scene reload passed')

  const p=loadProfile({level:17,wand:9,crystals:18,unlocked:2,travel:{enrolled:true,finale:2,decisions:[1,2,2,3],endings:[false,false,true],tide:{pearls:20}}})
  p.travel.seals.fill(true,1)
  p.travel.exams.fill(true)
  spot(p,surface.byId.ferry)
  await reload(p)
  await key('p')
  await panel('career')
  await shot('career')
  await click('class-1')
  await key('k')
  await click('stars')
  await click('study-0')
  assert.equal((await read()).travel.stars[0][0],1)
  await esc()
  await key('v')
  await chapter()
  await shot('ferry')
  await click('skip')
  await click('dive')
  await page.waitForFunction(()=>document.getElementById('place').textContent==='누벨 왕립학당')
  await shot('academy')
  await key('v')
  await chapter()
  await key('Space')
  await shot('lien')
  await reload()
  await chapter()
  await click('skip')
  await click('join')
  await shot('journal')
  await click('orb')
  await click('etch-0')
  assert.deepEqual((await read()).travel.socket,[0])
  await esc()
  await key('m')
  await shot('seamap')
  await click('surface')
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('astel-v1')).profile.travel.tide.active)
  console.log('Book II · crossing, constellation, rune, journal, return and bookmark passed')

  const d=await read()
  const s=d.travel.tide
  s.active=true
  s.visited.fill(true)
  for(const [z,step,actions] of [[3,3,[0,1,2,3]],[8,0,[9,13,14,1]],[4,0,[]]]){
    s.tracking=z
    s.steps[z]=step
    spot(d,ocean.byId['task'+z+'-'+step])
    await reload(d)
    await key('v')
    await panel('tideGame')
    await shot('puzzle-'+z)
    if(z===4){
      await key('Space')
      for(const [i,code] of [...'djfkjjfdfkjd'].entries()){
        await page.waitForFunction(i=>{
          const note=document.querySelector('[data-note="'+i+'"]')
          return note&&!note.hidden&&parseFloat(note.style.top)>79
        },i)
        await key(code)
      }
    }else for(const i of actions)await click('seaKey-'+i)
    await page.waitForSelector('#veil',{state:'hidden'})
    assert.equal((await read()).travel.tide.steps[z],step+1)
  }
  s.stamps.fill(true,1)
  s.fin=1
  s.choices=[1,2,0]
  d.travel.chapters.push(65)
  d.travel.bookmark={id:65,index:0,queue:[],after:'tideVictory'}
  await reload(d)
  await chapter()
  await click('skip')
  await page.waitForSelector('.decisions')
  await shot('decision')
  await reload()
  await key('2')
  await click('skip')
  await panel('tideVictory')
  assert.deepEqual((await read()).travel.tide.choices,[1,2,2])
  await click('homeend')
  await chapter()
  await click('skip')
  await panel('tideEnd')
  assert.equal((await read()).travel.tide.fin,2)
  await shot('tomorrow')
  await click('library')
  await click('shelf-2')
  await shot('library')
  await click('anthology')
  await chapter()
  await click('skip')
  await panel('library')
  await click('shelf-0')
  await click('ending-3')
  await chapter()
  await click('skip')
  await panel('library')
  assert.deepEqual(errors,[])
  console.log('Book II · three puzzles with live keyboard beats, ending choice, conclusion and vault passed')
}finally{
  await browser.close()
  server.close()
}
