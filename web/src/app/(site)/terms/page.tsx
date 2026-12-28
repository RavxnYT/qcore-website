import { PageIntro } from '@/components/site/PageIntro'

export const metadata = { title: 'Terms' }

export default function TermsPage() {
  return (
    <>
      <PageIntro title="Terms" />
      <div className="wrap pb-16 lg:pb-28">
        <p className="max-w-[65ch]">
          Our house rules and terms are being written and will be published here before online booking opens.
          Until then, please ask the staff at your branch.
        </p>
      </div>
    </>
  )
}
