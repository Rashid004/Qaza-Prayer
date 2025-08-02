import { PrayerName, PrayerType, QazaPrayer } from '../types';

export const getPrayerIcon = (prayerName: PrayerName): string => {
  const icons: Record<PrayerName, string> = {
    Fajr: '🌅',
    Dhuhr: '☀️',
    Asr: '🌤️',
    Maghrib: '🌆',
    Isha: '🌙'
  };
  return icons[prayerName];
};

export const getPrayerTypeColor = (type: PrayerType): string => {
  const colors: Record<PrayerType, string> = {
    Farz: '#16a34a',    // Green
    Sunnah: '#0ea5e9',  // Blue
    Witr: '#7c3aed',    // Purple
    Nafl: '#f59e0b'     // Orange
  };
  return colors[type];
};

export const getPrayerTime = (prayerName: PrayerName): string => {
  const times: Record<PrayerName, string> = {
    Fajr: 'Before sunrise',
    Dhuhr: 'Midday',
    Asr: 'Afternoon',
    Maghrib: 'Sunset',
    Isha: 'Night'
  };
  return times[prayerName];
};

export const sortPrayersByDate = (prayers: QazaPrayer[]): QazaPrayer[] => {
  return [...prayers].sort((a, b) => {
    const dateA = new Date(a.dateMissed);
    const dateB = new Date(b.dateMissed);
    return dateB.getTime() - dateA.getTime(); // Most recent first
  });
};

export const sortPrayersByPriority = (prayers: QazaPrayer[]): QazaPrayer[] => {
  const prayerOrder: Record<PrayerName, number> = {
    Fajr: 1,
    Dhuhr: 2,
    Asr: 3,
    Maghrib: 4,
    Isha: 5
  };

  const typeOrder: Record<PrayerType, number> = {
    Farz: 1,
    Witr: 2,
    Sunnah: 3,
    Nafl: 4
  };

  return [...prayers].sort((a, b) => {
    // First sort by completion status (incomplete first)
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // Then by prayer type priority
    const typeDiff = typeOrder[a.type] - typeOrder[b.type];
    if (typeDiff !== 0) return typeDiff;

    // Then by date (oldest first for incomplete prayers)
    const dateA = new Date(a.dateMissed);
    const dateB = new Date(b.dateMissed);
    return dateA.getTime() - dateB.getTime();
  });
};

export const groupPrayersByDate = (prayers: QazaPrayer[]): Record<string, QazaPrayer[]> => {
  return prayers.reduce((groups, prayer) => {
    const date = prayer.dateMissed;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(prayer);
    return groups;
  }, {} as Record<string, QazaPrayer[]>);
};

export const calculateStreaks = (prayers: QazaPrayer[]): {
  currentStreak: number;
  longestStreak: number;
} => {
  const completedPrayers = prayers
    .filter(p => p.completed && p.dateCompleted)
    .sort((a, b) => new Date(b.dateCompleted!).getTime() - new Date(a.dateCompleted!).getTime());

  if (completedPrayers.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  // Calculate current streak (consecutive days with completed prayers)
  const today = new Date();
  let checkDate = new Date(today);
  
  for (let i = 0; i < completedPrayers.length; i++) {
    const prayerDate = new Date(completedPrayers[i].dateCompleted!);
    const daysDiff = Math.floor((checkDate.getTime() - prayerDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 1) {
      currentStreak++;
      checkDate = new Date(prayerDate);
    } else {
      break;
    }
  }

  // Calculate longest streak
  for (let i = 1; i < completedPrayers.length; i++) {
    const currentDate = new Date(completedPrayers[i].dateCompleted!);
    const prevDate = new Date(completedPrayers[i - 1].dateCompleted!);
    const daysDiff = Math.floor((prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 1) {
      tempStreak++;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  
  longestStreak = Math.max(longestStreak, tempStreak);

  return { currentStreak, longestStreak };
};

export const getMotivationalMessage = (completionRate: number): string => {
  if (completionRate === 100) {
    return "Alhamdulillah! All Qaza prayers completed! 🎉";
  } else if (completionRate >= 75) {
    return "You're doing great! Keep up the excellent work! 💪";
  } else if (completionRate >= 50) {
    return "Good progress! Continue your spiritual journey 📿";
  } else if (completionRate >= 25) {
    return "Every prayer counts. Keep moving forward 🤲";
  } else {
    return "Begin your journey, every step brings you closer to Allah 🕌";
  }
};