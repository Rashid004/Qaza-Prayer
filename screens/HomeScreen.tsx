import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePrayer } from '../contexts/PrayerContext';
import { useAuth } from '../contexts/AuthContext';
import { HadithCard } from '../components/HadithCard';
import { getTodaysHadith } from '../services/hadithService';
import { Hadith } from '../types';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { stats, loading, refreshPrayers } = usePrayer();
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [hadithLoading, setHadithLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadTodaysHadith();
    }
  }, [user]);

  const loadTodaysHadith = async () => {
    try {
      setHadithLoading(true);
      const todaysHadith = await getTodaysHadith('en');
      setHadith(todaysHadith);
    } catch (error) {
      console.log('Error loading hadith:', error);
    } finally {
      setHadithLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshPrayers(),
        loadTodaysHadith()
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const getMotivationalMessage = () => {
    if (!stats) return "Start your journey of completing missed prayers";
    
    if (stats.completionRate === 100) {
      return "Alhamdulillah! All Qaza prayers completed! 🎉";
    } else if (stats.completionRate >= 75) {
      return "You're doing great! Keep up the excellent work! 💪";
    } else if (stats.completionRate >= 50) {
      return "Good progress! Continue your spiritual journey 📿";
    } else if (stats.completionRate >= 25) {
      return "Every prayer counts. Keep moving forward 🤲";
    } else {
      return "Begin your journey, every step brings you closer to Allah 🕌";
    }
  };

  const getPrayerIcon = (prayerName: string) => {
    const icons = {
      Fajr: '🌅',
      Dhuhr: '☀️',
      Asr: '🌤️',
      Maghrib: '🌆',
      Isha: '🌙'
    };
    return icons[prayerName as keyof typeof icons] || '🕌';
  };

  if (!user) {
    return (
      <View style={styles.authContainer}>
        <Text style={styles.authTitle}>Please Sign In</Text>
        <Text style={styles.authSubtitle}>
          Sign in to track your Qaza prayers and receive daily inspiration
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={['#1e293b', '#334155']}
        style={styles.header}
      >
        <Text style={styles.greeting}>Assalamu Alaikum</Text>
        <Text style={styles.subtitle}>
          {user.displayName || user.email?.split('@')[0] || 'Brother/Sister'}
        </Text>
      </LinearGradient>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <LinearGradient
          colors={['#0ea5e9', '#0284c7']}
          style={styles.statsCard}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats?.totalQaza || 0}</Text>
              <Text style={styles.statLabel}>Total Qaza</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats?.completed || 0}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {stats?.completionRate?.toFixed(0) || 0}%
              </Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar, 
                { width: `${stats?.completionRate || 0}%` }
              ]} 
            />
          </View>
          
          <Text style={styles.motivationalText}>
            {getMotivationalMessage()}
          </Text>
        </LinearGradient>
      </View>

      {/* Prayer Breakdown */}
      {stats && stats.totalQaza > 0 && (
        <View style={styles.prayerBreakdownContainer}>
          <Text style={styles.sectionTitle}>Prayer Breakdown</Text>
          <View style={styles.prayerGrid}>
            {Object.entries(stats.prayerBreakdown).map(([prayer, data]) => (
              <View key={prayer} style={styles.prayerBreakdownCard}>
                <Text style={styles.prayerBreakdownIcon}>
                  {getPrayerIcon(prayer)}
                </Text>
                <Text style={styles.prayerBreakdownName}>{prayer}</Text>
                <Text style={styles.prayerBreakdownCount}>
                  {data.completed}/{data.total}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Daily Hadith */}
      {hadith && (
        <HadithCard 
          hadith={hadith} 
          onRefresh={loadTodaysHadith}
          loading={hadithLoading}
        />
      )}

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryButton]}
          onPress={() => navigation.navigate('LogQaza')}
        >
          <Text style={styles.actionButtonIcon}>➕</Text>
          <Text style={styles.actionButtonText}>Log Qaza Prayer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.actionButtonIcon}>📋</Text>
          <Text style={styles.actionButtonTextSecondary}>View History</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  authTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statsContainer: {
    margin: 16,
    marginTop: -20,
  },
  statsCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 4,
  },
  motivationalText: {
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '500',
  },
  prayerBreakdownContainer: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  prayerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  prayerBreakdownCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  prayerBreakdownIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  prayerBreakdownName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  prayerBreakdownCount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0ea5e9',
  },
  actionsContainer: {
    margin: 16,
    marginBottom: 40,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  primaryButton: {
    backgroundColor: '#0ea5e9',
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionButtonIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  actionButtonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
});