import { expect, test } from 'claude-code/testing'
import { dayIndex, line } from './register'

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
  expect(line(31, 2)).toBe('Settimana: usato 31,0% · Limite oggi (Mar) 42,9% · restano 11,9%')
  expect(line(50, 2)).toBe('Settimana: usato 50,0% · Limite oggi (Mar) 42,9% · oltre di 7,1%')
  expect(line(null, 0)).toBe('Settimana: usato n/d · Limite oggi (Dom) 14,3%')
})

test('la riga legge seven_day da session.usage', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: {}, rateLimits: [{ kind: 'five_hour', percentUsed: 80 }, { kind: 'seven_day', percentUsed: 20 }] } }))
  on('clock.now', () => ({ value: Date.parse('2026-12-08T10:00:00Z') }))
  for (const surface of ['terminal', 'desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface } as any)
    const t = await ui.find({ type: 'Text' })
    expect(t?.text).toBe('Settimana: usato 20,0% · Limite oggi (Mar) 42,9% · restano 22,9%')
    await ui.unmount()
  }
})
