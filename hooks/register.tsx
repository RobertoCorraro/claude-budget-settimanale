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

export function line(used: number | null, idx: number): string {
  const limit = LIMITS[idx] ?? 100
  const head = `Limite oggi (${DAYS[idx]}) ${pct(limit)}`
  if (used === null) return `Settimana: usato n/d · ${head}`
  const left = limit - used
  const tail = left >= 0 ? `restano ${pct(left)}` : `oltre di ${pct(-left)}`
  return `Settimana: usato ${pct(used)} · ${head} · ${tail}`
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
    const { Text } = $.ui.resolve(e)
    const used = w ? w.percentUsed : null
    const over = used !== null && used > (LIMITS[idx] ?? 100)
    return over ? <Text color="red">{line(used, idx)}</Text> : <Text dimColor>{line(used, idx)}</Text>
  })
}
