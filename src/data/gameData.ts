import { Animal, Habitat, LevelConfig } from '../types';

export const ALL_HABITATS: Habitat[] = [
  {
    id: 'hutan',
    name: 'Hutan',
    emoji: '🌲',
    description: 'Kawasan pokok-pokok rimbun & hijau',
    bgGradient: 'from-emerald-600/90 via-green-700/80 to-teal-900/90',
    borderColor: 'border-emerald-400',
    textColor: 'text-emerald-200',
    iconBg: 'bg-emerald-500/30'
  },
  {
    id: 'laut',
    name: 'Laut',
    emoji: '🌊',
    description: 'Lautan luas berair asin & terumbu karang',
    bgGradient: 'from-blue-600/90 via-indigo-700/80 to-cyan-900/90',
    borderColor: 'border-blue-400',
    textColor: 'text-blue-200',
    iconBg: 'bg-blue-500/30'
  },
  {
    id: 'sungai',
    name: 'Sungai',
    emoji: '🏞️',
    description: 'Aliran air tawar yang mengalir jernih',
    bgGradient: 'from-cyan-600/90 via-teal-700/80 to-sky-900/90',
    borderColor: 'border-cyan-400',
    textColor: 'text-cyan-200',
    iconBg: 'bg-cyan-500/30'
  },
  {
    id: 'gurun',
    name: 'Gurun',
    emoji: '🏜️',
    description: 'Kawasan padang pasir panas & kaktus',
    bgGradient: 'from-amber-600/90 via-orange-700/80 to-yellow-900/90',
    borderColor: 'border-amber-400',
    textColor: 'text-amber-200',
    iconBg: 'bg-amber-500/30'
  },
  {
    id: 'kutub',
    name: 'Kutub',
    emoji: '❄️',
    description: 'Kawasan bersalji tebal & aisberg sejuk',
    bgGradient: 'from-sky-500/90 via-indigo-600/80 to-slate-800/90',
    borderColor: 'border-sky-300',
    textColor: 'text-sky-200',
    iconBg: 'bg-sky-400/30'
  },
  {
    id: 'padang_rumput',
    name: 'Padang Rumput',
    emoji: '🌾',
    description: 'Kawasan rumput terbentang & lapang',
    bgGradient: 'from-lime-600/90 via-yellow-700/80 to-emerald-900/90',
    borderColor: 'border-lime-400',
    textColor: 'text-lime-200',
    iconBg: 'bg-lime-500/30'
  },
  {
    id: 'tasik',
    name: 'Tasik',
    emoji: '💧',
    description: 'Kawasan air tenang bergaya teratai',
    bgGradient: 'from-teal-600/90 via-blue-700/80 to-indigo-900/90',
    borderColor: 'border-teal-300',
    textColor: 'text-teal-200',
    iconBg: 'bg-teal-500/30'
  },
  {
    id: 'pokok',
    name: 'Pokok',
    emoji: '🌳',
    description: 'Dahan tinggi & sarang di atas pokok',
    bgGradient: 'from-green-600/90 via-emerald-800/80 to-stone-900/90',
    borderColor: 'border-green-400',
    textColor: 'text-green-200',
    iconBg: 'bg-green-500/30'
  }
];

export const ALL_ANIMALS: Animal[] = [
  {
    id: 'singa',
    name: 'Singa',
    emoji: '🦁',
    habitatId: 'hutan',
    validHabitatIds: ['hutan', 'padang_rumput'],
    fact: '🦁 Singa tinggal di kawasan hutan atau padang rumput & hidup secara berkumpulan!',
    correctVoice: 'Tahniah! Singa tinggal di habitat hutan atau padang rumput.',
    soundType: 'roar',
    bgGradient: 'from-amber-500 to-orange-600',
    accentColor: '#f59e0b'
  },
  {
    id: 'ikan',
    name: 'Ikan',
    emoji: '🐟',
    habitatId: 'laut',
    validHabitatIds: ['laut', 'sungai', 'tasik'],
    fact: '🐟 Ikan bernafas menggunakan insang & berenang bebas di dalam air!',
    correctVoice: 'Tahniah! Ikan tinggal di habitat laut atau air.',
    soundType: 'splash',
    bgGradient: 'from-blue-500 to-cyan-600',
    accentColor: '#3b82f6'
  },
  {
    id: 'burung',
    name: 'Burung',
    emoji: '🦜',
    habitatId: 'pokok',
    validHabitatIds: ['pokok', 'hutan'],
    fact: '🦜 Burung membina sarang di atas pokok untuk bertelur dan menjaga anak!',
    correctVoice: 'Tahniah! Burung membuat sarang di atas pokok.',
    soundType: 'chirp',
    bgGradient: 'from-emerald-500 to-teal-600',
    accentColor: '#10b981'
  },
  {
    id: 'penguin',
    name: 'Penguin',
    emoji: '🐧',
    habitatId: 'kutub',
    validHabitatIds: ['kutub'],
    fact: '🐧 Penguin hidup di kawasan kutub yang sangat sejuk & mempunyai bulu tebal!',
    correctVoice: 'Tahniah! Penguin hidup di kawasan sejuk di kutub.',
    soundType: 'honk',
    bgGradient: 'from-sky-500 to-indigo-600',
    accentColor: '#0ea5e9'
  },
  {
    id: 'katak',
    name: 'Katak',
    emoji: '🐸',
    habitatId: 'tasik',
    validHabitatIds: ['tasik', 'sungai'],
    fact: '🐸 Katak ialah haiwan amfibia yang boleh hidup di darat dan di sekitar tasik!',
    correctVoice: 'Tahniah! Katak tinggal di habitat tasik atau sungai.',
    soundType: 'ribbit',
    bgGradient: 'from-green-500 to-lime-600',
    accentColor: '#22c55e'
  },
  {
    id: 'harimau',
    name: 'Harimau',
    emoji: '🐯',
    habitatId: 'hutan',
    validHabitatIds: ['hutan'],
    fact: '🐯 Harimau mempunyai belang unik pada badannya untuk menyamar di dalam hutan!',
    correctVoice: 'Tahniah! Harimau ialah raja penyamaran di hutan.',
    soundType: 'roar',
    bgGradient: 'from-orange-500 to-red-600',
    accentColor: '#f97316'
  },
  {
    id: 'unta',
    name: 'Unta',
    emoji: '🐪',
    habitatId: 'gurun',
    validHabitatIds: ['gurun'],
    fact: '🐪 Unta boleh hidup lama tanpa air kerana menyimpan bonggol lemak di gurun!',
    correctVoice: 'Tahniah! Unta boleh bertahan di gurun yang panas.',
    soundType: 'grunt',
    bgGradient: 'from-yellow-500 to-amber-600',
    accentColor: '#eab308'
  },
  {
    id: 'gajah',
    name: 'Gajah',
    emoji: '🐘',
    habitatId: 'padang_rumput',
    validHabitatIds: ['padang_rumput', 'hutan'],
    fact: '🐘 Gajah menggunakan belalai panjangnya untuk minum air dan mengambil makanan!',
    correctVoice: 'Tahniah! Gajah berkeliaran di padang rumput dan hutan.',
    soundType: 'trumpet',
    bgGradient: 'from-slate-500 to-stone-700',
    accentColor: '#64748b'
  },
  {
    id: 'arnab',
    name: 'Arnab',
    emoji: '🐰',
    habitatId: 'padang_rumput',
    validHabitatIds: ['padang_rumput', 'hutan'],
    fact: '🐰 Arnab mempunyai telinga panjang untuk mendengar bunyi pemangsa di padang rumput!',
    correctVoice: 'Tahniah! Arnab melompat gembira di padang rumput.',
    soundType: 'squeak',
    bgGradient: 'from-pink-500 to-rose-600',
    accentColor: '#ec4899'
  },
  {
    id: 'panda',
    name: 'Panda',
    emoji: '🐼',
    habitatId: 'hutan',
    validHabitatIds: ['hutan'],
    fact: '🐼 Panda makan pokok buluh hampir sepanjang hari di kawasan hutan!',
    correctVoice: 'Tahniah! Panda tinggal di habitat hutan buluh.',
    soundType: 'munch',
    bgGradient: 'from-zinc-600 to-neutral-800',
    accentColor: '#71717a'
  }
];

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    title: 'Tahap 1: Pengenalan',
    habitatsCount: 2,
    animalsCount: 3,
    description: '2 Habitat & 3 Haiwan. Sesuai untuk pemula!'
  },
  {
    level: 2,
    title: 'Tahap 2: Pembelajaran',
    habitatsCount: 4,
    animalsCount: 6,
    description: '4 Habitat & 6 Haiwan. Cabaran semakin menarik!'
  },
  {
    level: 3,
    title: 'Tahap 3: Cabaran Utama',
    habitatsCount: 6,
    animalsCount: 10,
    description: '6 Habitat & 10 Haiwan. Padankan semua haiwan!'
  },
  {
    level: 4,
    title: 'Tahap 4: Cabaran Rawak',
    habitatsCount: 8,
    animalsCount: 10,
    description: '8 Habitat Rawak & 10 Haiwan. Uji kepakaran AR anda!'
  }
];
