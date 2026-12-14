import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { DashboardSection } from '../utils/dashboardSections'
import type { SectionSize } from '../utils/dashboardLayout'

const SPAN_CLASSES: Record<SectionSize, string> = {
  1: '',
  2: 'md:col-span-2 lg:col-span-2 compact-landscape:col-span-1',
  3: 'md:col-span-2 lg:col-span-3 compact-landscape:col-span-1',
}

interface SortableSectionProps {
  id: DashboardSection
  size: SectionSize
  editing: boolean
  dense: boolean
  onCycleSize: (id: DashboardSection) => void
  children: React.ReactNode
}

export function SortableSection({
  id,
  size,
  editing,
  dense,
  onCycleSize,
  children,
}: SortableSectionProps) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: !editing,
  })
  const label = t(`header.sections.${id}`)

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative h-full ${SPAN_CLASSES[size]} ${isDragging ? 'z-30 opacity-90' : ''}`}
    >
      <div
        className={`relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] compact-landscape:rounded-xl ${
          dense ? 'p-3' : 'p-4 sm:p-5'
        } compact-landscape:p-1 tiny-landscape:p-0.5 ${editing ? 'ring-1 ring-sky-300/25' : ''}`}
      >
        {editing && (
          <div className="absolute right-2 top-2 z-20 flex items-center gap-1">
            <button
              type="button"
              data-testid={`section-size-${id}`}
              aria-label={t('header.resizeSection', { section: label, size })}
              onClick={() => onCycleSize(id)}
              className="flex h-6 min-w-8 items-center justify-center rounded-md border border-white/15 bg-[#162036]/90 px-1.5 text-[10px] font-semibold text-white hover:bg-white/15"
            >
              {size}×
            </button>
            <button
              type="button"
              data-testid={`section-drag-${id}`}
              aria-label={t('header.dragSection', { section: label })}
              {...attributes}
              {...(listeners ?? {})}
              className="flex h-6 w-6 cursor-grab touch-none items-center justify-center rounded-md border border-white/15 bg-[#162036]/90 text-slate-200 hover:bg-white/15 active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
