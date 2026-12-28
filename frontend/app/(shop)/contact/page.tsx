'use client';

import { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle } from 'lucide-react';
import { PageHero, headingClass } from '@/components/shop/Service';
import { STUDIO, whatsappUrl } from '@/lib/studio';

const CONTACT_TOPICS = [
  'Order Enquiry', 'Returns & Refunds', 'Product Information', 'Virtual Try-On Help',
  'Store Consultation Booking', 'Wholesale / B2B', 'Media & PR', 'Other',
];

const label = 'block text-[0.9375rem] font-medium text-ink mb-1.5';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: '', message: '' });
  const [sent, setSent] = useState(false);

  // The service pages link here as /contact?service=hair-bonding: start that visitor on a consultation.
  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get('service');
    if (!service) return;
    const name = service.replace(/-/g, ' ');
    setForm((f) => ({
      ...f,
      topic: f.topic || 'Store Consultation Booking',
      message: f.message || `I'd like to book a consultation for ${name}.`,
    }));
  }, []);

  // There is no inbox behind this form: it opens WhatsApp with the message
  // written out, and the visitor sends it from there.
  const details = [
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    ...(form.phone ? [`Phone: ${form.phone}`] : []),
    `Topic: ${form.topic}`,
  ];
  const message = `${details.join('\n')}\n\n${form.message}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(whatsappUrl(message), '_blank', 'noopener');
    setSent(true);
  };

  return (
    <div>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact', href: '/contact' }]}
        title="Get in touch"
        lead="Call, message or visit us in Surat or Vapi, Monday to Saturday, 9 AM to 7 PM."
      />

      <div className="container-custom section-md grid gap-14 lg:grid-cols-12">
        {/* Contact form */}
        <section aria-labelledby="contact-form-h" className="lg:col-span-7 min-w-0">
          <h2 id="contact-form-h" className={headingClass}>Send us a message</h2>

          {sent ? (
            <div role="status" className="mt-8 border-t border-ink pt-8">
              <CheckCircle className="w-10 h-10 text-accent" strokeWidth={1.75} aria-hidden />
              <h3 className="font-display text-[length:var(--text-2xl)] text-ink mt-4">Send it on WhatsApp</h3>
              <p className="text-ink-soft leading-[1.7] mt-2 max-w-[48ch]">
                We have opened WhatsApp with your message written out. Press send there and it reaches us. If nothing opened, call or email us instead.
              </p>
              <button
                type="button"
                onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', topic: '', message: '' }); }}
                className="btn-secondary mt-6"
              >
                Write another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className={label}>Full name *</label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Sharma"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className={label}>Email address *</label>
                  <input
                    id="contact-email"
                    name="email"
                    autoComplete="email"
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-phone" className={label}>Phone number</label>
                  <input
                    id="contact-phone"
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="contact-topic" className={label}>Topic *</label>
                  <select
                    id="contact-topic"
                    name="topic"
                    required
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select a topic</option>
                    {CONTACT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className={label}>Your message *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={6}
                  placeholder="Tell us how we can help you..."
                  className="input-field resize-y"
                />
              </div>

              <div>
                <button type="submit" className="btn-primary inline-flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" aria-hidden /> Continue on WhatsApp
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Ways to reach the studio */}
        <aside aria-label="Contact details" className="lg:col-span-4 lg:col-start-9 min-w-0 grid gap-10 content-start">
          <dl className="border-t border-ink">
            <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-5 border-b border-rule">
              <Phone className="w-[1.125rem] h-[1.125rem] text-accent mt-0.5" aria-hidden />
              <div>
                <dt className="font-semibold text-ink">Phone / WhatsApp</dt>
                <dd className="mt-1 grid gap-1 text-[0.9375rem]">
                  {[STUDIO.phone, ...STUDIO.otherPhones].map(({ label: number, href }) => (
                    <a key={href} href={href} className="link-quiet w-fit">{number}</a>
                  ))}
                  <a href={whatsappUrl()} className="link-quiet w-fit">WhatsApp {STUDIO.whatsapp.label}</a>
                </dd>
              </div>
            </div>
            <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-5 border-b border-rule">
              <Mail className="w-[1.125rem] h-[1.125rem] text-accent mt-0.5" aria-hidden />
              <div>
                <dt className="font-semibold text-ink">Email</dt>
                <dd className="mt-1 grid gap-1 text-[0.9375rem]">
                  <a href={`mailto:${STUDIO.email}`} className="link-quiet w-fit">{STUDIO.email}</a>
                </dd>
              </div>
            </div>
            {STUDIO.locations.map(({ city, lines }) => (
              <div key={city} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-5 border-b border-rule">
                <MapPin className="w-[1.125rem] h-[1.125rem] text-accent mt-0.5" aria-hidden />
                <div>
                  <dt className="font-semibold text-ink">{city} studio</dt>
                  <dd className="mt-1 text-[0.9375rem] text-ink-soft leading-[1.6]">
                    {lines.map((l) => <span key={l} className="block">{l}</span>)}
                  </dd>
                </div>
              </div>
            ))}
            <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-5 border-b border-rule">
              <Clock className="w-[1.125rem] h-[1.125rem] text-accent mt-0.5" aria-hidden />
              <div>
                <dt className="font-semibold text-ink">Opening hours</dt>
                <dd className="mt-1 text-[0.9375rem] text-ink-soft leading-[1.6]">
                  {STUDIO.hours}<br />
                  {STUDIO.closed}
                </dd>
              </div>
            </div>
          </dl>

          <div className="bg-paper-2 rounded-card p-6">
            <h3 className="font-display text-[length:var(--text-xl)] text-ink leading-tight">Book a consultation</h3>
            <p className="text-[0.9375rem] text-ink-soft leading-[1.6] mt-2">
              Talk to us about your hair or skin, or about finding the right wig or hair system.
            </p>
            <a href={STUDIO.phone.href} className="btn-secondary mt-5 w-full justify-center whitespace-nowrap">Call to book</a>
          </div>
        </aside>
      </div>
    </div>
  );
}
