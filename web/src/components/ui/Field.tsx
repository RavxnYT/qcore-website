import type { ComponentProps, ReactNode } from 'react'

type Shared = { id: string; label: string; hint?: string; error?: string }
const describe = ({ id, hint, error }: Shared) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined)

function Frame({ children, ...field }: Shared & { children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={field.id} className="font-semibold">
        {field.label}
      </label>
      {children}
      {field.error ? (
        <p id={`${field.id}-error`} className="text-sm text-danger-ink">
          {field.error}
        </p>
      ) : field.hint ? (
        <p id={`${field.id}-hint`} className="text-sm text-muted">
          {field.hint}
        </p>
      ) : null}
    </div>
  )
}

export function TextField({
  id,
  label,
  hint,
  error,
  ...props
}: Shared & Omit<ComponentProps<'input'>, 'id'>) {
  const field = { id, label, hint, error }
  return (
    <Frame {...field}>
      <input
        id={id}
        className="field"
        aria-invalid={!!error || undefined}
        aria-describedby={describe(field)}
        {...props}
      />
    </Frame>
  )
}
export function SelectField({
  id,
  label,
  hint,
  error,
  ...props
}: Shared & Omit<ComponentProps<'select'>, 'id'>) {
  const field = { id, label, hint, error }
  return (
    <Frame {...field}>
      <select
        id={id}
        className="field"
        aria-invalid={!!error || undefined}
        aria-describedby={describe(field)}
        {...props}
      />
    </Frame>
  )
}
export function TextArea({
  id,
  label,
  hint,
  error,
  ...props
}: Shared & Omit<ComponentProps<'textarea'>, 'id'>) {
  const field = { id, label, hint, error }
  return (
    <Frame {...field}>
      <textarea
        id={id}
        className="field"
        aria-invalid={!!error || undefined}
        aria-describedby={describe(field)}
        {...props}
      />
    </Frame>
  )
}
