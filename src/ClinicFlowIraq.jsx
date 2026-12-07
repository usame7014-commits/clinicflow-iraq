import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Users,
  Clock,
  Bell,
  Settings,
  LogOut,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Shield,
  CreditCard,
  Activity,
  Phone,
  MapPin,
  Globe,
  Menu,
  X,
  Copy,
  Check,
  DollarSign,
  UserPlus,
  CalendarPlus,
  ExternalLink,
  Database,
  RefreshCw,
  Building2,
  FileText,
} from 'lucide-react';

const STORAGE_KEY = 'clinicflow_iraq_persistent_v1';

const IRAQI_CITIES = [
  { id: 'Baghdad', ar: 'بغداد', en: 'Baghdad' },
  { id: 'Basra', ar: 'البصرة', en: 'Basra' },
  { id: 'Nineveh', ar: 'نينوى (الموصل)', en: 'Nineveh (Mosul)' },
  { id: 'Erbil', ar: 'أربيل', en: 'Erbil' },
  { id: 'Kirkuk', ar: 'كركوك', en: 'Kirkuk' },
  { id: 'Sulaymaniyah', ar: 'السليمانية', en: 'Sulaymaniyah' },
  { id: 'Najaf', ar: 'النجف', en: 'Najaf' },
  { id: 'Karbala', ar: 'كربلاء', en: 'Karbala' },
  { id: 'Duhok', ar: 'دهوك', en: 'Duhok' },
  { id: 'Anbar', ar: 'الأنبار', en: 'Anbar' },
  { id: 'Diyala', ar: 'ديالى', en: 'Diyala' },
  { id: 'Babil', ar: 'بابل', en: 'Babil' },
  { id: 'Wasit', ar: 'واسط', en: 'Wasit' },
  { id: 'Dhi Qar', ar: 'ذي قار', en: 'Dhi Qar' },
  { id: 'Maysan', ar: 'ميسان', en: 'Maysan' },
  { id: 'Saladin', ar: 'صلاح الدين', en: 'Saladin' },
  { id: 'Qadisiyyah', ar: 'القادسية', en: 'Qadisiyyah' },
  { id: 'Muthanna', ar: 'المثنى', en: 'Muthanna' },
];

const PLANS = {
  starter: {
    id: 'starter',
    price: 10000,
    nameAr: 'الباقة الأساسية (Starter)',
    nameEn: 'Starter Plan',
    featuresAr: [
      'إدارة المرضى الأساسية',
      'جدولة المواعيد اليومية',
      'لوحة التحكم اليومية',
      'متابعة المراجعات الأساسية',
    ],
    featuresEn: [
      'Basic patient management',
      'Appointment scheduling',
      'Daily dashboard',
      'Basic follow-up tracking',
    ],
  },
  professional: {
    id: 'professional',
    price: 15000,
    nameAr: 'الباقة الاحترافية (Professional)',
    nameEn: 'Professional Plan',
    featuresAr: [
      'جميع ميزات الباقة الأساسية',
      'تقويم متقدم (يومي / أسبوعي / شهري)',
      'رسائل تذكير واتساب الذكية',
      'متابعة دفعات وحسابات المرضى (د.ع)',
      'أدوات متابعة متقدمة وإحصائيات',
    ],
    featuresEn: [
      'All Starter features',
      'Advanced calendar (Day/Week/Month)',
      'WhatsApp reminder links',
      'Patient payment & IQD balance tracking',
      'Improved follow-up tools & statistics',
    ],
  },
  clinic_plus: {
    id: 'clinic_plus',
    price: 25000,
    nameAr: 'باقة العيادة بلس (Clinic Plus)',
    nameEn: 'Clinic Plus',
    featuresAr: [
      'جميع ميزات الباقة الاحترافية',
      'حسابات متعددة لموظفي الاستقبال والأطباء',
      'تقارير مالية وإدارية متقدمة',
      'أولوية الدعم الفني للعيادة',
    ],
    featuresEn: [
      'All Professional features',
      'Multiple staff accounts',
      'Advanced financial & clinic reporting',
      'Priority clinic support',
    ],
  },
};

const DEFAULT_TEMPLATE_AR = `مرحباً {patientName}،

نود تذكيركم بموعدكم القادم في {clinicName}.

التاريخ: {date}
الوقت: {time}

يسعدنا دائماً رؤيتكم مجدداً، ونتمنى لكم زيارة مريحة وأوقاتاً طيبة مع دوام الصحة والابتسامة الجميلة.`;

const DEFAULT_TEMPLATE_EN = `Hello {patientName},

This is a friendly reminder of your upcoming appointment at {clinicName}.

Date: {date}
Time: {time}

We are always happy to see you again and hope you have a comfortable, wonderful visit with us!`;

// Normalize Arabic-Indic & Eastern Arabic digits to standard ASCII 0-9
export function normalizeDigits(str = '') {
  return String(str)
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

export function formatIraqiPhoneForWhatsApp(rawPhone = '') {
  const ascii = normalizeDigits(rawPhone).replace(/[^\d+]/g, '');
  let digits = ascii.replace(/\D/g, '');
  if (digits.startsWith('00964')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('964')) {
    if (digits.startsWith('9640')) {
      digits = '964' + digits.slice(4);
    }
  } else if (digits.startsWith('07')) {
    digits = '964' + digits.slice(1);
  } else if (digits.startsWith('7') && digits.length === 10) {
    digits = '964' + digits;
  }
  return digits;
}

export function formatIQD(amount = 0, lang = 'ar') {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} د.ع` : `${formatted} IQD`;
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysStr(baseDateStr, offsetDays) {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offsetDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

function timeToMinutes(t = '09:00') {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function simpleHash(password = '') {
  const clean = normalizeDigits(password).trim();
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'cf_' + (h >>> 0).toString(16);
}

function createDemoDataset() {
  const today = getTodayStr();
  const tomorrow = addDaysStr(today, 1);
  const yesterday = addDaysStr(today, -1);
  const nextWeek = addDaysStr(today, 5);
  const clinicId = 'clinic_demo_iraq';

  const demoClinic = {
    id: clinicId,
    name: 'عيادة دجلة التخصصية لطب الأسنان',
    ownerName: 'د. أحمد الربيعي',
    phone: '07701234567',
    email: 'demo@clinicflow.iq',
    passwordHash: simpleHash('123456'),
    city: 'Baghdad',
    address: 'بغداد - المنصور - شارع ١٤ رمضان',
    language: 'ar',
    timezone: 'Asia/Baghdad',
    defaultDuration: 30,
    openTime: '09:00',
    closeTime: '20:00',
    workingDays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
    templateAr: DEFAULT_TEMPLATE_AR,
    templateEn: DEFAULT_TEMPLATE_EN,
    plan: 'professional',
    subscriptionStatus: 'trial',
    subscriptionStart: addDaysStr(today, -3),
    subscriptionEnd: addDaysStr(today, 11),
    isAdmin: true,
    createdAt: new Date().toISOString(),
  };

  const patients = [
    {
      id: 'pat_1',
      clinicId,
      fullName: 'زينب عبد الكريم',
      phone: '07700001001',
      email: '',
      dob: '1994-05-14',
      gender: 'female',
      registrationDate: yesterday,
      totalAmount: 150000,
      paidAmount: 100000,
      notes: 'حشوة ضوئية للسن رقم 16 - تفضل المواعيد الصباحية',
    },
    {
      id: 'pat_2',
      clinicId,
      fullName: 'مصطفى حيدر العلي',
      phone: '07800002002',
      email: '',
      dob: '1988-11-02',
      gender: 'male',
      registrationDate: addDaysStr(today, -10),
      totalAmount: 250000,
      paidAmount: 250000,
      notes: 'سحب عصب وجلسة تلبيس زيركون',
    },
    {
      id: 'pat_3',
      clinicId,
      fullName: 'سرى محمود الجبوري',
      phone: '07500003003',
      email: '',
      dob: '2001-03-22',
      gender: 'female',
      registrationDate: addDaysStr(today, -5),
      totalAmount: 75000,
      paidAmount: 0,
      notes: 'تنظيف لثة وإزالة تكلسات',
    },
    {
      id: 'pat_4',
      clinicId,
      fullName: 'علي حسين الكاظمي',
      phone: '07710004004',
      email: '',
      dob: '1979-08-19',
      gender: 'male',
      registrationDate: addDaysStr(today, -15),
      totalAmount: 400000,
      paidAmount: 150000,
      notes: 'متابعة تركيب جسر خلفي',
    },
  ];

  const appointments = [
    {
      id: 'apt_1',
      clinicId,
      patientId: 'pat_1',
      date: today,
      time: '10:00',
      duration: 30,
      type: 'حشوة تجميلية ضوئية',
      status: 'confirmed',
      notes: 'الجلسة الثانية والأخيرة',
    },
    {
      id: 'apt_2',
      clinicId,
      patientId: 'pat_2',
      date: today,
      time: '11:30',
      duration: 45,
      type: 'تثبيت تاج زيركون',
      status: 'waiting',
      notes: 'المريض في قاعة الانتظار',
    },
    {
      id: 'apt_3',
      clinicId,
      patientId: 'pat_3',
      date: today,
      time: '16:00',
      duration: 30,
      type: 'تنظيف أسنان وتلميع',
      status: 'scheduled',
      notes: 'أول زيارة',
    },
    {
      id: 'apt_4',
      clinicId,
      patientId: 'pat_4',
      date: tomorrow,
      time: '12:00',
      duration: 45,
      type: 'قياس جسر الأسنان',
      status: 'scheduled',
      notes: '',
    },
    {
      id: 'apt_5',
      clinicId,
      patientId: 'pat_2',
      date: yesterday,
      time: '14:00',
      duration: 45,
      type: 'تحضير السن وأخذ طبعة',
      status: 'completed',
      notes: 'تم إرسال الطبعة للمختبر',
    },
    {
      id: 'apt_6',
      clinicId,
      patientId: 'pat_4',
      date: yesterday,
      time: '17:00',
      duration: 30,
      type: 'فحص أولي',
      status: 'missed',
      notes: 'لم يحضر المريض - يرجى الاتصال',
    },
  ];

  const followUps = [
    {
      id: 'fu_1',
      clinicId,
      patientId: 'pat_4',
      dueDate: yesterday,
      note: 'إعادة جدولة الموعد الفائت وتأكيد الحضور',
      completed: false,
    },
    {
      id: 'fu_2',
      clinicId,
      patientId: 'pat_1',
      dueDate: today,
      note: 'التأكد من عدم وجود حساسية بعد الحشوة',
      completed: false,
    },
    {
      id: 'fu_3',
      clinicId,
      patientId: 'pat_2',
      dueDate: nextWeek,
      note: 'فحص الإطباق بعد أسبوع من تثبيت التاج',
      completed: false,
    },
  ];

  const activities = [
    {
      id: 'act_1',
      clinicId,
      textAr: 'تم تأكيد موعد المريضة زينب عبد الكريم الساعة 10:00',
      textEn: 'Confirmed appointment for Zainab Abdul-Karim at 10:00',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'act_2',
      clinicId,
      textAr: 'تم تسجيل دفعة 100,000 د.ع للمريضة زينب عبد الكريم',
      textEn: 'Recorded 100,000 IQD payment for Zainab Abdul-Karim',
      timestamp: new Date().toISOString(),
    },
  ];

  return {
    clinics: [demoClinic],
    patients,
    appointments,
    followUps,
    activities,
    sessionClinicId: null,
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDemoDataset();
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.clinics) ||
      parsed.clinics.length === 0
    ) {
      return createDemoDataset();
    }
    return parsed;
  } catch (e) {
    return createDemoDataset();
  }
}

const SUPABASE_SQL_SCHEMA = `-- ClinicFlow Iraq — Production PostgreSQL + RLS Schema (Supabase)
create extension if not exists "pgcrypto";

create table public.clinics (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  owner_name text not null,
  phone text not null,
  email text unique not null,
  city text not null default 'Baghdad',
  address text default '',
  preferred_language text not null default 'ar',
  timezone text not null default 'Asia/Baghdad',
  default_duration integer not null default 30,
  open_time text not null default '09:00',
  close_time text not null default '20:00',
  template_ar text,
  template_en text,
  created_at timestamptz not null default now()
);

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text,
  dob date,
  gender text,
  total_amount_iqd numeric(12,0) not null default 0,
  paid_amount_iqd numeric(12,0) not null default 0,
  notes text,
  registration_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  appointment_date date not null,
  appointment_time time not null,
  duration_minutes integer not null default 30,
  appointment_type text not null,
  status text not null default 'scheduled'
    check (status in ('scheduled','confirmed','waiting','completed','cancelled','missed')),
  notes text,
  created_at timestamptz not null default now()
);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  due_date date not null,
  note text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid unique not null references public.clinics(id) on delete cascade,
  plan_id text not null default 'professional',
  status text not null default 'trial',
  price_iqd integer not null default 15000,
  starts_at date not null default current_date,
  expires_at date not null default (current_date + interval '14 days')
);

-- Strict Row-Level Security (RLS) for Per-Clinic Data Isolation
alter table public.clinics enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.follow_ups enable row level security;
alter table public.subscriptions enable row level security;

create policy "Clinic isolation on clinics" on public.clinics
  for all using (owner_user_id = auth.uid());

create policy "Clinic isolation on patients" on public.patients
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

create policy "Clinic isolation on appointments" on public.appointments
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

create policy "Clinic isolation on follow_ups" on public.follow_ups
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

create policy "Clinic isolation on subscriptions" on public.subscriptions
  for select using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));`;

export default function ClinicFlowIraq() {
  const [store, setStore] = useState(() => loadStore());
  const [lang, setLang] = useState('ar');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Auth form states
  const [authMode, setAuthMode] = useState('login'); // login | register | forgot
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    ownerName: '',
    phone: '',
    email: '',
    password: '',
    city: 'Baghdad',
    language: 'ar',
  });
  const [resetForm, setResetForm] = useState({
    email: '',
    phone: '',
    newPassword: '',
  });

  // Modals & UI states
  const [patientModal, setPatientModal] = useState(null); // null | { mode: 'add'|'edit', data }
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [paymentAddAmount, setPaymentAddAmount] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [appointmentModal, setAppointmentModal] = useState(null);
  const [quickNewPatient, setQuickNewPatient] = useState(false);
  const [quickPatientData, setQuickPatientData] = useState({
    fullName: '',
    phone: '',
    totalAmount: '',
    paidAmount: '',
  });

  const [followUpModal, setFollowUpModal] = useState(false);
  const [followUpForm, setFollowUpForm] = useState({
    patientId: '',
    dueDate: getTodayStr(),
    note: '',
  });

  const [whatsAppModal, setWhatsAppModal] = useState(null); // { patient, appointment, mode: 'appointment'|'payment', phone, message }
  const [copiedText, setCopiedText] = useState(false);

  // Filters
  const [patientSearch, setPatientSearch] = useState('');
  const [patientPayFilter, setPatientPayFilter] = useState('all');
  const [aptSearch, setAptSearch] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState('all');
  const [aptDateFilter, setAptDateFilter] = useState('');
  const [calendarView, setCalendarView] = useState('daily'); // daily | weekly | monthly
  const [calendarDate, setCalendarDate] = useState(getTodayStr());
  const [followUpFilter, setFollowUpFilter] = useState('all'); // all | overdue | today | upcoming | completed

  // Persist store
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('Storage save error:', e);
    }
  }, [store]);

  const currentClinic = useMemo(
    () => store.clinics.find((c) => c.id === store.sessionClinicId) || null,
    [store.clinics, store.sessionClinicId]
  );

  useEffect(() => {
    if (currentClinic?.language) {
      setLang(currentClinic.language);
    }
  }, [currentClinic?.id]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const isRTL = lang === 'ar';
  const t = (ar, en) => (lang === 'ar' ? ar : en);

  const notify = (ar, en, type = 'success') => {
    setToast({ message: lang === 'ar' ? ar : en, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Strictly isolated per-clinic records
  const clinicPatients = useMemo(
    () =>
      currentClinic
        ? store.patients.filter((p) => p.clinicId === currentClinic.id)
        : [],
    [store.patients, currentClinic]
  );

  const clinicAppointments = useMemo(
    () =>
      currentClinic
        ? store.appointments.filter((a) => a.clinicId === currentClinic.id)
        : [],
    [store.appointments, currentClinic]
  );

  const clinicFollowUps = useMemo(
    () =>
      currentClinic
        ? store.followUps.filter((f) => f.clinicId === currentClinic.id)
        : [],
    [store.followUps, currentClinic]
  );

  const clinicActivities = useMemo(
    () =>
      currentClinic
        ? store.activities.filter((ac) => ac.clinicId === currentClinic.id)
        : [],
    [store.activities, currentClinic]
  );

  const patientMap = useMemo(() => {
    const map = {};
    clinicPatients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [clinicPatients]);

  const logActivity = (clinicId, textAr, textEn) => {
    const entry = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      clinicId,
      textAr,
      textEn,
      timestamp: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      activities: [entry, ...prev.activities.slice(0, 49)],
    }));
  };

  // Payment Status Helper
  const getPaymentMeta = (patient) => {
    const total = Number(patient?.totalAmount) || 0;
    const paid = Number(patient?.paidAmount) || 0;
    const remaining = Math.max(0, total - paid);
    if (total === 0 && paid === 0) {
      return {
        key: 'none',
        total,
        paid,
        remaining,
        label: t('لا توجد مستحقات', 'No Charges'),
        cls: 'bg-slate-100 text-slate-600 border-slate-200',
      };
    }
    if (remaining === 0 && total > 0) {
      return {
        key: 'paid',
        total,
        paid,
        remaining: 0,
        label: t('مدفوع بالكامل', 'Paid in Full'),
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    if (paid > 0 && remaining > 0) {
      return {
        key: 'partial',
        total,
        paid,
        remaining,
        label: t('مدفوع جزئياً', 'Partially Paid'),
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    }
    return {
      key: 'unpaid',
      total,
      paid,
      remaining,
      label: t('غير مدفوع', 'Unpaid'),
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  };

  const getStatusMeta = (status) => {
    const map = {
      scheduled: {
        ar: 'مجدول',
        en: 'Scheduled',
        cls: 'bg-sky-50 text-sky-700 border-sky-200',
      },
      confirmed: {
        ar: 'مؤكد',
        en: 'Confirmed',
        cls: 'bg-teal-50 text-teal-700 border-teal-200',
      },
      waiting: {
        ar: 'في الانتظار',
        en: 'Waiting',
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
      },
      completed: {
        ar: 'مكتمل',
        en: 'Completed',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      },
      cancelled: {
        ar: 'ملغي',
        en: 'Cancelled',
        cls: 'bg-slate-100 text-slate-600 border-slate-200',
      },
      missed: {
        ar: 'فائت',
        en: 'Missed',
        cls: 'bg-rose-50 text-rose-700 border-rose-200',
      },
    };
    const item = map[status] || map.scheduled;
    return { label: lang === 'ar' ? item.ar : item.en, cls: item.cls };
  };

  // Authentication Handlers
  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = loginForm.email.trim().toLowerCase();
    const clinic = store.clinics.find(
      (c) => c.email.toLowerCase() === emailClean
    );
    if (!clinic) {
      setAuthError(
        t(
          'هذا البريد الإلكتروني غير مسجل حالياً. يرجى إنشاء حساب عيادة جديد أولاً.',
          'No clinic account found for this email. Please register your clinic first.'
        )
      );
      return;
    }
    if (clinic.subscriptionStatus === 'suspended') {
      setAuthError(
        t(
          'تم إيقاف حساب العيادة مؤقتاً. يرجى التواصل مع إدارة المنصة.',
          'This clinic account is currently suspended.'
        )
      );
      return;
    }
    const hashed = simpleHash(loginForm.password);
    if (clinic.passwordHash !== hashed) {
      setAuthError(
        t(
          'كلمة المرور غير صحيحة. يمكنك إظهار كلمة المرور للتأكد أو استعادتها.',
          'Incorrect password. Toggle the eye icon to verify or reset your password.'
        )
      );
      return;
    }
    setStore((prev) => ({ ...prev, sessionClinicId: clinic.id }));
    setLang(clinic.language || 'ar');
    setActiveTab('dashboard');
    notify('تم تسجيل الدخول بنجاح', 'Logged in successfully');
  };

  const handleDemoLogin = () => {
    const demo =
      store.clinics.find((c) => c.id === 'clinic_demo_iraq') ||
      store.clinics[0];
    if (demo) {
      setStore((prev) => ({ ...prev, sessionClinicId: demo.id }));
      setLang(demo.language || lang);
      setActiveTab('dashboard');
      notify(
        'مرحباً بك في الحساب التجريبي لـ ClinicFlow Iraq',
        'Welcome to ClinicFlow Iraq Demo Clinic'
      );
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = regForm.email.trim().toLowerCase();
    if (
      !regForm.name.trim() ||
      !regForm.ownerName.trim() ||
      !regForm.phone.trim() ||
      !emailClean
    ) {
      setAuthError(
        t(
          'يرجى ملء جميع الحقول المطلوبة',
          'Please complete all required fields'
        )
      );
      return;
    }
    if (normalizeDigits(regForm.password).trim().length < 6) {
      setAuthError(
        t(
          'يجب أن تتكون كلمة المرور من 6 أحرف أو أرقام على الأقل',
          'Password must be at least 6 characters'
        )
      );
      return;
    }
    if (store.clinics.some((c) => c.email.toLowerCase() === emailClean)) {
      setAuthError(
        t(
          'هذا البريد الإلكتروني مسجل مسبقاً. يرجى تسجيل الدخول.',
          'This email is already registered. Please sign in.'
        )
      );
      return;
    }
    const today = getTodayStr();
    const newClinic = {
      id: 'clinic_' + Date.now(),
      name: regForm.name.trim(),
      ownerName: regForm.ownerName.trim(),
      phone: normalizeDigits(regForm.phone).trim(),
      email: emailClean,
      passwordHash: simpleHash(regForm.password),
      city: regForm.city,
      address: '',
      language: regForm.language,
      timezone: 'Asia/Baghdad',
      defaultDuration: 30,
      openTime: '09:00',
      closeTime: '20:00',
      workingDays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
      templateAr: DEFAULT_TEMPLATE_AR,
      templateEn: DEFAULT_TEMPLATE_EN,
      plan: 'professional',
      subscriptionStatus: 'trial',
      subscriptionStart: today,
      subscriptionEnd: addDaysStr(today, 14),
      isAdmin: false,
      createdAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      clinics: [...prev.clinics, newClinic],
      sessionClinicId: newClinic.id,
    }));
    setLang(newClinic.language);
    setActiveTab('dashboard');
    notify(
      'تم إنشاء حساب العيادة وتفعيل الفترة التجريبية (14 يوماً)',
      'Clinic registered with a 14-day free trial!'
    );
  };

  const handlePasswordReset = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    const emailClean = resetForm.email.trim().toLowerCase();
    const phoneDigits = normalizeDigits(resetForm.phone)
      .replace(/\D/g, '')
      .slice(-8);
    const clinic = store.clinics.find(
      (c) => c.email.toLowerCase() === emailClean
    );
    if (!clinic) {
      setAuthError(
        t(
          'لم يتم العثور على عيادة بهذا البريد الإلكتروني',
          'No clinic found with this email'
        )
      );
      return;
    }
    const clinicPhoneDigits = normalizeDigits(clinic.phone)
      .replace(/\D/g, '')
      .slice(-8);
    if (!phoneDigits || clinicPhoneDigits !== phoneDigits) {
      setAuthError(
        t(
          'رقم الهاتف غير مطابق للرقم المسجل للعيادة',
          'Phone number does not match clinic records'
        )
      );
      return;
    }
    if (normalizeDigits(resetForm.newPassword).trim().length < 6) {
      setAuthError(
        t(
          'كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أرقام على الأقل',
          'New password must be at least 6 characters'
        )
      );
      return;
    }
    setStore((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === clinic.id
          ? { ...c, passwordHash: simpleHash(resetForm.newPassword) }
          : c
      ),
    }));
    setAuthSuccess(
      t(
        'تم تحديث كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.',
        'Password updated! You can now log in.'
      )
    );
    setTimeout(() => {
      setAuthMode('login');
      setLoginForm({ email: emailClean, password: '' });
      setAuthSuccess('');
    }, 1500);
  };

  const handleLogout = () => {
    setStore((prev) => ({ ...prev, sessionClinicId: null }));
    setMobileNavOpen(false);
  };

  // Patient CRUD + Payment Recording
  const openAddPatient = () => {
    setPatientModal({
      mode: 'add',
      data: {
        fullName: '',
        phone: '',
        email: '',
        dob: '',
        gender: '',
        totalAmount: '',
        paidAmount: '',
        notes: '',
      },
    });
  };

  const openEditPatient = (patient) => {
    setPatientModal({
      mode: 'edit',
      data: {
        ...patient,
        totalAmount: patient.totalAmount ?? 0,
        paidAmount: patient.paidAmount ?? 0,
      },
    });
  };

  const handleSavePatient = (e) => {
    e.preventDefault();
    const d = patientModal.data;
    if (!d.fullName.trim() || !d.phone.trim()) {
      notify(
        'يرجى إدخال اسم المريض ورقم الهاتف',
        'Please enter patient name and phone number',
        'error'
      );
      return;
    }
    const totalAmount = Math.max(
      0,
      Number(normalizeDigits(d.totalAmount)) || 0
    );
    const paidAmount = Math.max(0, Number(normalizeDigits(d.paidAmount)) || 0);

    if (patientModal.mode === 'add') {
      const newPatient = {
        id: 'pat_' + Date.now(),
        clinicId: currentClinic.id,
        fullName: d.fullName.trim(),
        phone: normalizeDigits(d.phone).trim(),
        email: (d.email || '').trim(),
        dob: d.dob || '',
        gender: d.gender || '',
        registrationDate: getTodayStr(),
        totalAmount,
        paidAmount,
        notes: (d.notes || '').trim(),
      };
      setStore((prev) => ({
        ...prev,
        patients: [newPatient, ...prev.patients],
      }));
      logActivity(
        currentClinic.id,
        `تمت إضافة مريض جديد: ${newPatient.fullName}`,
        `Added new patient: ${newPatient.fullName}`
      );
      notify('تمت إضافة المريض بنجاح', 'Patient added successfully');
    } else {
      setStore((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === d.id
            ? {
                ...p,
                fullName: d.fullName.trim(),
                phone: normalizeDigits(d.phone).trim(),
                email: (d.email || '').trim(),
                dob: d.dob || '',
                gender: d.gender || '',
                totalAmount,
                paidAmount,
                notes: (d.notes || '').trim(),
              }
            : p
        ),
      }));
      logActivity(
        currentClinic.id,
        `تم تحديث بيانات وحساب المريض: ${d.fullName}`,
        `Updated profile & payment for: ${d.fullName}`
      );
      notify('تم حفظ التعديلات بنجاح', 'Patient updated successfully');
    }
    setPatientModal(null);
  };

  const handleRecordInstallment = (patient) => {
    const addVal = Math.max(0, Number(normalizeDigits(paymentAddAmount)) || 0);
    if (!addVal) return;
    const newPaid = (Number(patient.paidAmount) || 0) + addVal;
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patient.id ? { ...p, paidAmount: newPaid } : p
      ),
    }));
    setPaymentAddAmount('');
    logActivity(
      currentClinic.id,
      `تم استلام دفعة ${formatIQD(addVal, 'ar')} من ${patient.fullName}`,
      `Received ${formatIQD(addVal, 'en')} payment from ${patient.fullName}`
    );
    notify('تم تسجيل الدفعة المالية بنجاح', 'Payment recorded successfully');
  };

  const handleDeletePatient = (patientId) => {
    const p = patientMap[patientId];
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.filter((x) => x.id !== patientId),
      appointments: prev.appointments.filter((a) => a.patientId !== patientId),
      followUps: prev.followUps.filter((f) => f.patientId !== patientId),
    }));
    setDeleteConfirm(null);
    if (selectedPatientId === patientId) setSelectedPatientId(null);
    if (p) {
      logActivity(
        currentClinic.id,
        `تم حذف سجل المريض: ${p.fullName}`,
        `Deleted patient: ${p.fullName}`
      );
    }
    notify('تم حذف سجل المريض', 'Patient deleted');
  };

  // Appointment CRUD + Overlap Protection
  const openBookAppointment = (prefill = {}) => {
    setQuickNewPatient(clinicPatients.length === 0);
    setQuickPatientData({
      fullName: '',
      phone: '',
      totalAmount: '',
      paidAmount: '',
    });
    setAppointmentModal({
      mode: prefill.id ? 'edit' : 'add',
      overlapError: '',
      data: {
        id: prefill.id || null,
        patientId: prefill.patientId || clinicPatients[0]?.id || '',
        date: prefill.date || getTodayStr(),
        time: prefill.time || '10:00',
        duration: prefill.duration || currentClinic?.defaultDuration || 30,
        type: prefill.type || '',
        status: prefill.status || 'scheduled',
        notes: prefill.notes || '',
      },
    });
  };

  const checkOverlap = (date, time, duration, ignoreId = null) => {
    const startA = timeToMinutes(time);
    const endA = startA + Number(duration || 30);
    return clinicAppointments.find((apt) => {
      if (apt.id === ignoreId) return false;
      if (apt.date !== date) return false;
      if (apt.status === 'cancelled' || apt.status === 'missed') return false;
      const startB = timeToMinutes(apt.time);
      const endB = startB + Number(apt.duration || 30);
      return startA < endB && endA > startB;
    });
  };

  const handleSaveAppointment = (e) => {
    e.preventDefault();
    const d = appointmentModal.data;
    let targetPatientId = d.patientId;

    if (quickNewPatient) {
      if (!quickPatientData.fullName.trim() || !quickPatientData.phone.trim()) {
        setAppointmentModal((prev) => ({
          ...prev,
          overlapError: t(
            'يرجى إدخال اسم ورقم هاتف المريض الجديد',
            'Please enter the new patient name and phone'
          ),
        }));
        return;
      }
    } else if (!targetPatientId) {
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t('يرجى اختيار المريض أولاً', 'Please select a patient'),
      }));
      return;
    }

    if (!d.date || !d.time || !d.type.trim()) {
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t(
          'يرجى تحديد التاريخ والوقت ونوع الموعد',
          'Please enter date, time, and appointment type'
        ),
      }));
      return;
    }

    const conflict = checkOverlap(d.date, d.time, d.duration, d.id);
    if (conflict) {
      const conflictPat = patientMap[conflict.patientId]?.fullName || '';
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t(
          `تنبيه تعارض مواعيد: يوجد موعد آخر (${conflictPat}) الساعة ${conflict.time} لمدة ${conflict.duration} دقيقة.`,
          `Schedule overlap: Another appointment (${conflictPat}) is booked at ${conflict.time} for ${conflict.duration} mins.`
        ),
      }));
      return;
    }

    let createdPatient = null;
    if (quickNewPatient) {
      createdPatient = {
        id: 'pat_' + Date.now(),
        clinicId: currentClinic.id,
        fullName: quickPatientData.fullName.trim(),
        phone: normalizeDigits(quickPatientData.phone).trim(),
        email: '',
        dob: '',
        gender: '',
        registrationDate: getTodayStr(),
        totalAmount: Math.max(
          0,
          Number(normalizeDigits(quickPatientData.totalAmount)) || 0
        ),
        paidAmount: Math.max(
          0,
          Number(normalizeDigits(quickPatientData.paidAmount)) || 0
        ),
        notes: '',
      };
      targetPatientId = createdPatient.id;
    }

    if (appointmentModal.mode === 'add') {
      const newApt = {
        id: 'apt_' + Date.now(),
        clinicId: currentClinic.id,
        patientId: targetPatientId,
        date: d.date,
        time: d.time,
        duration: Number(d.duration) || 30,
        type: d.type.trim(),
        status: d.status,
        notes: (d.notes || '').trim(),
      };
      setStore((prev) => ({
        ...prev,
        patients: createdPatient
          ? [createdPatient, ...prev.patients]
          : prev.patients,
        appointments: [...prev.appointments, newApt],
      }));
      const pName = createdPatient
        ? createdPatient.fullName
        : patientMap[targetPatientId]?.fullName || '';
      logActivity(
        currentClinic.id,
        `تم حجز موعد لـ ${pName} بتاريخ ${newApt.date} الساعة ${newApt.time}`,
        `Booked appointment for ${pName} on ${newApt.date} at ${newApt.time}`
      );
      notify('تم حجز الموعد بنجاح', 'Appointment booked successfully');
    } else {
      setStore((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === d.id
            ? {
                ...a,
                patientId: targetPatientId,
                date: d.date,
                time: d.time,
                duration: Number(d.duration) || 30,
                type: d.type.trim(),
                status: d.status,
                notes: (d.notes || '').trim(),
              }
            : a
        ),
      }));
      const pName = patientMap[targetPatientId]?.fullName || '';
      logActivity(
        currentClinic.id,
        `تم تحديث موعد ${pName} (${d.date} - ${d.time})`,
        `Updated appointment for ${pName} (${d.date} - ${d.time})`
      );
      notify('تم تحديث الموعد بنجاح', 'Appointment updated');
    }
    setAppointmentModal(null);
  };

  const updateAppointmentStatus = (aptId, newStatus) => {
    const apt = clinicAppointments.find((a) => a.id === aptId);
    if (!apt) return;
    setStore((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === aptId ? { ...a, status: newStatus } : a
      ),
    }));
    const pName = patientMap[apt.patientId]?.fullName || '';
    logActivity(
      currentClinic.id,
      `تغيير حالة موعد ${pName} إلى ${getStatusMeta(newStatus).label}`,
      `Changed ${pName}'s appointment status to ${
        getStatusMeta(newStatus).label
      }`
    );
    notify('تم تحديث حالة الموعد', 'Appointment status updated');
  };

  // WhatsApp Builder & Modal
  const buildWhatsAppText = (patient, appointment, mode = 'appointment') => {
    if (!currentClinic || !patient) return '';
    if (mode === 'payment') {
      const meta = getPaymentMeta(patient);
      if (lang === 'ar') {
        return `مرحباً ${patient.fullName}،\n\nتحية طيبة من ${
          currentClinic.name
        }.\nنود إعلامكم بملخص حسابكم المالي لدى العيادة:\n- المبلغ الكلي: ${formatIQD(
          meta.total,
          'ar'
        )}\n- المبلغ المدفوع: ${formatIQD(
          meta.paid,
          'ar'
        )}\n- المبلغ المتبقي: ${formatIQD(
          meta.remaining,
          'ar'
        )}\n\nيسعدنا دائماً رؤيتكم ونتمنى لكم دوام الصحة والعافية.`;
      }
      return `Hello ${patient.fullName},\n\nWarm greetings from ${
        currentClinic.name
      }.\nHere is your current treatment balance summary:\n- Total Amount: ${formatIQD(
        meta.total,
        'en'
      )}\n- Paid Amount: ${formatIQD(
        meta.paid,
        'en'
      )}\n- Remaining Balance: ${formatIQD(
        meta.remaining,
        'en'
      )}\n\nWe are always happy to see you and wish you great health!`;
    }

    const rawTpl =
      lang === 'ar'
        ? currentClinic.templateAr || DEFAULT_TEMPLATE_AR
        : currentClinic.templateEn || DEFAULT_TEMPLATE_EN;

    return rawTpl
      .replace(/\{patientName\}/g, patient.fullName)
      .replace(/\{clinicName\}/g, currentClinic.name)
      .replace(/\{date\}/g, appointment?.date || getTodayStr())
      .replace(/\{time\}/g, appointment?.time || '10:00');
  };

  const openWhatsAppReminder = (
    patient,
    appointment = null,
    mode = 'appointment'
  ) => {
    if (!patient) return;
    setCopiedText(false);
    setWhatsAppModal({
      patient,
      appointment,
      mode,
      phone: patient.phone || '',
      message: buildWhatsAppText(patient, appointment, mode),
    });
  };

  // Follow-ups CRUD
  const handleAddFollowUp = (e) => {
    e.preventDefault();
    if (
      !followUpForm.patientId ||
      !followUpForm.dueDate ||
      !followUpForm.note.trim()
    ) {
      notify(
        'يرجى اختيار المريض والتاريخ وكتابة الملاحظة',
        'Please select patient, date, and note',
        'error'
      );
      return;
    }
    const newFu = {
      id: 'fu_' + Date.now(),
      clinicId: currentClinic.id,
      patientId: followUpForm.patientId,
      dueDate: followUpForm.dueDate,
      note: followUpForm.note.trim(),
      completed: false,
    };
    setStore((prev) => ({ ...prev, followUps: [newFu, ...prev.followUps] }));
    const pName = patientMap[newFu.patientId]?.fullName || '';
    logActivity(
      currentClinic.id,
      `إضافة تذكير متابعة للمريض ${pName}`,
      `Added follow-up reminder for ${pName}`
    );
    setFollowUpModal(false);
    setFollowUpForm({
      patientId: clinicPatients[0]?.id || '',
      dueDate: getTodayStr(),
      note: '',
    });
    notify('تمت إضافة المتابعة بنجاح', 'Follow-up reminder added');
  };

  const toggleFollowUpComplete = (fuId) => {
    setStore((prev) => ({
      ...prev,
      followUps: prev.followUps.map((f) =>
        f.id === fuId ? { ...f, completed: !f.completed } : f
      ),
    }));
    notify('تم تحديث حالة المتابعة', 'Follow-up updated');
  };

  // Dashboard Metrics
  const todayStr = getTodayStr();
  const dashboardStats = useMemo(() => {
    const todayApts = clinicAppointments
      .filter((a) => a.date === todayStr)
      .sort((a, b) => a.time.localeCompare(b.time));
    const upcomingApts = clinicAppointments
      .filter((a) => a.date > todayStr && a.status !== 'cancelled')
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const completedCount = clinicAppointments.filter(
      (a) => a.status === 'completed'
    ).length;
    const cancelledCount = clinicAppointments.filter(
      (a) => a.status === 'cancelled'
    ).length;
    const missedCount = clinicAppointments.filter(
      (a) => a.status === 'missed'
    ).length;
    const pendingFollowUps = clinicFollowUps
      .filter((f) => !f.completed)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const totalReceivables = clinicPatients.reduce((acc, p) => {
      const rem = Math.max(
        0,
        (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0)
      );
      return acc + rem;
    }, 0);

    return {
      todayApts,
      upcomingApts,
      completedCount,
      cancelledCount,
      missedCount,
      pendingFollowUps,
      totalReceivables,
    };
  }, [clinicAppointments, clinicFollowUps, clinicPatients, todayStr]);

  // Filtered Patients
  const filteredPatients = useMemo(() => {
    const q = normalizeDigits(patientSearch).trim().toLowerCase();
    return clinicPatients.filter((p) => {
      const matchesQuery =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        normalizeDigits(p.phone).includes(q);
      if (!matchesQuery) return false;
      if (patientPayFilter === 'all') return true;
      return getPaymentMeta(p).key === patientPayFilter;
    });
  }, [clinicPatients, patientSearch, patientPayFilter, lang]);

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    const q = normalizeDigits(aptSearch).trim().toLowerCase();
    return [...clinicAppointments]
      .filter((a) => {
        if (aptStatusFilter !== 'all' && a.status !== aptStatusFilter)
          return false;
        if (aptDateFilter && a.date !== aptDateFilter) return false;
        if (!q) return true;
        const p = patientMap[a.patientId];
        return (
          (p &&
            (p.fullName.toLowerCase().includes(q) ||
              normalizeDigits(p.phone).includes(q))) ||
          a.type.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [
    clinicAppointments,
    aptSearch,
    aptStatusFilter,
    aptDateFilter,
    patientMap,
  ]);

  // Calendar Helpers
  const stepCalendarDate = (dir) => {
    const offset =
      calendarView === 'daily'
        ? dir
        : calendarView === 'weekly'
        ? dir * 7
        : dir * 30;
    setCalendarDate((prev) => addDaysStr(prev, offset));
  };

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) =>
      addDaysStr(calendarDate, idx - 3)
    );
  }, [calendarDate]);

  const monthCells = useMemo(() => {
    const [y, m] = calendarDate.split('-').map(Number);
    const firstDay = new Date(y, m - 1, 1);
    const daysInMonth = new Date(y, m, 0).getDate();
    const startOffset = (firstDay.getDay() + 1) % 7; // Saturday start for Iraq
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(
        `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      );
    }
    return cells;
  }, [calendarDate]);

  // AUTH SCREEN
  if (!currentClinic) {
    return (
      <div
        className="min-h-screen bg-slate-50 flex flex-col justify-between"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0f2942] text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium">
            {toast.message}
          </div>
        )}

        <header className="w-full max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0f2942] flex items-center justify-center text-teal-400 font-bold text-xl shadow-sm">
              🦷
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0f2942] tracking-tight">
                ClinicFlow Iraq
              </h1>
              <p className="text-xs text-slate-500">
                {t(
                  'منصة إدارة عيادات الأسنان في العراق',
                  'Dental Clinic Management SaaS for Iraq'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100 transition"
          >
            <Globe className="w-4 h-4 text-teal-600" />
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-6">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold mb-2">
                {t(
                  'نظام سحابي آمن ومخصص للعيادات العراقية',
                  'Multi-Tenant Dental SaaS • Iraq (IQD)'
                )}
              </span>
              <h2 className="text-2xl font-bold text-[#0f2942]">
                {authMode === 'login' &&
                  t('تسجيل الدخول إلى عيادتك', 'Sign in to your clinic')}
                {authMode === 'register' &&
                  t('إنشاء حساب عيادة جديد', 'Register a new dental clinic')}
                {authMode === 'forgot' &&
                  t('استعادة كلمة المرور', 'Reset clinic password')}
              </h2>
            </div>

            {authError && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authSuccess}</span>
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t('البريد الإلكتروني', 'Email Address')}
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, email: e.target.value })
                    }
                    placeholder="clinic@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('كلمة المرور', 'Password')}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError('');
                        setAuthMode('forgot');
                      }}
                      className="text-xs text-teal-600 hover:underline font-medium"
                    >
                      {t('نسيت كلمة المرور؟', 'Forgot password?')}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      dir="ltr"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white font-semibold text-sm transition shadow-sm"
                >
                  {t('تسجيل الدخول', 'Sign In')}
                </button>

                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="w-full py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-semibold text-sm transition"
                >
                  {t(
                    'تجربة فورية بالحساب التجريبي للعيادة',
                    'Instant Preview with Demo Clinic'
                  )}
                </button>

                <p className="text-center text-sm text-slate-600 pt-2">
                  {t('ليس لديك حساب عيادة؟', "Don't have a clinic account?")}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthMode('register');
                    }}
                    className="text-teal-600 font-semibold hover:underline"
                  >
                    {t('سجّل عيادتك مجاناً', 'Register Clinic')}
                  </button>
                </p>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم العيادة *', 'Clinic Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) =>
                      setRegForm({ ...regForm, name: e.target.value })
                    }
                    placeholder={t(
                      'مثال: عيادة النور لطب الأسنان',
                      'e.g. Al-Noor Dental Clinic'
                    )}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t(
                      'اسم الطبيب أو مالك العيادة *',
                      'Dentist / Owner Name *'
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.ownerName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, ownerName: e.target.value })
                    }
                    placeholder={t('د. محمد العاني', 'Dr. Mohammed Al-Ani')}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('رقم الهاتف *', 'Phone Number *')}
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={regForm.phone}
                      onChange={(e) =>
                        setRegForm({ ...regForm, phone: e.target.value })
                      }
                      placeholder="0770 000 0000"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('المحافظة *', 'Governorate / City *')}
                    </label>
                    <select
                      value={regForm.city}
                      onChange={(e) =>
                        setRegForm({ ...regForm, city: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      {IRAQI_CITIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'ar' ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('البريد الإلكتروني *', 'Email Address *')}
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={regForm.email}
                    onChange={(e) =>
                      setRegForm({ ...regForm, email: e.target.value })
                    }
                    placeholder="doctor@clinic.iq"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('كلمة المرور *', 'Password *')}
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      dir="ltr"
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password: e.target.value })
                      }
                      placeholder="6+ chars"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('اللغة المفضلة', 'Preferred Language')}
                    </label>
                    <select
                      value={regForm.language}
                      onChange={(e) =>
                        setRegForm({ ...regForm, language: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="ar">العربية (RTL)</option>
                      <option value="en">English (LTR)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition shadow-sm"
                >
                  {t(
                    'إنشاء حساب العيادة والبدء مجاناً',
                    'Create Clinic Account'
                  )}
                </button>

                <p className="text-center text-sm text-slate-600 pt-1">
                  {t('لديك حساب بالفعل؟', 'Already registered?')}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthMode('login');
                    }}
                    className="text-[#0f2942] font-semibold hover:underline"
                  >
                    {t('تسجيل الدخول', 'Sign In')}
                  </button>
                </p>
              </form>
            )}

            {authMode === 'forgot' && (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t('البريد الإلكتروني المسجل', 'Registered Email')}
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={resetForm.email}
                    onChange={(e) =>
                      setResetForm({ ...resetForm, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t(
                      'رقم هاتف العيادة للتحقق',
                      'Clinic Phone Number for Verification'
                    )}
                  </label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={resetForm.phone}
                    onChange={(e) =>
                      setResetForm({ ...resetForm, phone: e.target.value })
                    }
                    placeholder="0770..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t('كلمة المرور الجديدة', 'New Password')}
                  </label>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={resetForm.newPassword}
                    onChange={(e) =>
                      setResetForm({
                        ...resetForm,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0f2942] text-white font-semibold text-sm hover:bg-[#163a5c]"
                >
                  {t('تعيين كلمة المرور الجديدة', 'Reset Password')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthMode('login');
                  }}
                  className="w-full py-2 text-sm text-slate-600 hover:text-slate-900"
                >
                  {t('العودة لتسجيل الدخول', 'Back to Sign In')}
                </button>
              </form>
            )}
          </div>
        </main>

        <footer className="py-4 text-center text-xs text-slate-400">
          ClinicFlow Iraq • Asia/Baghdad • IQD
        </footer>
      </div>
    );
  }

  // NAVIGATION ITEMS
  const navItems = [
    { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: Activity },
    {
      id: 'appointments',
      ar: 'المواعيد والتقويم',
      en: 'Appointments',
      icon: Calendar,
    },
    {
      id: 'patients',
      ar: 'المرضى والحسابات',
      en: 'Patients & Billing',
      icon: Users,
    },
    {
      id: 'followups',
      ar: 'المتابعات',
      en: 'Follow-ups',
      icon: Bell,
      badge: dashboardStats.pendingFollowUps.length,
    },
    {
      id: 'subscription',
      ar: 'الاشتراك والباقات',
      en: 'Subscription',
      icon: CreditCard,
    },
    { id: 'settings', ar: 'إعدادات العيادة', en: 'Settings', icon: Settings },
    { id: 'admin', ar: 'إدارة المنصة & SQL', en: 'Admin & SQL', icon: Shield },
  ];

  const selectedPatient = selectedPatientId
    ? patientMap[selectedPatientId]
    : null;

  return (
    <div
      className="min-h-screen bg-slate-50 flex flex-col lg:flex-row"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#0f2942]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0f2942] text-white shrink-0 min-h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-xl">
            🦷
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base truncate">ClinicFlow Iraq</h1>
            <p className="text-xs text-teal-300 truncate">
              {currentClinic.name}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{lang === 'ar' ? item.ar : item.en}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      active
                        ? 'bg-white text-teal-700'
                        : 'bg-teal-500/30 text-teal-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
            <p className="text-slate-300 truncate">{currentClinic.ownerName}</p>
            <p className="text-teal-300 font-medium mt-0.5">
              {lang === 'ar'
                ? PLANS[currentClinic.plan]?.nameAr
                : PLANS[currentClinic.plan]?.nameEn}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('تسجيل الخروج', 'Sign Out')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0f2942]">
                {currentClinic.name}
              </h2>
              <p className="text-xs text-slate-500">
                {t('التوقيت المحلي: بغداد', 'Baghdad Time')} • {todayStr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openBookAppointment()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition shadow-sm"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{t('حجز موعد', 'Book Appointment')}</span>
            </button>
            <button
              onClick={openAddPatient}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-semibold transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t('إضافة مريض', 'Add Patient')}</span>
            </button>
            <button
              onClick={() => {
                const next = lang === 'ar' ? 'en' : 'ar';
                setLang(next);
                setStore((prev) => ({
                  ...prev,
                  clinics: prev.clinics.map((c) =>
                    c.id === currentClinic.id ? { ...c, language: next } : c
                  ),
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative w-72 max-w-full bg-[#0f2942] text-white flex flex-col z-10">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <span className="font-bold">ClinicFlow Iraq</span>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                        activeTab === item.id
                          ? 'bg-teal-500 text-white'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{lang === 'ar' ? item.ar : item.en}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-rose-300 hover:bg-rose-500/10 text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t('تسجيل الخروج', 'Sign Out')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              {/* Quick Actions Mobile + Desktop Bar */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={openAddPatient}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f2942] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#163a5c]"
                >
                  <UserPlus className="w-4 h-4 text-teal-300" />
                  {t('إضافة مريض جديد', 'Add Patient')}
                </button>
                <button
                  onClick={() => openBookAppointment()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-teal-700"
                >
                  <CalendarPlus className="w-4 h-4" />
                  {t('حجز موعد جديد', 'Book Appointment')}
                </button>
                <button
                  onClick={() => setActiveTab('appointments')}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-100"
                >
                  <Calendar className="w-4 h-4 text-teal-600" />
                  {t('عرض التقويم', 'View Calendar')}
                </button>
                <button
                  onClick={() => setActiveTab('patients')}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-100"
                >
                  <Users className="w-4 h-4 text-teal-600" />
                  {t('سجل المرضى والدفعات', 'Patients & Payments')}
                </button>
                <button
                  onClick={() => setActiveTab('followups')}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-100"
                >
                  <Bell className="w-4 h-4 text-amber-500" />
                  {t('المتابعات', 'Follow-ups')}
                </button>
              </div>

              {/* 6 Summary KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {[
                  {
                    label: t('مواعيد اليوم', "Today's Appointments"),
                    value: dashboardStats.todayApts.length,
                    cls: 'border-teal-200 bg-white text-[#0f2942]',
                  },
                  {
                    label: t('المواعيد القادمة', 'Upcoming Visits'),
                    value: dashboardStats.upcomingApts.length,
                    cls: 'border-sky-200 bg-white text-sky-800',
                  },
                  {
                    label: t('مواعيد مكتملة', 'Completed'),
                    value: dashboardStats.completedCount,
                    cls: 'border-emerald-200 bg-white text-emerald-700',
                  },
                  {
                    label: t('مواعيد ملغاة', 'Cancelled'),
                    value: dashboardStats.cancelledCount,
                    cls: 'border-slate-200 bg-white text-slate-600',
                  },
                  {
                    label: t('مواعيد فائتة', 'Missed'),
                    value: dashboardStats.missedCount,
                    cls: 'border-rose-200 bg-white text-rose-700',
                  },
                  {
                    label: t('بانتظار المتابعة', 'Need Follow-up'),
                    value: dashboardStats.pendingFollowUps.length,
                    cls: 'border-amber-200 bg-white text-amber-700',
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl border shadow-sm ${card.cls}`}
                  >
                    <p className="text-xs text-slate-500 font-medium">
                      {card.label}
                    </p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                  </div>
                ))}
              </div>

              {/* Today's Schedule + Follow-ups */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Today's Schedule */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-[#0f2942] text-base">
                        {t('جدول مواعيد اليوم', "Today's Schedule")}
                      </h3>
                      <p className="text-xs text-slate-500">{todayStr}</p>
                    </div>
                    <button
                      onClick={() => openBookAppointment({ date: todayStr })}
                      className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t('إضافة موعد اليوم', 'Add Today')}
                    </button>
                  </div>

                  {dashboardStats.todayApts.length === 0 ? (
                    <div className="py-10 text-center text-slate-400 text-sm">
                      {t(
                        'لا توجد مواعيد مسجلة لهذا اليوم',
                        'No appointments scheduled for today'
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardStats.todayApts.map((apt) => {
                        const pat = patientMap[apt.patientId];
                        const st = getStatusMeta(apt.status);
                        const pay = pat ? getPaymentMeta(pat) : null;
                        return (
                          <div
                            key={apt.id}
                            className="p-3.5 rounded-xl border border-slate-200 hover:border-teal-200 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-start gap-3">
                              <div className="px-3 py-2 rounded-xl bg-slate-100 text-[#0f2942] font-bold text-sm text-center min-w-[68px]">
                                {apt.time}
                                <div className="text-[10px] font-normal text-slate-500">
                                  {apt.duration} {t('د', 'm')}
                                </div>
                              </div>
                              <div>
                                <button
                                  onClick={() =>
                                    pat && setSelectedPatientId(pat.id)
                                  }
                                  className="font-bold text-sm text-[#0f2942] hover:text-teal-600 text-start"
                                >
                                  {pat
                                    ? pat.fullName
                                    : t('مريض محذوف', 'Unknown Patient')}
                                </button>
                                <p className="text-xs text-slate-600 mt-0.5">
                                  {apt.type}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                  <span
                                    className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${st.cls}`}
                                  >
                                    {st.label}
                                  </span>
                                  {pay && pay.key !== 'none' && (
                                    <span
                                      className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${pay.cls}`}
                                    >
                                      {pay.label}
                                      {pay.remaining > 0
                                        ? ` (${formatIQD(pay.remaining, lang)})`
                                        : ''}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center">
                              <select
                                value={apt.status}
                                onChange={(e) =>
                                  updateAppointmentStatus(
                                    apt.id,
                                    e.target.value
                                  )
                                }
                                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 text-slate-700"
                              >
                                <option value="scheduled">
                                  {t('مجدول', 'Scheduled')}
                                </option>
                                <option value="confirmed">
                                  {t('مؤكد', 'Confirmed')}
                                </option>
                                <option value="waiting">
                                  {t('في الانتظار', 'Waiting')}
                                </option>
                                <option value="completed">
                                  {t('مكتمل', 'Completed')}
                                </option>
                                <option value="missed">
                                  {t('فائت', 'Missed')}
                                </option>
                                <option value="cancelled">
                                  {t('ملغي', 'Cancelled')}
                                </option>
                              </select>
                              {pat && (
                                <button
                                  onClick={() =>
                                    openWhatsAppReminder(
                                      pat,
                                      apt,
                                      'appointment'
                                    )
                                  }
                                  title={t('تذكير واتساب', 'WhatsApp Reminder')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{t('واتساب', 'WhatsApp')}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Follow-up Reminders & Receivables */}
                <div className="space-y-6">
                  <div className="bg-[#0f2942] text-white rounded-2xl p-5 shadow-sm">
                    <p className="text-xs text-teal-300 font-medium">
                      {t(
                        'إجمالي المبالغ المتبقية بذمة المرضى',
                        'Total Outstanding Patient Balances'
                      )}
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {formatIQD(dashboardStats.totalReceivables, lang)}
                    </p>
                    <button
                      onClick={() => {
                        setPatientPayFilter('partial');
                        setActiveTab('patients');
                      }}
                      className="mt-3 text-xs text-teal-200 hover:text-white underline"
                    >
                      {t(
                        'عرض المرضى ذوي الدفعات المتبقية ←',
                        'View patients with remaining balances →'
                      )}
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-[#0f2942] text-sm">
                        {t('تذكيرات المتابعة', 'Follow-up Reminders')}
                      </h3>
                      <button
                        onClick={() => setActiveTab('followups')}
                        className="text-xs text-teal-600 font-semibold hover:underline"
                      >
                        {t('الكل', 'View All')}
                      </button>
                    </div>
                    {dashboardStats.pendingFollowUps.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">
                        {t('لا توجد متابعات معلقة', 'No pending follow-ups')}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {dashboardStats.pendingFollowUps
                          .slice(0, 4)
                          .map((fu) => {
                            const pat = patientMap[fu.patientId];
                            const isOverdue = fu.dueDate < todayStr;
                            return (
                              <div
                                key={fu.id}
                                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-[#0f2942]">
                                    {pat?.fullName}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-semibold ${
                                      isOverdue
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {fu.dueDate}
                                  </span>
                                </div>
                                <p className="text-slate-600 mt-1">{fu.note}</p>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Upcoming Appointments & Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <h3 className="font-bold text-[#0f2942] text-sm mb-3">
                    {t('المواعيد القادمة', 'Upcoming Appointments')}
                  </h3>
                  {dashboardStats.upcomingApts.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      {t(
                        'لا توجد مواعيد قادمة مسجلة',
                        'No upcoming appointments'
                      )}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {dashboardStats.upcomingApts.slice(0, 5).map((apt) => {
                        const pat = patientMap[apt.patientId];
                        return (
                          <div
                            key={apt.id}
                            className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 text-xs"
                          >
                            <div>
                              <p className="font-bold text-[#0f2942]">
                                {pat?.fullName}
                              </p>
                              <p className="text-slate-500">{apt.type}</p>
                            </div>
                            <div className="text-end">
                              <p className="font-semibold text-teal-700">
                                {apt.date}
                              </p>
                              <p className="text-slate-500">{apt.time}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <h3 className="font-bold text-[#0f2942] text-sm mb-3">
                    {t('أحدث نشاطات العيادة', 'Recent Clinic Activity')}
                  </h3>
                  {clinicActivities.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      {t('لا توجد نشاطات حديثة بعد', 'No recent activity')}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {clinicActivities.slice(0, 5).map((ac) => (
                        <div
                          key={ac.id}
                          className="flex items-start gap-2.5 text-xs p-2.5 rounded-xl bg-slate-50"
                        >
                          <div className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                          <p className="text-slate-700">
                            {lang === 'ar' ? ac.textAr : ac.textEn}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* 2. PATIENTS & PAYMENTS */}
          {activeTab === 'patients' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex-1 flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute top-3 right-3" />
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      placeholder={t(
                        'بحث باسم المريض أو رقم الهاتف...',
                        'Search patient by name or phone...'
                      )}
                      className="w-full pr-9 pl-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <select
                    value={patientPayFilter}
                    onChange={(e) => setPatientPayFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="all">
                      {t('كل حالات الدفع', 'All Payment Statuses')}
                    </option>
                    <option value="paid">
                      {t('مدفوع بالكامل', 'Paid in Full')}
                    </option>
                    <option value="partial">
                      {t('مدفوع جزئياً (متبقي)', 'Partially Paid')}
                    </option>
                    <option value="unpaid">{t('غير مدفوع', 'Unpaid')}</option>
                  </select>
                </div>

                <button
                  onClick={openAddPatient}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('إضافة مريض', 'Add Patient')}</span>
                </button>
              </div>

              {filteredPatients.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
                  {t(
                    'لا يوجد مرضى مطابقون للبحث',
                    'No matching patients found'
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPatients.map((p) => {
                    const pay = getPaymentMeta(p);
                    return (
                      <div
                        key={p.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-teal-300 transition flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <button
                              onClick={() => setSelectedPatientId(p.id)}
                              className="text-base font-bold text-[#0f2942] hover:text-teal-600 text-start"
                            >
                              {p.fullName}
                            </button>
                            <p
                              className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5"
                              dir="ltr"
                            >
                              <Phone className="w-3.5 h-3.5 text-teal-600" />
                              {p.phone}
                            </p>
                            {p.notes && (
                              <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                                {p.notes}
                              </p>
                            )}
                          </div>
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full border font-semibold shrink-0 ${pay.cls}`}
                          >
                            {pay.label}
                          </span>
                        </div>

                        {/* Payment Summary Strip */}
                        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                          <div>
                            <span className="text-slate-400 block">
                              {t('الكلي', 'Total')}
                            </span>
                            <span className="font-bold text-slate-700">
                              {formatIQD(pay.total, lang)}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">
                              {t('المدفوع', 'Paid')}
                            </span>
                            <span className="font-bold text-emerald-700">
                              {formatIQD(pay.paid, lang)}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">
                              {t('المتبقي', 'Remaining')}
                            </span>
                            <span
                              className={`font-bold ${
                                pay.remaining > 0
                                  ? 'text-rose-600'
                                  : 'text-slate-600'
                              }`}
                            >
                              {formatIQD(pay.remaining, lang)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setSelectedPatientId(p.id)}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                            >
                              {t('الملف والدفعات', 'Profile & Billing')}
                            </button>
                            <button
                              onClick={() =>
                                openBookAppointment({ patientId: p.id })
                              }
                              className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-semibold"
                            >
                              {t('+ موعد', '+ Appointment')}
                            </button>
                            {pay.remaining > 0 && (
                              <button
                                onClick={() =>
                                  openWhatsAppReminder(p, null, 'payment')
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                {t('تذكير رصيد', 'Balance WA')}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditPatient(p)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(p)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. APPOINTMENTS & CALENDAR */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              {/* Calendar Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => stepCalendarDate(isRTL ? 1 : -1)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <input
                      type="date"
                      value={calendarDate}
                      onChange={(e) =>
                        e.target.value && setCalendarDate(e.target.value)
                      }
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0f2942]"
                    />
                    <button
                      onClick={() => stepCalendarDate(isRTL ? -1 : 1)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCalendarDate(todayStr)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      {t('اليوم', 'Today')}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1">
                      {[
                        { id: 'daily', ar: 'يومي', en: 'Daily' },
                        { id: 'weekly', ar: 'أسبوعي', en: 'Weekly' },
                        { id: 'monthly', ar: 'شهري', en: 'Monthly' },
                      ].map((v) => (
                        <button
                          key={v.id}
                          onClick={() => setCalendarView(v.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            calendarView === v.id
                              ? 'bg-white text-[#0f2942] shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          {lang === 'ar' ? v.ar : v.en}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() =>
                        openBookAppointment({ date: calendarDate })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('موعد جديد', 'New')}</span>
                    </button>
                  </div>
                </div>

                {/* Daily View */}
                {calendarView === 'daily' && (
                  <div className="space-y-2.5">
                    {clinicAppointments
                      .filter((a) => a.date === calendarDate)
                      .sort((a, b) => a.time.localeCompare(b.time)).length ===
                    0 ? (
                      <div className="py-10 text-center">
                        <p className="text-sm text-slate-400 mb-3">
                          {t(
                            'لا توجد مواعيد في هذا التاريخ',
                            'No appointments on this date'
                          )}
                        </p>
                        <button
                          onClick={() =>
                            openBookAppointment({ date: calendarDate })
                          }
                          className="px-4 py-2 rounded-xl bg-teal-50 text-teal-700 text-xs font-semibold hover:bg-teal-100"
                        >
                          {t(
                            '+ اضغط لحجز موعد في هذا اليوم',
                            '+ Click to book on this date'
                          )}
                        </button>
                      </div>
                    ) : (
                      clinicAppointments
                        .filter((a) => a.date === calendarDate)
                        .sort((a, b) => a.time.localeCompare(b.time))
                        .map((apt) => {
                          const pat = patientMap[apt.patientId];
                          const st = getStatusMeta(apt.status);
                          return (
                            <div
                              key={apt.id}
                              className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3">
                                <span className="px-3 py-1.5 rounded-lg bg-[#0f2942] text-white text-xs font-bold">
                                  {apt.time}
                                </span>
                                <div>
                                  <p className="font-bold text-sm text-[#0f2942]">
                                    {pat?.fullName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {apt.type} • {apt.duration}{' '}
                                    {t('دقيقة', 'mins')}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${st.cls}`}
                                >
                                  {st.label}
                                </span>
                                {pat && (
                                  <button
                                    onClick={() =>
                                      openWhatsAppReminder(
                                        pat,
                                        apt,
                                        'appointment'
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    {t('واتساب', 'WhatsApp')}
                                  </button>
                                )}
                                <button
                                  onClick={() => openBookAppointment(apt)}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  {t('تعديل', 'Edit')}
                                </button>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                )}

                {/* Weekly View */}
                {calendarView === 'weekly' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                    {weekDates.map((dStr) => {
                      const dayApts = clinicAppointments
                        .filter((a) => a.date === dStr)
                        .sort((a, b) => a.time.localeCompare(b.time));
                      const isToday = dStr === todayStr;
                      return (
                        <div
                          key={dStr}
                          className={`p-3 rounded-xl border min-h-[150px] flex flex-col justify-between ${
                            isToday
                              ? 'border-teal-400 bg-teal-50/30'
                              : 'border-slate-200 bg-slate-50/50'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-[#0f2942]">
                                {dStr.slice(5)}
                              </span>
                              <button
                                onClick={() =>
                                  openBookAppointment({ date: dStr })
                                }
                                className="text-teal-600 hover:bg-teal-100 p-1 rounded"
                                title={t('حجز موعد', 'Book')}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="space-y-1.5">
                              {dayApts.map((a) => (
                                <button
                                  key={a.id}
                                  onClick={() => openBookAppointment(a)}
                                  className="w-full text-start p-1.5 rounded-lg bg-white border border-slate-200 text-[11px] hover:border-teal-400"
                                >
                                  <div className="font-bold text-[#0f2942]">
                                    {a.time}
                                  </div>
                                  <div className="truncate text-slate-600">
                                    {patientMap[a.patientId]?.fullName}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Monthly View */}
                {calendarView === 'monthly' && (
                  <div className="grid grid-cols-7 gap-1.5 text-xs">
                    {[
                      t('سبت', 'Sat'),
                      t('أحد', 'Sun'),
                      t('إثنين', 'Mon'),
                      t('ثلاثاء', 'Tue'),
                      t('أربعاء', 'Wed'),
                      t('خميس', 'Thu'),
                      t('جمعة', 'Fri'),
                    ].map((d, i) => (
                      <div
                        key={i}
                        className="text-center font-bold text-slate-500 py-1.5"
                      >
                        {d}
                      </div>
                    ))}
                    {monthCells.map((cellDate, idx) => {
                      if (!cellDate)
                        return (
                          <div
                            key={idx}
                            className="h-20 bg-slate-50/40 rounded-lg"
                          />
                        );
                      const count = clinicAppointments.filter(
                        (a) => a.date === cellDate && a.status !== 'cancelled'
                      ).length;
                      const isToday = cellDate === todayStr;
                      return (
                        <button
                          key={cellDate}
                          onClick={() => {
                            setCalendarDate(cellDate);
                            openBookAppointment({ date: cellDate });
                          }}
                          className={`h-20 p-2 rounded-xl border text-start flex flex-col justify-between hover:border-teal-400 transition ${
                            isToday
                              ? 'border-teal-500 bg-teal-50/40'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <span className="font-bold text-[#0f2942]">
                            {Number(cellDate.slice(8))}
                          </span>
                          {count > 0 && (
                            <span className="inline-block px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[10px] font-semibold">
                              {count} {t('موعد', 'apts')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* All Appointments List & Filters */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 justify-between">
                  <h3 className="font-bold text-[#0f2942] text-base">
                    {t('سجل جميع المواعيد', 'All Appointments')}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={aptSearch}
                      onChange={(e) => setAptSearch(e.target.value)}
                      placeholder={t(
                        'بحث بالمريض أو الإجراء...',
                        'Search patient or type...'
                      )}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="date"
                      value={aptDateFilter}
                      onChange={(e) => setAptDateFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                    />
                    <select
                      value={aptStatusFilter}
                      onChange={(e) => setAptStatusFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="all">
                        {t('كل الحالات', 'All Statuses')}
                      </option>
                      <option value="scheduled">
                        {t('مجدول', 'Scheduled')}
                      </option>
                      <option value="confirmed">
                        {t('مؤكد', 'Confirmed')}
                      </option>
                      <option value="waiting">
                        {t('في الانتظار', 'Waiting')}
                      </option>
                      <option value="completed">
                        {t('مكتمل', 'Completed')}
                      </option>
                      <option value="missed">{t('فائت', 'Missed')}</option>
                      <option value="cancelled">
                        {t('ملغي', 'Cancelled')}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {filteredAppointments.map((apt) => {
                    const pat = patientMap[apt.patientId];
                    const st = getStatusMeta(apt.status);
                    return (
                      <div
                        key={apt.id}
                        className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#0f2942]">
                              {pat?.fullName}
                            </span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${st.cls}`}
                            >
                              {st.label}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {apt.date} • {apt.time} ({apt.duration}{' '}
                            {t('د', 'm')}) — {apt.type}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={apt.status}
                            onChange={(e) =>
                              updateAppointmentStatus(apt.id, e.target.value)
                            }
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50"
                          >
                            <option value="scheduled">
                              {t('مجدول', 'Scheduled')}
                            </option>
                            <option value="confirmed">
                              {t('مؤكد', 'Confirmed')}
                            </option>
                            <option value="waiting">
                              {t('في الانتظار', 'Waiting')}
                            </option>
                            <option value="completed">
                              {t('مكتمل', 'Completed')}
                            </option>
                            <option value="missed">
                              {t('فائت', 'Missed')}
                            </option>
                            <option value="cancelled">
                              {t('ملغي', 'Cancelled')}
                            </option>
                          </select>
                          {pat && (
                            <button
                              onClick={() =>
                                openWhatsAppReminder(pat, apt, 'appointment')
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              {t('واتساب', 'WhatsApp')}
                            </button>
                          )}
                          <button
                            onClick={() => openBookAppointment(apt)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs hover:bg-slate-50"
                          >
                            {t('جدولة / تعديل', 'Reschedule')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 4. FOLLOW-UPS */}
          {activeTab === 'followups' && (
            <div className="space-y-5">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', ar: 'الكل', en: 'All' },
                    { id: 'overdue', ar: 'متأخرة', en: 'Overdue' },
                    { id: 'today', ar: 'اليوم', en: 'Today' },
                    { id: 'upcoming', ar: 'قادمة', en: 'Upcoming' },
                    { id: 'completed', ar: 'مكتملة', en: 'Completed' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFollowUpFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                        followUpFilter === tab.id
                          ? 'bg-[#0f2942] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {lang === 'ar' ? tab.ar : tab.en}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setFollowUpForm({
                      patientId: clinicPatients[0]?.id || '',
                      dueDate: todayStr,
                      note: '',
                    });
                    setFollowUpModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('إضافة متابعة جديدة', 'Add Follow-up')}</span>
                </button>
              </div>

              <div className="space-y-3">
                {clinicFollowUps
                  .filter((f) => {
                    if (followUpFilter === 'completed') return f.completed;
                    if (followUpFilter === 'overdue')
                      return !f.completed && f.dueDate < todayStr;
                    if (followUpFilter === 'today')
                      return !f.completed && f.dueDate === todayStr;
                    if (followUpFilter === 'upcoming')
                      return !f.completed && f.dueDate > todayStr;
                    return true;
                  })
                  .map((fu) => {
                    const pat = patientMap[fu.patientId];
                    const isOverdue = !fu.completed && fu.dueDate < todayStr;
                    const isToday = !fu.completed && fu.dueDate === todayStr;
                    return (
                      <div
                        key={fu.id}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#0f2942]">
                              {pat?.fullName}
                            </span>
                            <span
                              className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                                fu.completed
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : isOverdue
                                  ? 'bg-rose-100 text-rose-700'
                                  : isToday
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {fu.completed
                                ? t('تمت المتابعة', 'Completed')
                                : isOverdue
                                ? t('متأخرة • ', 'Overdue • ') + fu.dueDate
                                : fu.dueDate}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            {fu.note}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => toggleFollowUpComplete(fu.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {fu.completed
                              ? t('إعادة فتح', 'Reopen')
                              : t('تحديد كمكتمل ✓', 'Mark Completed ✓')}
                          </button>
                          <button
                            onClick={() =>
                              openBookAppointment({
                                patientId: fu.patientId,
                                date:
                                  fu.dueDate >= todayStr
                                    ? fu.dueDate
                                    : todayStr,
                                type: fu.note,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                          >
                            {t('حجز موعد من المتابعة', 'Create Appointment')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* 5. SUBSCRIPTION PLANS */}
          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <div className="bg-[#0f2942] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-2">
                    {currentClinic.subscriptionStatus === 'trial'
                      ? t('فترة تجريبية مجانية فعالة', 'Active Free Trial')
                      : t('اشتراك فعال', 'Active Subscription')}
                  </span>
                  <h3 className="text-xl font-bold">
                    {lang === 'ar'
                      ? PLANS[currentClinic.plan]?.nameAr
                      : PLANS[currentClinic.plan]?.nameEn}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {t('تاريخ البدء:', 'Start Date:')}{' '}
                    {currentClinic.subscriptionStart} •{' '}
                    {t('تاريخ الانتهاء:', 'Expires:')}{' '}
                    {currentClinic.subscriptionEnd}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-2xl font-bold text-teal-300">
                    {formatIQD(PLANS[currentClinic.plan]?.price || 15000, lang)}
                  </p>
                  <p className="text-xs text-slate-300">
                    {t('شهرياً', 'per month')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {Object.values(PLANS).map((plan) => {
                  const isCurrent = currentClinic.plan === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-sm ${
                        isCurrent
                          ? 'border-teal-500 ring-2 ring-teal-500/20'
                          : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <h4 className="font-bold text-lg text-[#0f2942]">
                          {lang === 'ar' ? plan.nameAr : plan.nameEn}
                        </h4>
                        <p className="text-2xl font-bold text-teal-600 mt-2">
                          {formatIQD(plan.price, lang)}
                          <span className="text-xs text-slate-400 font-normal">
                            {' '}
                            / {t('شهر', 'mo')}
                          </span>
                        </p>
                        <ul className="mt-4 space-y-2 text-xs text-slate-600">
                          {(lang === 'ar'
                            ? plan.featuresAr
                            : plan.featuresEn
                          ).map((feat, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <Check className="w-4 h-4 text-teal-600 shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6">
                        {isCurrent ? (
                          <div className="w-full py-2.5 rounded-xl bg-teal-50 text-teal-700 text-center text-xs font-bold">
                            {t('الباقة الحالية لعيادتك', 'Your Current Plan')}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-500 text-center bg-slate-50 p-2.5 rounded-xl">
                            {t(
                              'يتم تفعيل وترقية الباقات عبر التواصل مع إدارة المنصة (زين كاش / كي كارد)',
                              'Plan upgrades are activated by Platform Admin (ZainCash / Qi Card ready)'
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. CLINIC SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-3xl space-y-5">
              <h3 className="font-bold text-lg text-[#0f2942]">
                {t(
                  'إعدادات العيادة وقوالب الرسائل',
                  'Clinic Settings & Reminder Templates'
                )}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم العيادة', 'Clinic Name')}
                  </label>
                  <input
                    type="text"
                    value={currentClinic.name}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id
                            ? { ...c, name: e.target.value }
                            : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('رقم هاتف العيادة', 'Clinic Phone')}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={currentClinic.phone}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id
                            ? { ...c, phone: e.target.value }
                            : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('عنوان العيادة', 'Clinic Address')}
                  </label>
                  <input
                    type="text"
                    value={currentClinic.address || ''}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id
                            ? { ...c, address: e.target.value }
                            : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t(
                      'المدة الافتراضية للموعد (دقيقة)',
                      'Default Appointment Duration (mins)'
                    )}
                  </label>
                  <select
                    value={currentClinic.defaultDuration || 30}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id
                            ? { ...c, defaultDuration: Number(e.target.value) }
                            : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t(
                    'قالب رسالة تذكير واتساب (العربية) — المتغيرات: {patientName}, {clinicName}, {date}, {time}',
                    'Arabic WhatsApp Template — Variables: {patientName}, {clinicName}, {date}, {time}'
                  )}
                </label>
                <textarea
                  rows={5}
                  dir="rtl"
                  value={currentClinic.templateAr || DEFAULT_TEMPLATE_AR}
                  onChange={(e) =>
                    setStore((prev) => ({
                      ...prev,
                      clinics: prev.clinics.map((c) =>
                        c.id === currentClinic.id
                          ? { ...c, templateAr: e.target.value }
                          : c
                      ),
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t(
                    'قالب رسالة تذكير واتساب (English)',
                    'English WhatsApp Template'
                  )}
                </label>
                <textarea
                  rows={5}
                  dir="ltr"
                  value={currentClinic.templateEn || DEFAULT_TEMPLATE_EN}
                  onChange={(e) =>
                    setStore((prev) => ({
                      ...prev,
                      clinics: prev.clinics.map((c) =>
                        c.id === currentClinic.id
                          ? { ...c, templateEn: e.target.value }
                          : c
                      ),
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <button
                onClick={() =>
                  notify(
                    'تم حفظ إعدادات العيادة بنجاح',
                    'Clinic settings saved'
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-[#0f2942] text-white text-sm font-semibold hover:bg-[#163a5c]"
              >
                {t('حفظ الإعدادات', 'Save Settings')}
              </button>
            </div>
          )}

          {/* 7. PLATFORM ADMIN & SUPABASE SQL */}
          {activeTab === 'admin' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <h3 className="font-bold text-base text-[#0f2942] mb-1">
                  {t(
                    'لوحة إدارة المنصة والاشتراكات',
                    'Platform Administrator — Registered Clinics'
                  )}
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  {t(
                    'إدارة العيادات المسجلة وتفعيل الاشتراكات الشهرية بالدينار العراقي',
                    'Manage registered Iraqi clinics, plans, and trial periods'
                  )}
                </p>

                <div className="space-y-3">
                  {store.clinics.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#0f2942]">
                          {c.name}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            ({c.city})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.ownerName} • {c.email} • {t('ينتهي:', 'Expires:')}{' '}
                          {c.subscriptionEnd}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={c.plan}
                          onChange={(e) =>
                            setStore((prev) => ({
                              ...prev,
                              clinics: prev.clinics.map((x) =>
                                x.id === c.id
                                  ? { ...x, plan: e.target.value }
                                  : x
                              ),
                            }))
                          }
                          className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        >
                          <option value="starter">Starter (10,000 IQD)</option>
                          <option value="professional">
                            Professional (15,000 IQD)
                          </option>
                          <option value="clinic_plus">
                            Clinic Plus (25,000 IQD)
                          </option>
                        </select>
                        <button
                          onClick={() => {
                            setStore((prev) => ({
                              ...prev,
                              clinics: prev.clinics.map((x) =>
                                x.id === c.id
                                  ? {
                                      ...x,
                                      subscriptionStatus: 'active',
                                      subscriptionEnd: addDaysStr(todayStr, 30),
                                    }
                                  : x
                              ),
                            }));
                            notify(
                              'تم تفعيل اشتراك العيادة لمدة 30 يوماً',
                              'Activated 30-day subscription'
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          {t('تفعيل 30 يوم', 'Activate 30d')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-sm text-[#0f2942] flex items-center gap-2">
                      <Database className="w-4 h-4 text-teal-600" />
                      <span>Supabase PostgreSQL + RLS Migration SQL</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t(
                        'جاهز للنسخ واللصق في Supabase SQL Editor لعزل بيانات كل عيادة بالكامل',
                        'Ready to run in Supabase SQL Editor for production server-side RLS isolation'
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
                      notify(
                        'تم نسخ كود قاعدة البيانات SQL',
                        'SQL Schema copied to clipboard'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t('نسخ SQL', 'Copy SQL')}
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="p-4 rounded-xl bg-slate-900 text-teal-300 text-xs overflow-x-auto max-h-72"
                >
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD / EDIT PATIENT (WITH IQD PAYMENT TRACKING) */}
      {patientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0f2942]">
                {patientModal.mode === 'add'
                  ? t('إضافة مريض جديد', 'Add New Patient')
                  : t(
                      'تعديل بيانات وحساب المريض',
                      'Edit Patient & Payment Status'
                    )}
              </h3>
              <button
                onClick={() => setPatientModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePatient} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم المريض الكامل *', 'Full Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={patientModal.data.fullName}
                    onChange={(e) =>
                      setPatientModal({
                        ...patientModal,
                        data: {
                          ...patientModal.data,
                          fullName: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('رقم الهاتف (واتساب) *', 'Phone Number (WhatsApp) *')}
                  </label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    placeholder="0770..."
                    value={patientModal.data.phone}
                    onChange={(e) =>
                      setPatientModal({
                        ...patientModal,
                        data: { ...patientModal.data, phone: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Payment & Treatment Financial Box */}
              <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0f2942]">
                    {t(
                      'الحالة المالية للعلاج (د.ع)',
                      'Patient Payment & Treatment Balance (IQD)'
                    )}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${
                      getPaymentMeta(patientModal.data).cls
                    }`}
                  >
                    {getPaymentMeta(patientModal.data).label}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      {t(
                        'المبلغ الكلي المطلوب (د.ع)',
                        'Total Amount Going to Pay (IQD)'
                      )}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      placeholder="150000"
                      value={patientModal.data.totalAmount}
                      onChange={(e) =>
                        setPatientModal({
                          ...patientModal,
                          data: {
                            ...patientModal.data,
                            totalAmount: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      {t(
                        'المبلغ المدفوع حتى الآن (د.ع)',
                        'Amount Paid So Far (IQD)'
                      )}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      placeholder="50000"
                      value={patientModal.data.paidAmount}
                      onChange={(e) =>
                        setPatientModal({
                          ...patientModal,
                          data: {
                            ...patientModal.data,
                            paidAmount: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
                <div className="text-xs font-semibold text-slate-700 flex items-center justify-between pt-1">
                  <span>
                    {t('المبلغ المتبقي للدفع:', 'Remaining Balance to Pay:')}
                  </span>
                  <span className="text-sm font-bold text-rose-600">
                    {formatIQD(
                      Math.max(
                        0,
                        (Number(
                          normalizeDigits(patientModal.data.totalAmount)
                        ) || 0) -
                          (Number(
                            normalizeDigits(patientModal.data.paidAmount)
                          ) || 0)
                      ),
                      lang
                    )}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('تاريخ الميلاد (اختياري)', 'Date of Birth (Optional)')}
                  </label>
                  <input
                    type="date"
                    value={patientModal.data.dob || ''}
                    onChange={(e) =>
                      setPatientModal({
                        ...patientModal,
                        data: { ...patientModal.data, dob: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('الجنس (اختياري)', 'Gender (Optional)')}
                  </label>
                  <select
                    value={patientModal.data.gender || ''}
                    onChange={(e) =>
                      setPatientModal({
                        ...patientModal,
                        data: { ...patientModal.data, gender: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">{t('غير محدد', 'Unspecified')}</option>
                    <option value="female">{t('أنثى', 'Female')}</option>
                    <option value="male">{t('ذكر', 'Male')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('ملاحظات إدارية عامة', 'Administrative Notes')}
                </label>
                <textarea
                  rows={2}
                  value={patientModal.data.notes || ''}
                  onChange={(e) =>
                    setPatientModal({
                      ...patientModal,
                      data: { ...patientModal.data, notes: e.target.value },
                    })
                  }
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPatientModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0f2942] text-white text-sm font-semibold hover:bg-[#163a5c]"
                >
                  {t('حفظ بيانات المريض', 'Save Patient')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PATIENT PROFILE & QUICK PAYMENT INSTALLMENT */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#0f2942]">
                  {selectedPatient.fullName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                  {selectedPatient.phone} • {t('تاريخ التسجيل:', 'Registered:')}{' '}
                  {selectedPatient.registrationDate}
                </p>
              </div>
              <button
                onClick={() => setSelectedPatientId(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Financial Card */}
            {(() => {
              const pay = getPaymentMeta(selectedPatient);
              return (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#0f2942]">
                      {t(
                        'ملخص الدفعات والحساب المالي',
                        'Payment & Balance Summary'
                      )}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${pay.cls}`}
                    >
                      {pay.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="p-3 rounded-xl bg-white border border-slate-200">
                      <span className="text-xs text-slate-400 block">
                        {t('المبلغ الكلي', 'Total Amount')}
                      </span>
                      <span className="font-bold text-[#0f2942]">
                        {formatIQD(pay.total, lang)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200">
                      <span className="text-xs text-slate-400 block">
                        {t('المدفوع', 'Amount Paid')}
                      </span>
                      <span className="font-bold text-emerald-700">
                        {formatIQD(pay.paid, lang)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200">
                      <span className="text-xs text-slate-400 block">
                        {t('المتبقي', 'Remaining')}
                      </span>
                      <span className="font-bold text-rose-600">
                        {formatIQD(pay.remaining, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={paymentAddAmount}
                      onChange={(e) => setPaymentAddAmount(e.target.value)}
                      placeholder={t(
                        'أدخل مبلغ دفعة جديدة (د.ع)...',
                        'New payment amount (IQD)...'
                      )}
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRecordInstallment(selectedPatient)}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                    >
                      {t('+ تسجيل دفعة', '+ Record Payment')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const p = selectedPatient;
                        setSelectedPatientId(null);
                        openEditPatient(p);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700"
                    >
                      {t('تعديل الكلي', 'Edit Total')}
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Patient Appointments History */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-sm text-[#0f2942]">
                  {t('سجل مواعيد المريض', 'Patient Appointment History')}
                </h4>
                <button
                  onClick={() => {
                    const pid = selectedPatient.id;
                    setSelectedPatientId(null);
                    openBookAppointment({ patientId: pid });
                  }}
                  className="text-xs text-teal-600 font-semibold hover:underline"
                >
                  {t('+ حجز موعد جديد', '+ Book New Appointment')}
                </button>
              </div>
              <div className="space-y-2">
                {clinicAppointments.filter(
                  (a) => a.patientId === selectedPatient.id
                ).length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    {t('لا توجد مواعيد مسجلة', 'No appointments yet')}
                  </p>
                ) : (
                  clinicAppointments
                    .filter((a) => a.patientId === selectedPatient.id)
                    .sort((a, b) =>
                      (b.date + b.time).localeCompare(a.date + a.time)
                    )
                    .map((a) => (
                      <div
                        key={a.id}
                        className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#0f2942]">
                            {a.date} • {a.time}
                          </span>
                          <span className="text-slate-500 mx-2">
                            — {a.type}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full border ${
                            getStatusMeta(a.status).cls
                          }`}
                        >
                          {getStatusMeta(a.status).label}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BOOK / EDIT APPOINTMENT */}
      {appointmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0f2942]">
                {appointmentModal.mode === 'add'
                  ? t('حجز موعد جديد', 'Book New Appointment')
                  : t('تعديل الموعد', 'Edit Appointment')}
              </h3>
              <button
                onClick={() => setAppointmentModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {appointmentModal.overlapError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{appointmentModal.overlapError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAppointment} className="space-y-3.5">
              {appointmentModal.mode === 'add' && (
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    {t('المريض *', 'Patient *')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setQuickNewPatient(!quickNewPatient)}
                    className="text-xs text-teal-600 font-semibold hover:underline"
                  >
                    {quickNewPatient
                      ? t(
                          'اختيار من المرضى المسجلين',
                          'Select existing patient'
                        )
                      : t('+ مريض جديد سريع', '+ Quick New Patient')}
                  </button>
                </div>
              )}

              {quickNewPatient ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder={t(
                        'اسم المريض الكامل *',
                        'Patient Full Name *'
                      )}
                      value={quickPatientData.fullName}
                      onChange={(e) =>
                        setQuickPatientData({
                          ...quickPatientData,
                          fullName: e.target.value,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <input
                      type="tel"
                      dir="ltr"
                      placeholder={t('رقم الهاتف 0770... *', 'Phone 0770... *')}
                      value={quickPatientData.phone}
                      onChange={(e) =>
                        setQuickPatientData({
                          ...quickPatientData,
                          phone: e.target.value,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t('المبلغ الكلي (د.ع)', 'Total IQD')}
                      value={quickPatientData.totalAmount}
                      onChange={(e) =>
                        setQuickPatientData({
                          ...quickPatientData,
                          totalAmount: e.target.value,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t('المدفوع (د.ع)', 'Paid IQD')}
                      value={quickPatientData.paidAmount}
                      onChange={(e) =>
                        setQuickPatientData({
                          ...quickPatientData,
                          paidAmount: e.target.value,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>
              ) : (
                <select
                  value={appointmentModal.data.patientId}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      overlapError: '',
                      data: {
                        ...appointmentModal.data,
                        patientId: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="">
                    {t('-- اختر المريض --', '-- Select Patient --')}
                  </option>
                  {clinicPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.phone})
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('التاريخ *', 'Date *')}
                  </label>
                  <input
                    type="date"
                    required
                    value={appointmentModal.data.date}
                    onChange={(e) =>
                      setAppointmentModal({
                        ...appointmentModal,
                        overlapError: '',
                        data: {
                          ...appointmentModal.data,
                          date: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('الوقت *', 'Time *')}
                  </label>
                  <input
                    type="time"
                    required
                    value={appointmentModal.data.time}
                    onChange={(e) =>
                      setAppointmentModal({
                        ...appointmentModal,
                        overlapError: '',
                        data: {
                          ...appointmentModal.data,
                          time: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('المدة (دقيقة)', 'Duration')}
                  </label>
                  <select
                    value={appointmentModal.data.duration}
                    onChange={(e) =>
                      setAppointmentModal({
                        ...appointmentModal,
                        overlapError: '',
                        data: {
                          ...appointmentModal.data,
                          duration: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value={15}>15 {t('دقيقة', 'm')}</option>
                    <option value={30}>30 {t('دقيقة', 'm')}</option>
                    <option value={45}>45 {t('دقيقة', 'm')}</option>
                    <option value={60}>60 {t('دقيقة', 'm')}</option>
                    <option value={90}>90 {t('دقيقة', 'm')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('نوع الموعد / الإجراء *', 'Appointment Type *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t(
                      'فحص، حشوة، تنظيف، سحب عصب...',
                      'Checkup, Filling, Scaling...'
                    )}
                    value={appointmentModal.data.type}
                    onChange={(e) =>
                      setAppointmentModal({
                        ...appointmentModal,
                        data: {
                          ...appointmentModal.data,
                          type: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('حالة الموعد', 'Status')}
                  </label>
                  <select
                    value={appointmentModal.data.status}
                    onChange={(e) =>
                      setAppointmentModal({
                        ...appointmentModal,
                        data: {
                          ...appointmentModal.data,
                          status: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="scheduled">{t('مجدول', 'Scheduled')}</option>
                    <option value="confirmed">{t('مؤكد', 'Confirmed')}</option>
                    <option value="waiting">
                      {t('في الانتظار', 'Waiting')}
                    </option>
                    <option value="completed">{t('مكتمل', 'Completed')}</option>
                    <option value="cancelled">{t('ملغي', 'Cancelled')}</option>
                    <option value="missed">{t('فائت', 'Missed')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('ملاحظات اختيارية', 'Optional Notes')}
                </label>
                <input
                  type="text"
                  value={appointmentModal.data.notes}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, notes: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAppointmentModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                >
                  {t('حفظ الموعد', 'Save Appointment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD FOLLOW-UP */}
      {followUpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#0f2942]">
                {t('إضافة تذكير متابعة مريض', 'Add Patient Follow-up')}
              </h3>
              <button
                onClick={() => setFollowUpModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddFollowUp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('المريض *', 'Patient *')}
                </label>
                <select
                  required
                  value={followUpForm.patientId}
                  onChange={(e) =>
                    setFollowUpForm({
                      ...followUpForm,
                      patientId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="">
                    {t('-- اختر المريض --', '-- Select Patient --')}
                  </option>
                  {clinicPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('تاريخ المتابعة *', 'Follow-up Date *')}
                </label>
                <input
                  type="date"
                  required
                  value={followUpForm.dueDate}
                  onChange={(e) =>
                    setFollowUpForm({
                      ...followUpForm,
                      dueDate: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('ملاحظة المتابعة *', 'Short Administrative Note *')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={followUpForm.note}
                  onChange={(e) =>
                    setFollowUpForm({ ...followUpForm, note: e.target.value })
                  }
                  placeholder={t(
                    'مثال: الاتصال لتحديد موعد الجلسة الثانية',
                    'e.g. Call to schedule second session'
                  )}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFollowUpModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0f2942] text-white text-sm font-semibold"
                >
                  {t('حفظ المتابعة', 'Save Follow-up')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: WHATSAPP CLICK-TO-CHAT REMINDER (NATIVE ANCHOR LINKS) */}
      {whatsAppModal &&
        (() => {
          const formattedPhone = formatIraqiPhoneForWhatsApp(
            whatsAppModal.phone
          );
          const encodedMsg = encodeURIComponent(whatsAppModal.message);
          const waMeUrl = `https://wa.me/${formattedPhone}?text=${encodedMsg}`;
          const waWebUrl = `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodedMsg}`;
          const waAppProtocol = `whatsapp://send?phone=${formattedPhone}&text=${encodedMsg}`;
          const isSyntheticDemoPhone = /0001001|0002002|0003003|0004004/.test(
            whatsAppModal.phone
          );

          return (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-[#0f2942]">
                        {t(
                          'إرسال تذكير واتساب للمريض',
                          'Send WhatsApp Reminder'
                        )}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {t(
                          'يتم تأكيد الإرسال يدوياً من قبل موظف الاستقبال عبر واتساب',
                          'Receptionist confirms sending inside WhatsApp'
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setWhatsAppModal(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mode Switcher: Appointment vs Balance */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setWhatsAppModal((prev) => ({
                        ...prev,
                        mode: 'appointment',
                        message: buildWhatsAppText(
                          prev.patient,
                          prev.appointment,
                          'appointment'
                        ),
                      }))
                    }
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border ${
                      whatsAppModal.mode === 'appointment'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {t('رسالة تذكير بالموعد', 'Appointment Reminder')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWhatsAppModal((prev) => ({
                        ...prev,
                        mode: 'payment',
                        message: buildWhatsAppText(
                          prev.patient,
                          prev.appointment,
                          'payment'
                        ),
                      }))
                    }
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border ${
                      whatsAppModal.mode === 'payment'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {t('تذكير بالرصيد المالي (د.ع)', 'Payment Balance Summary')}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t(
                      'رقم واتساب المريض (مع مفتاح العراق +964 تلقائياً)',
                      'Patient WhatsApp Number (Auto +964)'
                    )}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="tel"
                      dir="ltr"
                      value={whatsAppModal.phone}
                      onChange={(e) =>
                        setWhatsAppModal({
                          ...whatsAppModal,
                          phone: e.target.value,
                        })
                      }
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <span
                      className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-mono text-slate-700"
                      dir="ltr"
                    >
                      +{formattedPhone || '964...'}
                    </span>
                  </div>
                  {isSyntheticDemoPhone && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1.5">
                      {t(
                        'ملاحظة: هذا رقم تجريبي افتراضي. اكتب رقم هاتف حقيقي أعلاه لتجربة فتح المحادثة الفعلية في واتساب.',
                        'Note: This is a synthetic demo phone number. Enter a real WhatsApp number above to test live chat delivery.'
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t(
                      'نص الرسالة (يمكنك التعديل قبل الإرسال)',
                      'Message Preview (Editable)'
                    )}
                  </label>
                  <textarea
                    rows={7}
                    value={whatsAppModal.message}
                    onChange={(e) =>
                      setWhatsAppModal({
                        ...whatsAppModal,
                        message: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={waMeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>
                      {t('إرسال عبر واتساب الآن', 'Send via WhatsApp Now')}
                    </span>
                  </a>

                  <a
                    href={waAppProtocol}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-bold transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {t('فتح تطبيق واتساب مباشرة', 'Launch WhatsApp App')}
                    </span>
                  </a>

                  <a
                    href={waWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition"
                  >
                    <span>
                      {t('فتح عبر واتساب ويب (للحاسوب)', 'Open WhatsApp Web')}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(whatsAppModal.message);
                      setCopiedText(true);
                      notify('تم نسخ نص الرسالة', 'Message copied');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    {copiedText ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>
                      {copiedText
                        ? t('تم النسخ!', 'Copied!')
                        : t('نسخ نص الرسالة', 'Copy Message')}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* MODAL: DELETE CONFIRMATION */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-[#0f2942]">
              {t('تأكيد حذف سجل المريض', 'Confirm Patient Deletion')}
            </h3>
            <p className="text-xs text-slate-600">
              {t(
                `هل أنت متأكد من حذف ملف (${deleteConfirm.fullName}) وجميع مواعيده المرتبطة؟ لا يمكن التراجع عن هذا الإجراء.`,
                `Are you sure you want to delete (${deleteConfirm.fullName}) and all associated appointments?`
              )}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                onClick={() => handleDeletePatient(deleteConfirm.id)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                {t('تأكيد الحذف', 'Delete Permanently')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
