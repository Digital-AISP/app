import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../store/appStore';
import { LinearGradient } from 'expo-linear-gradient';

export default function SettingsScreen() {
  const router = useRouter();
  const { isPremium, setIsPremium, clearHistory, setHasCompletedOnboarding } = useAppStore();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleSubscribe = () => {
    Alert.alert(
      'Upgrade to Premium',
      'Choose your subscription plan:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Monthly ($4.99/mo)', 
          onPress: () => {
            setIsPremium(true);
            Alert.alert('Success!', 'You are now a premium member!');
          }
        },
        { 
          text: 'Yearly ($39.99/yr)', 
          onPress: () => {
            setIsPremium(true);
            Alert.alert('Success!', 'You are now a premium member!');
          }
        },
      ]
    );
  };

  const handleRestartOnboarding = () => {
    Alert.alert(
      'Restart Onboarding',
      'This will show the onboarding screens again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restart', 
          onPress: () => {
            setHasCompletedOnboarding(false);
            router.replace('/onboarding');
          }
        },
      ]
    );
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
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Premium Card */}
        {!isPremium ? (
          <TouchableOpacity style={styles.premiumCard} onPress={handleSubscribe}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.premiumGradient}
            >
              <View style={styles.premiumContent}>
                <Ionicons name="star" size={40} color="#fff" />
                <View style={styles.premiumTextContainer}>
                  <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                  <Text style={styles.premiumSubtitle}>Unlock all 200+ calculators</Text>
                </View>
              </View>
              <View style={styles.premiumFeatures}>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#fff" />
                  <Text style={styles.featureText}>200+ calculators</Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#fff" />
                  <Text style={styles.featureText}>Unlimited history</Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#fff" />
                  <Text style={styles.featureText}>Advanced compare mode</Text>
                </View>
              </View>
              <View style={styles.pricingRow}>
                <Text style={styles.priceText}>$4.99/month or $39.99/year</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.premiumActiveCard}>
            <Ionicons name="star" size={32} color="#F59E0B" />
            <View style={styles.premiumActiveText}>
              <Text style={styles.premiumActiveTitle}>Premium Active</Text>
              <Text style={styles.premiumActiveSubtitle}>You have access to all features</Text>
            </View>
            <TouchableOpacity onPress={() => setIsPremium(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Settings Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#E2E8F0', true: '#C7D2FE' }}
              thumbColor={notifications ? '#6366F1' : '#94A3B8'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="moon" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#E2E8F0', true: '#C7D2FE' }}
              thumbColor={darkMode ? '#6366F1' : '#94A3B8'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => router.push('/history')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="time" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Calculation History</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow}
            onPress={handleClearHistory}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="trash" size={22} color="#EF4444" />
              <Text style={[styles.settingLabel, { color: '#EF4444' }]}>Clear History</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>
          
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={handleRestartOnboarding}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="refresh" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Restart Onboarding</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="document-text" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="document" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Terms of Service</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="mail" size={22} color="#64748B" />
              <Text style={styles.settingLabel}>Contact Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>SmartCalc+ v1.0.0</Text>
        </View>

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
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
  },
  premiumCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
  },
  premiumGradient: {
    padding: 24,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumTextContainer: {
    marginLeft: 16,
  },
  premiumTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  premiumSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  premiumFeatures: {
    marginTop: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#fff',
    marginLeft: 8,
  },
  pricingRow: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  premiumActiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  premiumActiveText: {
    flex: 1,
    marginLeft: 12,
  },
  premiumActiveTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
  },
  premiumActiveSubtitle: {
    fontSize: 13,
    color: '#B45309',
    marginTop: 2,
  },
  cancelText: {
    fontSize: 14,
    color: '#EF4444',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: '#1E293B',
    marginLeft: 12,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  versionText: {
    fontSize: 13,
    color: '#94A3B8',
  },
  bottomPadding: {
    height: 32,
  },
});
