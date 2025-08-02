export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerType = 'Farz' | 'Sunnah' | 'Witr' | 'Nafl';

export type Language = 'en' | 'ar' | 'ur';

export interface QazaPrayer {
  id: string;
  userId: string;
  prayerName: PrayerName;
  type: PrayerType;
  dateMissed: string;
  completed: boolean;
  dateCompleted?: string;
  createdAt: Date;
}

export interface Hadith {
  id: string;
  text: string;
  reference: string;
  language: Language;
  date: string;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  language: Language;
  createdAt: Date;
}

export interface PrayerStats {
  totalQaza: number;
  completed: number;
  completionRate: number;
  prayerBreakdown: Record<PrayerName, {
    total: number;
    completed: number;
  }>;
}

export interface FilterOptions {
  prayerName?: PrayerName;
  dateRange?: {
    start: string;
    end: string;
  };
  completed?: boolean;
}

export interface NavigationParams {
  Home: undefined;
  LogQaza: undefined;
  History: undefined;
  Hadith: undefined;
  Profile: undefined;
}