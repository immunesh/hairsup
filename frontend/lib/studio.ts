// The studio's own details, in one place: every page that shows a phone
// number, address, email or opening time reads it from here.

const CLOUD = 'https://res.cloudinary.com/slvgkmne/image/upload';

export const STUDIO = {
  name: 'Glamour Hair Studios',
  email: 'mlc_care@yahoo.in',
  phone: { label: '+91 98240 40135', href: 'tel:+919824040135' },
  otherPhones: [
    { label: '+91 93772 27785', href: 'tel:+919377227785' },
    { label: '0261 225 6854', href: 'tel:+912612256854' },
  ],
  whatsapp: { number: '919898067133', label: '+91 98980 67133' },
  hours: 'Monday to Saturday, 9 AM to 7 PM',
  closed: 'Closed on Sunday',
  locations: [
    {
      city: 'Surat',
      lines: ['1st Floor, Narmada Apartment', 'Parle Point', 'Surat, Gujarat 395007'],
    },
    {
      city: 'Vapi',
      lines: ['201, White House, opposite Gunjan Cinema', 'Koperli Road, Industrial Estate', 'Vapi, Gujarat 396195'],
    },
  ],
} as const;

/** A WhatsApp chat with the studio, opened with this message typed in. */
export const whatsappUrl = (message?: string) =>
  `https://wa.me/${STUDIO.whatsapp.number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const DOCTOR = {
  name: 'Dr. G. S. Rajput',
  qualification: 'M.D. (Acu), D. Acu',
  role: 'Cosmetic Acupuncturist',
} as const;

export const ABOUT_IMAGE = `${CLOUD}/v1798438142/hairsup/vvvbuorjksrlrjuyugbt.webp`;
export const TREATMENTS_IMAGE = `${CLOUD}/v1798438141/hairsup/uv07ksrc9wducsdjhwum.png`;

export const TREATMENTS = [
  {
    slug: 'hair-weaving-and-bonding',
    title: 'Hair weaving and bonding',
    desc: 'American hair weaving and hair bonding: added hair, matched to your own and fixed without surgery.',
    image: `${CLOUD}/v1798438143/hairsup/qtsswf3atotocdbclftz.webp`,
    alt: 'A woman with full, dark curls',
    href: '/hair-weaving',
  },
  {
    slug: 'hair-fall',
    title: 'Hair fall, alopecia, grey hair and dandruff',
    desc: 'Care for the hair and scalp, planned after the doctor has looked at both.',
    image: `${CLOUD}/v1798438149/hairsup/u3pjgjeavkjqrvmwf8xy.webp`,
    alt: 'Drops being applied to the scalp',
  },
  {
    slug: 'skin-treatment',
    title: 'Skin treatment',
    desc: 'Non-surgical treatment for the skin of the face.',
    image: `${CLOUD}/v1798438145/hairsup/f1tviurbx0mtsgrvgv4k.webp`,
    alt: 'A facial skin treatment in progress',
  },
  {
    slug: 'under-eye',
    title: 'Under-eye treatment',
    desc: 'For dark circles, puffiness and tired-looking skin under the eyes.',
    image: `${CLOUD}/v1798438146/hairsup/qro9xore2l4u71nujwfw.webp`,
    alt: 'Treatment being applied under the eye',
  },
  {
    slug: 'face-lifting',
    title: 'Face lifting',
    desc: 'Non-surgical care for loose skin and lines on the face.',
    image: `${CLOUD}/v1798438186/hairsup/jvivctdw0ccxlpdjvqov.webp`,
    alt: "The side of a woman's face",
  },
  {
    slug: 'double-chin',
    title: 'Double chin',
    desc: 'Non-surgical treatment for the chin and jawline.',
    image: `${CLOUD}/v1798438187/hairsup/niacviqxzcpdqm2entse.webp`,
    alt: 'A device held to the jawline',
  },
  {
    slug: 'hair-removal',
    title: 'Hair removal',
    desc: 'Removal of unwanted hair from the face and body.',
    image: `${CLOUD}/v1798438150/hairsup/tt9xbudzokqw9kcgqovt.webp`,
    alt: 'Hair removal on the leg',
  },
  {
    slug: 'moles-warts-corns',
    title: 'Mole, wart and corn removal',
    desc: 'The doctor examines each one before it is removed.',
    image: `${CLOUD}/v1798438148/hairsup/axpr5eayeif6q22emlws.webp`,
    alt: 'A mole being examined',
  },
  {
    slug: 'slimming',
    title: 'Slimming',
    desc: 'Body care planned around you, after a consultation.',
    image: `${CLOUD}/v1798438144/hairsup/sptgniiaw4rsflrcxfbg.webp`,
    alt: 'A tape measure around the waist',
  },
] as const;
