import { create } from 'zustand'

/** Position of the visitor after tapping "Near me". Kept only in memory. */
export const useNearMe = create<{ here: { lat: number; lng: number } | null }>(() => ({ here: null }))
