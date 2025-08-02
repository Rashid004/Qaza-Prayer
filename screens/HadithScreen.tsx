import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Share
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HadithCard } from '../components/HadithCard';
import { 
  getTodaysHadith, 
  getRandomHadith, 
  searchHadiths, 
  getHadithsByBook,
  clearHadithCache 
} from '../services/hadithService';
import { Hadith, Language } from '../types';

interface HadithScreenProps {
  navigation: any;
}

export const HadithScreen: React.FC<HadithScreenProps> = ({ navigation }) => {
  const [currentHadith, setCurrentHadith] = useState<Hadith | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [recentHadiths, setRecentHadiths] = useState<Hadith[]>([]);

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'ur', name: 'اردو', flag: '🇵🇰' }
  ];

  useEffect(() => {
    loadTodaysHadith();
  }, [language]);

  const loadTodaysHadith = async () => {
    try {
      setLoading(true);
      const hadith = await getTodaysHadith(language);
      setCurrentHadith(hadith);
      
      // Add to recent hadiths if not already there
      if (hadith && !recentHadiths.find(h => h.id === hadith.id)) {
        setRecentHadiths(prev => [hadith, ...prev.slice(0, 4)]);
      }
    } catch (error) {
      console.log('Error loading hadith:', error);
      Alert.alert('Error', 'Failed to load today\'s hadith');
    } finally {
      setLoading(false);
    }
  };

  const loadRandomHadith = async () => {
    try {
      setLoading(true);
      const hadith = await getRandomHadith(language);
      setCurrentHadith(hadith);
      
      if (hadith && !recentHadiths.find(h => h.id === hadith.id)) {
        setRecentHadiths(prev => [hadith, ...prev.slice(0, 4)]);
      }
    } catch (error) {
      console.log('Error loading random hadith:', error);
      Alert.alert('Error', 'Failed to load random hadith');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadTodaysHadith();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh hadith');
    } finally {
      setRefreshing(false);
    }
  };

  const shareHadith = async () => {
    if (!currentHadith) return;

    try {
      const shareText = `${currentHadith.text}\n\n— ${currentHadith.reference}\n\nShared from Qaza Prayer App`;
      
      await Share.share({
        message: shareText,
        title: 'Daily Hadith'
      });
    } catch (error) {
      console.log('Error sharing hadith:', error);
    }
  };

  const clearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached hadiths and reload fresh content. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: async () => {
            try {
              await clearHadithCache();
              await loadTodaysHadith();
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache');
            }
          }
        }
      ]
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    if (hour < 21) return 'Good Evening';
    return 'Good Night';
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={['#7c3aed', '#6d28d9']}
        style={styles.header}
      >
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.date}>{formatDate()}</Text>
        <Text style={styles.headerTitle}>Daily Hadith</Text>
        <Text style={styles.headerSubtitle}>
          Spiritual wisdom for your day
        </Text>
      </LinearGradient>

      {/* Language Selector */}
      <View style={styles.languageContainer}>
        <Text style={styles.languageLabel}>Language:</Text>
        <View style={styles.languageButtons}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageButton,
                language === lang.code && styles.selectedLanguage
              ]}
              onPress={() => setLanguage(lang.code)}
            >
              <Text style={styles.languageFlag}>{lang.flag}</Text>
              <Text style={[
                styles.languageText,
                language === lang.code && styles.selectedLanguageText
              ]}>
                {lang.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Current Hadith */}
      {loading && !currentHadith ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7c3aed" />
          <Text style={styles.loadingText}>Loading hadith...</Text>
        </View>
      ) : currentHadith ? (
        <View>
          <HadithCard 
            hadith={currentHadith} 
            onRefresh={loadTodaysHadith}
            loading={loading}
          />
          
          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.randomButton]}
              onPress={loadRandomHadith}
              disabled={loading}
            >
              <Text style={styles.actionButtonIcon}>🎲</Text>
              <Text style={styles.actionButtonText}>Random Hadith</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.shareButton]}
              onPress={shareHadith}
            >
              <Text style={styles.actionButtonIcon}>📤</Text>
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>😔</Text>
          <Text style={styles.errorTitle}>No Hadith Available</Text>
          <Text style={styles.errorText}>
            Unable to load hadith at the moment. Please check your internet connection and try again.
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadTodaysHadith}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Hadiths */}
      {recentHadiths.length > 0 && (
        <View style={styles.recentContainer}>
          <Text style={styles.recentTitle}>Recently Viewed</Text>
          {recentHadiths.slice(1).map((hadith, index) => (
            <TouchableOpacity
              key={hadith.id}
              style={styles.recentItem}
              onPress={() => setCurrentHadith(hadith)}
            >
              <Text style={styles.recentText} numberOfLines={2}>
                {hadith.text}
              </Text>
              <Text style={styles.recentReference}>— {hadith.reference}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Settings */}
      <View style={styles.settingsContainer}>
        <Text style={styles.settingsTitle}>Settings</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={clearCache}>
          <Text style={styles.settingIcon}>🗑️</Text>
          <View style={styles.settingTextContainer}>
            <Text style={styles.settingText}>Clear Cache</Text>
            <Text style={styles.settingSubtext}>Remove cached hadiths</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Hadiths are sourced from authentic collections and cached for offline access. 
            Only Sahih (authentic) hadiths are displayed.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  languageContainer: {
    margin: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  languageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  languageButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  languageButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 80,
  },
  selectedLanguage: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  languageFlag: {
    fontSize: 20,
    marginBottom: 4,
  },
  languageText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  selectedLanguageText: {
    color: '#ffffff',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748b',
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  randomButton: {
    backgroundColor: '#f59e0b',
  },
  shareButton: {
    backgroundColor: '#10b981',
  },
  actionButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  recentContainer: {
    margin: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  recentItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  recentText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 4,
  },
  recentReference: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
  },
  settingsContainer: {
    margin: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  settingSubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0ea5e9',
  },
  infoIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#0c4a6e',
    lineHeight: 20,
  },
});