import { expect, test } from 'claude-code/testing'
import { bar, dayIndex, line } from './register'

const BAND = { plugin: 'budget-settimanale', component: 'AbovePrompt', props: { hasSurvey: false, isCollapsed: false } } as const

test('giorni dalle 9 alle 9 in Europe/Rome', async () => {
  // 2026-12-08 è martedì. 08:59 Roma = 07:59Z -> ancora lunedì.
  expect(dayIndex(Date.parse('2026-12-08T07:59:00Z'), 'Europe/Rome')).toBe(1)
  expect(dayIndex(Date.parse('2026-12-08T08:00:00Z'), 'Europe/Rome')).toBe(2)
  // Domenica 9:00 Roma inizia il giorno 0; sabato sera è 6.
  expect(dayIndex(Date.parse('2026-12-13T07:59:00Z'), 'Europe/Rome')).toBe(6)
  expect(dayIndex(Date.parse('2026-12-13T08:00:00Z'), 'Europe/Rome')).toBe(0)
})

test('testo della riga', async () => {
  expect(line(31, 2)).toBe('Oggi: restano 11,9% (limite Mar 42,9%) · Settimana: usato 31,0%, restano 69,0%')
  expect(line(50, 2)).toBe('Oggi: oltre di 7,1% (limite Mar 42,9%) · Settimana: usato 50,0%, restano 50,0%')
  expect(line(null, 0)).toBe('Oggi: limite Dom 14,3% · Settimana: usato n/d')
})

test('segmenti della barra', async () => {
  expect(bar(31, 2)).toEqual({ used: 6, today: 3, over: 0, rest: 11 })
  expect(bar(50, 2)).toEqual({ used: 9, today: 0, over: 1, rest: 10 })
  expect(bar(0, 6)).toEqual({ used: 0, today: 20, over: 0, rest: 0 })
})

test('la riga legge seven_day da session.usage', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: {} as any, rateLimits: [{ kind: 'five_hour', percentUsed: 80 }, { kind: 'seven_day', percentUsed: 20 }] } }))
  on('clock.now', () => ({ value: Date.parse('2026-12-08T10:00:00Z') }))
  for (const surface of ['terminal', 'desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface } as any)
    const t = await ui.find({ type: 'Text', text: /Oggi/ })
    expect(t?.text).toBe(' Oggi: restano 22,9% (limite Mar 42,9%) · Settimana: usato 20,0%, restano 80,0%')
    await ui.unmount()
  }
})
