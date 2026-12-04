import { typeStyle } from '../lib/labels'

export function TypeBadge({ type }: { type: string }) {
  const style = typeStyle(type)
  return (
    <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${style.classes}`}>
      {style.label}
    </span>
  )
}
