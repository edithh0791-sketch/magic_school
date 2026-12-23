// An explicit smoke test for the real CLI. No local encounter fallback here.
import { generate } from '../server/director.js'
import { reasons } from '../public/director.js'
import { Battle, loadProfile } from '../public/game.js'
const b = new Battle(loadProfile())
try {
  const result = await generate(b.context())
  console.log('Codex CLI 응답 검증 성공 · ' + result.title + ' / ' + result.monster)
} catch (error) {
  console.error(reasons[error.message] || reasons.cli)
  process.exitCode = 1
}
