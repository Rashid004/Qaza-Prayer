import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePrayer } from '../contexts/PrayerContext';
import { DatePicker } from '../components/DatePicker';
import { PrayerName, PrayerType } from '../types';

interface LogQazaScreenProps {
  navigation: any;
}

export const LogQazaScreen: React.FC<LogQazaScreenProps> = ({ navigation }) => {
  const { addQazaPrayer } = usePrayer();
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerName>('Fajr');
  const [selectedType, setSelectedType] = useState<PrayerType>('Farz');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);

  const prayers: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const types: PrayerType[] = ['Farz', 'Sunnah', 'Witr', 'Nafl'];

  const getPrayerIcon = (prayer: PrayerName) => {
    const icons = {
      Fajr: '🌅',
      Dhuhr: '☀️',
      Asr: '🌤️',
      Maghrib: '🌆',
      Isha: '🌙'
    };
    return icons[prayer];
  };

  const getTypeColor = (type: PrayerType) => {
    const colors = {
      Farz: '#16a34a',
      Sunnah: '#0ea5e9',
      Witr: '#7c3aed',
      Nafl: '#f59e0b'
    };
    return colors[type];
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Validate date is not in future
      if (selectedDate > new Date()) {
        Alert.alert('Invalid Date', 'Cannot log a prayer for a future date.');
        return;
      }

      await addQazaPrayer(
        selectedPrayer,
        selectedType,
        selectedDate.toISOString().split('T')[0]
      );

      Alert.alert(
        'Success',
        `${selectedPrayer} ${selectedType} prayer has been logged successfully!`,
        [
          {
            text: 'Add Another',
            onPress: () => {
              // Reset form for another entry
              setSelectedDate(new Date());
            }
          },
          {
            text: 'View History',
            onPress: () => navigation.navigate('History')
          }
        ]
      );
    } catch (error) {
      console.log('Error adding prayer:', error);
      Alert.alert('Error', 'Failed to log the prayer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#0ea5e9', '#0284c7']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Log Qaza Prayer</Text>
          <Text style={styles.headerSubtitle}>
            Add a missed prayer to track your completion
          </Text>
        </LinearGradient>

        <View style={styles.formContainer}>
          {/* Prayer Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Prayer</Text>
            <View style={styles.optionsGrid}>
              {prayers.map((prayer) => (
                <TouchableOpacity
                  key={prayer}
                  style={[
                    styles.optionCard,
                    selectedPrayer === prayer && styles.selectedOption
                  ]}
                  onPress={() => setSelectedPrayer(prayer)}
                >
                  <Text style={styles.optionIcon}>
                    {getPrayerIcon(prayer)}
                  </Text>
                  <Text style={[
                    styles.optionText,
                    selectedPrayer === prayer && styles.selectedOptionText
                  ]}>
                    {prayer}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Prayer Type Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prayer Type</Text>
            <View style={styles.typeContainer}>
              {types.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    selectedType === type && {
                      backgroundColor: getTypeColor(type),
                      borderColor: getTypeColor(type)
                    }
                  ]}
                  onPress={() => setSelectedType(type)}
                >
                  <Text style={[
                    styles.typeButtonText,
                    selectedType === type && styles.selectedTypeText
                  ]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date Selection */}
          <View style={styles.section}>
            <DatePicker
              label="Date Prayer Was Missed"
              value={selectedDate}
              onChange={setSelectedDate}
              maximumDate={new Date()}
            />
          </View>

          {/* Prayer Info */}
          <View style={styles.infoContainer}>
            <LinearGradient
              colors={['#f8fafc', '#e2e8f0']}
              style={styles.infoCard}
            >
              <Text style={styles.infoTitle}>Prayer Summary</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Prayer:</Text>
                <Text style={styles.infoValue}>
                  {getPrayerIcon(selectedPrayer)} {selectedPrayer}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Type:</Text>
                <View style={[
                  styles.infoTypeBadge,
                  { backgroundColor: getTypeColor(selectedType) }
                ]}>
                  <Text style={styles.infoTypeText}>{selectedType}</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date:</Text>
                <Text style={styles.infoValue}>
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Text>
              </View>
            </LinearGradient>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <LinearGradient
              colors={loading ? ['#94a3b8', '#64748b'] : ['#16a34a', '#15803d']}
              style={styles.submitGradient}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Log Prayer</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Help Text */}
          <View style={styles.helpContainer}>
            <Text style={styles.helpText}>
              💡 <Text style={styles.helpBold}>Tip:</Text> You can log multiple prayers by selecting "Add Another" after submission.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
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
    lineHeight: 22,
  },
  formContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectedOption: {
    borderColor: '#0ea5e9',
    backgroundColor: '#f0f9ff',
  },
  optionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  selectedOptionText: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  typeButton: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 8,
    minWidth: '22%',
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  selectedTypeText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  infoContainer: {
    marginBottom: 24,
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '600',
  },
  infoTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  infoTypeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  disabledButton: {
    opacity: 0.7,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  helpContainer: {
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0ea5e9',
  },
  helpText: {
    fontSize: 14,
    color: '#0c4a6e',
    lineHeight: 20,
  },
  helpBold: {
    fontWeight: '600',
  },
});