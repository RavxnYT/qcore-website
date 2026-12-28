import { PageIntro } from '@/components/site/PageIntro'
import { getBranches } from '@/data'
import { BranchRows } from '@/features/branches'

export const metadata = {
  title: 'Branches',
  description: 'Qcore Tabarja, Aqua, Kfarhabab and Zouk: hours, directions and WhatsApp.',
}

export default async function BranchesPage() {
  return (
    <>
      <PageIntro title="Branches">Pick the closest one, check if it is open, and come over.</PageIntro>
      <div className="wrap pb-24">
        <BranchRows branches={await getBranches()} />
      </div>
    </>
  )
}
