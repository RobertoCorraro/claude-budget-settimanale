import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { WeeklyReading } from '../types'

const weekly = atom({ plugin: 'budget-settimanale', key: 'weekly' } as const, null as WeeklyReading)

// Limite cumulativo per giorno della settimana (0 = domenica), giorno dalle 9 alle 9.
const DAYS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
const LIMITS = [14.3, 28.6, 42.9, 57.1, 71.4, 85.7, 100]
const DAY_START_HOUR = 9

const pct = (n: number) => `${n.toFixed(1).replace('.', ',')}%`

// Giorno della settimana nel fuso indicato, spostato indietro di 9 ore.
export function dayIndex(nowMs: number, timeZone: string): number {
  const shifted = new Date(nowMs - DAY_START_HOUR * 3600_000)
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(shifted)
    const i = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(name)
    if (i >= 0) return i
  } catch {}
  return shifted.getUTCDay()
}

export type Parts = { today: string; isOver: boolean; week: string }

// Le due scritte sotto la barra.
export function parts(used: number | null, idx: number): Parts {
  const limit = LIMITS[idx] ?? 100
  if (used === null) return { today: `Oggi ${DAYS[idx]} · limite ${pct(limit)}`, isOver: false, week: 'Settimana · usato n/d' }
  const left = limit - used
  return {
    today: left >= 0 ? `Oggi · restano ${pct(left)} di ${pct(limit)}` : `Oggi · oltre di ${pct(-left)} (limite ${pct(limit)})`,
    isOver: left < 0,
    week: `Settimana · usato ${pct(used)} · restano ${pct(Math.max(0, 100 - used))}`,
  }
}

// Segmenti della barra in punti percentuali della settimana: usato, residuo di oggi, oltre il limite, resto.
export function bar(used: number, idx: number) {
  const limit = LIMITS[idx] ?? 100
  const u = Math.max(0, Math.min(used, limit, 100))
  const over = Math.max(0, Math.min(used, 100) - limit)
  const today = Math.max(0, limit - used)
  const rest = Math.max(0, 100 - u - today - over)
  return { used: u, today, over, rest }
}

const pick = (limits: { kind: string; percentUsed: number }[]): WeeklyReading => {
  const w = limits.find(l => l.kind === 'seven_day')
  return w ? { percentUsed: w.percentUsed } : null
}

export const register: Register = (on, options) => {
  const timeZone = typeof options?.timezone === 'string' && options.timezone ? options.timezone : 'Europe/Rome'

  on('session.start', async ($, e, next) => {
    const r = await next(e)
    const u = await $.session.usage()
    const w = pick(u.rateLimits)
    if (w) await update($, weekly, () => w)
    // Ridisegna al cambio giorno anche senza nuove risposte.
    $.clock.every(60_000, async () => {
      const cur = await read($, weekly)
      await update($, weekly, () => (cur ? { ...cur } : null))
    })
    return r
  })

  on('session.measure', async ($, e, next) => {
    const w = pick(e.rateLimits)
    if (w) await update($, weekly, () => w)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    let w = await read($, weekly)
    if (!w) w = pick((await $.session.usage()).rateLimits)
    const idx = dayIndex(await $.clock.now(), timeZone)
    const { Box, Text } = $.ui.resolve(e)
    const used = w ? w.percentUsed : null
    const p = parts(used, idx)
    const b = bar(used ?? 0, idx)
    const seg = (key: string, grow: number, color: string) =>
      grow > 0 ? <Box key={key} flexGrow={grow} flexShrink={1} minWidth={0} height={1} backgroundColor={color as any} /> : null
    return (
      <Box flexDirection="column" width="100%">
        <Box flexDirection="row" width="100%" height={1}>
          {seg('used', b.used, 'cyan')}
          {seg('today', b.today, 'green')}
          {seg('over', b.over, 'red')}
          {seg('rest', b.rest, 'gray')}
        </Box>
        <Box flexDirection="row" width="100%" justifyContent="space-between">
          <Text size="caption" color={p.isOver ? 'red' : 'green'}>{p.today}</Text>
          <Text size="caption" color="cyan">{p.week}</Text>
        </Box>
      </Box>
    )
  })
}
