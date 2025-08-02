import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { QazaPrayer } from '../types';

interface PrayerCardProps {
  prayer: QazaPrayer;
  onToggleComplete: (prayerId: string, completed: boolean) => void;
  onDelete?: (prayerId: string) => void;
}

export const PrayerCard: React.FC<PrayerCardProps> = ({ 
  prayer, 
  onToggleComplete, 
  onDelete 
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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

  const getTypeColor = (type: string) => {
    const colors = {
      Farz: '#16a34a',
      Sunnah: '#0ea5e9',
      Witr: '#7c3aed',
      Nafl: '#f59e0b'
    };
    return colors[type as keyof typeof colors] || '#64748b';
  };

  return (
    <View style={[styles.container, prayer.completed && styles.completedContainer]}>
      <View style={styles.header}>
        <View style={styles.prayerInfo}>
          <Text style={styles.icon}>{getPrayerIcon(prayer.prayerName)}</Text>
          <View>
            <Text style={[styles.prayerName, prayer.completed && styles.completedText]}>
              {prayer.prayerName}
            </Text>
            <View style={styles.typeContainer}>
              <View style={[styles.typeBadge, { backgroundColor: getTypeColor(prayer.type) }]}>
                <Text style={styles.typeText}>{prayer.type}</Text>
              </View>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[
            styles.completeButton,
            prayer.completed ? styles.completedButton : styles.pendingButton
          ]}
          onPress={() => onToggleComplete(prayer.id, !prayer.completed)}
        >
          <Text style={[
            styles.completeButtonText,
            prayer.completed && styles.completedButtonText
          ]}>
            {prayer.completed ? '✓' : '○'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.footer}>
        <Text style={[styles.date, prayer.completed && styles.completedText]}>
          Missed: {formatDate(prayer.dateMissed)}
        </Text>
        {prayer.completed && prayer.dateCompleted && (
          <Text style={styles.completedDate}>
            Completed: {formatDate(prayer.dateCompleted)}
          </Text>
        )}
      </View>
      
      {onDelete && (
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => onDelete(prayer.id)}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#0ea5e9',
  },
  completedContainer: {
    backgroundColor: '#f8fafc',
    borderLeftColor: '#16a34a',
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  prayerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  prayerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  completedText: {
    color: '#64748b',
    textDecorationLine: 'line-through',
  },
  typeContainer: {
    flexDirection: 'row',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  typeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  completeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  pendingButton: {
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  completedButton: {
    borderColor: '#16a34a',
    backgroundColor: '#16a34a',
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  completedButtonText: {
    color: '#ffffff',
  },
  footer: {
    marginTop: 8,
  },
  date: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  completedDate: {
    fontSize: 12,
    color: '#16a34a',
    fontStyle: 'italic',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 14,
  },
});