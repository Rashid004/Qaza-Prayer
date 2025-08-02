import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
  Linking,
  Share
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { usePrayer } from '../contexts/PrayerContext';
import { clearHadithCache } from '../services/hadithService';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { stats } = usePrayer();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out');
            }
          }
        }
      ]
    );
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete all your prayer records. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'This will delete ALL your Qaza prayer records permanently.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Delete All',
                  style: 'destructive',
                  onPress: () => {
                    // TODO: Implement data reset functionality
                    Alert.alert('Feature Coming Soon', 'Data reset functionality will be implemented in the next update.');
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleClearCache = async () => {
    try {
      await clearHadithCache();
      Alert.alert('Success', 'Cache cleared successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear cache');
    }
  };

  const shareApp = async () => {
    try {
      await Share.share({
        message: 'Check out this amazing Qaza Prayer Tracker app! It helps Muslims track and complete their missed prayers with beautiful UI and daily hadith inspiration. 🕌📱',
        title: 'Qaza Prayer Tracker App'
      });
    } catch (error) {
      console.error('Error sharing app:', error);
    }
  };

  const openFeedback = () => {
    const email = 'feedback@qazaprayer.app';
    const subject = 'Qaza Prayer App Feedback';
    const body = 'Hi,\n\nI would like to share my feedback about the Qaza Prayer Tracker app:\n\n';
    
    const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    Linking.openURL(mailto).catch(() => {
      Alert.alert('Error', 'Unable to open email client');
    });
  };

  const getUserDisplayName = () => {
    if (user?.displayName) return user.displayName;
    if (user?.email) return user.email.split('@')[0];
    return 'User';
  };

  const formatJoinDate = () => {
    // TODO: Get actual user creation date from Firebase
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  const settingsOptions = [
    {
      icon: '🔔',
      title: 'Notifications',
      subtitle: 'Prayer reminders and daily hadith',
      action: 'toggle',
      value: notificationsEnabled,
      onToggle: setNotificationsEnabled
    },
    {
      icon: '🌙',
      title: 'Dark Mode',
      subtitle: 'Switch app appearance',
      action: 'toggle',
      value: darkMode,
      onToggle: setDarkMode,
      disabled: true,
      disabledText: 'Coming Soon'
    },
    {
      icon: '🗑️',
      title: 'Clear Cache',
      subtitle: 'Remove cached hadiths',
      action: 'button',
      onPress: handleClearCache
    },
    {
      icon: '📤',
      title: 'Share App',
      subtitle: 'Tell others about this app',
      action: 'button',
      onPress: shareApp
    },
    {
      icon: '📝',
      title: 'Send Feedback',
      subtitle: 'Help us improve the app',
      action: 'button',
      onPress: openFeedback
    },
    {
      icon: '⚠️',
      title: 'Reset All Data',
      subtitle: 'Delete all prayer records',
      action: 'button',
      onPress: handleResetData,
      dangerous: true
    }
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#16a34a', '#15803d']}
        style={styles.header}
      >
        <View style={styles.profileInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getUserDisplayName().charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{getUserDisplayName()}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <Text style={styles.joinDate}>Member since {formatJoinDate()}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Stats Overview */}
      {stats && (
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Your Progress</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalQaza}</Text>
              <Text style={styles.statLabel}>Total Qaza</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.completedColor]}>
                {stats.completed}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.progressColor]}>
                {stats.completionRate.toFixed(0)}%
              </Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
        </View>
      )}

      {/* Settings */}
      <View style={styles.settingsContainer}>
        <Text style={styles.settingsTitle}>Settings</Text>
        {settingsOptions.map((option, index) => (
          <View key={index} style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>{option.icon}</Text>
              <View style={styles.settingTextContainer}>
                <Text style={[
                  styles.settingText,
                  option.disabled && styles.disabledText
                ]}>
                  {option.title}
                  {option.disabled && (
                    <Text style={styles.comingSoon}> ({option.disabledText})</Text>
                  )}
                </Text>
                <Text style={styles.settingSubtext}>{option.subtitle}</Text>
              </View>
            </View>
            
            {option.action === 'toggle' && (
              <Switch
                value={option.value}
                onValueChange={option.onToggle}
                disabled={option.disabled}
                trackColor={{ false: '#e2e8f0', true: '#16a34a' }}
                thumbColor={option.value ? '#ffffff' : '#f4f3f4'}
              />
            )}
            
            {option.action === 'button' && (
              <TouchableOpacity
                onPress={option.onPress}
                style={styles.settingButton}
                disabled={option.disabled}
              >
                <Text style={[
                  styles.settingButtonText,
                  option.dangerous && styles.dangerousText
                ]}>
                  →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {/* App Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>About</Text>
        <Text style={styles.infoText}>
          Qaza Prayer Tracker helps Muslims track and complete their missed prayers with 
          beautiful UI, progress tracking, and daily hadith inspiration.
        </Text>
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </View>

      {/* Sign Out Button */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleLogout}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />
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
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  joinDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  statsContainer: {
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
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  completedColor: {
    color: '#16a34a',
  },
  progressColor: {
    color: '#0ea5e9',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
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
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  disabledText: {
    color: '#9ca3af',
  },
  comingSoon: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '400',
  },
  settingSubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  settingButton: {
    padding: 4,
  },
  settingButtonText: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: '600',
  },
  dangerousText: {
    color: '#ef4444',
  },
  infoContainer: {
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
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 22,
    marginBottom: 12,
  },
  versionText: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
  },
  signOutButton: {
    backgroundColor: '#ef4444',
    marginHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  signOutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 40,
  },
});