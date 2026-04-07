import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../store/appStore';
import { getCalculatorById } from '../../data/calculators';

export default function HistoryScreen() {
  const router = useRouter();
  const { calculationHistory, clearHistory, isPremium } = useAppStore();

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const formatPrimaryResult = (results: Record<string, any>, calcId: string) => {
    const calc = getCalculatorById(calcId);
    if (!calc) return '';
    const primaryResult = calc.results.find(r => r.isPrimary);
    if (!primaryResult) return '';
    const value = results[primaryResult.id];
    if (value === undefined) return '';
    
    switch (primaryResult.format) {
      case 'currency':
        return `$${parseFloat(value).toFixed(2)}`;
      case 'percent':
        return `${parseFloat(value).toFixed(1)}%`;
      case 'number':
        return parseFloat(value).toFixed(1);
      default:
        return String(value);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all calculation history?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        {calculationHistory.length > 0 && (
          <TouchableOpacity onPress={handleClearHistory}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isPremium && (
        <View style={styles.limitBanner}>
          <Ionicons name="information-circle" size={20} color="#6366F1" />
          <Text style={styles.limitText}>Free tier: Last 5 calculations saved</Text>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Text style={styles.upgradeLink}>Upgrade</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        {calculationHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No History Yet</Text>
            <Text style={styles.emptyText}>
              Your saved calculations will appear here
            </Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/browse')}
            >
              <Text style={styles.browseButtonText}>Browse Calculators</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.historyList}>
            {calculationHistory.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.historyCard}
                onPress={() => router.push(`/calculator/${item.calculatorId}`)}
              >
                <View style={styles.historyHeader}>
                  <Text style={styles.historyName}>{item.calculatorName}</Text>
                  <Text style={styles.historyTime}>{formatDate(item.timestamp)}</Text>
                </View>
                <Text style={styles.historyResult}>
                  {formatPrimaryResult(item.results, item.calculatorId)}
                </Text>
                <View style={styles.historyInputs}>
                  {Object.entries(item.inputs).slice(0, 3).map(([key, value]) => (
                    <View key={key} style={styles.inputTag}>
                      <Text style={styles.inputTagText}>
                        {key}: {typeof value === 'number' ? value.toFixed(0) : value}
                      </Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#EF4444',
  },
  limitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 16,
  },
  limitText: {
    flex: 1,
    fontSize: 13,
    color: '#4F46E5',
    marginLeft: 8,
  },
  upgradeLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
  browseButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
  },
  browseButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  historyList: {
    paddingHorizontal: 16,
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  historyTime: {
    fontSize: 12,
    color: '#94A3B8',
  },
  historyResult: {
    fontSize: 28,
    fontWeight: '700',
    color: '#6366F1',
    marginTop: 8,
  },
  historyInputs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  inputTag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 4,
  },
  inputTagText: {
    fontSize: 12,
    color: '#64748B',
  },
  bottomPadding: {
    height: 32,
  },
});
