import { create } from 'zustand'

type Toast = { id: number; text: string }
let timer: ReturnType<typeof setTimeout> | undefined

export const useToast = create<{ toast: Toast | null; dismiss: () => void }>((set) => ({
  toast: null,
  dismiss: () => set({ toast: null }),
}))

export function showToast(text: string) {
  clearTimeout(timer)
  useToast.setState((state) => ({ toast: { id: (state.toast?.id ?? 0) + 1, text } }))
  timer = setTimeout(() => useToast.setState({ toast: null }), 4000)
}
