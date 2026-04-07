import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../../store/appStore';
import { CATEGORIES, ALL_CALCULATORS, getCalculatorsByCategory } from '../../data/calculators';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function BrowseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isPremium } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    params.category as string || null
  );

  const filteredCalculators = useMemo(() => {
    let calcs = selectedCategory 
      ? getCalculatorsByCategory(selectedCategory)
      : ALL_CALCULATORS;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      calcs = calcs.filter(
        calc => 
          calc.name.toLowerCase().includes(query) ||
          calc.description.toLowerCase().includes(query)
      );
    }
    
    return calcs;
  }, [selectedCategory, searchQuery]);

  const getCategoryColor = (categoryId: string) => {
    return CATEGORIES.find(c => c.id === categoryId)?.color || '#6366F1';
  };

  const navigateToCalculator = (calcId: string, isPremiumCalc: boolean) => {
    if (isPremiumCalc && !isPremium) {
      router.push(`/calculator/${calcId}`);
    } else {
      router.push(`/calculator/${calcId}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Browse Calculators</Text>
        <Text style={styles.subtitle}>{ALL_CALCULATORS.length} calculators available</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search calculators..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#94A3B8" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Categories Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        <TouchableOpacity
          style={[
            styles.categoryChip,
            !selectedCategory && styles.categoryChipActive,
          ]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[
            styles.categoryChipText,
            !selectedCategory && styles.categoryChipTextActive,
          ]}>All</Text>
        </TouchableOpacity>
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && { backgroundColor: category.color },
            ]}
            onPress={() => setSelectedCategory(
              selectedCategory === category.id ? null : category.id
            )}
          >
            <Ionicons 
              name={category.icon as any} 
              size={16} 
              color={selectedCategory === category.id ? '#fff' : '#64748B'} 
              style={styles.categoryChipIcon}
            />
            <Text style={[
              styles.categoryChipText,
              selectedCategory === category.id && styles.categoryChipTextActive,
            ]}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Calculator Grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {filteredCalculators.length} {filteredCalculators.length === 1 ? 'calculator' : 'calculators'}
          </Text>
          {selectedCategory && (
            <TouchableOpacity 
              style={styles.clearFilter}
              onPress={() => setSelectedCategory(null)}
            >
              <Text style={styles.clearFilterText}>Clear filter</Text>
              <Ionicons name="close" size={16} color="#6366F1" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.calculatorsGrid}>
          {filteredCalculators.map((calc) => (
            <TouchableOpacity
              key={calc.id}
              style={[
                styles.calculatorCard,
                calc.isPremium && !isPremium && styles.premiumCard,
              ]}
              onPress={() => navigateToCalculator(calc.id, calc.isPremium)}
            >
              <View style={[
                styles.calcIconContainer, 
                { backgroundColor: getCategoryColor(calc.category) + '15' }
              ]}>
                <Ionicons 
                  name={calc.icon as any} 
                  size={26} 
                  color={getCategoryColor(calc.category)} 
                />
              </View>
              <Text style={styles.calcName} numberOfLines={1}>{calc.name}</Text>
              <Text style={styles.calcDesc} numberOfLines={2}>{calc.description}</Text>
              
              {/* Category Badge */}
              <View style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(calc.category) + '20' }
              ]}>
                <Text style={[
                  styles.categoryBadgeText,
                  { color: getCategoryColor(calc.category) }
                ]}>
                  {CATEGORIES.find(c => c.id === calc.category)?.name}
                </Text>
              </View>

              {/* Pro Badge */}
              {calc.isPremium && (
                <View style={styles.proBadge}>
                  <Ionicons name="lock-closed" size={10} color="#F59E0B" />
                  <Text style={styles.proBadgeText}>PRO</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* No Results */}
        {filteredCalculators.length === 0 && (
          <View style={styles.noResults}>
            <Ionicons name="search" size={48} color="#CBD5E1" />
            <Text style={styles.noResultsText}>No calculators found</Text>
            <Text style={styles.noResultsSubtext}>Try adjusting your search or filters</Text>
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
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
  },
  categoriesContainer: {
    marginTop: 16,
    height: 44,
    minHeight: 44,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryChipActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  categoryChipIcon: {
    marginRight: 6,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  resultsCount: {
    fontSize: 14,
    color: '#64748B',
  },
  clearFilter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearFilterText: {
    fontSize: 14,
    color: '#6366F1',
    marginRight: 4,
  },
  calculatorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  calculatorCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    margin: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  premiumCard: {
    opacity: 0.85,
  },
  calcIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  calcName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  calcDesc: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 16,
    minHeight: 32,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  proBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  proBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
    marginLeft: 4,
  },
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 16,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 4,
  },
  bottomPadding: {
    height: 32,
  },
});
