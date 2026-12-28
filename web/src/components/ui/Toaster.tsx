'use client'
import { useToast } from '@/stores/toast'

export function Toaster() {
  const { toast, dismiss } = useToast()
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-(--z-toast) flex justify-center"
    >
      {toast && (
        <div
          key={toast.id}
          className="cut panel pointer-events-auto flex items-center gap-4 py-2 ps-5 pe-3 [--panel-line:var(--accent-ink)]"
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismiss}
            className="min-h-11 px-2 font-semibold underline underline-offset-4"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
