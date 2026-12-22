export interface BeforeAfterPreset {
  id: 'melasma' | 'acne' | 'glassskin';
  treatmentId: string;
  title: string;
  shortTitle: string;
  badge: string;
  beforeImage: string;
  afterImage: string;
  desc: string;
  m1: string;
  m2: string;
  m3: string;
}

export const beforeAfterPresets: BeforeAfterPreset[] = [
  {
    id: 'melasma',
    treatmentId: 'pico-laser',
    title: 'Flek & Melasma (3x Pico)',
    shortTitle: 'Flek & Melasma',
    badge: 'Setelah 3x Sesi',
    beforeImage: '/images/ba/melasma-before.webp',
    afterImage: '/images/ba/melasma-after.webp',
    desc: 'Kombinasi PicoSecond Laser Toning dan serum pencerah medis membantu memecah pigmen melasma serta meratakan warna kulit secara bertahap tanpa downtime.',
    m1: '3x Sesi',
    m2: 'Hemat 15%',
    m3: '0 Hari',
  },
  {
    id: 'acne',
    treatmentId: 'acne-peeling',
    title: 'Jerawat & Bekas (3x Peeling)',
    shortTitle: 'Jerawat & Bekas',
    badge: 'Setelah 3x Sesi',
    beforeImage: '/images/ba/acne-before.webp',
    afterImage: '/images/ba/acne-after.webp',
    desc: 'Medical Acne Peeling berpadu terapi LED biru meredakan peradangan jerawat aktif, mengontrol sebum, dan memudarkan bekas kemerahan pasca jerawat.',
    m1: '3x Sesi',
    m2: 'Hemat 15%',
    m3: '1 Hari',
  },
  {
    id: 'glassskin',
    treatmentId: 'salmon-dna',
    title: 'Glass Skin (3x Salmon DNA)',
    shortTitle: 'Glass Skin',
    badge: 'Setelah 3x Sesi',
    beforeImage: '/images/ba/glassskin-before.webp',
    afterImage: '/images/ba/glassskin-after.webp',
    desc: 'Polinukleotida murni Salmon DNA Skin Booster memperbaiki elastisitas lapisan dermis sehingga kulit tampak kenyal, lembap, dan bercahaya alami.',
    m1: '3x Sesi',
    m2: 'Hemat 15%',
    m3: '1–2 Hari',
  },
];
