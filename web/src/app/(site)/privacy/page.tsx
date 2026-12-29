import { PageIntro } from '@/components/site/PageIntro'

export const metadata = { title: 'Privacy' }

export default function PrivacyPage() {
  return (
    <>
      <PageIntro title="Privacy" />
      <div className="wrap grid max-w-[75ch]! justify-items-start gap-5 pb-16 lg:pb-28 sm:mx-0">
        <p>This version of the site has no accounts and no forms, and it does not use tracking cookies.</p>
        <p>Your choices for light, motion and 3D are saved only in your own browser.</p>
        <p>
          If you tap Near me, your browser works out the distance to our branches on your own device. Your
          location is not sent to us and not saved.
        </p>
        <p>
          When you tap WhatsApp, Call or Directions, you leave this site and the privacy rules of that service
          apply.
        </p>
      </div>
    </>
  )
}
