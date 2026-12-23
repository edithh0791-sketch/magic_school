import { localEvent, validEvent } from './events.js'
export const reasons = {
  missing: 'Codex CLI를 찾지 못했어요.',
  network: 'Codex 네트워크 연결이 차단됐어요.',
  login: 'Codex 로그인이 필요해요.',
  disabled: '서버에서 Codex가 꺼져 있어요.',
  busy: '다른 사건을 생성 중이에요.',
  limit: '잠시 뒤에 다시 연결할 수 있어요.',
  invalid: '생성 결과가 게임 규칙과 맞지 않아요.',
  timeout: '생성 제한 시간이 지났어요.',
  cli: 'Codex가 응답하지 않았어요.',
  offline: '서버에 연결할 수 없어요.',
  manual: '로컬 생성을 선택했어요.',
}
export class Director {
  constructor(notify) {
    this.notify = notify
    this.reset()
  }
  reset() {
    this.request?.abort()
    this.ctx = this.entry = this.request = null
  }
  get waiting() {
    return !!this.request && !this.entry
  }
  useLocal(reason = 'manual') {
    this.request?.abort()
    this.request = null
    this.entry = { source: 'local', reason, event: localEvent(this.ctx) }
    this.notify()
  }
  async prepare(ctx, enabled) {
    this.reset()
    this.ctx = ctx
    if (!enabled) return this.useLocal()
    const ctrl = (this.request = new AbortController())
    const timer = setTimeout(() => ctrl.abort(), 50000)
    this.notify()
    try {
      const res = await fetch('/api/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Astel': 'battle' },
        body: JSON.stringify(ctx),
        signal: ctrl.signal,
      })
      if (!res.ok) throw new Error('server')
      const data = await res.json()
      if (this.request !== ctrl) return
      if (!validEvent(data.event) || !['codex', 'local'].includes(data.source))
        return this.useLocal('invalid')
      this.entry = data
      this.request = null
      this.notify()
    } catch {
      if (this.request === ctrl) this.useLocal(ctrl.signal.aborted ? 'timeout' : 'offline')
    } finally {
      clearTimeout(timer)
    }
  }
}
