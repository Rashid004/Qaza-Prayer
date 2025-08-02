import React, { createContext, useContext, useState, useEffect } from 'react';
import { QazaPrayer, PrayerStats, FilterOptions, PrayerName, PrayerType } from '../types';
import { useAuth } from './AuthContext';
import * as prayerService from '../services/prayerService';

interface PrayerContextType {
  prayers: QazaPrayer[];
  stats: PrayerStats | null;
  loading: boolean;
  addQazaPrayer: (prayerName: PrayerName, type: PrayerType, dateMissed: string) => Promise<void>;
  markPrayerCompleted: (prayerId: string) => Promise<void>;
  markPrayerIncomplete: (prayerId: string) => Promise<void>;
  deletePrayer: (prayerId: string) => Promise<void>;
  filterPrayers: (filters: FilterOptions) => QazaPrayer[];
  refreshPrayers: () => Promise<void>;
}

const PrayerContext = createContext<PrayerContextType | undefined>(undefined);

export const usePrayer = () => {
  const context = useContext(PrayerContext);
  if (context === undefined) {
    throw new Error('usePrayer must be used within a PrayerProvider');
  }
  return context;
};

export const PrayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prayers, setPrayers] = useState<QazaPrayer[]>([]);
  const [stats, setStats] = useState<PrayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadPrayers();
    } else {
      setPrayers([]);
      setStats(null);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (prayers.length > 0) {
      calculateStats();
    }
  }, [prayers]);

  const loadPrayers = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const userPrayers = await prayerService.getUserPrayers(user.uid);
      setPrayers(userPrayers);
    } catch (error) {
      console.log('Error loading prayers:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalQaza = prayers.length;
    const completed = prayers.filter(p => p.completed).length;
    const completionRate = totalQaza > 0 ? (completed / totalQaza) * 100 : 0;

    const prayerBreakdown: Record<PrayerName, { total: number; completed: number }> = {
      Fajr: { total: 0, completed: 0 },
      Dhuhr: { total: 0, completed: 0 },
      Asr: { total: 0, completed: 0 },
      Maghrib: { total: 0, completed: 0 },
      Isha: { total: 0, completed: 0 }
    };

    prayers.forEach(prayer => {
      prayerBreakdown[prayer.prayerName].total++;
      if (prayer.completed) {
        prayerBreakdown[prayer.prayerName].completed++;
      }
    });

    setStats({
      totalQaza,
      completed,
      completionRate,
      prayerBreakdown
    });
  };

  const addQazaPrayer = async (prayerName: PrayerName, type: PrayerType, dateMissed: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newPrayer = await prayerService.addQazaPrayer(user.uid, prayerName, type, dateMissed);
      setPrayers(prev => [...prev, newPrayer]);
    } catch (error) {
      throw error;
    }
  };

  const markPrayerCompleted = async (prayerId: string) => {
    try {
      await prayerService.markPrayerCompleted(prayerId);
      setPrayers(prev => 
        prev.map(p => 
          p.id === prayerId 
            ? { ...p, completed: true, dateCompleted: new Date().toISOString() }
            : p
        )
      );
    } catch (error) {
      throw error;
    }
  };

  const markPrayerIncomplete = async (prayerId: string) => {
    try {
      await prayerService.markPrayerIncomplete(prayerId);
      setPrayers(prev => 
        prev.map(p => 
          p.id === prayerId 
            ? { ...p, completed: false, dateCompleted: undefined }
            : p
        )
      );
    } catch (error) {
      throw error;
    }
  };

  const deletePrayer = async (prayerId: string) => {
    try {
      await prayerService.deletePrayer(prayerId);
      setPrayers(prev => prev.filter(p => p.id !== prayerId));
    } catch (error) {
      throw error;
    }
  };

  const filterPrayers = (filters: FilterOptions): QazaPrayer[] => {
    return prayers.filter(prayer => {
      if (filters.prayerName && prayer.prayerName !== filters.prayerName) {
        return false;
      }
      
      if (filters.completed !== undefined && prayer.completed !== filters.completed) {
        return false;
      }

      if (filters.dateRange) {
        const prayerDate = new Date(prayer.dateMissed);
        const startDate = new Date(filters.dateRange.start);
        const endDate = new Date(filters.dateRange.end);
        
        if (prayerDate < startDate || prayerDate > endDate) {
          return false;
        }
      }

      return true;
    });
  };

  const refreshPrayers = async () => {
    await loadPrayers();
  };

  const value = {
    prayers,
    stats,
    loading,
    addQazaPrayer,
    markPrayerCompleted,
    markPrayerIncomplete,
    deletePrayer,
    filterPrayers,
    refreshPrayers
  };

  return (
    <PrayerContext.Provider value={value}>
      {children}
    </PrayerContext.Provider>
  );
};