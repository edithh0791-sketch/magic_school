import { chromium } from 'playwright'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.js'
import { loadProfile } from '../public/game.js'
import { recordReply } from '../public/skyways.js'
import {home} from '../public/atlas.js'
const server=createApp({enabled:false}).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port
const errors=[]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
page.setDefaultTimeout(15000)
page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
page.on('request',r=>{if(r.url().includes('/api/event'))errors.push('Rail traffic must never depend on the director')})
const key=s=>page.keyboard.press(s)
const click=act=>page.click('[data-act="'+act+'"]')
const panel=kind=>page.waitForSelector('#panel[data-page="'+kind+'"]')
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('astel-v1')).profile)
const p=loadProfile({level:40,wand:12,student:0,travel:{enrolled:true,finale:2,tide:{fin:2,choices:[1,2,1]},decisions:[1,1,2,2],difficulty:0,paths:[4],skills:[[5,5,5,5]],training:[3]}})
async function load(profile){
 if(profile)await page.evaluate(profile=>sessionStorage.setItem('railSetup',JSON.stringify({profile})),profile)
 await page.reload()
 await page.waitForSelector('#hud')
}
async function shot(name){
 if(!process.env.SCREENSHOTS)return
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(270)
 await page.screenshot({path:process.env.SCREENSHOTS+'/'+name+'.png'})
}
async function fight(kind){
 const end=page.locator('#panel[data-page="'+kind+'"]:visible')
 const down=page.locator('#panel[data-page="railLoss"]:visible')
 await page.keyboard.down('z')
 try{
   for(let n=0;n<320;n++){
     if(await end.count())return
     assert.equal(await down.count(),0,'Student was defeated')
     const goal=await page.locator('#mission').textContent()
     if(goal.includes('[V]'))await key('v')
     if(await end.count())return
     for(const k of n%3?['q','e']:['f','c','x','r'])await key(k)
     await page.waitForTimeout(180)
   }
   assert.fail('Timed out before '+kind+': '+await page.innerText('#hud'))
 }finally{await page.keyboard.up('z')}
}
try{
 await page.addInitScript(()=>{
   const fixture=sessionStorage.getItem('railSetup')
   if(fixture){
     localStorage.setItem('astel-v1',fixture)
     localStorage.setItem('astel-active','0')
     sessionStorage.removeItem('railSetup')
   }
 })
 await page.goto(url)
 await page.waitForSelector('#hud')
 await load(p)
 await key('t')
 await click('train')
 await panel('story')
 await key('Space')
 await key('Space')
 await shot('train-prologue')
 await click('skip')
 await panel('rail')
 await shot('train')
 assert.equal(await page.locator('.station').count(),18)
 assert.ok(await page.isDisabled('[data-act=station-18]'))
 await page.setViewportSize({width:360,height:800})
 await shot('train-portrait')
 assert.ok(await page.evaluate(()=>document.querySelector('.content').scrollWidth<=document.querySelector('.content').clientWidth+1))
 await page.tap('[data-act=station-1]')
 await panel('story')
 await click('next')
 await shot('rail-host-mobile')
 await click('skip')
 await panel('railArrival')
 await page.setViewportSize({width:1440,height:900})
 await click('board')
 await page.waitForFunction(()=>document.getElementById('place').textContent==='바람개비 비행원')
 await shot('flight-school')
 await fight('railChoice')
 await key('Escape')
 await panel('railChoice')
 await click('reply-1')
 await shot('flight-guardian')
 await fight('story')
 await click('skip')
 await panel('railResult')
 assert.equal((await state()).travel.sky.stamps[1],1)
 await click('rail')
 await click('station-16')
 await panel('story')
 await click('skip')
 await panel('railArrival')
 await click('board')
 await key('t')
 await click('railCancel')
 await click('disembark')
 await panel('rail')
 assert.equal((await state()).travel.sky.stamps[16],0)
 const t=p.travel
 for(let id=0;id<18;id++)recordReply(t,id,1+id%2,400)
 t.chapters=Array.from({length:39},(_,i)=>i+67)
 t.tide.active=true
 t.tide.joined=true
 Object.assign(t,home)
 await load(p)
 await key('t')
 await click('train')
 await panel('rail')
 await shot('train-complete')
 await click('railBuff')
 await click('bless-3')
 assert.equal((await state()).travel.sky.line,3)
 await click('rail')
 await click('station-18')
 await panel('story')
 await click('skip')
 await panel('railArrival')
 await click('board')
 await fight('railChoice')
 await click('reply-1')
 await shot('postmaster')
 await fight('story')
 await click('skip')
 await page.waitForSelector('[data-act=decision-2]')
 await load()
 await page.waitForSelector('[data-act=decision-2]')
 await shot('last-letter')
 await key('2')
 await click('skip')
 await panel('story')
 await click('skip')
 await panel('story')
 assert.match(await page.innerText('.novel'),/단체 사진/)
 await shot('rail-friends')
 await click('skip')
 await panel('railResult')
 const saved=(await state()).travel
 assert.equal(saved.sky.answer,2)
 assert.ok(saved.tide.active)
 assert.equal(saved.chapters.filter(id=>id>=67).length,43)
 assert.equal(saved.bookmark,null)
 await click('close')
 await key('l')
 await panel('library')
 assert.match(await page.innerText('.content'),/43 \/ 43/)
 await click('read-107')
 await key('Escape')
 await panel('library')
 assert.deepEqual(errors,[])
 console.log('Verified live rail controls, mobile chart, a school, summoning, final fight, reload at decision, epilogue and library')
}finally{
 await browser.close()
 server.close()
}
