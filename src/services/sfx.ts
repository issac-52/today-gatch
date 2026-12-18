/** WebAudio로 만드는 짧은 효과음 — 외부 음원 없음. 사용자 입력 이벤트 안에서만 호출할 것. */
import { useGameStore } from '../store/gameStore'

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (!useGameStore.getState().soundOn) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, endFreq: number, dur: number, type: OscillatorType, gain = 0.2, delay = 0) {
  const a = audio()
  if (!a) return
  const t0 = a.currentTime + delay
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), t0 + dur)
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(a.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

function buzz(ms: number | number[]) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* noop */
  }
}

export const sfx = {
  /** 장구/북 "둥" */
  drum() {
    tone(140, 45, 0.18, 'sine', 0.5)
    buzz(25)
  },
  /** 방울 "딸랑" */
  bell() {
    tone(1568, 1500, 0.25, 'triangle', 0.08)
    tone(2093, 2000, 0.3, 'triangle', 0.05, 0.04)
  },
  /** 버튼 */
  click() {
    tone(660, 520, 0.06, 'square', 0.05)
  },
  /** 가챠 기계 덜컹 */
  rattle() {
    for (let i = 0; i < 6; i++) tone(220 + Math.random() * 120, 120, 0.05, 'square', 0.05, i * 0.12)
    buzz([30, 60, 30, 60, 30])
  },
  /** 결과 공개 팡파레 (등급별) */
  reveal(level: 'GO' | 'SOSO' | 'SKIP') {
    const notes = level === 'GO' ? [523, 659, 784, 1047] : level === 'SOSO' ? [523, 659, 784] : [392, 330]
    notes.forEach((n, i) => tone(n, n, 0.16, 'square', 0.07, i * 0.1))
    buzz(level === 'GO' ? [60, 40, 120] : 50)
  },
  /** 굿 성공 */
  success() {
    ;[784, 988, 1175, 1568].forEach((n, i) => tone(n, n, 0.2, 'triangle', 0.09, i * 0.09))
    buzz([80, 50, 160])
  },
}
