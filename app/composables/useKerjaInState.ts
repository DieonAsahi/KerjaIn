import { computed, nextTick, watch } from 'vue'

export type SkillCategory =
  | 'Tukang Bangunan/Cat'
  | 'Listrik & Pipa'
  | 'Angkut & Pindahan'
  | 'Kebersihan'
  | 'Sopir Lepas'
  | 'Kebun'

export type DayName =
  | 'Senin'
  | 'Selasa'
  | 'Rabu'
  | 'Kamis'
  | 'Jumat'
  | 'Sabtu'
  | 'Minggu'

export type RadiusOption = 1 | 3 | 5 | 10
export type UserMode = 'pekerja' | 'pemberi_kerja'
export type KtpStatus = 'unverified' | 'pending' | 'verified'
export type AccountStatus = 'active' | 'suspended'
export type JobStatus = 'open' | 'filled' | 'completed'
export type ApplicationStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
export type ReportStatus = 'open' | 'investigating' | 'resolved'

export interface Coordinates {
  lat: number
  lng: number
}

export interface AreaPreset {
  label: string
  coordinates: Coordinates
}

export interface AppreciationCount {
  label: string
  count: number
}

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  areaLabel: string
  exactAddress: string
  coordinates: Coordinates
  ktpStatus: KtpStatus
  ktpNumberMasked: string
  accountStatus: AccountStatus
  avgRating: number
  totalCompletedJobs: number
  appreciationTags: AppreciationCount[]
  isAdmin: boolean
  isLoggedIn: boolean
  hasCompletedProfileOnboarding: boolean
}

export interface CommunityUser {
  id: string
  name: string
  areaLabel: string
  ktpStatus: KtpStatus
  ktpNumberMasked: string
  accountStatus: AccountStatus
  avgRating: number
  totalCompletedJobs: number
  skills: SkillCategory[]
}

export interface WorkerPreferences {
  isAvailableToday: boolean
  isAllAround: boolean
  skills: SkillCategory[]
  everyDay: boolean
  availableDays: DayName[]
  workRadiusKm: RadiusOption
  hasSavedPreferences: boolean
}

export interface JobPosting {
  id: string
  refCode: string
  employerId: string
  employerName: string
  employerKtpVerified: boolean
  employerPhone: string
  title: string
  category: SkillCategory
  description: string
  agreementTerms: string[]
  workersNeeded: number
  wagePerPerson: number
  durationHours: number
  workDateLabel: string
  workTimeLabel: string
  publicAreaLabel: string
  exactAddress: string
  coordinates: Coordinates
  distanceKm: number
  status: JobStatus
  urgent?: boolean
  createdAt: string
}

export interface DealReview {
  rating: number
  tags: string[]
  comment: string
  submittedAt: string
}

export interface JobDeal {
  id: string
  refNumber: string
  jobId: string
  workerId: string
  workerName: string
  workerKtpStatus: KtpStatus
  workerAvgRating: number
  workerCompletedJobs: number
  workerNote: string
  distanceKm: number
  status: ApplicationStatus
  agreedWage: number
  agreedTerms: string[]
  checkedInAt?: string
  completedAt?: string
  review?: DealReview
  createdAt: string
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  text: string
  timestamp: string
  isMe: boolean
  isAdminWarning?: boolean
}

export interface ChatRoom {
  id: string
  jobId: string | null
  jobTitle: string
  counterpartId: string
  counterpartName: string
  counterpartKtpVerified: boolean
  isOfficialAdmin?: boolean
  unreadCount: number
  messages: ChatMessage[]
}

export interface DisputeReport {
  id: string
  dealId: string
  refNumber: string
  jobTitle: string
  reporterName: string
  reportedUserId: string
  reportedUserName: string
  reason: string
  chronology: string
  status: ReportStatus
  createdAt: string
  adminActionNote?: string
}

export interface CreateJobInput {
  title: string
  category: SkillCategory
  description: string
  publicAreaLabel: string
  exactAddress: string
  coordinates: Coordinates
  workersNeeded: number
  wagePerPerson: number
  durationHours: number
  workDateLabel: string
  workTimeLabel: string
  agreementTerms: string[]
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Tukang Bangunan/Cat',
  'Listrik & Pipa',
  'Angkut & Pindahan',
  'Kebersihan',
  'Sopir Lepas',
  'Kebun',
]

export const DAY_NAMES: DayName[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
]

export const RADIUS_OPTIONS: RadiusOption[] = [1, 3, 5, 10]

export const AREA_PRESETS: AreaPreset[] = [
  { label: 'Panggungharjo, Sewon', coordinates: { lat: -7.8442, lng: 110.3638 } },
  { label: 'Kasihan, Bantul', coordinates: { lat: -7.8261, lng: 110.3365 } },
  { label: 'Banguntapan, Bantul', coordinates: { lat: -7.8124, lng: 110.4018 } },
  { label: 'Kotagede, Yogyakarta', coordinates: { lat: -7.8291, lng: 110.3987 } },
  { label: 'Umbulharjo, Yogyakarta', coordinates: { lat: -7.8112, lng: 110.3865 } },
  { label: 'Depok, Sleman', coordinates: { lat: -7.7689, lng: 110.4055 } },
  { label: 'Mlati, Sleman', coordinates: { lat: -7.7441, lng: 110.3549 } },
  { label: 'Gamping, Sleman', coordinates: { lat: -7.7988, lng: 110.3204 } },
]

export const WAGE_GUIDE_PER_HOUR: Record<
  SkillCategory,
  { min: number; max: number; note: string }
> = {
  'Tukang Bangunan/Cat': {
    min: 30000,
    max: 42000,
    note: 'Sudah termasuk keahlian pertukangan/pengecatan harian.',
  },
  'Listrik & Pipa': {
    min: 40000,
    max: 55000,
    note: 'Tarif teknisi ringan untuk instalasi titik listrik atau perbaikan pipa.',
  },
  'Angkut & Pindahan': {
    min: 28000,
    max: 38000,
    note: 'Ideal untuk tenaga angkut barang rumah tangga atau toko.',
  },
  Kebersihan: {
    min: 25000,
    max: 35000,
    note: 'Standar bersih-bersih rumah, kos, atau gudang UMKM.',
  },
  'Sopir Lepas': {
    min: 25000,
    max: 36000,
    note: 'Tarif pengemudi harian (BBM & tol di luar upah bersih).',
  },
  Kebun: {
    min: 25000,
    max: 33000,
    note: 'Cocok untuk potong rumput, pangkas dahan, dan perapihan halaman.',
  },
}

export const AGREEMENT_TERM_OPTIONS: string[] = [
  'Makan ditanggung',
  'Minum disediakan',
  'Alat kerja disediakan',
  'Bayar tunai setelah selesai',
  'Transfer setelah selesai',
  'Transportasi ditanggung',
]

export const APPRECIATION_TAG_OPTIONS: string[] = [
  'Tepat Waktu',
  'Kerja Rapi',
  'Ramah & Jujur',
  'Cepat Tanggap',
  'Sesuai Kesepakatan',
]

export const REPORT_REASON_OPTIONS: string[] = [
  'Upah tidak sesuai kesepakatan',
  'Pekerjaan berbeda dari deskripsi',
  'Pihak terkait tidak datang / batal sepihak',
  'Perilaku kurang sopan atau tidak aman',
  'Kendala komunikasi atau alamat',
]

export function formatRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`
}

export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1).replace('.', ',')} km dari lokasi Anda`
}

export function calculateWageGuide(category: SkillCategory, durationHours: number) {
  const rate = WAGE_GUIDE_PER_HOUR[category]
  const safeHours = Math.max(1, durationHours)
  const minTotal = Math.round((rate.min * safeHours) / 5000) * 5000
  const maxTotal = Math.round((rate.max * safeHours) / 5000) * 5000
  const suggested = Math.round(((minTotal + maxTotal) / 2) / 5000) * 5000
  return {
    minTotal,
    maxTotal,
    suggested,
    note: rate.note,
  }
}

export function calculateHaversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng
  const dist = 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  return Math.max(0.3, Number(dist.toFixed(1)))
}

function nowTimeLabel(): string {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}.${mm} WIB`
}

const INITIAL_COMMUNITY_USERS: CommunityUser[] = [
  {
    id: 'emp-hendra',
    name: 'Pak Hendra Wijaya',
    areaLabel: 'Sewon, Bantul',
    ktpStatus: 'verified',
    ktpNumberMasked: '3402••••••••0114',
    accountStatus: 'active',
    avgRating: 4.9,
    totalCompletedJobs: 19,
    skills: ['Angkut & Pindahan'],
  },
  {
    id: 'emp-ratna',
    name: 'Bu Ratna Sari',
    areaLabel: 'Banguntapan, Bantul',
    ktpStatus: 'verified',
    ktpNumberMasked: '3402••••••••0288',
    accountStatus: 'active',
    avgRating: 4.8,
    totalCompletedJobs: 12,
    skills: ['Tukang Bangunan/Cat'],
  },
  {
    id: 'wrk-rudi',
    name: 'Mas Rudi Hartono',
    areaLabel: 'Kasihan, Bantul',
    ktpStatus: 'verified',
    ktpNumberMasked: '3402••••••••0492',
    accountStatus: 'active',
    avgRating: 4.9,
    totalCompletedJobs: 23,
    skills: ['Tukang Bangunan/Cat', 'Listrik & Pipa'],
  },
  {
    id: 'wrk-slamet',
    name: 'Pak Slamet Riyadi',
    areaLabel: 'Panggungharjo, Sewon',
    ktpStatus: 'pending',
    ktpNumberMasked: '3402••••••••0731',
    accountStatus: 'active',
    avgRating: 4.6,
    totalCompletedJobs: 9,
    skills: ['Tukang Bangunan/Cat', 'Kebun'],
  },
  {
    id: 'usr-joko',
    name: 'Pak Joko Susilo',
    areaLabel: 'Kotagede, Yogyakarta',
    ktpStatus: 'verified',
    ktpNumberMasked: '3471••••••••0319',
    accountStatus: 'active',
    avgRating: 3.9,
    totalCompletedJobs: 5,
    skills: ['Angkut & Pindahan', 'Sopir Lepas'],
  },
]

const INITIAL_JOBS: JobPosting[] = [
  {
    id: 'job-1',
    refCode: 'KJ-2612-104',
    employerId: 'emp-hendra',
    employerName: 'Pak Hendra Wijaya',
    employerKtpVerified: true,
    employerPhone: '0813-9200-4412',
    title: 'Bantu Angkut Pindahan Rumah',
    category: 'Angkut & Pindahan',
    description:
      'Angkut lemari 2 pintu, kasur, dan 8 kardus ke mobil pikap di halaman depan.',
    agreementTerms: [
      'Makan ditanggung',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    workersNeeded: 2,
    wagePerPerson: 120000,
    durationHours: 4,
    workDateLabel: 'Besok',
    workTimeLabel: '08.00 WIB',
    publicAreaLabel: 'Sewon, Bantul',
    exactAddress: 'Jl. Imogiri Barat Km 5, Dusun Glondong RT 03, Sewon, Bantul (Rumah pagar hijau)',
    coordinates: { lat: -7.8565, lng: 110.3752 },
    distanceKm: 1.8,
    status: 'open',
    urgent: true,
    createdAt: '2 jam lalu',
  },
  {
    id: 'job-2',
    refCode: 'KJ-2612-105',
    employerId: 'emp-ratna',
    employerName: 'Bu Ratna Sari',
    employerKtpVerified: true,
    employerPhone: '0815-7812-3301',
    title: 'Perbaikan Atap Bocor & Talang',
    category: 'Tukang Bangunan/Cat',
    description:
      'Ganti 5 lembar genteng retak dan tambal sambungan talang depan rumah. Tangga & bahan siap.',
    agreementTerms: [
      'Alat kerja disediakan',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    workersNeeded: 1,
    wagePerPerson: 185000,
    durationHours: 6,
    workDateLabel: 'Hari ini',
    workTimeLabel: '13.00 WIB',
    publicAreaLabel: 'Banguntapan, Bantul',
    exactAddress: 'Jl. Wonosari Km 6, Potorono, Banguntapan, Bantul (Sebelah Warung Mbah Sari)',
    coordinates: { lat: -7.8265, lng: 110.4098 },
    distanceKm: 2.4,
    status: 'open',
    urgent: true,
    createdAt: '1 jam lalu',
  },
  {
    id: 'job-3',
    refCode: 'KJ-2612-089',
    employerId: 'emp-berkah',
    employerName: 'Toko Berkah Jaya',
    employerKtpVerified: true,
    employerPhone: '0818-0411-9022',
    title: 'Bersih-Bersih Gudang UMKM',
    category: 'Kebersihan',
    description:
      'Sapu, pel, dan rapikan rak kardus kemasan gudang ukuran 4x6 meter. Alat kebersihan disediakan.',
    agreementTerms: ['Alat kerja disediakan', 'Bayar tunai setelah selesai'],
    workersNeeded: 1,
    wagePerPerson: 95000,
    durationHours: 3,
    workDateLabel: 'Kemarin',
    workTimeLabel: '09.00 WIB',
    publicAreaLabel: 'Kasihan, Bantul',
    exactAddress: 'Jl. Bantul Km 5.5, Ngestiharjo, Kasihan, Bantul',
    coordinates: { lat: -7.8342, lng: 110.3522 },
    distanceKm: 0.9,
    status: 'completed',
    createdAt: '2 hari lalu',
  },
  {
    id: 'job-4',
    refCode: 'KJ-2612-108',
    employerId: 'emp-dimas',
    employerName: 'Mas Dimas Pratama',
    employerKtpVerified: true,
    employerPhone: '0821-3455-1109',
    title: 'Pasang Stop Kontak & Kran Air',
    category: 'Listrik & Pipa',
    description:
      'Tambah 2 titik stop kontak di dapur dan ganti kran wastafel yang menetes.',
    agreementTerms: ['Alat kerja disediakan', 'Transfer setelah selesai'],
    workersNeeded: 1,
    wagePerPerson: 140000,
    durationHours: 3,
    workDateLabel: 'Hari ini',
    workTimeLabel: '15.30 WIB',
    publicAreaLabel: 'Kotagede, Yogyakarta',
    exactAddress: 'Jl. Kemasan No. 41, Prenggan, Kotagede, Yogyakarta',
    coordinates: { lat: -7.8291, lng: 110.3987 },
    distanceKm: 3.6,
    status: 'open',
    createdAt: '3 jam lalu',
  },
  {
    id: 'job-5',
    refCode: 'KJ-2612-111',
    employerId: 'emp-maju',
    employerName: 'UD Maju Lancar',
    employerKtpVerified: true,
    employerPhone: '0812-1190-7743',
    title: 'Sopir Lepas Antar Barang Toko',
    category: 'Sopir Lepas',
    description:
      'Bawa mobil boks L300 antar pesanan sembako dalam kota. Wajib punya SIM A aktif.',
    agreementTerms: ['Makan ditanggung', 'Bayar tunai setelah selesai'],
    workersNeeded: 1,
    wagePerPerson: 200000,
    durationHours: 8,
    workDateLabel: 'Besok',
    workTimeLabel: '07.30 WIB',
    publicAreaLabel: 'Umbulharjo, Yogyakarta',
    exactAddress: 'Jl. Veteran No. 102, Pandeyan, Umbulharjo, Yogyakarta',
    coordinates: { lat: -7.8112, lng: 110.3865 },
    distanceKm: 4.7,
    status: 'open',
    createdAt: '4 jam lalu',
  },
  {
    id: 'job-6',
    refCode: 'KJ-2612-113',
    employerId: 'emp-sri',
    employerName: 'Ibu Sri Wahyuni',
    employerKtpVerified: true,
    employerPhone: '0856-4309-1280',
    title: 'Babat Rumput & Rapikan Taman',
    category: 'Kebun',
    description:
      'Potong rumput halaman depan dan pangkas dahan mangga. Mesin potong rumput tersedia.',
    agreementTerms: [
      'Alat kerja disediakan',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    workersNeeded: 1,
    wagePerPerson: 110000,
    durationHours: 4,
    workDateLabel: 'Lusa',
    workTimeLabel: '07.00 WIB',
    publicAreaLabel: 'Depok, Sleman',
    exactAddress: 'Perum Condongcatur Asri Blok B4, Depok, Sleman',
    coordinates: { lat: -7.7689, lng: 110.4055 },
    distanceKm: 7.2,
    status: 'open',
    createdAt: '5 jam lalu',
  },
  {
    id: 'job-7',
    refCode: 'KJ-2612-115',
    employerId: 'emp-agus',
    employerName: 'Pak Agus Santoso',
    employerKtpVerified: true,
    employerPhone: '0817-2601-5534',
    title: 'Cat Ulang Pagar Besi & Teras',
    category: 'Tukang Bangunan/Cat',
    description:
      'Cat ulang pagar besi panjang 5 meter dan tembok teras depan. Cat & kuas sudah dibelikan.',
    agreementTerms: [
      'Alat kerja disediakan',
      'Makan ditanggung',
      'Bayar tunai setelah selesai',
    ],
    workersNeeded: 1,
    wagePerPerson: 175000,
    durationHours: 6,
    workDateLabel: 'Sabtu',
    workTimeLabel: '08.00 WIB',
    publicAreaLabel: 'Mlati, Sleman',
    exactAddress: 'Jl. Magelang Km 6, Sinduadi, Mlati, Sleman',
    coordinates: { lat: -7.7441, lng: 110.3549 },
    distanceKm: 8.9,
    status: 'open',
    createdAt: '6 jam lalu',
  },
  {
    id: 'job-8',
    refCode: 'KJ-2612-119',
    employerId: 'emp-rina',
    employerName: 'Kantor Notaris Rina',
    employerKtpVerified: true,
    employerPhone: '0811-2509-8871',
    title: 'Angkut Meja & Rak Arsip Kantor',
    category: 'Angkut & Pindahan',
    description:
      'Butuh 1 orang bantu pindahkan 3 meja kerja dan rak arsip dari lantai 1 ke lantai 2.',
    agreementTerms: ['Minum disediakan', 'Transfer setelah selesai'],
    workersNeeded: 1,
    wagePerPerson: 160000,
    durationHours: 4,
    workDateLabel: 'Besok',
    workTimeLabel: '10.00 WIB',
    publicAreaLabel: 'Gamping, Sleman',
    exactAddress: 'Jl. Wates Km 4, Ambarketawang, Gamping, Sleman',
    coordinates: { lat: -7.7988, lng: 110.3204 },
    distanceKm: 13.4,
    status: 'open',
    createdAt: '7 jam lalu',
  },
  {
    id: 'job-emp-1',
    refCode: 'KJ-2612-122',
    employerId: 'user-budi',
    employerName: 'Budi Santoso',
    employerKtpVerified: false,
    employerPhone: '0812-2745-8810',
    title: 'Cat Pagar Depan & Ganti Keran Halaman',
    category: 'Tukang Bangunan/Cat',
    description:
      'Cat ulang pagar kayu sepanjang 4 meter dan pasang 1 keran taman baru. Cat dan kuas sudah tersedia.',
    agreementTerms: [
      'Alat kerja disediakan',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    workersNeeded: 1,
    wagePerPerson: 145000,
    durationHours: 4,
    workDateLabel: 'Sabtu',
    workTimeLabel: '08.30 WIB',
    publicAreaLabel: 'Panggungharjo, Sewon',
    exactAddress: 'Jl. Parangtritis Km 4.5, Gang Melati No. 12, Panggungharjo, Sewon, Bantul',
    coordinates: { lat: -7.8442, lng: 110.3638 },
    distanceKm: 0.3,
    status: 'open',
    createdAt: 'Baru saja',
  },
]

const INITIAL_DEALS: JobDeal[] = [
  {
    id: 'deal-1',
    refNumber: 'KJ-2612-104',
    jobId: 'job-1',
    workerId: 'user-budi',
    workerName: 'Budi Santoso',
    workerKtpStatus: 'unverified',
    workerAvgRating: 4.8,
    workerCompletedJobs: 14,
    workerNote: 'Saya siap datang pukul 07.50 WIB, lokasi dekat dari rumah.',
    distanceKm: 1.8,
    status: 'accepted',
    agreedWage: 120000,
    agreedTerms: [
      'Makan ditanggung',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    createdAt: 'Hari ini, 07.15 WIB',
  },
  {
    id: 'deal-2',
    refNumber: 'KJ-2612-089',
    jobId: 'job-3',
    workerId: 'user-budi',
    workerName: 'Budi Santoso',
    workerKtpStatus: 'unverified',
    workerAvgRating: 4.8,
    workerCompletedJobs: 14,
    workerNote: 'Siap bantu rapikan gudang sampai tuntas.',
    distanceKm: 0.9,
    status: 'completed',
    agreedWage: 95000,
    agreedTerms: ['Alat kerja disediakan', 'Bayar tunai setelah selesai'],
    checkedInAt: '2 hari lalu, 08.55 WIB',
    completedAt: '2 hari lalu, 12.10 WIB',
    review: {
      rating: 5,
      tags: ['Tepat Waktu', 'Kerja Rapi'],
      comment: 'Kerjaan bersih, rapi, dan selesai tepat waktu.',
      submittedAt: '2 hari lalu, 12.20 WIB',
    },
    createdAt: '2 hari lalu',
  },
  {
    id: 'deal-emp-1',
    refNumber: 'KJ-2612-122-A',
    jobId: 'job-emp-1',
    workerId: 'wrk-rudi',
    workerName: 'Mas Rudi Hartono',
    workerKtpStatus: 'verified',
    workerAvgRating: 4.9,
    workerCompletedJobs: 23,
    workerNote: 'Biasa mengerjakan cat pagar besi dan kayu, rumah saya di Kasihan.',
    distanceKm: 1.4,
    status: 'pending',
    agreedWage: 145000,
    agreedTerms: [
      'Alat kerja disediakan',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    createdAt: '25 menit lalu',
  },
  {
    id: 'deal-emp-2',
    refNumber: 'KJ-2612-122-B',
    jobId: 'job-emp-1',
    workerId: 'wrk-slamet',
    workerName: 'Pak Slamet Riyadi',
    workerKtpStatus: 'pending',
    workerAvgRating: 4.6,
    workerCompletedJobs: 9,
    workerNote: 'Lokasi saya satu kelurahan di Panggungharjo, siap pagi jam 08.00.',
    distanceKm: 0.7,
    status: 'pending',
    agreedWage: 145000,
    agreedTerms: [
      'Alat kerja disediakan',
      'Minum disediakan',
      'Bayar tunai setelah selesai',
    ],
    createdAt: '10 menit lalu',
  },
]

const INITIAL_CHATS: ChatRoom[] = [
  {
    id: 'room-admin',
    jobId: null,
    jobTitle: 'Pusat Keamanan & Pemberitahuan Resmi',
    counterpartId: 'admin-kerjain',
    counterpartName: 'Admin KerjaIn',
    counterpartKtpVerified: true,
    isOfficialAdmin: true,
    unreadCount: 1,
    messages: [
      {
        id: 'msg-adm-1',
        senderId: 'admin-kerjain',
        senderName: 'Admin KerjaIn',
        text: 'Selamat datang di KerjaIn! Pastikan selalu melakukan Check-In saat tiba di lokasi dan sepakati upah bersih lewat Kartu Kesepakatan Digital sebelum mulai bekerja.',
        timestamp: '07.00 WIB',
        isMe: false,
        isAdminWarning: false,
      },
    ],
  },
  {
    id: 'room-job-1',
    jobId: 'job-1',
    jobTitle: 'Bantu Angkut Pindahan Rumah',
    counterpartId: 'emp-hendra',
    counterpartName: 'Pak Hendra Wijaya',
    counterpartKtpVerified: true,
    unreadCount: 0,
    messages: [
      {
        id: 'msg-1-1',
        senderId: 'emp-hendra',
        senderName: 'Pak Hendra Wijaya',
        text: 'Halo Mas Budi, kesepakatan sudah terkunci ya. Nanti masuk dari gang sebelah selatan masjid Glondong, rumah pagar hijau.',
        timestamp: '07.20 WIB',
        isMe: false,
      },
      {
        id: 'msg-1-2',
        senderId: 'user-budi',
        senderName: 'Budi Santoso',
        text: 'Siap Pak Hendra, besok pagi saya usahakan tiba pukul 07.50 WIB sebelum jam mulai.',
        timestamp: '07.24 WIB',
        isMe: true,
      },
    ],
  },
  {
    id: 'room-job-2',
    jobId: 'job-2',
    jobTitle: 'Perbaikan Atap Bocor & Talang',
    counterpartId: 'emp-ratna',
    counterpartName: 'Bu Ratna Sari',
    counterpartKtpVerified: true,
    unreadCount: 0,
    messages: [
      {
        id: 'msg-2-1',
        senderId: 'user-budi',
        senderName: 'Budi Santoso',
        text: 'Selamat pagi Bu Ratna, apakah genteng cadangan sudah tersedia di lokasi?',
        timestamp: '07.45 WIB',
        isMe: true,
      },
      {
        id: 'msg-2-2',
        senderId: 'emp-ratna',
        senderName: 'Bu Ratna Sari',
        text: 'Sudah Mas, ada 10 genteng cadangan dan lem talang di teras depan.',
        timestamp: '07.48 WIB',
        isMe: false,
      },
    ],
  },
]

const INITIAL_REPORTS: DisputeReport[] = [
  {
    id: 'rep-1',
    dealId: 'deal-hist-01',
    refNumber: 'KJ-2612-071',
    jobTitle: 'Angkut Besi & Material Proyek',
    reporterName: 'Bu Lestari',
    reportedUserId: 'usr-joko',
    reportedUserName: 'Pak Joko Susilo',
    reason: 'Pihak terkait tidak datang / batal sepihak',
    chronology:
      'Sudah sepakat mulai pukul 08.00 WIB namun hingga 09.15 WIB belum datang dan tidak membalas obrolan.',
    status: 'open',
    createdAt: 'Kemarin, 10.30 WIB',
  },
]

const STORAGE_KEY = 'kerjain_demo_state_v1'
let isApplyingExternalStorage = false
let hasRegisteredStorageListener = false

function createInitialUser(): UserProfile {
  return {
    id: 'user-budi',
    name: '',
    email: '',
    phone: '',
    areaLabel: 'Panggungharjo, Sewon',
    exactAddress: '',
    coordinates: { lat: -7.8442, lng: 110.3638 },
    ktpStatus: 'unverified',
    ktpNumberMasked: '',
    accountStatus: 'active',
    avgRating: 4.8,
    totalCompletedJobs: 14,
    appreciationTags: [
      { label: 'Tepat Waktu', count: 11 },
      { label: 'Kerja Rapi', count: 9 },
      { label: 'Ramah & Jujur', count: 8 },
    ],
    isAdmin: false,
    isLoggedIn: false,
    hasCompletedProfileOnboarding: false,
  }
}

function createInitialPrefs(): WorkerPreferences {
  return {
    isAvailableToday: true,
    isAllAround: false,
    skills: [],
    everyDay: true,
    availableDays: [...DAY_NAMES],
    workRadiusKm: 5,
    hasSavedPreferences: false,
  }
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function useKerjaInState() {
  const currentUser = useState<UserProfile>('kj-current-user', createInitialUser)

  const communityUsers = useState<CommunityUser[]>(
    'kj-community-users',
    () => cloneData(INITIAL_COMMUNITY_USERS),
  )

  const workerPrefs = useState<WorkerPreferences>('kj-worker-prefs', createInitialPrefs)

  const jobs = useState<JobPosting[]>('kj-jobs', () => cloneData(INITIAL_JOBS))
  const deals = useState<JobDeal[]>('kj-deals', () => cloneData(INITIAL_DEALS))
  const chats = useState<ChatRoom[]>('kj-chats', () => cloneData(INITIAL_CHATS))
  const reports = useState<DisputeReport[]>('kj-reports', () => cloneData(INITIAL_REPORTS))
  const runtimeConfig = useRuntimeConfig()
  const isDemoMode = computed(() => Boolean(runtimeConfig.public.demoMode))
  const isStorageHydrated = useState<boolean>('kj-storage-hydrated', () => false)

  const sessionCookie = useCookie<{
    isLoggedIn: boolean
    isProfileComplete: boolean
    isAdmin: boolean
  } | null>('kerjain_session', {
    default: () => null,
    sameSite: 'lax',
    path: '/',
  })

  const isProfileComplete = computed(() => {
    const u = currentUser.value
    const p = workerPrefs.value
    const hasIdentity =
      u.name.trim().length >= 3 &&
      u.phone.trim().length >= 8 &&
      u.areaLabel.trim().length > 0 &&
      u.exactAddress.trim().length >= 5
    const hasWorkPrefs = p.isAllAround || p.skills.length > 0
    return Boolean(u.hasCompletedProfileOnboarding && hasIdentity && hasWorkPrefs)
  })

  function syncSessionCookie() {
    sessionCookie.value = currentUser.value.isLoggedIn
      ? {
          isLoggedIn: true,
          isProfileComplete: isProfileComplete.value,
          isAdmin: currentUser.value.isAdmin,
        }
      : null
  }

  const userMode = useState<UserMode>('kj-user-mode', () => 'pekerja')
  const gpsActive = useState<boolean>('kj-gps-active', () => true)
  const isSplashOpen = useState<boolean>('kj-splash-open', () => false)
  const isCreateJobOpen = useState<boolean>('kj-create-job-open', () => false)
  const isQuickSwitchOpen = useState<boolean>('kj-quick-switch-open', () => false)
  const activeChatRoomId = useState<string>('kj-active-chat-room', () => 'room-admin')

  const searchQuery = useState<string>('kj-search-query', () => '')
  const selectedCategoryFilter = useState<SkillCategory | 'Semua'>(
    'kj-category-filter',
    () => 'Semua',
  )
  const includeOutsideRadius = useState<boolean>('kj-outside-radius', () => false)

  const feedbackBanner = useState<{
    message: string
    tone: 'success' | 'info' | 'warning'
  } | null>('kj-feedback-banner', () => null)

  function showFeedback(
    message: string,
    tone: 'success' | 'info' | 'warning' = 'success',
  ) {
    feedbackBanner.value = { message, tone }
  }

  function clearFeedback() {
    feedbackBanner.value = null
  }

  function openSplash() {
    isSplashOpen.value = true
  }

  function closeSplash() {
    isSplashOpen.value = false
  }

  function openCreateJobModal() {
    if (!currentUser.value.isLoggedIn) {
      showFeedback('Silakan masuk terlebih dahulu sebelum menawarkan pekerjaan.', 'warning')
      navigateTo('/login')
      return
    }
    if (!isProfileComplete.value) {
      showFeedback(
        'Lengkapi identitas profil Anda terlebih dahulu sebelum menawarkan pekerjaan.',
        'warning',
      )
      navigateTo('/onboarding-profil')
      return
    }
    isCreateJobOpen.value = true
  }

  function closeCreateJobModal() {
    isCreateJobOpen.value = false
  }

  function toggleReadyToWork() {
    workerPrefs.value.isAvailableToday = !workerPrefs.value.isAvailableToday
    showFeedback(
      workerPrefs.value.isAvailableToday
        ? 'Status aktif: Pemberi kerja di sekitar Anda dapat melihat Anda siap kerja hari ini.'
        : 'Status nonaktif: Notifikasi tawaran kerja sementara dijeda.',
      workerPrefs.value.isAvailableToday ? 'success' : 'info',
    )
  }

  function savePreferences(nextPrefs: Omit<WorkerPreferences, 'hasSavedPreferences'>) {
    workerPrefs.value = {
      ...nextPrefs,
      hasSavedPreferences: true,
    }
    if (import.meta.client) {
      try {
        localStorage.setItem('kerjain_splash_seen', '1')
      } catch {
        // Abaikan jika penyimpanan lokal dibatasi
      }
    }
    isSplashOpen.value = false
    showFeedback(
      `Preferensi disimpan. Notifikasi aktif untuk radius ${nextPrefs.workRadiusKm} km.`,
      'success',
    )
  }

  function skipAsEmployerOnly() {
    workerPrefs.value.isAvailableToday = false
    workerPrefs.value.hasSavedPreferences = true
    userMode.value = 'pemberi_kerja'
    if (import.meta.client) {
      try {
        localStorage.setItem('kerjain_splash_seen', '1')
      } catch {
        // Abaikan jika penyimpanan lokal dibatasi
      }
    }
    isSplashOpen.value = false
    showFeedback(
      'Mode Tawarkan Kerja dipilih. Tekan tombol Tawarkan Kerja di atas untuk membuat lowongan.',
      'info',
    )
  }

  function toggleUserMode() {
    userMode.value = userMode.value === 'pekerja' ? 'pemberi_kerja' : 'pekerja'
    showFeedback(
      userMode.value === 'pemberi_kerja'
        ? 'Beralih ke Mode Tawarkan Kerja. Anda dapat membuat lowongan dan memilih pelamar.'
        : 'Beralih ke Mode Cari Kerja: Menampilkan pekerjaan terdekat sesuai lokasi Anda.',
      'info',
    )
  }

  function loginOrRegister(payload: {
    mode: 'login' | 'register'
    name?: string
    email: string
  }) {
    const cleanEmail = payload.email.trim() || 'budi.santoso@gmail.com'
    const cleanName = payload.name?.trim() || ''

    if (payload.mode === 'register') {
      currentUser.value = {
        ...createInitialUser(),
        id: 'user-budi',
        name: cleanName,
        email: cleanEmail,
        isLoggedIn: true,
        hasCompletedProfileOnboarding: false,
      }
      workerPrefs.value = createInitialPrefs()
    } else {
      currentUser.value = {
        ...currentUser.value,
        name: cleanName || currentUser.value.name,
        email: cleanEmail,
        isLoggedIn: true,
      }
    }

    syncSessionCookie()
    persistStateToStorage()
    showFeedback(
      isProfileComplete.value
        ? `Selamat datang kembali, ${currentUser.value.name}!`
        : 'Berhasil masuk! Lengkapi identitas profil Anda terlebih dahulu untuk mulai mencari atau menawarkan kerja.',
      'success',
    )
  }

  function completeProfileOnboarding(payload: {
    name: string
    phone: string
    areaLabel: string
    exactAddress: string
    coordinates: Coordinates
    isAllAround: boolean
    skills: SkillCategory[]
    everyDay: boolean
    availableDays: DayName[]
    workRadiusKm: RadiusOption
    nikLast4?: string
  }) {
    const cleanNik = (payload.nikLast4 || '').replace(/\D/g, '').slice(0, 4)
    currentUser.value = {
      ...currentUser.value,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      areaLabel: payload.areaLabel,
      exactAddress: payload.exactAddress.trim(),
      coordinates: payload.coordinates,
      isLoggedIn: true,
      hasCompletedProfileOnboarding: true,
      ktpStatus: cleanNik.length === 4 ? 'pending' : currentUser.value.ktpStatus,
      ktpNumberMasked:
        cleanNik.length === 4 ? `3402••••••••${cleanNik}` : currentUser.value.ktpNumberMasked,
    }

    workerPrefs.value = {
      isAvailableToday: true,
      isAllAround: payload.isAllAround,
      skills: payload.isAllAround ? [...SKILL_CATEGORIES] : [...payload.skills],
      everyDay: payload.everyDay,
      availableDays: payload.everyDay ? [...DAY_NAMES] : [...payload.availableDays],
      workRadiusKm: payload.workRadiusKm,
      hasSavedPreferences: true,
    }

    if (import.meta.client) {
      try {
        localStorage.setItem('kerjain_splash_seen', '1')
      } catch {
        // Abaikan jika penyimpanan lokal dibatasi
      }
    }

    recalculateDistances(payload.coordinates)
    syncSessionCookie()
    persistStateToStorage()
    showFeedback(
      `Identitas lengkap tersimpan! Selamat datang di KerjaIn, ${currentUser.value.name}.`,
      'success',
    )
  }

  function loginWithGoogleOtp(payload: {
    name: string
    email: string
    areaLabel: string
    exactAddress: string
    coordinates: Coordinates
  }) {
    currentUser.value = {
      ...currentUser.value,
      name: payload.name.trim() || 'Budi Santoso',
      email: payload.email.trim() || 'budi.santoso@gmail.com',
      areaLabel: payload.areaLabel,
      exactAddress: payload.exactAddress,
      coordinates: payload.coordinates,
      isLoggedIn: true,
    }
    recalculateDistances(payload.coordinates)
    syncSessionCookie()
    showFeedback(
      `Masuk sebagai ${currentUser.value.name} • Lokasi acuan: ${payload.areaLabel}.`,
      'success',
    )
  }

  function updateBaseLocation(areaLabel: string, exactAddress: string, coordinates: Coordinates) {
    currentUser.value.areaLabel = areaLabel
    currentUser.value.exactAddress = exactAddress
    currentUser.value.coordinates = coordinates
    gpsActive.value = true
    recalculateDistances(coordinates)
    syncSessionCookie()
    showFeedback(`Lokasi acuan diperbarui ke ${areaLabel}.`, 'success')
  }

  function recalculateDistances(origin: Coordinates) {
    jobs.value = jobs.value.map(job => ({
      ...job,
      distanceKm: calculateHaversineKm(origin, job.coordinates),
    }))
  }

  function logoutUser() {
    currentUser.value.isLoggedIn = false
    currentUser.value.isAdmin = false
    syncSessionCookie()
    persistStateToStorage()
    showFeedback('Anda telah keluar dari akun KerjaIn.', 'info')
  }

  function createJob(input: CreateJobInput): JobPosting {
    const newId = `job-${Date.now()}`
    const suffix = String(Math.floor(100 + Math.random() * 899))
    const newJob: JobPosting = {
      id: newId,
      refCode: `KJ-2612-${suffix}`,
      employerId: currentUser.value.id,
      employerName: currentUser.value.name,
      employerKtpVerified: currentUser.value.ktpStatus === 'verified',
      employerPhone: currentUser.value.phone,
      title: input.title,
      category: input.category,
      description: input.description,
      agreementTerms:
        input.agreementTerms.length > 0
          ? input.agreementTerms
          : ['Bayar tunai setelah selesai'],
      workersNeeded: input.workersNeeded,
      wagePerPerson: input.wagePerPerson,
      durationHours: input.durationHours,
      workDateLabel: input.workDateLabel,
      workTimeLabel: input.workTimeLabel,
      publicAreaLabel: input.publicAreaLabel,
      exactAddress: input.exactAddress,
      coordinates: input.coordinates,
      distanceKm: calculateHaversineKm(currentUser.value.coordinates, input.coordinates),
      status: 'open',
      urgent: true,
      createdAt: 'Baru saja',
    }

    jobs.value = [newJob, ...jobs.value]

    // Tambahkan simulasi 1 pelamar awal agar pemilik lowongan bisa langsung menguji alur seleksi pelamar
    const demoApplicant = communityUsers.value.find(u => u.id === 'wrk-rudi')
    if (demoApplicant) {
      deals.value = [
        {
          id: `deal-${Date.now()}`,
          refNumber: `${newJob.refCode}-A`,
          jobId: newJob.id,
          workerId: demoApplicant.id,
          workerName: demoApplicant.name,
          workerKtpStatus: demoApplicant.ktpStatus,
          workerAvgRating: demoApplicant.avgRating,
          workerCompletedJobs: demoApplicant.totalCompletedJobs,
          workerNote: `Saya siap membantu ${newJob.title}, peralatan pribadi lengkap.`,
          distanceKm: 1.3,
          status: 'pending',
          agreedWage: newJob.wagePerPerson,
          agreedTerms: [...newJob.agreementTerms],
          createdAt: 'Baru saja',
        },
        ...deals.value,
      ]
    }

    isCreateJobOpen.value = false
    showFeedback(
      `Lowongan "${newJob.title}" berhasil ditayangkan dan langsung muncul di daftar lowongan & Aktivitas.`,
      'success',
    )
    return newJob
  }

  function getUserDealForJob(jobId: string): JobDeal | undefined {
    return deals.value.find(
      d =>
        d.jobId === jobId &&
        d.workerId === currentUser.value.id &&
        d.status !== 'cancelled',
    )
  }

  function applyToJob(job: JobPosting, workerNote = '') {
    if (!currentUser.value.isLoggedIn) {
      showFeedback('Silakan masuk terlebih dahulu untuk mengambil pekerjaan.', 'warning')
      navigateTo('/login')
      return
    }

    if (!isProfileComplete.value) {
      showFeedback(
        'Lengkapi identitas profil Anda terlebih dahulu sebelum mengambil pekerjaan.',
        'warning',
      )
      navigateTo('/onboarding-profil')
      return
    }

    if (currentUser.value.accountStatus === 'suspended') {
      showFeedback(
        'Akun Anda sedang dinonaktifkan sementara oleh Admin. Silakan cek Obrolan Resmi.',
        'warning',
      )
      return
    }

    if (job.employerId === currentUser.value.id) {
      showFeedback(
        'Ini adalah lowongan yang Anda tawarkan. Buka Detail Lowongan untuk melihat pelamar.',
        'info',
      )
      return
    }

    const existing = getUserDealForJob(job.id)
    if (existing) {
      if (existing.status === 'pending') {
        deals.value = deals.value.filter(d => d.id !== existing.id)
        showFeedback(`Lamaran untuk "${job.title}" dibatalkan.`, 'info')
      } else {
        showFeedback(
          `Kesepakatan untuk "${job.title}" sudah terkunci. Pantau di tab Aktivitas.`,
          'info',
        )
      }
      return
    }

    const newDeal: JobDeal = {
      id: `deal-${Date.now()}`,
      refNumber: `${job.refCode}-${Math.floor(10 + Math.random() * 89)}`,
      jobId: job.id,
      workerId: currentUser.value.id,
      workerName: currentUser.value.name,
      workerKtpStatus: currentUser.value.ktpStatus,
      workerAvgRating: currentUser.value.avgRating,
      workerCompletedJobs: currentUser.value.totalCompletedJobs,
      workerNote:
        workerNote.trim() ||
        'Saya siap bekerja sesuai jadwal dan poin kesepakatan.',
      distanceKm: job.distanceKm,
      status: 'pending',
      agreedWage: job.wagePerPerson,
      agreedTerms: [...job.agreementTerms],
      createdAt: `Hari ini, ${nowTimeLabel()}`,
    }

    deals.value = [newDeal, ...deals.value]
    showFeedback(
      `Lamaran "${job.title}" terkirim ke ${job.employerName}. Cek tab Aktivitas untuk status persetujuan.`,
      'success',
    )
  }

  function acceptApplicantDeal(dealId: string) {
    const target = deals.value.find(d => d.id === dealId)
    if (!target) return

    target.status = 'accepted'
    const job = jobs.value.find(j => j.id === target.jobId)
    if (job) {
      const acceptedCount = deals.value.filter(
        d => d.jobId === job.id && (d.status === 'accepted' || d.status === 'in_progress' || d.status === 'completed'),
      ).length
      if (acceptedCount >= job.workersNeeded) {
        job.status = 'filled'
      }
    }

    showFeedback(
      `Kesepakatan terkunci dengan ${target.workerName} (${target.refNumber}). Alamat presisi kini terbuka untuk pekerja.`,
      'success',
    )
  }

  function checkInDeal(dealId: string) {
    const target = deals.value.find(d => d.id === dealId)
    if (!target) return

    target.status = 'in_progress'
    target.checkedInAt = `Hari ini, ${nowTimeLabel()}`
    showFeedback(
      `Check-In berhasil dicatat pada ${target.checkedInAt}. Selamat bekerja dengan aman.`,
      'success',
    )
  }

  function completeAndReviewDeal(
    dealId: string,
    payload: { rating: number; tags: string[]; comment: string },
  ) {
    const target = deals.value.find(d => d.id === dealId)
    if (!target) return

    target.status = 'completed'
    target.completedAt = `Hari ini, ${nowTimeLabel()}`
    target.review = {
      rating: payload.rating,
      tags: payload.tags,
      comment: payload.comment.trim() || 'Pekerjaan selesai dengan baik.',
      submittedAt: `Hari ini, ${nowTimeLabel()}`,
    }

    const job = jobs.value.find(j => j.id === target.jobId)
    if (job) {
      job.status = 'completed'
    }

    // Perbarui rekam jejak digital pengguna aktif
    const prevTotal = currentUser.value.totalCompletedJobs
    const newTotal = prevTotal + 1
    currentUser.value.avgRating = Number(
      ((currentUser.value.avgRating * prevTotal + payload.rating) / newTotal).toFixed(1),
    )
    currentUser.value.totalCompletedJobs = newTotal

    for (const tag of payload.tags) {
      const existingTag = currentUser.value.appreciationTags.find(t => t.label === tag)
      if (existingTag) {
        existingTag.count += 1
      } else {
        currentUser.value.appreciationTags.push({ label: tag, count: 1 })
      }
    }

    showFeedback(
      `Pekerjaan ${target.refNumber} selesai & ulasan tersimpan ke rekam jejak digital.`,
      'success',
    )
  }

  function submitDisputeReport(payload: {
    dealId: string
    reason: string
    chronology: string
  }) {
    const targetDeal = deals.value.find(d => d.id === payload.dealId)
    const job = targetDeal
      ? jobs.value.find(j => j.id === targetDeal.jobId)
      : undefined

    const isWorker = targetDeal?.workerId === currentUser.value.id
    const reportedUserId = isWorker
      ? job?.employerId || 'emp-unknown'
      : targetDeal?.workerId || 'wrk-unknown'
    const reportedUserName = isWorker
      ? job?.employerName || 'Pemberi Kerja'
      : targetDeal?.workerName || 'Pekerja'

    const newReport: DisputeReport = {
      id: `rep-${Date.now()}`,
      dealId: payload.dealId,
      refNumber: targetDeal?.refNumber || 'KJ-UMUM',
      jobTitle: job?.title || 'Pekerjaan Harian',
      reporterName: currentUser.value.name,
      reportedUserId,
      reportedUserName,
      reason: payload.reason,
      chronology: payload.chronology.trim(),
      status: 'open',
      createdAt: `Hari ini, ${nowTimeLabel()}`,
    }

    reports.value = [newReport, ...reports.value]
    showFeedback(
      `Laporan masalah (${newReport.refNumber}) diterima Admin KerjaIn. Anda dapat memantau tindak lanjutnya di Obrolan atau Panel Admin.`,
      'warning',
    )
    return newReport
  }

  function openOrCreateChatForJob(job: JobPosting): ChatRoom {
    let room = chats.value.find(r => r.jobId === job.id)
    if (!room) {
      room = {
        id: `room-${job.id}`,
        jobId: job.id,
        jobTitle: job.title,
        counterpartId: job.employerId,
        counterpartName: job.employerName,
        counterpartKtpVerified: job.employerKtpVerified,
        unreadCount: 0,
        messages: [
          {
            id: `msg-init-${Date.now()}`,
            senderId: currentUser.value.id,
            senderName: currentUser.value.name,
            text: `Halo ${job.employerName}, saya ingin bertanya mengenai pekerjaan "${job.title}" di ${job.publicAreaLabel}.`,
            timestamp: nowTimeLabel(),
            isMe: true,
          },
        ],
      }
      chats.value = [chats.value[0]!, room, ...chats.value.slice(1)]
    }
    activeChatRoomId.value = room.id
    return room
  }

  function sendChatMessage(roomId: string, text: string) {
    const clean = text.trim()
    if (!clean) return
    const room = chats.value.find(r => r.id === roomId)
    if (!room) return

    room.messages.push({
      id: `msg-${Date.now()}`,
      senderId: currentUser.value.id,
      senderName: currentUser.value.name,
      text: clean,
      timestamp: nowTimeLabel(),
      isMe: true,
    })
  }

  function submitKtpVerification(nikLast4: string) {
    const clean = nikLast4.replace(/\D/g, '').slice(0, 4) || '8810'
    currentUser.value.ktpStatus = 'pending'
    currentUser.value.ktpNumberMasked = `3402••••••••${clean}`
    showFeedback(
      'Pengajuan verifikasi KTP terkirim. Admin dapat menyetujui melalui Panel Admin (/admin).',
      'info',
    )
  }

  // Aksi Moderasi Panel Admin (/admin)
  function adminApproveKtp(userId: string) {
    if (userId === currentUser.value.id) {
      currentUser.value.ktpStatus = 'verified'
      if (!currentUser.value.ktpNumberMasked) {
        currentUser.value.ktpNumberMasked = '3402••••••••8810'
      }
      for (const job of jobs.value) {
        if (job.employerId === currentUser.value.id) {
          job.employerKtpVerified = true
        }
      }
      for (const deal of deals.value) {
        if (deal.workerId === currentUser.value.id) {
          deal.workerKtpStatus = 'verified'
        }
      }
      showFeedback('Verifikasi KTP akun Anda disetujui Admin. Lencana aktif!', 'success')
      return
    }

    const user = communityUsers.value.find(u => u.id === userId)
    if (user) {
      user.ktpStatus = 'verified'
      for (const deal of deals.value) {
        if (deal.workerId === user.id) {
          deal.workerKtpStatus = 'verified'
        }
      }
      showFeedback(`KTP ${user.name} berhasil diverifikasi.`, 'success')
    }
  }

  function adminToggleAccountStatus(userId: string) {
    if (userId === currentUser.value.id) {
      currentUser.value.accountStatus =
        currentUser.value.accountStatus === 'active' ? 'suspended' : 'active'
      showFeedback(
        `Status akun ${currentUser.value.name} diubah menjadi ${
          currentUser.value.accountStatus === 'active' ? 'Aktif' : 'Dinonaktifkan'
        }.`,
        'warning',
      )
      return
    }

    const user = communityUsers.value.find(u => u.id === userId)
    if (user) {
      user.accountStatus = user.accountStatus === 'active' ? 'suspended' : 'active'
      showFeedback(
        `Status akun ${user.name} kini ${
          user.accountStatus === 'active' ? 'Aktif' : 'Dinonaktifkan'
        }.`,
        'warning',
      )
    }
  }

  function adminSendOfficialWarning(payload: {
    reportId: string
    targetName: string
    warningText: string
  }) {
    const adminRoom = chats.value.find(r => r.isOfficialAdmin)
    if (adminRoom) {
      adminRoom.messages.push({
        id: `msg-warn-${Date.now()}`,
        senderId: 'admin-kerjain',
        senderName: 'Admin KerjaIn',
        text: `[Teguran Resmi untuk ${payload.targetName}] ${payload.warningText}`,
        timestamp: nowTimeLabel(),
        isMe: false,
        isAdminWarning: true,
      })
      adminRoom.unreadCount += 1
    }

    const report = reports.value.find(r => r.id === payload.reportId)
    if (report) {
      report.status = 'investigating'
      report.adminActionNote = `Teguran resmi terkirim ke ${payload.targetName} pada ${nowTimeLabel()}`
    }

    showFeedback(
      `Pesan teguran resmi Admin KerjaIn dikirim ke ${payload.targetName} (cek tab Obrolan).`,
      'warning',
    )
  }

  function adminResolveReport(reportId: string) {
    const report = reports.value.find(r => r.id === reportId)
    if (!report) return
    report.status = 'resolved'
    if (!report.adminActionNote) {
      report.adminActionNote = `Diselesaikan oleh Admin pada ${nowTimeLabel()}`
    }
    showFeedback(`Laporan ${report.refNumber} ditandai selesai.`, 'success')
  }

  function persistStateToStorage() {
    if (!import.meta.client || isApplyingExternalStorage) return
    try {
      const payload = {
        currentUser: currentUser.value,
        communityUsers: communityUsers.value,
        workerPrefs: workerPrefs.value,
        jobs: jobs.value,
        deals: deals.value,
        chats: chats.value,
        reports: reports.value,
        userMode: userMode.value,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Abaikan jika kuota penyimpanan penuh atau dibatasi
    }
  }

  function applySerializedState(raw: string | null) {
    if (!raw) return
    try {
      const parsed = JSON.parse(raw) as Partial<{
        currentUser: UserProfile
        communityUsers: CommunityUser[]
        workerPrefs: WorkerPreferences
        jobs: JobPosting[]
        deals: JobDeal[]
        chats: ChatRoom[]
        reports: DisputeReport[]
        userMode: UserMode
      }>

      isApplyingExternalStorage = true
      if (parsed.currentUser) currentUser.value = parsed.currentUser
      if (Array.isArray(parsed.communityUsers)) communityUsers.value = parsed.communityUsers
      if (parsed.workerPrefs) workerPrefs.value = parsed.workerPrefs
      if (Array.isArray(parsed.jobs)) jobs.value = parsed.jobs
      if (Array.isArray(parsed.deals)) deals.value = parsed.deals
      if (Array.isArray(parsed.chats)) chats.value = parsed.chats
      if (Array.isArray(parsed.reports)) reports.value = parsed.reports
      if (parsed.userMode) userMode.value = parsed.userMode
    } catch {
      // Abaikan jika data localStorage rusak
    } finally {
      nextTick(() => {
        isApplyingExternalStorage = false
      })
    }
  }

  function initPersistedState() {
    if (!import.meta.client || isStorageHydrated.value) return
    isStorageHydrated.value = true

    try {
      applySerializedState(localStorage.getItem(STORAGE_KEY))
    } catch {
      // Abaikan jika localStorage dibatasi
    }

    watch(
      [currentUser, communityUsers, workerPrefs, jobs, deals, chats, reports, userMode],
      () => {
        if (!isApplyingExternalStorage) {
          syncSessionCookie()
          persistStateToStorage()
        }
      },
      { deep: true },
    )
    syncSessionCookie()

    if (!hasRegisteredStorageListener) {
      hasRegisteredStorageListener = true
      window.addEventListener('storage', (event: StorageEvent) => {
        if (event.key !== STORAGE_KEY) return
        if (event.newValue === null) {
          isApplyingExternalStorage = true
          currentUser.value = createInitialUser()
          communityUsers.value = cloneData(INITIAL_COMMUNITY_USERS)
          workerPrefs.value = createInitialPrefs()
          jobs.value = cloneData(INITIAL_JOBS)
          deals.value = cloneData(INITIAL_DEALS)
          chats.value = cloneData(INITIAL_CHATS)
          reports.value = cloneData(INITIAL_REPORTS)
          userMode.value = 'pekerja'
          nextTick(() => {
            isApplyingExternalStorage = false
          })
          return
        }
        applySerializedState(event.newValue)
      })
    }
  }

  function toggleDemoAdminRole() {
    if (!isDemoMode.value) {
      showFeedback('Mode demo tidak aktif pada lingkungan produksi.', 'warning')
      return
    }
    currentUser.value.isAdmin = !currentUser.value.isAdmin
    syncSessionCookie()
    showFeedback(
      currentUser.value.isAdmin
        ? 'Hak akses Admin Demo diaktifkan. Anda sekarang dapat membuka /admin.'
        : 'Hak akses Admin Demo dimatikan. Rute /admin kini terlindungi.',
      currentUser.value.isAdmin ? 'success' : 'info',
    )
  }

  function resetDemoData() {
    if (import.meta.client) {
      try {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem('kerjain_splash_seen')
      } catch {
        // Abaikan jika dibatasi
      }
    }
    currentUser.value = createInitialUser()
    communityUsers.value = cloneData(INITIAL_COMMUNITY_USERS)
    workerPrefs.value = createInitialPrefs()
    jobs.value = cloneData(INITIAL_JOBS)
    deals.value = cloneData(INITIAL_DEALS)
    chats.value = cloneData(INITIAL_CHATS)
    reports.value = cloneData(INITIAL_REPORTS)
    userMode.value = 'pekerja'
    searchQuery.value = ''
    selectedCategoryFilter.value = 'Semua'
    includeOutsideRadius.value = false
    syncSessionCookie()
    showFeedback('Seluruh data demo berhasil direset ke kondisi awal.', 'info')
  }

  const filteredJobs = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const radiusLimit = workerPrefs.value.workRadiusKm

    return jobs.value
      .filter((job) => {
        if (job.status === 'completed') {
          return false
        }
        if (!includeOutsideRadius.value && job.distanceKm > radiusLimit) {
          return false
        }
        if (
          selectedCategoryFilter.value !== 'Semua' &&
          job.category !== selectedCategoryFilter.value
        ) {
          return false
        }
        if (query) {
          const haystack =
            `${job.title} ${job.category} ${job.publicAreaLabel} ${job.description} ${job.employerName}`.toLowerCase()
          if (!haystack.includes(query)) {
            return false
          }
        }
        return true
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
  })

  const activeSkillsSummary = computed(() => {
    if (workerPrefs.value.isAllAround) {
      return 'Semua Pekerjaan (Serabutan)'
    }
    if (workerPrefs.value.skills.length === 0) {
      return 'Belum dipilih'
    }
    if (workerPrefs.value.skills.length <= 2) {
      return workerPrefs.value.skills.join(', ')
    }
    return `${workerPrefs.value.skills.slice(0, 2).join(', ')} +${workerPrefs.value.skills.length - 2} lainnya`
  })

  const myWorkerDeals = computed(() =>
    deals.value.filter(
      d => d.workerId === currentUser.value.id && d.status !== 'cancelled',
    ),
  )

  const myPostedJobs = computed(() =>
    jobs.value.filter(j => j.employerId === currentUser.value.id),
  )

  const activeDealsBadgeCount = computed(
    () =>
      myWorkerDeals.value.filter(
        d => d.status === 'pending' || d.status === 'accepted' || d.status === 'in_progress',
      ).length,
  )

  const totalUnreadChats = computed(() =>
    chats.value.reduce((sum, room) => sum + room.unreadCount, 0),
  )

  return {
    currentUser,
    communityUsers,
    workerPrefs,
    jobs,
    deals,
    chats,
    reports,
    filteredJobs,
    myWorkerDeals,
    myPostedJobs,
    activeDealsBadgeCount,
    totalUnreadChats,
    activeSkillsSummary,
    userMode,
    gpsActive,
    isSplashOpen,
    isCreateJobOpen,
    isQuickSwitchOpen,
    activeChatRoomId,
    searchQuery,
    selectedCategoryFilter,
    includeOutsideRadius,
    feedbackBanner,
    showFeedback,
    clearFeedback,
    openSplash,
    closeSplash,
    openCreateJobModal,
    closeCreateJobModal,
    toggleReadyToWork,
    savePreferences,
    skipAsEmployerOnly,
    toggleUserMode,
    loginWithGoogleOtp,
    updateBaseLocation,
    logoutUser,
    createJob,
    getUserDealForJob,
    applyToJob,
    acceptApplicantDeal,
    checkInDeal,
    completeAndReviewDeal,
    submitDisputeReport,
    openOrCreateChatForJob,
    sendChatMessage,
    submitKtpVerification,
    adminApproveKtp,
    adminToggleAccountStatus,
    adminSendOfficialWarning,
    adminResolveReport,
    isDemoMode,
    isProfileComplete,
    sessionCookie,
    loginOrRegister,
    completeProfileOnboarding,
    initPersistedState,
    toggleDemoAdminRole,
    resetDemoData,
  }
}
