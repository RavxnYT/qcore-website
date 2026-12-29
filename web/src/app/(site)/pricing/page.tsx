import { DemoTag } from '@/components/ui/Demo'
import { PageIntro } from '@/components/site/PageIntro'
import { getPackages, getTexts } from '@/data'
import { PackageList } from '@/features/packages'
import { formatDuration, formatPrice } from '@/lib/contact'

export const metadata = { title: 'Pricing', description: 'PC, billiards and group packages at Qcore.' }

export default async function PricingPage() {
  const [packages, texts] = await Promise.all([getPackages(), getTexts()])
  return (
    <>
      <PageIntro title="Prices">{texts.pricing}</PageIntro>
      <div className="wrap grid gap-14 pb-16 lg:gap-20 lg:pb-28">
        <PackageList packages={packages} />
        <div
          className="overflow-x-auto max-sm:hidden"
          tabIndex={0}
          role="region"
          aria-label="Price comparison"
        >
          {/* Small phones leave out what the cards above already say, so nothing has to be moved sideways. */}
          <table className="w-full text-left min-[30rem]:min-w-[560px]">
            <caption className="mb-6 text-left text-[clamp(1.8rem,3vw,2.6rem)] leading-none font-extrabold uppercase [font-stretch:118%]">
              Compare
            </caption>
            <thead>
              <tr className="border-b text-muted">
                <th className="py-3 font-medium">Class</th>
                <th className="pe-6 font-medium">Price</th>
                <th className="font-medium max-[29.99rem]:text-right">Time</th>
                <th className="font-medium max-[29.99rem]:hidden">Includes</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((item) => (
                <tr key={item.slug} className="border-b align-top">
                  <th scope="row" className="py-4 pe-6 font-bold">
                    {item.className}
                  </th>
                  <td className="py-4 pe-6 font-bold whitespace-nowrap">
                    {formatPrice(item.priceCents)} {item.isDemo && <DemoTag />}
                  </td>
                  <td className="py-4 whitespace-nowrap max-[29.99rem]:text-right min-[30rem]:pe-6">
                    {formatDuration(item.minutes)}
                  </td>
                  <td className="py-4 text-muted max-[29.99rem]:hidden">{item.features.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
