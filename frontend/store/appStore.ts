import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CalculationHistory {
  id: string;
  calculatorId: string;
  calculatorName: string;
  inputs: Record<string, any>;
  results: Record<string, any>;
  timestamp: number;
}

interface AppState {
  isPremium: boolean;
  hasCompletedOnboarding: boolean;
  userInterests: string[];
  calculationHistory: CalculationHistory[];
  setIsPremium: (value: boolean) => void;
  setHasCompletedOnboarding: (value: boolean) => void;
  setUserInterests: (interests: string[]) => void;
  addToHistory: (calculation: Omit<CalculationHistory, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  isPremium: false,
  hasCompletedOnboarding: false,
  userInterests: [],
  calculationHistory: [],

  setIsPremium: (value) => {
    set({ isPremium: value });
    get().saveToStorage();
  },

  setHasCompletedOnboarding: (value) => {
    set({ hasCompletedOnboarding: value });
    get().saveToStorage();
  },

  setUserInterests: (interests) => {
    set({ userInterests: interests });
    get().saveToStorage();
  },

  addToHistory: (calculation) => {
    const newCalc: CalculationHistory = {
      ...calculation,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    const { isPremium, calculationHistory } = get();
    const maxHistory = isPremium ? 1000 : 5;
    const newHistory = [newCalc, ...calculationHistory].slice(0, maxHistory);
    set({ calculationHistory: newHistory });
    get().saveToStorage();
  },

  clearHistory: () => {
    set({ calculationHistory: [] });
    get().saveToStorage();
  },

  loadFromStorage: async () => {
    try {
      const data = await AsyncStorage.getItem('smartcalc_data');
      if (data) {
        const parsed = JSON.parse(data);
        set({
          isPremium: parsed.isPremium || false,
          hasCompletedOnboarding: parsed.hasCompletedOnboarding || false,
          userInterests: parsed.userInterests || [],
          calculationHistory: parsed.calculationHistory || [],
        });
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },

  saveToStorage: async () => {
    try {
      const { isPremium, hasCompletedOnboarding, userInterests, calculationHistory } = get();
      await AsyncStorage.setItem(
        'smartcalc_data',
        JSON.stringify({ isPremium, hasCompletedOnboarding, userInterests, calculationHistory })
      );
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },
}));
