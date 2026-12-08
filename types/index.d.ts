export type WeeklyReading = { percentUsed: number } | null

declare module 'claude-code' {
  interface PluginState {
    'budget-settimanale': { weekly: WeeklyReading }
  }
}
