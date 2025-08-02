import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePrayer } from '../contexts/PrayerContext';
import { PrayerCard } from '../components/PrayerCard';
import { DatePicker } from '../components/DatePicker';
import { QazaPrayer, FilterOptions, PrayerName } from '../types';

interface HistoryScreenProps {
  navigation: any;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({ navigation }) => {
  const { 
    prayers, 
    loading, 
    markPrayerCompleted, 
    markPrayerIncomplete, 
    deletePrayer, 
    filterPrayers,
    refreshPrayers 
  } = usePrayer();

  const [filteredPrayers, setFilteredPrayers] = useState<QazaPrayer[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const prayerNames: (PrayerName | 'All')[] = ['All', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const statusOptions: ('All' | 'Pending' | 'Completed')[] = ['All', 'Pending', 'Completed'];

  useEffect(() => {
    applyFilters();
  }, [prayers, filters, searchQuery]);

  const applyFilters = () => {
    let filtered = filterPrayers(filters);
    
    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(prayer => 
        prayer.prayerName.toLowerCase().includes(query) ||
        prayer.type.toLowerCase().includes(query) ||
        prayer.dateMissed.includes(query)
      );
    }

    setFilteredPrayers(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshPrayers();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh prayers');
    } finally {
      setRefreshing(false);
    }
  };

  const handleToggleComplete = async (prayerId: string, completed: boolean) => {
    try {
      if (completed) {
        await markPrayerCompleted(prayerId);
      } else {
        await markPrayerIncomplete(prayerId);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update prayer status');
    }
  };

  const handleDeletePrayer = (prayerId: string) => {
    Alert.alert(
      'Delete Prayer',
      'Are you sure you want to delete this prayer entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePrayer(prayerId);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete prayer');
            }
          }
        }
      ]
    );
  };

  const updateFilter = (key: keyof FilterOptions, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'All' ? undefined : value
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const getStats = () => {
    const total = filteredPrayers.length;
    const completed = filteredPrayers.filter(p => p.completed).length;
    const pending = total - completed;
    
    return { total, completed, pending };
  };

  const stats = getStats();

  const renderPrayerItem = ({ item }: { item: QazaPrayer }) => (
    <PrayerCard
      prayer={item}
      onToggleComplete={handleToggleComplete}
      onDelete={handleDeletePrayer}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🕌</Text>
      <Text style={styles.emptyTitle}>No Prayers Found</Text>
      <Text style={styles.emptyText}>
        {prayers.length === 0 
          ? "You haven't logged any Qaza prayers yet." 
          : "No prayers match your current filters."
        }
      </Text>
      {prayers.length === 0 && (
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => navigation.navigate('LogQaza')}
        >
          <Text style={styles.emptyButtonText}>Log Your First Prayer</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#1e293b', '#334155']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Prayer History</Text>
        <Text style={styles.headerSubtitle}>
          Track and manage your Qaza prayers
        </Text>
      </LinearGradient>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, styles.pendingColor]}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, styles.completedColor]}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Search and Filter Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search prayers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#64748b"
          />
          <Text style={styles.searchIcon}>🔍</Text>
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Active Filters */}
      {(filters.prayerName || filters.completed !== undefined || filters.dateRange) && (
        <View style={styles.activeFiltersContainer}>
          <Text style={styles.activeFiltersText}>Active Filters:</Text>
          <TouchableOpacity onPress={clearFilters} style={styles.clearFiltersButton}>
            <Text style={styles.clearFiltersText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Prayer List */}
      <FlatList
        data={filteredPrayers}
        renderItem={renderPrayerItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredPrayers.length === 0 ? styles.emptyListContainer : styles.listContainer
        }
      />

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Prayers</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Prayer Name</Text>
              <View style={styles.filterOptions}>
                {prayerNames.map((prayer) => (
                  <TouchableOpacity
                    key={prayer}
                    style={[
                      styles.filterOption,
                      (prayer === 'All' ? !filters.prayerName : filters.prayerName === prayer) &&
                        styles.selectedFilterOption
                    ]}
                    onPress={() => updateFilter('prayerName', prayer)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      (prayer === 'All' ? !filters.prayerName : filters.prayerName === prayer) &&
                        styles.selectedFilterOptionText
                    ]}>
                      {prayer}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Status</Text>
              <View style={styles.filterOptions}>
                {statusOptions.map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterOption,
                      (status === 'All' 
                        ? filters.completed === undefined 
                        : filters.completed === (status === 'Completed')
                      ) && styles.selectedFilterOption
                    ]}
                    onPress={() => 
                      updateFilter(
                        'completed', 
                        status === 'All' ? 'All' : status === 'Completed'
                      )
                    }
                  >
                    <Text style={[
                      styles.filterOptionText,
                      (status === 'All' 
                        ? filters.completed === undefined 
                        : filters.completed === (status === 'Completed')
                      ) && styles.selectedFilterOptionText
                    ]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={styles.applyFiltersButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyFiltersText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    margin: 16,
    marginTop: -10,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  pendingColor: {
    color: '#f59e0b',
  },
  completedColor: {
    color: '#16a34a',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  searchIcon: {
    fontSize: 16,
    color: '#64748b',
  },
  filterButton: {
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    fontSize: 16,
    color: '#ffffff',
  },
  activeFiltersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  activeFiltersText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  clearFiltersButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearFiltersText: {
    fontSize: 14,
    color: '#ef4444',
    fontWeight: '500',
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#0ea5e9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
  },
  modalClose: {
    fontSize: 20,
    color: '#64748b',
    fontWeight: '600',
  },
  filterSection: {
    marginVertical: 16,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  selectedFilterOption: {
    backgroundColor: '#0ea5e9',
    borderColor: '#0ea5e9',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  selectedFilterOptionText: {
    color: '#ffffff',
  },
  applyFiltersButton: {
    backgroundColor: '#16a34a',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  applyFiltersText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});