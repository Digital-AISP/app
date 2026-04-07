import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../store/appStore';
import { CATEGORIES, FREE_CALCULATORS, PREMIUM_CALCULATORS, getCalculatorsByCategory } from '../../data/calculators';
import { LinearGradient } from 'expo-linear-gradient';

const HERO_IMAGE_URL = 'https://customer-assets.emergentagent.com/job_calc-compare/artifacts/w0x4d9mr_Gemini_Generated_Image_2d80ko2d80ko2d80%20%281%29.png';
const BODY_IMAGE_URL = 'https://customer-assets.emergentagent.com/job_calc-compare/artifacts/vqb9wzqc_Gemini_Generated_Image_jx1lbajx1lbajx1l%20%281%29.png';
const TRAVEL_IMAGE_URL = 'https://customer-assets.emergentagent.com/job_calc-compare/artifacts/1qkcbkj4_Gemini_Generated_Image_rxbm4trxbm4trxbm.png';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function HomeScreen() {
  const router = useRouter();
  const { isPremium } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');

  const featuredCalcs = FREE_CALCULATORS.slice(0, 6);
  const moneyCalcs = FREE_CALCULATORS.filter(c => c.category === 'money').slice(0, 4);
  const lifeCalcs = FREE_CALCULATORS.filter(c => c.category === 'life').slice(0, 4);

  const navigateToCalculator = (calcId: string, isPremiumCalc: boolean) => {
    if (isPremiumCalc && !isPremium) {
      // Show premium modal - for now just navigate
      router.push(`/calculator/${calcId}`);
    } else {
      router.push(`/calculator/${calcId}`);
    }
  };

  const getCategoryColor = (categoryId: string) => {
    return CATEGORIES.find(c => c.id === categoryId)?.color || '#6366F1';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>SmartCalc+</Text>
          <Text style={styles.subtitle}>Your everyday calculator companion</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search calculators..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Hero Banner */}
        <TouchableOpacity 
          style={styles.heroBanner}
          onPress={() => router.push('/browse')}
        >
          <ImageBackground
            source={{ uri: HERO_IMAGE_URL }}
            style={styles.heroImageBg}
            imageStyle={styles.heroImageStyle}
            resizeMode="cover"
          >
            <View style={styles.heroOverlay}>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroTitle}>Make More Money</Text>
                <Text style={styles.heroSubtitle}>12 calculators • Most used</Text>
              </View>
              <View style={styles.heroButtonContainer}>
                <TouchableOpacity style={styles.heroButton} onPress={() => router.push('/browse')}>
                  <Text style={styles.heroButtonText}>Quick Actions</Text>
                  <Ionicons name="arrow-forward" size={16} color="#1a472a" />
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
        </TouchableOpacity>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity onPress={() => router.push('/browse')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryCard, { backgroundColor: category.color + '15' }]}
                onPress={() => router.push({ pathname: '/browse', params: { category: category.id } })}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <Ionicons name={category.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.categoryDesc}>{category.description}</Text>
                <Text style={[styles.categoryCount, { color: category.color }]}>
                  {getCalculatorsByCategory(category.id).length} tools
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Calculators */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Calculators</Text>
            <TouchableOpacity onPress={() => router.push('/browse')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.calculatorsGrid}>
            {featuredCalcs.map((calc) => (
              <TouchableOpacity
                key={calc.id}
                style={styles.calculatorCard}
                onPress={() => navigateToCalculator(calc.id, calc.isPremium)}
              >
                <View style={[styles.calcIconContainer, { backgroundColor: getCategoryColor(calc.category) + '15' }]}>
                  <Ionicons name={calc.icon as any} size={28} color={getCategoryColor(calc.category)} />
                </View>
                <Text style={styles.calcName} numberOfLines={1}>{calc.name}</Text>
                <Text style={styles.calcDesc} numberOfLines={2}>{calc.description}</Text>
                {calc.isPremium && (
                  <View style={styles.proBadge}>
                    <Ionicons name="star" size={10} color="#F59E0B" />
                    <Text style={styles.proBadgeText}>PRO</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Travel Tools */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.travelBanner}
            onPress={() => router.push({ pathname: '/browse', params: { category: 'travel' } })}
          >
            <ImageBackground
              source={{ uri: TRAVEL_IMAGE_URL }}
              style={styles.travelImageBg}
              imageStyle={styles.travelImageStyle}
              resizeMode="cover"
            >
              <View style={styles.travelOverlay}>
                <View style={styles.travelTextContainer}>
                  <Text style={styles.travelBannerTitle}>Travel Toolkit</Text>
                  <Text style={styles.travelBannerSubtitle}>Currency, cost calculators</Text>
                </View>
                <View style={styles.travelButtonContainer}>
                  <TouchableOpacity style={styles.travelButton} onPress={() => router.push({ pathname: '/browse', params: { category: 'travel' } })}>
                    <Text style={styles.travelButtonText}>Start Now</Text>
                    <Ionicons name="arrow-forward" size={16} color="#0891B2" />
                  </TouchableOpacity>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        </View>

        {/* Life Tools */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.bodyBanner}
            onPress={() => router.push({ pathname: '/browse', params: { category: 'life' } })}
          >
            <ImageBackground
              source={{ uri: BODY_IMAGE_URL }}
              style={styles.bodyImageBg}
              imageStyle={styles.bodyImageStyle}
              resizeMode="cover"
            >
              <View style={styles.bodyOverlay}>
                <View style={styles.bodyTextContainer}>
                  <Text style={styles.bodyBannerTitle}>Transform Your Body</Text>
                  <Text style={styles.bodyBannerSubtitle}>Calorie, BMI & nutrition tools</Text>
                </View>
                <View style={styles.bodyButtonContainer}>
                  <TouchableOpacity style={styles.bodyButton} onPress={() => router.push({ pathname: '/browse', params: { category: 'life' } })}>
                    <Text style={styles.bodyButtonText}>Start Now</Text>
                    <Ionicons name="arrow-forward" size={16} color="#EC4899" />
                  </TouchableOpacity>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        </View>

        {/* Premium Upsell */}
        {!isPremium && (
          <View style={styles.section}>
            <TouchableOpacity style={styles.premiumCard} onPress={() => router.push('/settings')}>
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.premiumGradient}
              >
                <Ionicons name="star" size={32} color="#fff" />
                <View style={styles.premiumText}>
                  <Text style={styles.premiumTitle}>Unlock 200+ Calculators</Text>
                  <Text style={styles.premiumSubtitle}>Unlimited history & compare features</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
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
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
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
  heroBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 180,
  },
  heroImageBg: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  heroImageStyle: {
    borderRadius: 16,
  },
  heroOverlay: {
    padding: 20,
    paddingTop: 60,
    flex: 1,
    justifyContent: 'flex-end',
  },
  heroTextContainer: {
    marginBottom: 12,
  },
  heroButtonContainer: {
    alignItems: 'flex-end',
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5E6B8',
    alignSelf: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  heroButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a472a',
    marginRight: 6,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  categoriesScroll: {
    paddingLeft: 16,
  },
  categoryCard: {
    width: 140,
    padding: 16,
    borderRadius: 16,
    marginRight: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  categoryDesc: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  categoryCount: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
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
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  proBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
    marginLeft: 4,
  },
  categoryBanner: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  categoryBannerGradient: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  categoryBannerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  categoryBannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  categoryBannerButtonText: {
    fontSize: 13,
    fontWeight: '600',
    marginRight: 4,
  },
  bodyBanner: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 160,
  },
  bodyImageBg: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bodyImageStyle: {
    borderRadius: 16,
  },
  bodyOverlay: {
    padding: 20,
    flex: 1,
    justifyContent: 'flex-end',
  },
  bodyTextContainer: {
    marginBottom: 12,
  },
  bodyButtonContainer: {
    alignItems: 'flex-start',
  },
  bodyBannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  bodyBannerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  bodyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bodyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EC4899',
    marginRight: 6,
  },
  travelBanner: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 160,
  },
  travelImageBg: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  travelImageStyle: {
    borderRadius: 16,
  },
  travelOverlay: {
    padding: 20,
    flex: 1,
    justifyContent: 'flex-end',
  },
  travelTextContainer: {
    marginBottom: 12,
  },
  travelButtonContainer: {
    alignItems: 'flex-start',
  },
  travelBannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  travelBannerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  travelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  travelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0891B2',
    marginRight: 6,
  },
  premiumCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  premiumGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  premiumText: {
    flex: 1,
    marginLeft: 16,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  premiumSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  bottomPadding: {
    height: 32,
  },
});
