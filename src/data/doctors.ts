export interface DoctorProfile {
  name: string;
  shortName: string;
  specialty: string;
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
    specialty: 'Spesialis Dermatologi, Venereologi, dan Estetika',
    roleBadge: 'Spesialis Dermatovenereologi',
    shortFocus: 'Acne, Scar & Laser Pigmentasi',
    sip: '446/1892/DKK/2025',
    bio: 'Fokus pada penanganan jerawat kronis, jaringan parut (acne scar), dan laser pigmentasi melasma berbasis medis.',
    schedule: 'Senin, Rabu, Jumat • 10.00 – 18.00 WIB',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'dr. Clara Wijaya, M.Biomed (AAM)',
    shortName: 'dr. Clara Wijaya, M.Biomed',
    specialty: 'Estetika Medik',
    roleBadge: 'Anti-Aging & Aesthetic Medicine',
    shortFocus: 'Skin Booster & Anti-Aging',
    sip: '446/2104/DKK/2025',
    bio: 'Spesialisasi peremajaan kulit, terapi Skin Booster DNA Salmon, HIFU lifting, dan pemulihan skin barrier sensitif.',
    schedule: 'Selasa, Kamis, Sabtu • 10.00 – 19.00 WIB',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'dr. Kevin Pratama, Dipl. AAAM',
    shortName: 'dr. Kevin Pratama, Dipl. AAAM',
    specialty: 'Estetika Medik',
    roleBadge: 'Laser & Facial Contouring',
    shortFocus: 'Laser & Facial Contouring',
    sip: '446/2487/DKK/2025',
    bio: 'Berpengalaman dalam prosedur injeksi presisi Botox masseter, Microneedling RF, serta terapi tekstur pori-pori.',
    schedule: 'Rabu, Sabtu, Minggu • 11.00 – 19.00 WIB',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=80',
  },
];
