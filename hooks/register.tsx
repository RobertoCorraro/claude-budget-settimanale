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

export const COLORS = { used: '#FF8C00', today: '#FFD400', over: '#E5484D', rest: 'gray', week: '#9AA4B2' } as const

export type Parts = { used: string; today: string; isOver: boolean; week: string }

// Le scritte sotto la barra, ciascuna nel colore del suo segmento.
export function parts(used: number | null, idx: number): Parts {
  const limit = LIMITS[idx] ?? 100
  if (used === null) return { used: 'usato n/d', today: `limite ${DAYS[idx]} ${pct(limit)}`, isOver: false, week: 'settimana n/d' }
  const left = limit - used
  return {
    used: `usato ${pct(used)}`,
    today: left >= 0 ? `oggi restano ${pct(left)} di ${pct(limit)}` : `oltre il limite di oggi di ${pct(-left)}`,
    isOver: left < 0,
    week: `settimana restano ${pct(Math.max(0, 100 - used))}`,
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

// Barra sottile in SVG per desktop, VS Code e mobile: binario grigio, segmenti colorati, tacca al limite di oggi.
export function barSvg(used: number, idx: number): string {
  const b = bar(used, idx)
  const limit = LIMITS[idx] ?? 100
  const W = 1000
  const x = (v: number) => Math.round((v / 100) * W)
  let at = 0
  const rect = (v: number, color: string) => {
    if (v <= 0) return ''
    const r = `<rect x="${x(at)}" y="0" width="${x(at + v) - x(at)}" height="6" fill="${color}"/>`
    at += v
    return r
  }
  const segs = rect(b.used, COLORS.used) + rect(b.today, COLORS.today) + rect(b.over, COLORS.over)
  const tick = limit < 100 ? `<rect x="${x(limit) - 2}" y="0" width="4" height="6" fill="#FFFFFF" fill-opacity="0.85"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="6" viewBox="0 0 ${W} 6" preserveAspectRatio="none"><rect x="0" y="0" width="${W}" height="6" fill="#3A3F47"/>${segs}${tick}</svg>`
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
    const table = $.ui.resolve(e)
    const { Box, Text } = table
    const used = w ? w.percentUsed : null
    const p = parts(used, idx)
    const b = bar(used ?? 0, idx)
    const Svg = 'Svg' in table && e.surface !== 'terminal' ? (table as { Svg: any }).Svg : undefined
    // Terminale: una fila di "━" tagliata alla larghezza di ciascun segmento.
    const LINE = '━'.repeat(400)
    const seg = (key: string, grow: number, color: string) =>
      grow > 0 ? (
        <Box key={key} flexGrow={grow} flexShrink={1} minWidth={0} height={1} overflow="hidden">
          <Text color={color} wrap="clip">{LINE}</Text>
        </Box>
      ) : null
    const line = Svg ? (
      <Svg source={barSvg(used ?? 0, idx)} alt={`${p.used}, ${p.today}, ${p.week}`} height={6} />
    ) : (
      <Box flexDirection="row" width="100%" height={1}>
        {seg('used', b.used, COLORS.used)}
        {seg('today', b.today, COLORS.today)}
        {seg('over', b.over, COLORS.over)}
        {seg('rest', b.rest, COLORS.rest)}
      </Box>
    )
    return (
      <Box flexDirection="column" width="100%">
        <Box width="100%">{line}</Box>
        <Box flexDirection="row" width="100%" justifyContent="space-between">
          <Text size="caption">
            <Text color={COLORS.used}>{'● ' + p.used}</Text>
            <Text dimColor>{'   '}</Text>
            <Text color={p.isOver ? COLORS.over : COLORS.today}>{'● ' + p.today}</Text>
          </Text>
          <Text size="caption" color={COLORS.week}>{p.week}</Text>
        </Box>
      </Box>
    )
  })
}
