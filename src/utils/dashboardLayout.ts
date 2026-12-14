import { DASHBOARD_SECTIONS, type DashboardSection } from './dashboardSections'

export type SectionSize = 1 | 2 | 3

export interface DashboardLayout {
  order: DashboardSection[]
  sizes: Record<DashboardSection, SectionSize>
}

export const DEFAULT_LAYOUT: DashboardLayout = {
  order: [...DASHBOARD_SECTIONS],
  sizes: {
    clock: 1,
    current: 1,
    hourly: 1,
    metrics: 1,
    outlook: 1,
    radar: 1,
  },
}

function cloneDefault(): DashboardLayout {
  return { order: [...DEFAULT_LAYOUT.order], sizes: { ...DEFAULT_LAYOUT.sizes } }
}

export function parseDashboardLayout(raw: string | null): DashboardLayout {
  if (!raw) {
    return cloneDefault()
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return cloneDefault()
    }
    const record = parsed as { order?: unknown; sizes?: unknown }

    const order: DashboardSection[] = []
    if (Array.isArray(record.order)) {
      for (const item of record.order) {
        if (
          typeof item === 'string' &&
          (DASHBOARD_SECTIONS as readonly string[]).includes(item) &&
          !order.includes(item as DashboardSection)
        ) {
          order.push(item as DashboardSection)
        }
      }
    }
    for (const section of DASHBOARD_SECTIONS) {
      if (!order.includes(section)) {
        order.push(section)
      }
    }

    const sizes = { ...DEFAULT_LAYOUT.sizes }
    if (record.sizes && typeof record.sizes === 'object') {
      for (const section of DASHBOARD_SECTIONS) {
        const value = (record.sizes as Record<string, unknown>)[section]
        if (value === 1 || value === 2 || value === 3) {
          sizes[section] = value
        }
      }
    }

    return { order, sizes }
  } catch {
    return cloneDefault()
  }
}

export function nextSectionSize(size: SectionSize): SectionSize {
  if (size === 1) {
    return 2
  }
  if (size === 2) {
    return 3
  }
  return 1
}
