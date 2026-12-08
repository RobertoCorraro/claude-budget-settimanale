import { expect, test } from 'claude-code/testing'
import { bar, barSvg, dayIndex, parts } from './register'

const BAND = { plugin: 'budget-settimanale', component: 'AbovePrompt', props: { hasSurvey: false, isCollapsed: false } } as const

test('giorni dalle 9 alle 9 in Europe/Rome', async () => {
  // 2026-12-08 è martedì. 08:59 Roma = 07:59Z -> ancora lunedì.
  expect(dayIndex(Date.parse('2026-12-08T07:59:00Z'), 'Europe/Rome')).toBe(1)
  expect(dayIndex(Date.parse('2026-12-08T08:00:00Z'), 'Europe/Rome')).toBe(2)
  // Domenica 9:00 Roma inizia il giorno 0; sabato sera è 6.
  expect(dayIndex(Date.parse('2026-12-13T07:59:00Z'), 'Europe/Rome')).toBe(6)
  expect(dayIndex(Date.parse('2026-12-13T08:00:00Z'), 'Europe/Rome')).toBe(0)
})

test('scritte sotto la barra', async () => {
  expect(parts(31, 2)).toEqual({ used: 'usato 31,0%', today: 'oggi restano 11,9% di 42,9%', isOver: false, week: 'settimana restano 69,0%' })
  expect(parts(50, 2)).toEqual({ used: 'usato 50,0%', today: 'oltre il limite di oggi di 7,1%', isOver: true, week: 'settimana restano 50,0%' })
  expect(parts(null, 0).today).toBe('limite Dom 14,3%')
})

test('segmenti della barra sommano 100', async () => {
  for (const [u, i] of [[31, 2], [50, 2], [0, 6], [100, 6], [120, 0]] as const) {
    const b = bar(u, i)
    expect(Math.round((b.used + b.today + b.over + b.rest) * 10) / 10).toBe(100)
  }
  expect(Math.round(bar(50, 2).over * 10) / 10).toBe(7.1)
})

test('la riga legge seven_day da session.usage', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: {} as any, rateLimits: [{ kind: 'five_hour', percentUsed: 80 }, { kind: 'seven_day', percentUsed: 20 }] } }))
  on('clock.now', () => ({ value: Date.parse('2026-12-08T10:00:00Z') }))
  for (const surface of ['terminal', 'desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface } as any)
    expect((await ui.find({ type: 'Text', text: /oggi restano/ }))?.text).toContain('oggi restano 22,9% di 42,9%')
    expect((await ui.find({ type: 'Text', text: /settimana/ }))?.text).toBe('settimana restano 80,0%')
    if (surface !== 'terminal') expect(await ui.find({ type: 'Svg' })).toBeTruthy()
    await ui.unmount()
  }
})

test('svg della barra', async () => {
  const s = barSvg(31, 2)
  expect(s).toContain('#FF8C00')
  expect(s).toContain('#FFD400')
  expect(s.includes('#E5484D')).toBe(false)
  expect(barSvg(50, 2)).toContain('#E5484D')
})
