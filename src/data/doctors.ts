export interface DoctorProfile {
  name: string;
  shortName: string;
  roleBadge: string;
  shortFocus: string;
  sip: string;
  bio: string;
  schedule: string;
  image: string;
}

export const doctors: DoctorProfile[] = [
  {
    name: 'dr. Nadya Larasati, Sp.DVE',
    shortName: 'dr. Nadya Larasati, Sp.DVE',
    roleBadge: 'Dermatovenereologi',
    shortFocus: 'Acne, Scar & Laser Pigmentasi',
    sip: '446/1892/DKK/2025',
    bio: 'Fokus pada penanganan jerawat kronis, jaringan parut (acne scar), dan laser pigmentasi melasma berbasis medis.',
    schedule: 'Sen, Rab, Jum • 10.00 – 18.00 WIB',
    image: '/images/editorial/doc-nadya.webp',
  },
  {
    name: 'dr. Clara Wijaya, M.Biomed (AAM)',
    shortName: 'dr. Clara Wijaya, M.Biomed',
    roleBadge: 'Anti-Aging & Booster',
    shortFocus: 'Skin Booster & Anti-Aging',
    sip: '446/2104/DKK/2025',
    bio: 'Spesialisasi peremajaan kulit, terapi Skin Booster DNA Salmon, HIFU lifting, dan pemulihan skin barrier sensitif.',
    schedule: 'Sel, Kam, Sab • 10.00 – 19.00 WIB',
    image: '/images/editorial/doc-clara.webp',
  },
  {
    name: 'dr. Kevin Pratama, Dipl. AAAM',
    shortName: 'dr. Kevin Pratama, Dipl. AAAM',
    roleBadge: 'Laser & Contouring',
    shortFocus: 'Laser & Facial Contouring',
    sip: '446/2487/DKK/2025',
    bio: 'Berpengalaman dalam prosedur injeksi presisi Botox masseter, Microneedling RF, serta terapi tekstur pori-pori.',
    schedule: 'Rab, Sab, Min • 11.00 – 19.00 WIB',
    image: '/images/editorial/doc-kevin.webp',
  },
];
