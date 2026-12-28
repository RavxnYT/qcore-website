import { DemoTag } from '@/components/ui/Demo'
import { PageIntro } from '@/components/site/PageIntro'
import { getPackages } from '@/data'
import { ClassCards } from '@/features/packages'
import { formatDuration, formatPrice } from '@/lib/contact'

export const metadata = { title: 'Pricing', description: 'PC, billiards and group packages at Qcore.' }

export default async function PricingPage() {
  const packages = await getPackages()
  return (
    <>
      <PageIntro title="Choose your class">You pay at the lounge.</PageIntro>
      <div className="wrap grid gap-20 pb-28">
        <ClassCards packages={packages} />
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Price comparison">
          <table className="w-full min-w-[560px] text-left">
            <caption className="mb-6 text-left text-[clamp(1.8rem,3vw,2.6rem)] leading-none font-extrabold uppercase [font-stretch:118%]">
              Compare
            </caption>
            <thead>
              <tr className="border-b text-muted">
                <th className="py-3 font-medium">Class</th>
                <th className="font-medium">Time</th>
                <th className="font-medium">Includes</th>
                <th className="text-right font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((item) => (
                <tr key={item.slug} className="border-b align-top">
                  <th scope="row" className="py-4 pe-6 font-bold">
                    {item.className}
                  </th>
                  <td className="py-4 pe-6">{formatDuration(item.minutes)}</td>
                  <td className="py-4 pe-6 text-muted">{item.features.join(', ')}</td>
                  <td className="py-4 text-right font-bold whitespace-nowrap">
                    {item.isDemo && <DemoTag />} {formatPrice(item.priceCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
