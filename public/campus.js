export const campusPoints = [
  { x: 306, y: 422, size: 128, name: '연금술사 포포', action: 'alchemy' },
  { x: 720, y: 345, size: 133, name: '실습 교수 오르', action: 'school' },
  { x: 1130, y: 422, size: 139, name: '훈련 교관 단', action: 'student' },
  { x: 217, y: 546, size: 80, name: '별꽃', material: 'flowers' },
  { x: 527, y: 646, size: 72, name: '복숭아버섯', material: 'mushrooms' },
  { x: 1174, y: 557, size: 88, name: '태양석', material: 'amber' },
].map((point, id) => ({ ...point, id }))
export const recipes = {
  potion: {
    title: '회복 물약 2개',
    desc: '별꽃 1개 + 복숭아버섯 1개',
    cost: ['flowers', 'mushrooms'],
    reward: 'potions',
    count: 2,
  },
  crystal: {
    title: '강화 결정 2개',
    desc: '별꽃 1개 + 태양석 1개',
    cost: ['flowers', 'amber'],
    reward: 'crystals',
    count: 2,
  },
  gold: {
    title: '황금 주화 120골드',
    desc: '복숭아버섯 1개 + 태양석 1개',
    cost: ['mushrooms', 'amber'],
    reward: 'gold',
    count: 120,
  },
}
export const canCraft = (p, r) =>
  r.cost.every((k) => p[k] > 0) && !(r.reward === 'potions' && p.potions > 97)
export function craft(p, key) {
  const r = recipes[key]
  if (!r || !canCraft(p, r)) return false
  for (const k of r.cost) p[k]--
  p[r.reward] += r.count
  return true
}
