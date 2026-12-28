import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHero, headingClass } from '@/components/shop/Service';
import { DOCTOR, STUDIO, TREATMENTS, TREATMENTS_IMAGE, whatsappUrl } from '@/lib/studio';

export const metadata: Metadata = {
  title: 'Hair and Skin Treatments in Surat and Vapi',
  description:
    'Hair weaving and bonding, hair fall care, skin, under-eye, face lifting, hair removal and more, by Dr. G. S. Rajput in Surat and Vapi.',
};

export default function TreatmentsPage() {
  return (
    <div>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Treatments', href: '/treatments' }]}
        title="Hair, skin and body treatments"
        lead={`Non-surgical care by ${DOCTOR.name}, at our studios in Surat and Vapi.`}
        image={TREATMENTS_IMAGE}
        imageAlt="A smiling woman holding up a close photograph of her skin"
        slot="treatments-hero"
        actions={
          <>
            <a href={STUDIO.phone.href} className="btn-primary">Call to book</a>
            <a href={whatsappUrl("I'd like to book a consultation.")} className="link-quiet">Ask on WhatsApp</a>
          </>
        }
      />

      <section aria-labelledby="treatments-h" className="section-lg bg-paper">
        <div className="container-custom">
          <h2 id="treatments-h" className={headingClass}>What we treat</h2>
          <p className="lead mt-3 max-w-[52ch]">Every treatment starts with a consultation, so you know what to expect before you decide.</p>
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {TREATMENTS.map((t) => (
              <li key={t.slug} id={t.slug} className="min-w-0 scroll-mt-28">
                <div className="relative aspect-[4/3] rounded-card overflow-hidden bg-paper-3">
                  <Image
                    src={t.image}
                    alt={t.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="font-display text-[length:var(--text-xl)] text-ink mt-4 leading-tight">{t.title}</h3>
                <p className="text-[0.9375rem] text-ink-soft leading-[1.6] mt-2">{t.desc}</p>
                {'href' in t && (
                  <Link href={t.href} className="link-quiet inline-block mt-2 text-[0.9375rem]">More about hair weaving</Link>
                )}
              </li>
            ))}
          </ul>
          <p className="text-[0.875rem] text-ink-muted mt-10 max-w-[70ch]">
            Results differ from person to person. The pictures on this page are illustrations, not our patients.
          </p>
        </div>
      </section>
    </div>
  );
}
