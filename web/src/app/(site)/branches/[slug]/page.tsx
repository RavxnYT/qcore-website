import { BranchAddress, PhoneNote } from '@/components/site/BranchContact'
import { toHours } from '@/data/pick'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { OpenStatus } from '@/components/site/OpenStatus'
import { PageIntro } from '@/components/site/PageIntro'
import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import { getBranch, getBranches, getGames } from '@/data'
import { bookingMessage, COUNT_LABELS } from '@/features/branches'
import { STATION_KINDS } from '@/lib/branch-text'
import { telLink, whatsappLink } from '@/lib/contact'
import { formatDay } from '@/lib/beirut'
import { hoursText, weekLines } from '@/lib/hours'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = async () => (await getBranches()).map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const branch = await getBranch((await params).slug)
  return branch
    ? {
        title: branch.name,
        // Search engines and link previews cannot show a Demo label, so unconfirmed facts stay out (BUG-024).
        description: `${[branch.name, !branch.demo.includes('address') && branch.address].filter(Boolean).join(', ')}. Hours, stations, directions and WhatsApp.`,
      }
    : {}
}

export default async function BranchPage({ params }: Props) {
  const branch = await getBranch((await params).slug)
  if (!branch) notFound()
  const games = (await getGames()).filter((game) => branch.gameSlugs.includes(game.slug))
  return (
    <>
      <PageIntro title={branch.name}>
        <p>
          <BranchAddress branch={branch} />
        </p>
        <p className="mt-3 text-text">
          <OpenStatus branch={toHours(branch)} />
        </p>
      </PageIntro>
      <div className="wrap pb-12 lg:pb-16">
        <div className="action-row">
          <ButtonLink href={whatsappLink(branch.phone, bookingMessage(branch))}>WhatsApp</ButtonLink>
          <ButtonLink href={branch.mapsUrl} variant="secondary">
            Directions
          </ButtonLink>
          <ButtonLink href={telLink(branch.phone)} variant="secondary">
            Call {branch.phoneLabel}
          </ButtonLink>
          <PhoneNote branch={branch} />
        </div>
      </div>
      <div className="wrap grid gap-12 pb-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:pb-28">
        <section>
          <h2 className="mb-8 flex flex-wrap items-center gap-4 text-[clamp(1.8rem,3vw,2.6rem)]!">
            What is inside {branch.demo.includes('counts') && <DemoTag />}
          </h2>
          <dl className="grid grid-cols-2 border-t">
            {STATION_KINDS.filter((kind) => branch.counts[kind] > 0).map((kind) => (
              <div key={kind} className="flex flex-col-reverse border-b py-6">
                <dt className="text-muted">{COUNT_LABELS[kind]}</dt>
                <dd
                  className={`text-6xl leading-none font-extrabold [font-stretch:118%] ${kind === 'billiards' ? 'text-lamp-ink' : ''}`}
                >
                  {branch.counts[kind]}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="grid content-start gap-12">
          <div>
            <h2 className="mb-6 flex flex-wrap items-center gap-4 text-[clamp(1.8rem,3vw,2.6rem)]!">
              Hours {branch.demo.includes('hours') && <DemoTag />}
            </h2>
            <dl>
              {weekLines(branch.hours).map((line) => (
                <div key={line.days} className="flex justify-between gap-6 border-b py-3">
                  <dt>{line.days}</dt>
                  <dd className="font-semibold">{line.hours}</dd>
                </div>
              ))}
              {/* The time in which such a day is still shown is checked by the database. */}
              {branch.specialDays.map((day) => (
                <div key={day.date} className="flex justify-between gap-6 border-b py-3">
                  <dt>
                    {formatDay(day.date)}
                    {day.note && <span className="block text-muted">{day.note}</span>}
                  </dt>
                  <dd className="font-semibold">{hoursText(day.hours)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="mb-6 flex flex-wrap items-center gap-4 text-[clamp(1.8rem,3vw,2.6rem)]!">
              Games {branch.demo.includes('games') && <DemoTag />}
            </h2>
            <ul>
              {games.map((game) => (
                <li key={game.slug} className="border-b py-3">
                  {game.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  )
}
