import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Share,
  Alert,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import { useAppStore } from '../../store/appStore';
import { getCalculatorById, CATEGORIES, Calculator } from '../../data/calculators';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';

const { width } = Dimensions.get('window');

export default function CalculatorScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isPremium, addToHistory } = useAppStore();
  
  const calculator = getCalculatorById(id as string);
  const [mode, setMode] = useState<'standard' | 'compare'>('standard');
  const [inputsA, setInputsA] = useState<Record<string, any>>({});
  const [inputsB, setInputsB] = useState<Record<string, any>>({});
  const [resultsA, setResultsA] = useState<Record<string, any>>({});
  const [resultsB, setResultsB] = useState<Record<string, any>>({});

  // Check if this is a premium calculator and user doesn't have premium
  const isLocked = calculator?.isPremium && !isPremium;

  // Initialize inputs with default values
  useEffect(() => {
    if (calculator) {
      const defaults: Record<string, any> = {};
      calculator.inputs.forEach((input) => {
        defaults[input.id] = input.defaultValue;
      });
      setInputsA(defaults);
      setInputsB({ ...defaults });
    }
  }, [calculator]);

  // Calculate results whenever inputs change
  useEffect(() => {
    if (calculator && calculator.calculate && Object.keys(inputsA).length > 0) {
      try {
        const newResults = calculator.calculate(inputsA);
        setResultsA(newResults);
      } catch (error) {
        console.error('Calculation error:', error);
      }
    }
  }, [inputsA, calculator]);

  useEffect(() => {
    if (calculator && calculator.calculate && Object.keys(inputsB).length > 0 && mode === 'compare') {
      try {
        const newResults = calculator.calculate(inputsB);
        setResultsB(newResults);
      } catch (error) {
        console.error('Calculation error:', error);
      }
    }
  }, [inputsB, calculator, mode]);

  const updateInputA = (inputId: string, value: any) => {
    setInputsA((prev) => ({ ...prev, [inputId]: value }));
  };

  const updateInputB = (inputId: string, value: any) => {
    setInputsB((prev) => ({ ...prev, [inputId]: value }));
  };

  const handleSave = () => {
    if (!calculator) return;
    addToHistory({
      calculatorId: calculator.id,
      calculatorName: calculator.name,
      inputs: inputsA,
      results: resultsA,
    });
    Alert.alert('Saved!', 'Calculation saved to history.');
  };

  const handleShare = async () => {
    if (!calculator) return;
    const primaryResult = calculator.results.find(r => r.isPrimary);
    const primaryValue = primaryResult ? formatResult(resultsA[primaryResult.id], primaryResult.format) : '';
    
    try {
      await Share.share({
        message: `${calculator.name}\nResult: ${primaryValue}\n\nCalculated with SmartCalc+`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleCopyResults = async () => {
    if (!calculator) return;
    const resultsText = calculator.results
      .map(r => `${r.label}: ${formatResult(resultsA[r.id], r.format)}`)
      .join('\n');
    
    await Clipboard.setStringAsync(resultsText);
    Alert.alert('Copied!', 'Results copied to clipboard.');
  };

  const formatResult = (value: any, format: string) => {
    if (value === undefined || value === null) return '—';
    switch (format) {
      case 'currency':
        return `$${parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'percent':
        return `${parseFloat(value).toFixed(1)}%`;
      case 'number':
        return parseFloat(value).toLocaleString('en-US', { maximumFractionDigits: 2 });
      default:
        return String(value);
    }
  };

  const getCategoryColor = () => {
    if (!calculator) return '#6366F1';
    return CATEGORIES.find(c => c.id === calculator.category)?.color || '#6366F1';
  };

  const getCategoryName = () => {
    if (!calculator) return '';
    return CATEGORIES.find(c => c.id === calculator.category)?.name || '';
  };

  const renderInput = (input: any, inputs: Record<string, any>, updateInput: (id: string, value: any) => void) => {
    const value = inputs[input.id];

    switch (input.type) {
      case 'number':
        return (
          <View key={input.id} style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{input.label}</Text>
            <View style={styles.numberInputContainer}>
              {input.prefix && <Text style={styles.inputPrefix}>{input.prefix}</Text>}
              <TextInput
                style={styles.numberInput}
                value={String(value || '')}
                onChangeText={(text) => {
                  const num = parseFloat(text) || 0;
                  updateInput(input.id, num);
                }}
                keyboardType="numeric"
                selectTextOnFocus
              />
              {input.suffix && <Text style={styles.inputSuffix}>{input.suffix}</Text>}
            </View>
          </View>
        );

      case 'slider':
        return (
          <View key={input.id} style={styles.inputContainer}>
            <View style={styles.sliderHeader}>
              <Text style={styles.inputLabel}>{input.label}</Text>
              <Text style={[styles.sliderValue, { color: getCategoryColor() }]}>
                {input.prefix || ''}{value}{input.suffix || ''}
              </Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={input.min || 0}
              maximumValue={input.max || 100}
              step={input.step || 1}
              value={value}
              onValueChange={(val) => updateInput(input.id, val)}
              minimumTrackTintColor={getCategoryColor()}
              maximumTrackTintColor="#E2E8F0"
              thumbTintColor={getCategoryColor()}
            />
          </View>
        );

      case 'select':
        return (
          <View key={input.id} style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{input.label}</Text>
            <View style={styles.selectContainer}>
              {input.options?.map((option: any) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.selectOption,
                    value === option.value && { backgroundColor: getCategoryColor() },
                  ]}
                  onPress={() => updateInput(input.id, option.value)}
                >
                  <Text style={[
                    styles.selectOptionText,
                    value === option.value && styles.selectOptionTextActive,
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  const renderResults = (results: Record<string, any>, label?: string) => {
    if (!calculator) return null;
    const primaryResult = calculator.results.find(r => r.isPrimary);
    const secondaryResults = calculator.results.filter(r => !r.isPrimary);

    return (
      <View style={styles.resultsCard}>
        <View style={styles.resultsHeader}>
          <View style={styles.resultsTitle}>
            <Ionicons name="bar-chart" size={18} color={getCategoryColor()} />
            <Text style={styles.resultsTitleText}>
              {label || 'RESULTS'}
            </Text>
          </View>
          {!label && (
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="bookmark" size={14} color="#F59E0B" />
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Primary Result */}
        {primaryResult && (
          <View style={styles.primaryResult}>
            <Text style={styles.primaryLabel}>{primaryResult.label.toUpperCase()}</Text>
            <Text style={[styles.primaryValue, { color: getCategoryColor() }]}>
              {formatResult(results[primaryResult.id], primaryResult.format)}
            </Text>
          </View>
        )}

        {/* Progress Bar (visual indicator) */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: getCategoryColor(), width: '60%' }]} />
        </View>

        {/* Secondary Results Grid */}
        <View style={styles.secondaryResults}>
          {secondaryResults.map((result) => (
            <View key={result.id} style={styles.secondaryResult}>
              <Text style={styles.secondaryLabel}>{result.label.toUpperCase()}</Text>
              <Text style={styles.secondaryValue}>
                {formatResult(results[result.id], result.format)}
              </Text>
            </View>
          ))}
        </View>

        {/* Explanation */}
        {!label && calculator.explanation && Object.keys(results).length > 0 && (
          <View style={styles.explanationContainer}>
            <Text style={styles.explanationText}>
              {calculator.explanation(inputsA, results)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (!calculator) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color="#EF4444" />
          <Text style={styles.errorTitle}>Calculator Not Found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isLocked) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{calculator.name}</Text>
          <View style={styles.headerRight} />
        </View>
        
        <View style={styles.lockedContainer}>
          <LinearGradient
            colors={['#FEF3C7', '#FDE68A']}
            style={styles.lockedCard}
          >
            <Ionicons name="lock-closed" size={48} color="#D97706" />
            <Text style={styles.lockedTitle}>Pro Calculator</Text>
            <Text style={styles.lockedText}>
              This calculator is available with SmartCalc+ Premium
            </Text>
            <TouchableOpacity 
              style={styles.unlockButton}
              onPress={() => router.push('/settings')}
            >
              <Text style={styles.unlockButtonText}>Unlock All 200+ Calculators</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{calculator.name}</Text>
          <TouchableOpacity 
            style={[styles.categoryBadge, { backgroundColor: getCategoryColor() + '20' }]}
          >
            <Ionicons name="cash" size={14} color={getCategoryColor()} />
            <Text style={[styles.categoryBadgeText, { color: getCategoryColor() }]}>
              {getCategoryName()}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <Text style={styles.description}>{calculator.description}</Text>

        {/* Mode Toggle */}
        <View style={styles.modeContainer}>
          <Text style={styles.modeLabel}>MODE</Text>
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'standard' && { backgroundColor: getCategoryColor() },
              ]}
              onPress={() => setMode('standard')}
            >
              <Text style={[
                styles.modeButtonText,
                mode === 'standard' && styles.modeButtonTextActive,
              ]}>Standard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeButton,
                mode === 'compare' && { backgroundColor: getCategoryColor() },
              ]}
              onPress={() => setMode('compare')}
            >
              <Ionicons 
                name="git-compare" 
                size={14} 
                color={mode === 'compare' ? '#fff' : '#64748B'} 
                style={{ marginRight: 4 }}
              />
              <Text style={[
                styles.modeButtonText,
                mode === 'compare' && styles.modeButtonTextActive,
              ]}>Compare A vs B</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {mode === 'standard' ? (
            <>
              {/* Inputs Section */}
              <View style={styles.inputsSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="settings" size={18} color={getCategoryColor()} />
                  <Text style={styles.sectionTitle}>INPUTS</Text>
                </View>
                {calculator.inputs.map((input) => renderInput(input, inputsA, updateInputA))}
              </View>

              {/* Results Section */}
              {renderResults(resultsA)}
            </>
          ) : (
            <View style={styles.compareContainer}>
              {/* Option A */}
              <View style={styles.compareColumn}>
                <View style={styles.compareHeader}>
                  <Text style={styles.compareLabel}>Option A</Text>
                </View>
                <View style={styles.compareInputs}>
                  {calculator.inputs.map((input) => renderInput(input, inputsA, updateInputA))}
                </View>
                {renderResults(resultsA, 'OPTION A')}
              </View>

              {/* Option B */}
              <View style={styles.compareColumn}>
                <View style={styles.compareHeader}>
                  <Text style={styles.compareLabel}>Option B</Text>
                </View>
                <View style={styles.compareInputs}>
                  {calculator.inputs.map((input) => renderInput(input, inputsB, updateInputB))}
                </View>
                {renderResults(resultsB, 'OPTION B')}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={handleCopyResults}>
              <Ionicons name="copy" size={18} color="#6366F1" />
              <Text style={styles.actionButtonText}>Copy Results</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
              <Ionicons name="share-social" size={18} color="#6366F1" />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backIcon: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginLeft: 12,
  },
  headerRight: {
    width: 40,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  modeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  modeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 12,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  inputsSection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  numberInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
  },
  inputPrefix: {
    fontSize: 16,
    color: '#64748B',
    marginRight: 4,
  },
  numberInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
  },
  inputSuffix: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 4,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selectOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
    marginBottom: 8,
  },
  selectOptionText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  selectOptionTextActive: {
    color: '#fff',
  },
  resultsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultsTitleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  saveButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
    marginLeft: 4,
  },
  primaryResult: {
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    letterSpacing: 1,
  },
  primaryValue: {
    fontSize: 40,
    fontWeight: '700',
    marginTop: 4,
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  secondaryResults: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  secondaryResult: {
    width: '50%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  secondaryLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  secondaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 4,
  },
  explanationContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  explanationText: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 8,
  },
  compareContainer: {
    paddingHorizontal: 16,
  },
  compareColumn: {
    marginBottom: 16,
  },
  compareHeader: {
    backgroundColor: '#6366F1',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  compareLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  compareInputs: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 16,
  },
  backButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  lockedCard: {
    width: '100%',
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
  },
  lockedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#92400E',
    marginTop: 16,
  },
  lockedText: {
    fontSize: 15,
    color: '#B45309',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  unlockButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
  },
  unlockButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  bottomPadding: {
    height: 32,
  },
});
