import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/appStore';
import { LinearGradient } from 'expo-linear-gradient';
import { CATEGORIES } from '../data/calculators';

const { width, height } = Dimensions.get('window');

const INTEREST_OPTIONS = [
  { id: 'money', name: 'Money & Finance', icon: 'cash', color: '#10B981', selected: false },
  { id: 'work', name: 'Work & Career', icon: 'briefcase', color: '#6366F1', selected: false },
  { id: 'life', name: 'Health & Wellness', icon: 'heart', color: '#EC4899', selected: false },
  { id: 'daily', name: 'Everyday Decisions', icon: 'today', color: '#F59E0B', selected: false },
  { id: 'tech', name: 'Tech & Digital', icon: 'phone-portrait', color: '#8B5CF6', selected: false },
  { id: 'education', name: 'Education', icon: 'school', color: '#3B82F6', selected: false },
  { id: 'business', name: 'Business', icon: 'necktie', color: '#d2bf15', selected: false },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setHasCompletedOnboarding, setUserInterests } = useAppStore();
  const [step, setStep] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    setUserInterests(selectedInterests);
    setHasCompletedOnboarding(true);
    router.replace('/');
  };

  const handleSkip = () => {
    setHasCompletedOnboarding(true);
    router.replace('/');
  };

  const renderWelcome = () => (
    <View style={styles.slideContainer}>
      <LinearGradient
        colors={['#6366F1', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.welcomeGradient}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="calculator" size={64} color="#6366F1" />
        </View>
        <Text style={styles.welcomeTitle}>Welcome to SmartCalc+</Text>
        <Text style={styles.welcomeSubtitle}>
          Your everyday calculator companion for money, work, life, and more
        </Text>
      </LinearGradient>

      <View style={styles.features}>
        <View style={styles.featureItem}>
          <View style={[styles.featureIcon, { backgroundColor: '#10B98115' }]}>
            <Ionicons name="flash" size={24} color="#10B981" />
          </View>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Lightning Fast</Text>
            <Text style={styles.featureDesc}>Get results instantly as you type</Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <View style={[styles.featureIcon, { backgroundColor: '#6366F115' }]}>
            <Ionicons name="apps" size={24} color="#6366F1" />
          </View>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>200+ Calculators</Text>
            <Text style={styles.featureDesc}>Tools for every life decision</Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <View style={[styles.featureIcon, { backgroundColor: '#EC489915' }]}>
            <Ionicons name="git-compare" size={24} color="#EC4899" />
          </View>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Compare Mode</Text>
            <Text style={styles.featureDesc}>Side-by-side Option A vs B</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={() => setStep(1)}>
        <Text style={styles.primaryButtonText}>Get Started</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderInterests = () => (
    <View style={styles.slideContainer}>
      <View style={styles.interestsHeader}>
        <Text style={styles.interestsTitle}>What do you want{"\n"}help calculating?</Text>
        <Text style={styles.interestsSubtitle}>
          Select your interests and we'll personalize your experience
        </Text>
      </View>

      <ScrollView style={styles.interestsList} showsVerticalScrollIndicator={false}>
        {INTEREST_OPTIONS.map((interest) => {
          const isSelected = selectedInterests.includes(interest.id);
          return (
            <TouchableOpacity
              key={interest.id}
              style={[
                styles.interestCard,
                isSelected && { borderColor: interest.color, borderWidth: 2 },
              ]}
              onPress={() => toggleInterest(interest.id)}
            >
              <View style={[styles.interestIcon, { backgroundColor: interest.color + '15' }]}>
                <Ionicons name={interest.icon as any} size={28} color={interest.color} />
              </View>
              <Text style={styles.interestName}>{interest.name}</Text>
              <View style={[
                styles.checkbox,
                isSelected && { backgroundColor: interest.color, borderColor: interest.color },
              ]}>
                {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleSkip}>
          <Text style={styles.secondaryButtonText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.primaryButton, 
            { flex: 1, marginLeft: 12 },
            selectedInterests.length === 0 && styles.disabledButton
          ]} 
          onPress={handleComplete}
          disabled={selectedInterests.length === 0}
        >
          <Text style={styles.primaryButtonText}>
            {selectedInterests.length > 0 ? "Let's Go!" : 'Select at least one'}
          </Text>
          {selectedInterests.length > 0 && <Ionicons name="arrow-forward" size={20} color="#fff" />}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Dots */}
      <View style={styles.progressDots}>
        <View style={[styles.dot, step === 0 && styles.dotActive]} />
        <View style={[styles.dot, step === 1 && styles.dotActive]} />
      </View>

      {step === 0 ? renderWelcome() : renderInterests()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#6366F1',
    width: 24,
  },
  slideContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  welcomeGradient: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  features: {
    flex: 1,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    marginLeft: 16,
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  featureDesc: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366F1',
    paddingVertical: 16,
    borderRadius: 14,
    marginBottom: 24,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginRight: 8,
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  interestsHeader: {
    marginBottom: 24,
  },
  interestsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
    lineHeight: 36,
  },
  interestsSubtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
  },
  interestsList: {
    flex: 1,
  },
  interestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  interestIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  interestName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginLeft: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
