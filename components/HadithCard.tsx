import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Hadith } from '../types';

interface HadithCardProps {
  hadith: Hadith;
  onRefresh?: () => void;
  loading?: boolean;
}

export const HadithCard: React.FC<HadithCardProps> = ({ 
  hadith, 
  onRefresh, 
  loading = false 
}) => {
  const isArabic = hadith.language === 'ar';
  const isUrdu = hadith.language === 'ur';

  return (
    <LinearGradient
      colors={['#0ea5e9', '#0284c7']}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Daily Hadith</Text>
          {onRefresh && (
            <TouchableOpacity 
              onPress={onRefresh} 
              style={styles.refreshButton}
              disabled={loading}
            >
              <Text style={styles.refreshIcon}>
                {loading ? '⏳' : '🔄'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.hadithContainer}>
          <Text 
            style={[
              styles.hadithText,
              isArabic && styles.arabicText,
              isUrdu && styles.urduText
            ]}
          >
            {hadith.text}
          </Text>
          
          <View style={styles.referenceContainer}>
            <Text style={styles.referenceText}>
              — {hadith.reference}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.decorativePattern}>
            <Text style={styles.pattern}>✦ ✧ ✦</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    margin: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
  refreshButton: {
    padding: 4,
  },
  refreshIcon: {
    fontSize: 16,
    color: '#ffffff',
  },
  hadithContainer: {
    marginBottom: 16,
  },
  hadithText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'System',
  },
  arabicText: {
    fontSize: 18,
    lineHeight: 28,
    textAlign: 'right',
    fontFamily: 'System', // You can add Arabic font later
  },
  urduText: {
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'right',
    fontFamily: 'System', // You can add Urdu font later
  },
  referenceContainer: {
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  referenceText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
  },
  decorativePattern: {
    paddingVertical: 8,
  },
  pattern: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    letterSpacing: 8,
  },
});