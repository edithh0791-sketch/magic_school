export const icon = (i) => '<i class="item i' + i + '"></i>'
export const button = (title,action,primary=false,disabled=false) =>
  `<button class="action ${primary?'primary':''}" data-act="${action}" ${disabled?'disabled':''}>${title}</button>`
export const row = (a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`
export const money = (gold,crystals,potions)=>
  `<div class="currency"><span>${icon(3)}${gold.toLocaleString()}</span><span>${icon(4)}${crystals}</span>${potions==null?'':'<span>'+icon(2)+potions+'</span>'}</div>`
