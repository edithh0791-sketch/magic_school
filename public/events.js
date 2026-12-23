// The only language shared by the CLI, the local director and the battle renderer.
export const locations = [
  {
    name: '별빛 정원',
    art: 'garden',
    quest: '정원의 불청객',
    story: '정원에 장난꾸러기 마물들이 나타났어요!',
  },
  {
    name: '비밀 대도서관',
    art: 'archive',
    quest: '사라진 주문서',
    story: '금서의 봉인이 풀려 책 속 마물이 깨어났어요!',
  },
  {
    name: '달빛 천문탑',
    art: 'tower',
    quest: '부서진 별자리',
    story: '별빛을 삼킨 마물들이 탑을 뒤덮었어요!',
  },
]
export const elements = {
  frost: ['서리', '#59cdff', '#315eff', '적 마법탄이 느려지고 수가 늘어요.'],
  ember: ['불꽃', '#ffbc40', '#f03827', '바닥에 주기적으로 운석이 떨어져요.'],
  bloom: ['꽃잎', '#a2fa6e', '#039c84', '회복의 꽃이 피어요. 다가가면 체력을 얻어요.'],
  lunar: ['달빛', '#ef94ff', '#6730dc', '마나가 두 배 빠르게 차올라요.'],
}
export const bondEffects = {
  frost: '적을 얼리는 얼음탄',
  ember: '강력한 불꽃탄',
  lunar: '별탄을 발사하고 마나 12 회복',
  bloom: '꽃잎탄을 발사하고 체력 3% 회복',
}
export const gifts = {
  power: '이번 실습 동안 공격력 +25%',
  heal: '체력 50% 회복 · 최대 체력 +30',
  swift: '이번 실습 동안 주문 재사용 시간 25% 감소',
  gold: '골드 80개와 강화 결정 1개 획득',
  guard: '이번 실습 동안 받는 피해 30% 감소',
  mana: '마나 완전 회복 · 최대 마나 +50',
}
export const missions = {
  shards: { name: '별의 조각', icon: 4, goal: 3, instruction: '빛나는 결정 3개를 모으세요.' },
  tome: { name: '봉인의 서', icon: 1, goal: 4, instruction: '마법서의 푸른 원 안에 총 4초간 머무세요.' },
  coin: { name: '행운의 주화', icon: 3, goal: 12, instruction: '피격을 피해 12연타를 달성하세요.' },
}
export const tactics = { volley: '부채꼴 사격', nova: '원형 탄막', charge: '돌진', quake: '광역 폭발' }
export const masks = ['fox', 'moth', 'owl', 'cat']
export const crowns = ['crescent', 'antlers', 'halo', 'crystal']
export const formations = ['arc', 'flanks', 'ring']
export const pick = (a, random = Math.random) => a[Math.floor(random() * a.length)]
export function seeded(seed) {
  let s = seed >>> 0
  return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
}

const shortText = { type: 'string' }
const one = (values) => ({ type: 'string', enum: values })
const fields = {
  title: shortText,
  story: shortText,
  monster: shortText,
  element: one(Object.keys(elements)),
  tactic: one(Object.keys(tactics)),
  mask: one(masks),
  crown: one(crowns),
  formation: one(formations),
  // A polar curve. Each digit describes a point of the monster's magic crest.
  crest: shortText,
  mission: one(Object.keys(missions)),
  optionA: shortText,
  optionB: shortText,
  giftA: one(Object.keys(gifts)),
  giftB: one(Object.keys(gifts)),
}
export const eventSchema = {
  type: 'object',
  properties: fields,
  required: Object.keys(fields),
  additionalProperties: false,
}
export function validEvent(e) {
  if (!e || typeof e !== 'object' || Object.keys(e).length !== eventSchema.required.length) return false
  for (const [key, rule] of Object.entries(fields)) {
    const s = e[key]
    if (typeof s !== 'string' || !s.trim() || /[<>\x00-\x1f]/.test(s)) return false
    if (rule.enum && !rule.enum.includes(s)) return false
    if (s.length > (key === 'story' ? 135 : 24)) return false
  }
  return /^\d{8}$/.test(e.crest) && e.giftA !== e.giftB
}
const plot = {
  frost: [
    [
      '얼어붙은 종소리',
      '종소리가 얼음 조각이 되어 쏟아진다. 조각 안에 누군가 쓴 구조 신호가 갇혀 있다.',
      '종을 다시 울린다',
      '조각을 녹인다',
    ],
    [
      '눈 내리는 교실',
      '창문 하나가 허공에 열렸다. 눈이 내리는 교실 너머로 사라진 친구의 발자국이 보인다.',
      '창 너머로 손을 뻗는다',
      '발자국을 비춘다',
    ],
  ],
  lunar: [
    [
      '두 번째 달',
      '발치에 드리운 두 번째 그림자가 먼저 무기를 휘둘렀다. 그림자 끝의 작은 달이 부풀어 오른다.',
      '달을 베어 낸다',
      '그림자와 손을 잡는다',
    ],
    [
      '별을 먹는 편지',
      '봉투를 여니 밤하늘에 구멍이 뚫렸다. 편지지가 별빛을 한 줄씩 삼키기 시작한다.',
      '답장을 쓴다',
      '봉인을 덧그린다',
    ],
  ],
  bloom: [
    [
      '잠꼬대하는 씨앗',
      '작은 씨앗에서 다급한 목소리가 들린다. “내가 깨어나기 전에 저 녀석을 막아 줘!”',
      '씨앗을 품에 안는다',
      '꽃길을 만든다',
    ],
    [
      '뒤엉킨 소원',
      '실습생들의 소원을 매단 덩굴에 수상한 꽃이 피었다. 꽃잎 하나마다 다른 미래가 비친다.',
      '가장 큰 꽃을 피운다',
      '뿌리를 찾아간다',
    ],
  ],
  ember: [
    [
      '불씨 도둑',
      '실습용 등불이 하나씩 꺼진다. 모아 둔 불씨를 안고 달아나던 낯선 정령이 뒤를 돌아본다.',
      '불길을 가른다',
      '등불에 불을 옮긴다',
    ],
    [
      '잿빛 시간표',
      '시간표에 없던 수업이 불타는 글씨로 떠오른다. 첫 과제는 폭주하는 마법진을 멈추는 것.',
      '룬을 다시 쓴다',
      '마력을 흡수한다',
    ],
  ],
}
export function localEvent(ctx) {
  const rand = seeded(ctx.seed),
    choose = (a) => pick(a, rand)
  const element = choose(Object.keys(elements).filter((el) => el !== ctx.lastElement))
  const [title, story, optionA, optionB] = choose(plot[element])
  const mask = choose(masks)
  const name = { fox: '꼬리별', owl: '부엉이', moth: '나방', cat: '냥이' }[mask]
  const monster = elements[element][0] + name + (ctx.wave === 3 ? ' 대왕' : '')
  const giftA = ctx.hp < 45 ? 'heal' : choose(['power', 'swift', 'guard'])
  const giftB = choose(['gold', 'mana', 'heal'].filter((g) => g !== giftA))
  const mission = choose(Object.keys(missions))
  return {
    title,
    story:
      story +
      ' ' +
      {
        shards: '발밑으로 푸른 결정 세 개가 흩어진다.',
        tome: '그 순간 봉인의 서가 펼쳐지고 발밑에 푸른 원이 떠오른다.',
        coin: '주머니 속 행운의 주화가 열두 번 울린다.',
      }[mission],
    monster,
    element,
    mask,
    mission,
    formation: choose(formations),
    crown: choose(crowns),
    tactic: choose(Object.keys(tactics)),
    crest: String(Math.floor(rand() * 1e8)).padStart(8, '0'),
    optionA,
    optionB,
    giftA,
    giftB,
  }
}
