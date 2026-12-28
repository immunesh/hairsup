import type { Metadata } from 'next';
import Link from 'next/link';
import { HeartHandshake, Leaf, ScanFace, Scissors } from 'lucide-react';
import { PageHero, Ledger, headingClass } from '@/components/shop/Service';
import { ABOUT_IMAGE, DOCTOR, STUDIO, whatsappUrl } from '@/lib/studio';

export const metadata: Metadata = {
  title: 'About Us: Dr. G. S. Rajput, Surat and Vapi',
  description:
    'Glamour Hair Studios is the hair and skin studio of Dr. G. S. Rajput, cosmetic acupuncturist, with studios in Surat and Vapi, Gujarat.',
};

const APPROACH = [
  { icon: Scissors, title: 'Without surgery', desc: 'Our hair, skin and body treatments are all non-surgical.' },
  { icon: ScanFace, title: 'Consultation first', desc: 'We look at your hair and skin, and listen, before suggesting anything.' },
  { icon: Leaf, title: 'Whole-person care', desc: 'Our clinic, Meridian Life Care, also works with aromatic oils, herbs and spices.' },
  { icon: HeartHandshake, title: 'Within reach', desc: 'Good treatment at a price people can afford.' },
];

export default function AboutPage() {
  return (
    <div>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About us', href: '/about' }]}
        title="Hair and skin care, led by Dr. Rajput."
        lead="Glamour Hair Studios is part of Meridian Life Care, with studios in Surat and Vapi."
        image={ABOUT_IMAGE}
        imageAlt="A woman lying back during a facial treatment"
        slot="about-hero"
        actions={
          <>
            <Link href="/treatments" className="btn-primary">See our treatments</Link>
            <Link href="/contact" className="link-quiet">Contact us</Link>
          </>
        }
      />

      <section aria-labelledby="doctor-h" className="section-lg bg-paper">
        <div className="container-custom grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 min-w-0">
            <h2 id="doctor-h" className={headingClass}>{DOCTOR.name}</h2>
            <p className="text-accent font-medium mt-3">{DOCTOR.role}</p>
            <p className="text-ink-soft mt-1">{DOCTOR.qualification}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 min-w-0 space-y-4 text-[1.0625rem] leading-[1.7] text-ink-soft max-w-[60ch]">
            <p className="text-ink text-[length:var(--text-lead)] leading-[1.55]">
              Helping people look and feel their best takes skill, patience and close attention to what each person wants.
            </p>
            <p>
              Dr. Rajput has built his practice on that. He brings current techniques in non-surgical hair, skin and body
              treatment to Surat and Vapi, and keeps them affordable.
            </p>
            <p>
              Alongside the treatments, we fit and sell wigs and hair systems for women and men, in the studio and on this
              site.
            </p>
          </div>
        </div>
      </section>

      <Ledger heading="How we work" items={APPROACH} />

      <section aria-labelledby="studios-h" className="section-lg bg-paper">
        <div className="container-custom">
          <h2 id="studios-h" className={headingClass}>Our studios</h2>
          <p className="lead mt-3">{STUDIO.hours}. {STUDIO.closed}.</p>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 border-t border-ink">
            {STUDIO.locations.map(({ city, lines }) => (
              <li key={city} className="py-6 border-b border-rule min-w-0">
                <h3 className="font-display text-[length:var(--text-2xl)] text-ink leading-tight">{city}</h3>
                <address className="not-italic text-ink-soft leading-[1.7] mt-2">
                  {lines.map((l) => <span key={l} className="block">{l}</span>)}
                </address>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-8">
            <a href={STUDIO.phone.href} className="btn-primary">Call {STUDIO.phone.label}</a>
            <a href={whatsappUrl()} className="link-quiet">WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}
