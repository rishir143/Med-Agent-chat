import type { ReactNode } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'

type FieldProps = {
  label: string
  type?: 'text' | 'date' | 'select'
  value?: string
  onChange: (value: string) => void
}

export function Field({ label, type = 'text', value = '', onChange }: FieldProps) {
  return <label className="field">
    <span>{label}</span>
    <div className="input-wrap">
      {/* Sends every user edit back to the parent Redux update handler. */}
      <input value={value} placeholder="Awaiting AI extraction..." onChange={event => onChange(event.target.value)} />
      {type === 'date' && <CalendarDays size={15} />}
      {type === 'select' && <ChevronDown size={16} />}
    </div>
  </label>
}

export function FormSection({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return <section className="form-section">
    <h3><span>{index}.</span>{title}</h3>
    <div className="fields-grid">{children}</div>
  </section>
}
