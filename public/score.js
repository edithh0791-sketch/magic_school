// A numbered staff. 1 is the tonic, 8 is the octave and 0 the leading note below it.
// One character lasts an eighth note. Dashes sustain and dots leave space.
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10]
function theme(title,tonic,bpm,mode,lead,harmony,melody,rhythm='harp'){
 const bars=melody.split(' ')
 return {title,tonic,bpm,mode,lead,bars,chords:harmony.split('').map(Number),rhythm,
    step:30/bpm,meter:bars[0].length}
}
export const scores={
 school:theme('별가루 등굣길',62,104,major,'flute','1563412515634451',
  '3--235-6 5---.23- 1-3-65-3 2---.0-2 4-6-87-6 5-3-2-1- 2---4-32 2--3.5-6 8--758-9 7-5----- 6-8-96-5 7---5-3- 4-6-87-6 5-4-32-1 2-5-7-92 1----.5-'),
 grove:theme('꽃잎이 쓴 편지',65,99,major,'reed','1465214564532415',
  '..3-5- 6--854 3--.31 2--.5- 4-6-4- 3--512 4-32-1 2---.5 6--831 4-5-6- 7--.52 3-4-5- 6--425 4-3-2- 1--.35 2----.','waltz'),
 coast:theme('조수에 띄우는 병',60,116,major,'plucks','1645124516312451',
  '5-3.2-1. 3-6---5- 6.8-6-4- 5---.067 8-5.3-1. 2-46-85. 6-.4.3-1 2---.5-6 8.9-.8-5 6---.1-3 7-5-3.5. 8---5-31 4-2.6-42 1-6-4-31 2-5-79-7 8----...','dance'),
 forge:theme('산에 묻힌 종',57,114,minor,'horn','1645174516432415',
  '1---.5-4 3-.1.3-5 6--4.63. 5---2-0- 1-.3.5-8 7-27.5-2 4-.6.8-6 5---.50. 8-.7.5-3 6--311-3 4---.864 3---.53. 2--4.2-7 6-4-6-87 5-3.21-3 2---0---','march'),
 frost:theme('겨울새가 잠든 사이',64,77,minor,'bells','1617453176453215',
  '5---.35- 6---.1-6 8---7-5- 2------- 4-.65-4- 2---.7-5 3-.5.3-2 1------- 7---.2-7 6---.351 4-6-87-6 5------- 3--5.75- 4---.2-4 3-.2.1-- 2-------','snow'),
 dusk:theme('달이 하나인 백 개의 창',62,76,major,'keys','6341512564312451',
  '3---1- 5---7- 6---.4 3--.52 2--.07 8---.5 6--.42 5----. 3-.651 4---6- 7---.3 5--.31 2-.426 4--.32 0--.52 1-----','waltz'),
 palace:theme('파도 밑의 무도회',61,92,major,'bells','1465214516356415',
  '8-5.31 6---.4 3--861 2---05 4--2-6 5---3- 4-6-4- 2---.7 8--579 8---6- 7-53-7 9--75- 8--653 4--64- 3--2-1 2----.','waltz'),
 abyss:theme('자정의 그림자',58,82,minor,'reed','1435671317642215',
  '3---5-81 4---.6-8 7---.3-5 2--5.0-- 1-3-6-8- 7---.4-2 1---3-5- 7------- 8---.753 2---.7-9 8---.613 4-.6.4-3 2---4-6- 4---.0-2 3-2-15-3 2-------','snow'),
 rail:theme('구름 위 왕복 승차권',63,122,major,'reed','1156642511652451',
  '5-35.8-7 5---3.5. 2-50.5-7 6---3-1- 6-86.3-1 4-.68-64 2-42.6-4 5---.0-2 3-53.8-9 8---.5-3 6-83.1-6 7--9.7-5 4-64.2-1 6-86.4-3 2-57.9-7 8-----..','dance'),
 reading:theme('얇은 종이 위의 봄',60,74,major,'keys','1465214564354215',
  '3---2-1- 6------- 3---5-6- 7----.5- 4---2-6- 5---.3-2 1-4---6- 5----... 8---.6-5 6---.4-1 3---5-7- 2----.5- 6---.4-3 2-6---2- 3---2-1- 2-------','book'),
 echo:theme('결석한 이의 이름',57,72,minor,'reed','1675432176451235',
  '1---3-5- 6------- 7---.4-2 5---2--- 4---.6-4 3---5-7- 2---.4-3 1------- 7---.2-5 6---3--- 4-6---8- 7---.5-2 3---1--- 2---.4-6 5---.3-7 0-------','book'),
 exam:theme('금서가 달아난다',64,119,minor,'plucks','1315642517356415',
  '1-35.153 7-3.5-37 8--3.1-5 2-0.5--- 6-1.6-83 4-6.8-64 2--4.6-4 5--0.507 8--3.85- 7-2.4-07 3--5.735 2-.7.5-- 6-83.1-3 4-64.834 5-3-12-3 2---.0--','march'),
 boss:theme('깨어나는 이름',58,137,minor,'horn','1164174511642765',
  '1--5.3-1 3-53.1-5 6--8.3-1 4-68.6-4 5-.3.81- 7-42.4-7 6-.4.8-6 5---.20. 8--5.3-1 3-85.3-5 6--3.8-6 4-68.6-4 2--4.6-2 7-42.7-4 6-8-63-1 0--5.2--','battle'),
 eclipse:theme('열아홉 하늘의 행진',60,143,minor,'horn','1645174516473215',
  '8-753.53 6-831--- 4-68.4-6 5-720--- 8--3.5-8 7--2.4-7 6-43.4-8 7---5-02 3-185.35 6-831--- 4-68.6-4 7-42.74- 3--5.7-9 4-64.2-4 3-51.3-5 2---0---','battle'),
 credits:theme('여기서 우리',62,87,major,'flute','1465214564532411',
  '3--235-6 8-----6- 5--3.1-6 7-----5- 4-2-6-4- 3---2-1- 6--4.8-6 5----... 8--758-9 6---.8-6 7--9.5-2 3---.7-5 4-6-87-6 5-4-32-1 1---5-3- 8-------','book')
}

const pitch=(song,n)=>{
 const degree=((n-1)%7+7)%7
 return song.tonic+song.mode[degree]+12*Math.floor((n-1)/7)
}
export function cues(song,tick){
 const {bars,chords,step,meter,lead,rhythm}=song
 const i=Math.floor(tick/meter)%bars.length
 const pos=tick%meter
 const root=chords[i]
 const full=tick%(2*meter*bars.length)>=bars.length*meter
 const note=bars[i][pos]
 const result=[]
 const add=(voice,degree,duration,volume,pan,octave=0,delay=0,alter=0)=>{
   const midi=pitch(song,degree)+octave*12+alter
   result.push({voice,hz:440*2**((midi-69)/12),duration:step*duration,volume,pan,delay})
 }
 const soft=rhythm==='book'||rhythm==='snow'
 const battle=rhythm==='battle'
 const dance=rhythm==='dance'||rhythm==='march'||battle
 const low=root>=5?-1:0
 const chord=j=>root+j*2+low*7
 const harmony=(j,octave=0)=>chord(j)+7*octave
 if(!pos){
   add('bass',root,meter*.96,battle?.133:.099,-.08,-2)
   for(const [j,side] of [[0,-.46],[1,.45],[2,-.14]]){
     add('strings',chord(j),meter+.48,soft?.021:battle?.049:.031,side)
   }
 }
 if(dance&&pos===4)add('bass',root+4,3.6,.089,.18,-2)
 if(!'-.'.includes(note)){
   let length=1
   while(bars[i][pos+length]==='-')length++
   const scale=Number(note)
   const accent=pos===0?1:.91
   add(lead,scale,length+.46,accent*(soft?.1:.131),.08)
   if(full&&pos===0)add('bells',scale,length+.2,.031,.36,1,.021)
 }
 if(rhythm==='waltz'){
   if(pos===2||pos===4)for(const j of [1,2])add('plucks',chord(j),2.4,.049,j===1?-.41:.42)
   if(pos===5)add('keys',chord(0)+7,1.67,.041,-.24)
 }else{
   const pattern=full?[0,2,1,3,2,1,2,3]:[0,1,2,1,3,2,1,2]
   const j=pattern[pos]
   if(!soft||pos%2===0||pos===3)add(soft?'bells':'plucks',j===3?harmony(0,1):harmony(j),soft?4.3:2.32,soft?.037:.05,pos%2?.35:-.42)
 }
 if(dance&&pos%2===0){
   add('drum',1,.94,pos%4===0?.143:.068,.02,-2)
   if(pos%4===2)add('tap',5,.75,.043,-.29,0)
 }
 if((battle||full&&dance)&&pos%2===1)add('tap',4,.47,.023,.38,1)
 if((full||battle)&&(pos===meter-2||i%4===3&&pos===2))add('reed',chord(1),2.2,.037,-.28)
 return result
}

const surface=['school','grove','grove','coast','coast','dusk','frost','forge','forge']
const ocean=['palace','coast','grove','abyss','palace','abyss','frost','forge','abyss']
const stations=['school','coast','forge','dusk','grove','dusk','coast','palace','frost','forge','school','rail','dusk','palace','grove','forge','rail','frost','eclipse']
export function selectScore(b,modal,reader){
 if(modal==='tideGame')return ''
 if(modal==='story'){
   const id=reader.id
   if([25,66,108,109,125].includes(id))return 'credits'
   if([23,24,64,65,104,105,106,107].includes(id))return 'echo'
   if(id>=110)return 'reading'
   if(id===67)return 'rail'
   if(id>=68&&id<=103)return stations[(id-68)%18]
   return id>=44?'palace':'reading'
 }
 if(['rail','railArrival','railResult','railBuff','boarding'].includes(modal))return 'rail'
 if(['hall','table','kitchen','furnish','farm','library','memory','career','student','saves','log'].includes(modal))return 'reading'
 const enemy=b.enemies.find(e=>e.boss&&e.hp>0)
 if(enemy)return enemy.final||enemy.skyBoss===18?'eclipse':'boss'
 if(b.sky)return stations[b.sky.id]
 if(!b.field)return b.state==='campus'?'school':'exam'
 if(!b.field.ocean&&b.field.date>=1080||!b.field.ocean&&b.field.date<360)return 'dusk'
 return (b.field.ocean?ocean:surface)[b.field.z]
}
