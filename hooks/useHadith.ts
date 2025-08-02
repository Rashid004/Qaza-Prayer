import { useState, useEffect } from 'react';
import { getTodaysHadith, getRandomHadith } from '../services/hadithService';
import { Hadith, Language } from '../types';

export const useHadith = (language: Language = 'en') => {
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTodaysHadith = async () => {
    try {
      setLoading(true);
      setError(null);
      const todaysHadith = await getTodaysHadith(language);
      setHadith(todaysHadith);
    } catch (err) {
      setError('Failed to load hadith');
      console.log('Error loading hadith:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRandomHadith = async () => {
    try {
      setLoading(true);
      setError(null);
      const randomHadith = await getRandomHadith(language);
      setHadith(randomHadith);
    } catch (err) {
      setError('Failed to load hadith');
      console.log('Error loading random hadith:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshHadith = async () => {
    await loadTodaysHadith();
  };

  useEffect(() => {
    loadTodaysHadith();
  }, [language]);

  return {
    hadith,
    loading,
    error,
    loadTodaysHadith,
    loadRandomHadith,
    refreshHadith
  };
};