import { BranchAddress, PhoneNote } from '@/components/site/BranchContact'
import { toHours } from '@/data/pick'
import { OpenStatus } from '@/components/site/OpenStatus'
import { PageIntro } from '@/components/site/PageIntro'
import { ButtonLink } from '@/components/ui/Button'
import { getBranches } from '@/data'
import { bookingMessage } from '@/features/branches'
import { telLink, whatsappLink } from '@/lib/contact'

export const metadata = {
  title: 'Book a station',
  description: 'Book a PC, console or billiard table at a Qcore branch.',
}

export default async function BookPage() {
  return (
    <>
      <PageIntro title="Book a station">
        Pick a branch and send us a message with the day, the time and how many you are. We confirm on
        WhatsApp.
      </PageIntro>
      <ul className="wrap grid gap-4 pb-16 sm:grid-cols-2 lg:pb-28">
        {(await getBranches()).map((branch) => (
          <li key={branch.slug} className="cut panel grid gap-5 p-6 sm:p-7 [--cut:26px]">
            <div>
              <h2 className="text-[clamp(1.8rem,3vw,2.6rem)]!">{branch.shortName}</h2>
              <p className="mt-2 text-muted">
                <BranchAddress branch={branch} />
              </p>
            </div>
            <OpenStatus branch={toHours(branch)} />
            <div className="action-row">
              <ButtonLink
                href={whatsappLink(branch.phone, bookingMessage(branch))}
                aria-label={`Book at ${branch.name} on WhatsApp`}
              >
                Book on WhatsApp
              </ButtonLink>
              <ButtonLink href={telLink(branch.phone)} variant="secondary" aria-label={`Call ${branch.name}`}>
                Call
              </ButtonLink>
              <PhoneNote branch={branch} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
