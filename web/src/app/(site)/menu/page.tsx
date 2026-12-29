import { notFound } from 'next/navigation'
import { PageIntro } from '@/components/site/PageIntro'
import { DemoTag } from '@/components/ui/Demo'
import { getMenu } from '@/data'
import { formatPrice } from '@/lib/contact'

export const metadata = { title: 'Food and drinks', description: 'What you can eat and drink at Qcore.' }

/** Only there when something is on the menu. */
export default async function MenuPage() {
  const groups = await getMenu()
  if (!groups.length) notFound()
  return (
    <>
      <PageIntro title="Food and drinks">Order at the counter.</PageIntro>
      <div className="wrap grid gap-x-16 gap-y-12 pb-16 md:grid-cols-2 lg:pb-28">
        {groups.map((group) => (
          <section key={group.name}>
            <h2 className="mb-4 text-[clamp(1.6rem,2.6vw,2.2rem)]!">{group.name}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-6 border-b py-3">
                  <span>
                    {item.name} {item.isDemo && <DemoTag />}
                    {!item.available && <span className="block text-muted">Not available today</span>}
                  </span>
                  <b>{formatPrice(item.priceCents)}</b>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
