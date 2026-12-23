import { paths } from '../public/classes.js'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, delimiter } from 'node:path'
import {
  eventSchema,
  validEvent,
  gifts,
  locations,
  elements,
  tactics,
  missions,
} from '../public/events.js'

export function contextOf(body) {
  const limits = {
    student: [0, 5],
    stage: [0, 2],
    wave: [2, 3],
    level: [1, 99],
    hp: [0, 100],
    combo: [0, 999],
    seed: [0, 4294967295],
    spell: [0, 8],
  }
  const ctx = {}
  for (const [key, [lo, hi]] of Object.entries(limits)) {
    const v = body?.[key]
    if (!Number.isInteger(v) || v < lo || v > hi) return null
    ctx[key] = v
  }
  if(body.path!==undefined){
    if(![1,2,3,4].includes(body.path) || ctx.level < (body.path>2?12:5))return null
    ctx.path=body.path
  }
  if(ctx.spell===6||ctx.spell>=7&&(!ctx.path||ctx.spell===8&&ctx.path<=2))return null
  if (
    body.previous !== 'none' &&
    !(typeof body.previous === 'string' && Object.hasOwn(gifts, body.previous))
  )
    return null
  ctx.previous = body.previous
  if (
    body.lastElement !== 'none' &&
    !(typeof body.lastElement === 'string' && Object.hasOwn(elements, body.lastElement))
  )
    return null
  ctx.lastElement = body.lastElement
  if (typeof body.completed !== 'boolean') return null
  ctx.completed = body.completed
  return ctx
}

export function promptFor(ctx) {
  const branch=ctx.path&&paths[ctx.student][(ctx.path-1)%2]
  const role=branch?.[ctx.path>2?'master':'name']
  return `아스텔 마법학교의 ${['여우 마도사 루미','늑대 마검사 카엘','토끼 궁수 세나','검은고양이 쌍검사 노아','사슴 악사 이솔','레서판다 포술사 테오'][ctx.student]}를 위한 짧고 독창적인 한국어 액션 RPG 사건 하나를 만들어라.
도구나 파일을 사용하지 말고 지정한 JSON만 출력하라. 장소 ${locations[ctx.stage].name}, 다음 전투 ${ctx.wave === 3 ? '수호자 보스전' : '정예 몬스터전'}.
${role?'전직 '+role+', ':''}레벨 ${ctx.level}, 남은 HP ${ctx.hp}%, 최고 연타 ${ctx.combo}, 최근 기술 ${ctx.spell>=7?branch[ctx.spell===7?'c':'x'].name:[
    ['별탄','빙결','운석','치유','별의 해방','회피'],
    ['검격','발톱 베기','번개','반격','늑대 각성','회피'],
    ['화살','오색 깃살','가시 덫','회오리','만월 각성','회피'],
    ['쌍검','그림자 밟기','칼날비','연막','흑월의 춤','회피'],
    ['음표','화음','파도','자장가','고대의 사슴','회피'],
    ['탄환','포탑','폭탄','비상 수리','기계 불사조','회피']
  ][ctx.student][ctx.spell]}, 지난 보상 ${gifts[ctx.previous] || '없음'}, 난수 ${ctx.seed}.
이전 사건 속성 ${elements[ctx.lastElement]?.[0] || '없음'}, 이전 특별 과제 ${ctx.completed ? '성공' : '미완료'}. 이전 사건이 있다면 보상과 속성을 이어받은 후속 이야기를 만들 것.
mission은 전투 중 선택 과제 하나. ${JSON.stringify(missions)} 중에서 고르고 이 물건이 사건에 등장해야 한다. 성공시 강화 결정 1개와 35골드.
title 14자 이내, monster 고유한 마물 이름 10자 이내, story 85자 이내. 실제 전투 상황 한 가지와 이 마물을 녹인 짧은 갈등을 쓰고 선택 직전에 끝내라.
optionA, optionB는 각각 14자 이내의 서로 다른 구체적 행동. giftA, giftB는 다른 효과. 효과 목록 ${JSON.stringify(gifts)}.
장면과 어울리는 element ${JSON.stringify(Object.fromEntries(Object.entries(elements).map(([k, v]) => [k, v[0] + v[3]])))}, 공격 tactic ${JSON.stringify(tactics)}, 배치 formation을 고른다.
그림 설계: mask는 동물 얼굴, crown은 머리 장식, crest는 마법 문양의 여덟 반지름을 지정하는 정확히 8자리 숫자 문자열. 모두 사건에 맞게 설계하라.`
}

function launch(bin, args, dir) {
  // npm installs a .cmd shim on Windows. Run the JS entry with Node, never a command shell.
  if (process.platform === 'win32' && bin === 'codex') {
    const cli = process.env.PATH.split(delimiter)
      .map((dir) => join(dir, 'node_modules', '@openai', 'codex', 'bin', 'codex.js'))
      .find((f) => existsSync(f))
    if (cli) bin = cli
  }
  if (/\.[mc]?js$/.test(bin)) {
    args = [bin, ...args]
    bin = process.execPath
  }
  return spawn(bin, args, {
    cwd: dir,
    stdio: ['pipe', 'ignore', 'pipe'],
    shell: false,
    windowsHide: true,
    detached: process.platform !== 'win32',
  })
}
export async function generate(
  ctx,
  { bin = process.env.CODEX_BIN || 'codex', timeout = 45000, signal } = {}
) {
  const dir = await mkdtemp(join(tmpdir(), 'astel-'))
  try {
    const schema = join(dir, 'schema.json'),
      result = join(dir, 'event.json')
    await writeFile(schema, JSON.stringify(eventSchema))
    const args = [
      'exec',
      '--skip-git-repo-check',
      '--ephemeral',
      '--ignore-user-config',
      '--sandbox',
      'read-only',
      '-c',
      'features.shell_tool=false',
      '-c',
      'features.multi_agent=false',
      '-c',
      'features.apps=false',
      '-c',
      'web_search="disabled"',
      '-c',
      'model_reasoning_effort="low"',
      '--output-schema',
      schema,
      '--output-last-message',
      result,
      '-',
    ]
    await new Promise((resolve, reject) => {
      const child = launch(bin, args, dir)
      let reason = '',
        log = ''
      const stop = (why) => {
        if (reason) return
        reason = why
        // Terminate the npm launcher and its native CLI together on POSIX.
        if (process.platform !== 'win32' && child.pid) {
          try {
            process.kill(-child.pid, 'SIGKILL')
          } catch {
            child.kill('SIGKILL')
          }
        } else child.kill('SIGKILL')
      }
      const abort = () => stop('cancelled')
      signal?.addEventListener('abort', abort, { once: true })
      if (signal?.aborted) abort()
      const timer = setTimeout(() => stop('timeout'), timeout)
      child.stdin.on('error', () => {})
      child.stdin.end(promptFor(ctx))
      child.stderr.setEncoding('utf8').on('data', (chunk) => {
        log = (log + chunk).slice(-2048)
        if (/HTTP CONNECT failed with status 403|network is unreachable/i.test(log)) stop('network')
        else if (/not logged in|please run codex login|authentication required/i.test(log)) stop('login')
      })
      child.on('error', (err) => {
        reason = err.code === 'ENOENT' ? 'missing' : 'cli'
      })
      child.on('close', (code) => {
        clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
        if (code !== 0 || reason) reject(new Error(reason || 'cli'))
        else resolve()
      })
    })
    let event
    try {
      event = JSON.parse(await readFile(result, 'utf8'))
    } catch {
      throw new Error('invalid')
    }
    if (!validEvent(event)) throw new Error('invalid')
    return event
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
