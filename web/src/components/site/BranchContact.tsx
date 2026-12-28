import type { Branch } from '@/data/types'
import { DemoTag } from '@/components/ui/Demo'

/** Address of a branch. Says so when the owner has not confirmed it yet (plan 1.1). */
export const BranchAddress = ({ branch }: { branch: Branch }) => (
  <>
    {branch.address} {branch.demo.includes('address') && <DemoTag what="Demo address" />}
  </>
)

/** Goes next to call and WhatsApp buttons whose number is not confirmed yet. */
export const PhoneNote = ({ branch }: { branch: Branch }) =>
  branch.demo.includes('phone') ? <DemoTag what="Demo number" /> : null
