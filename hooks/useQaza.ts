import { useState, useEffect } from 'react';
import { usePrayer } from '../contexts/PrayerContext';
import { QazaPrayer, FilterOptions } from '../types';
import { sortPrayersByDate, sortPrayersByPriority, calculateStreaks } from '../utils/prayerUtils';

export const useQaza = () => {
  const { 
    prayers, 
    stats, 
    loading, 
    markPrayerCompleted, 
    markPrayerIncomplete, 
    deletePrayer,
    filterPrayers,
    refreshPrayers 
  } = usePrayer();

  const [filters, setFilters] = useState<FilterOptions>({});
  const [sortBy, setSortBy] = useState<'date' | 'priority'>('date');

  // Get filtered and sorted prayers
  const getFilteredPrayers = (): QazaPrayer[] => {
    let filtered = filterPrayers(filters);
    
    if (sortBy === 'priority') {
      filtered = sortPrayersByPriority(filtered);
    } else {
      filtered = sortPrayersByDate(filtered);
    }
    
    return filtered;
  };

  const filteredPrayers = getFilteredPrayers();

  // Get pending prayers (not completed)
  const pendingPrayers = filteredPrayers.filter(p => !p.completed);
  
  // Get completed prayers
  const completedPrayers = filteredPrayers.filter(p => p.completed);

  // Calculate streaks
  const streaks = calculateStreaks(prayers);

  // Get recent activity (last 7 days)
  const getRecentActivity = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    return prayers.filter(prayer => {
      if (!prayer.dateCompleted) return false;
      const completedDate = new Date(prayer.dateCompleted);
      return completedDate >= weekAgo;
    });
  };

  const recentActivity = getRecentActivity();

  // Toggle prayer completion status
  const togglePrayerCompletion = async (prayerId: string, completed: boolean) => {
    try {
      if (completed) {
        await markPrayerCompleted(prayerId);
      } else {
        await markPrayerIncomplete(prayerId);
      }
    } catch (error) {
      throw new Error('Failed to update prayer status');
    }
  };

  // Update filters
  const updateFilters = (newFilters: Partial<FilterOptions>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({});
  };

  // Get summary statistics
  const getSummary = () => {
    const total = filteredPrayers.length;
    const completed = completedPrayers.length;
    const pending = pendingPrayers.length;
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    return {
      total,
      completed,
      pending,
      completionRate,
      ...streaks
    };
  };

  return {
    // Data
    prayers: filteredPrayers,
    pendingPrayers,
    completedPrayers,
    recentActivity,
    stats,
    summary: getSummary(),
    
    // State
    loading,
    filters,
    sortBy,
    
    // Actions
    togglePrayerCompletion,
    deletePrayer,
    refreshPrayers,
    updateFilters,
    clearFilters,
    setSortBy,
    
    // Utils
    hasActiveFilters: Object.keys(filters).some(key => filters[key as keyof FilterOptions] !== undefined)
  };
};