export const DASHBOARD_SECTIONS = [
  'clock',
  'current',
  'hourly',
  'metrics',
  'outlook',
  'radar',
] as const

export type DashboardSection = (typeof DASHBOARD_SECTIONS)[number]

export function parseHiddenSections(raw: string | null): DashboardSection[] {
  if (!raw) {
    return []
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return DASHBOARD_SECTIONS.filter((section) => parsed.includes(section))
  } catch {
    return []
  }
}

export const FONT_SCALES = [1, 1.15, 1.3] as const

export type FontScale = (typeof FONT_SCALES)[number]

export function parseFontScale(raw: string | null): FontScale {
  const value = Number(raw)
  return FONT_SCALES.find((scale) => scale === value) ?? 1
}
