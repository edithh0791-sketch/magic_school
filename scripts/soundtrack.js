// Render the exact Web Audio instruments used for live play into stereo PCM.
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createApp } from '../server/index.js'
import { scores } from '../public/score.js'

const server=createApp({enabled:false}).listen(0,'127.0.0.1')
await once(server,'listening')
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const browser=await chromium.launch({executablePath})
const page=await browser.newPage()
const verify=process.argv.includes('--verify')
const rate=44100
const dir='dist/music'
function header(length){
 const h=Buffer.alloc(44)
 h.write('RIFF')
 h.writeUInt32LE(36+length,4)
 h.write('WAVEfmt ',8)
 h.writeUInt32LE(16,16)
 h.writeUInt16LE(1,20)
 h.writeUInt16LE(2,22)
 h.writeUInt32LE(rate,24)
 h.writeUInt32LE(rate*4,28)
 h.writeUInt16LE(4,32)
 h.writeUInt16LE(16,34)
 h.write('data',36)
 h.writeUInt32LE(length,40)
 return h
}
try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/score.js')
 if(!verify)await mkdir(dir,{recursive:true})
 for(const [index,key] of Object.keys(scores).entries()){
   const {peak,rms,seconds,sound}=await page.evaluate(async({key,rate,verify})=>{
     const {scores,cues}=await import('/score.js')
     const {instrumentBank,room,voiceNote}=await import('/sound.js')
     const song=scores[key],ticks=song.meter*song.bars.length*2
     const seconds=ticks*song.step+2
     const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate)
     const bank=instrumentBank(ctx),stage=room(ctx,ctx.destination)
     for(let i=0;i<ticks;i++){
       for(const cue of cues(song,i))voiceNote(ctx,bank,stage,i*song.step,cue)
     }
     const rendered=await ctx.startRendering()
     const l=rendered.getChannelData(0),r=rendered.getChannelData(1)
     let peak=0,rms=0
     for(let i=0;i<l.length;i++){
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
        rms+=l[i]*l[i]+r[i]*r[i]
     }
     rms=Math.sqrt(rms/l.length/2)
     let sound=''
     if(!verify){
       const gain=Math.min(.88/peak,.13/rms)
       const samples=new DataView(new ArrayBuffer(4*l.length))
       for(let i=0;i<l.length;i++){
         samples.setInt16(4*i,32767*gain*l[i],true)
         samples.setInt16(4*i+2,32767*gain*r[i],true)
       }
       const bytes=new Uint8Array(samples.buffer)
       for(let i=0;i<bytes.length;i+=24576)sound+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
     }
     return {peak,rms,seconds,sound}
   },{key,rate,verify})
   const name=String(index+1).padStart(2,'0')+' '+scores[key].title
   if(!(peak<.99&&rms>.012&&rms<.25))throw new Error(name+' has invalid signal: '+peak+' / '+rms)
   console.log(name,'·',seconds.toFixed(1)+'s','· peak',peak.toFixed(3),'· RMS',rms.toFixed(3))
   if(!verify){
     const bytes=Buffer.from(sound,'base64')
     await writeFile(dir+'/'+name+'.wav',Buffer.concat([header(bytes.length),bytes]))
   }
 }
}finally{
 await browser.close()
 server.close()
}
