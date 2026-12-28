import { asset } from '@/lib/base-path'
import { lessMotion } from '@/lib/motion'
import { getGPUTier } from 'detect-gpu'
import type { Device } from './quality'

type Navigator2 = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }

/** Finds out what the device can draw. The benchmark list is on our own site, nothing is sent anywhere. */
export async function readDevice(): Promise<Device> {
  const { deviceMemory, connection, hardwareConcurrency } = navigator as Navigator2
  const base = {
    coarse: matchMedia('(pointer: coarse)').matches,
    memory: deviceMemory,
    cores: hardwareConcurrency || 4,
    saveData: connection?.saveData === true,
    reducedMotion: lessMotion(),
  }
  const none = { ...base, tier: 0, known: true, integrated: false, software: false }
  if (base.saveData || base.reducedMotion) return none
  try {
    const result = await getGPUTier({ benchmarksURL: asset('/gpu'), failIfMajorPerformanceCaveat: true })
    return {
      ...base,
      tier: result.tier,
      known: result.type === 'BENCHMARK',
      integrated: /intel(?!.*\barc\b)|radeon(?:\(tm\))? (?:graphics|vega)|\bvega \d+\b/i.test(
        result.gpu ?? '',
      ),
      software: /swiftshader|llvmpipe|basic render|software/i.test(result.gpu ?? ''),
    }
  } catch {
    return none
  }
}
