import {art} from './art.js'
// Each entry is a tightly framed area of one illustration atlas, in original pixels.
const sheetGrid=(cols=3,cell=418)=>Array.from({length:9},(_,i)=>[(i%cols)*cell+3,Math.floor(i/cols)*cell+3,cell-6,cell-6])
export const frames={
  couriers:[
    [8,44,302,340],[322,65,283,325],[633,61,281,331],[947,48,304,343],
    [0,462,315,306],[315,478,314,304],[634,428,303,363],[942,448,312,340],
    [2,839,305,361],[307,860,314,344],[621,850,311,344],[932,836,322,365]
  ],
  'tide-garden':sheetGrid(),
  'tide-city':[[12,0,401,399],[423,0,404,398],[848,0,399,394],[7,399,408,389],[418,404,417,376],[841,395,411,384],[1,789,414,432],[422,780,409,439],[837,779,417,446]],
  'tide-actors':[[60,4,388,482],[487,0,437,469],[953,0,538,467],[18,491,489,493],[575,471,299,521],[928,467,565,533]],
  tide1:[
    [9,78,304,315],[320,74,300,327],[629,70,305,325],[933,82,313,314],
    [5,424,283,366],[301,442,322,351],[624,446,312,313],[946,439,307,333],
    [7,805,309,356],[319,827,299,333],[618,827,312,310],[936,812,318,354]
  ],
  tide2:[
    [1,96,312,314],[314,92,308,302],[631,99,298,295],[932,96,321,293],
    [0,486,314,275],[314,452,311,311],[626,468,304,292],[934,457,319,314],
    [0,812,322,323],[323,815,295,320],[616,817,321,315],[937,814,317,323]
  ],
  folk:sheetGrid(),biome:sheetGrid(),landmarks:[
    [0,0,409,396],[415,0,427,398],[854,0,399,398],
    [1,400,413,404],[419,397,409,398],[833,402,421,382],
    [0,804,411,404],[418,799,410,416],[837,789,417,419]
  ],
  wild:[
    [7,110,284,249],[310,97,284,264],[609,82,282,277],[926,80,318,278],
    [7,430,292,334],[318,477,285,285],[615,463,305,290],[946,409,292,361],
    [6,856,293,286],[295,858,307,289],[602,825,307,320],[911,819,339,332]
  ],
  wild2:[
    [11,78,260,302],[284,85,290,301],[605,81,294,303],[900,43,343,347],
    [12,460,276,298],[287,449,316,324],[618,470,289,305],[907,435,343,352],
    [1,846,270,317],[273,893,344,281],[610,847,271,312],[895,853,358,314]
  ],
  boss:[[0,0,940,627]],
  rivals:[[0,16,507,480],[515,22,503,477],[1034,0,502,499],[12,526,484,489],[510,505,494,514],[1005,505,531,520]],
  props:[
    [5,26,307,295],[315,40,306,271],[629,55,308,254],[947,58,299,249],
    [56,334,193,483],[292,382,257,415],[553,344,391,436],[947,444,298,271],
    [6,871,307,295],[313,879,274,288],[587,821,349,361],[944,764,307,434]
  ],
  places:[
    [6,0,504,463],[535,1,466,467],[1040,2,470,458],
    [33,480,449,491],[568,479,480,491],[1036,492,479,481]
  ],
  trees:[
    [14,0,411,416],[430,0,439,413],[907,1,360,402],
    [6,423,427,422],[433,420,436,425],[872,436,418,403]
  ],
  'campus-sprites':[
    [8,4,460,522],[520,1,522,524],[1043,1,490,525],
    [8,553,473,439],[522,552,482,434],[1033,550,494,445]
  ]
}
export const seaSprite=i=>i===24?['tide-actors',5]:[i<12?'tide1':'tide2',i%12]
export const beastAtlas=i=>i===24?'boss':i>=12?'wild2':'wild'
export const beastRect=i=>frames[beastAtlas(i)][i%12]
export function sprite(c,key,index,x,y,height,flip=false){
  const r=frames[key][index],width=height*r[2]/r[3]
  if(flip){c.save();c.translate(x,y);c.scale(-1,1);x=y=0}
  c.drawImage(art[key],...r,x-width/2,y-height,width,height)
  if(flip)c.restore()
}
export function miniature(canvas,key,index){
  const c=canvas.getContext('2d'),r=frames[key][index]
  const h=canvas.height*.94*Math.min(1,r[3]/r[2])
  c.clearRect(0,0,canvas.width,canvas.height)
  sprite(c,key,index,canvas.width/2,(canvas.height+h)/2,h)
}
export function shadow(c,x,y,r){
  c.save()
  c.translate(x,y)
  c.scale(1,.33)
  const g=c.createRadialGradient(0,0,0,0,0,r*1.26)
  g.addColorStop(0,'#36213280')
  g.addColorStop(.65,'#35232250')
  g.addColorStop(1,'#30241a00')
  c.fillStyle=g
  c.fillRect(-r*1.27,-r*1.27,r*2.54,r*2.54)
  c.restore()
}
export function label(c,s,x,y,size,color='#fff',stroke='#292036',bold=800){
  c.save()
  c.textAlign='center'
  c.textBaseline='middle'
  c.font=bold+' '+size+'px Pretendard,sans-serif'
  c.lineWidth=size*.21
  c.lineJoin='round'
  c.strokeStyle=stroke
  c.strokeText(s,x,y)
  c.fillStyle=color
  c.fillText(s,x,y)
  c.restore()
}
