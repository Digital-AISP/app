export interface CalculatorInput {
  id: string;
  label: string;
  type: 'number' | 'slider' | 'toggle' | 'select';
  min?: number;
  max?: number;
  step?: number;
  defaultValue: number | boolean | string;
  prefix?: string;
  suffix?: string;
  options?: { label: string; value: string }[];
}

export interface CalculatorResult {
  id: string;
  label: string;
  format: 'currency' | 'number' | 'percent' | 'text';
  isPrimary?: boolean;
}

export interface Calculator {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  isPremium: boolean;
  inputs: CalculatorInput[];
  results: CalculatorResult[];
  calculate: (inputs: Record<string, any>) => Record<string, any>;
  explanation: (inputs: Record<string, any>, results: Record<string, any>) => string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  { id: 'money', name: 'Money', icon: 'cash', color: '#10B981', description: 'Finance & savings' },
  { id: 'work', name: 'Work', icon: 'briefcase', color: '#6366F1', description: 'Career & business' },
  { id: 'life', name: 'Life', icon: 'heart', color: '#EC4899', description: 'Health & wellness' },
  { id: 'daily', name: 'Daily', icon: 'today', color: '#F59E0B', description: 'Everyday decisions' },
  { id: 'tech', name: 'Tech', icon: 'phone-portrait', color: '#8B5CF6', description: 'Digital & data' },
  { id: 'education', name: 'Education', icon: 'school', color: '#3B82F6', description: 'Learning & grades' },
  { id: 'travel', name: 'Travel', icon: 'airplane', color: '#14B8A6', description: 'Trips & planning' },
  { id: 'home', name: 'Home', icon: 'home', color: '#F97316', description: 'House & living' },
  { id: 'business', name: 'Business', icon: 'store', color: '#d2bf15', description: 'Trade & Commerce' },
];

// FREE TIER CALCULATORS (20)
export const FREE_CALCULATORS: Calculator[] = [
  // MONEY CATEGORY
  {
    id: 'tip-calculator',
    name: 'Tip Calculator',
    description: 'Calculate tip amount and split the bill among your group',
    category: 'money',
    icon: 'restaurant',
    isPremium: false,
    inputs: [
      { id: 'billAmount', label: 'Bill Amount', type: 'number', defaultValue: 50, prefix: '$' },
      { id: 'tipPercent', label: 'Tip Percentage', type: 'slider', min: 0, max: 30, step: 1, defaultValue: 18, suffix: '%' },
      { id: 'numPeople', label: 'Number of People', type: 'number', defaultValue: 2, min: 1, max: 50 },
    ],
    results: [
      { id: 'perPerson', label: 'Per Person', format: 'currency', isPrimary: true },
      { id: 'tipTotal', label: 'Tip Total', format: 'currency' },
      { id: 'billTotal', label: 'Bill Total', format: 'currency' },
      { id: 'tipPerPerson', label: 'Tip Per Person', format: 'currency' },
    ],
    calculate: (inputs) => {
      const tipAmount = inputs.billAmount * (inputs.tipPercent / 100);
      const total = inputs.billAmount + tipAmount;
      return {
        perPerson: total / inputs.numPeople,
        tipTotal: tipAmount,
        billTotal: total,
        tipPerPerson: tipAmount / inputs.numPeople,
      };
    },
    explanation: (inputs, results) => 
      `A ${inputs.tipPercent}% tip on $${inputs.billAmount.toFixed(2)} adds $${results.tipTotal.toFixed(2)} to your bill. Split ${inputs.numPeople} ways, each person pays $${results.perPerson.toFixed(2)}.`,
  },
  {
    id: 'compound-interest',
    name: 'Compound Interest',
    description: 'See how your money grows over time with compound interest',
    category: 'money',
    icon: 'trending-up',
    isPremium: false,
    inputs: [
      { id: 'principal', label: 'Initial Amount', type: 'number', defaultValue: 1000, prefix: '$' },
      { id: 'rate', label: 'Annual Interest Rate', type: 'slider', min: 0, max: 20, step: 0.5, defaultValue: 7, suffix: '%' },
      { id: 'years', label: 'Time Period (Years)', type: 'slider', min: 1, max: 40, step: 1, defaultValue: 10 },
      { id: 'monthlyAdd', label: 'Monthly Contribution', type: 'number', defaultValue: 100, prefix: '$' },
    ],
    results: [
      { id: 'finalAmount', label: 'Final Amount', format: 'currency', isPrimary: true },
      { id: 'totalContributions', label: 'Total Contributions', format: 'currency' },
      { id: 'interestEarned', label: 'Interest Earned', format: 'currency' },
      { id: 'growthPercent', label: 'Total Growth', format: 'percent' },
    ],
    calculate: (inputs) => {
      const r = inputs.rate / 100 / 12;
      const n = inputs.years * 12;
      const futureValuePrincipal = inputs.principal * Math.pow(1 + r, n);
      const futureValueSeries = inputs.monthlyAdd * ((Math.pow(1 + r, n) - 1) / r);
      const finalAmount = futureValuePrincipal + futureValueSeries;
      const totalContributions = inputs.principal + (inputs.monthlyAdd * n);
      return {
        finalAmount,
        totalContributions,
        interestEarned: finalAmount - totalContributions,
        growthPercent: ((finalAmount - totalContributions) / totalContributions) * 100,
      };
    },
    explanation: (inputs, results) => 
      `Starting with $${inputs.principal.toLocaleString()} and adding $${inputs.monthlyAdd}/month at ${inputs.rate}% interest, you'll have $${results.finalAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} after ${inputs.years} years.`,
  },
  {
    id: 'mortgage-calculator',
    name: 'Mortgage Calculator',
    description: 'Calculate monthly mortgage payments and total cost',
    category: 'money',
    icon: 'home',
    isPremium: false,
    inputs: [
      { id: 'homePrice', label: 'Home Price', type: 'number', defaultValue: 350000, prefix: '$' },
      { id: 'downPayment', label: 'Down Payment', type: 'slider', min: 0, max: 50, step: 1, defaultValue: 20, suffix: '%' },
      { id: 'interestRate', label: 'Interest Rate', type: 'slider', min: 1, max: 15, step: 0.125, defaultValue: 6.5, suffix: '%' },
      { id: 'loanTerm', label: 'Loan Term (Years)', type: 'select', defaultValue: '30', options: [{ label: '15 years', value: '15' }, { label: '20 years', value: '20' }, { label: '30 years', value: '30' }] },
    ],
    results: [
      { id: 'monthlyPayment', label: 'Monthly Payment', format: 'currency', isPrimary: true },
      { id: 'loanAmount', label: 'Loan Amount', format: 'currency' },
      { id: 'totalInterest', label: 'Total Interest', format: 'currency' },
      { id: 'totalCost', label: 'Total Cost', format: 'currency' },
    ],
    calculate: (inputs) => {
      const downPaymentAmount = inputs.homePrice * (inputs.downPayment / 100);
      const loanAmount = inputs.homePrice - downPaymentAmount;
      const monthlyRate = inputs.interestRate / 100 / 12;
      const numPayments = parseInt(inputs.loanTerm) * 12;
      const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
      const totalCost = monthlyPayment * numPayments;
      return {
        monthlyPayment,
        loanAmount,
        totalInterest: totalCost - loanAmount,
        totalCost,
      };
    },
    explanation: (inputs, results) => 
      `With ${inputs.downPayment}% down on a $${inputs.homePrice.toLocaleString()} home at ${inputs.interestRate}% for ${inputs.loanTerm} years, your monthly payment is $${results.monthlyPayment.toFixed(2)}.`,
  },
  {
    id: 'savings-goal',
    name: 'Savings Goal',
    description: 'Calculate how long to reach your savings goal',
    category: 'money',
    icon: 'wallet',
    isPremium: false,
    inputs: [
      { id: 'targetAmount', label: 'Savings Goal', type: 'number', defaultValue: 10000, prefix: '$' },
      { id: 'currentSavings', label: 'Current Savings', type: 'number', defaultValue: 1000, prefix: '$' },
      { id: 'monthlyContrib', label: 'Monthly Savings', type: 'number', defaultValue: 500, prefix: '$' },
      { id: 'interestRate', label: 'Expected Return', type: 'slider', min: 0, max: 12, step: 0.5, defaultValue: 4, suffix: '%' },
    ],
    results: [
      { id: 'monthsToGoal', label: 'Months to Goal', format: 'number', isPrimary: true },
      { id: 'totalSaved', label: 'Total Saved', format: 'currency' },
      { id: 'interestEarned', label: 'Interest Earned', format: 'currency' },
      { id: 'targetDate', label: 'Target Date', format: 'text' },
    ],
    calculate: (inputs) => {
      const monthlyRate = inputs.interestRate / 100 / 12;
      let balance = inputs.currentSavings;
      let months = 0;
      while (balance < inputs.targetAmount && months < 600) {
        balance = balance * (1 + monthlyRate) + inputs.monthlyContrib;
        months++;
      }
      const totalSaved = inputs.currentSavings + (inputs.monthlyContrib * months);
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() + months);
      return {
        monthsToGoal: months,
        totalSaved,
        interestEarned: balance - totalSaved,
        targetDate: targetDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      };
    },
    explanation: (inputs, results) => 
      `Saving $${inputs.monthlyContrib}/month at ${inputs.interestRate}% return, you'll reach your $${inputs.targetAmount.toLocaleString()} goal in ${results.monthsToGoal} months (${results.targetDate}).`,
  },
  {
    id: 'discount-calculator',
    name: 'Discount Calculator',
    description: 'Calculate sale prices and savings',
    category: 'money',
    icon: 'pricetag',
    isPremium: false,
    inputs: [
      { id: 'originalPrice', label: 'Original Price', type: 'number', defaultValue: 100, prefix: '$' },
      { id: 'discountPercent', label: 'Discount', type: 'slider', min: 0, max: 90, step: 5, defaultValue: 25, suffix: '%' },
      { id: 'taxRate', label: 'Tax Rate', type: 'slider', min: 0, max: 15, step: 0.5, defaultValue: 8, suffix: '%' },
    ],
    results: [
      { id: 'finalPrice', label: 'Final Price', format: 'currency', isPrimary: true },
      { id: 'savings', label: 'You Save', format: 'currency' },
      { id: 'discountedPrice', label: 'Before Tax', format: 'currency' },
      { id: 'taxAmount', label: 'Tax Amount', format: 'currency' },
    ],
    calculate: (inputs) => {
      const savings = inputs.originalPrice * (inputs.discountPercent / 100);
      const discountedPrice = inputs.originalPrice - savings;
      const taxAmount = discountedPrice * (inputs.taxRate / 100);
      return {
        finalPrice: discountedPrice + taxAmount,
        savings,
        discountedPrice,
        taxAmount,
      };
    },
    explanation: (inputs, results) => 
      `${inputs.discountPercent}% off $${inputs.originalPrice.toFixed(2)} saves you $${results.savings.toFixed(2)}. With ${inputs.taxRate}% tax, the final price is $${results.finalPrice.toFixed(2)}.`,
  },

  // WORK CATEGORY
  {
    id: 'hourly-salary',
    name: 'Hourly to Salary',
    description: 'Convert hourly wage to annual salary and vice versa',
    category: 'work',
    icon: 'time',
    isPremium: false,
    inputs: [
      { id: 'hourlyRate', label: 'Hourly Rate', type: 'number', defaultValue: 25, prefix: '$' },
      { id: 'hoursPerWeek', label: 'Hours Per Week', type: 'slider', min: 10, max: 60, step: 1, defaultValue: 40 },
      { id: 'weeksPerYear', label: 'Weeks Per Year', type: 'slider', min: 40, max: 52, step: 1, defaultValue: 50 },
    ],
    results: [
      { id: 'annualSalary', label: 'Annual Salary', format: 'currency', isPrimary: true },
      { id: 'monthlySalary', label: 'Monthly', format: 'currency' },
      { id: 'biweekly', label: 'Bi-weekly', format: 'currency' },
      { id: 'weekly', label: 'Weekly', format: 'currency' },
    ],
    calculate: (inputs) => {
      const weekly = inputs.hourlyRate * inputs.hoursPerWeek;
      const annual = weekly * inputs.weeksPerYear;
      return {
        annualSalary: annual,
        monthlySalary: annual / 12,
        biweekly: weekly * 2,
        weekly,
      };
    },
    explanation: (inputs, results) => 
      `At $${inputs.hourlyRate}/hour for ${inputs.hoursPerWeek} hours/week, you earn $${results.annualSalary.toLocaleString()} per year ($${results.monthlySalary.toFixed(2)}/month).`,
  },
  {
    id: 'profit-margin',
    name: 'Profit Margin',
    description: 'Calculate profit margin and markup percentages',
    category: 'work',
    icon: 'stats-chart',
    isPremium: false,
    inputs: [
      { id: 'cost', label: 'Cost Price', type: 'number', defaultValue: 50, prefix: '$' },
      { id: 'sellingPrice', label: 'Selling Price', type: 'number', defaultValue: 75, prefix: '$' },
    ],
    results: [
      { id: 'profitMargin', label: 'Profit Margin', format: 'percent', isPrimary: true },
      { id: 'profit', label: 'Profit', format: 'currency' },
      { id: 'markup', label: 'Markup', format: 'percent' },
      { id: 'costRatio', label: 'Cost Ratio', format: 'percent' },
    ],
    calculate: (inputs) => {
      const profit = inputs.sellingPrice - inputs.cost;
      return {
        profitMargin: (profit / inputs.sellingPrice) * 100,
        profit,
        markup: (profit / inputs.cost) * 100,
        costRatio: (inputs.cost / inputs.sellingPrice) * 100,
      };
    },
    explanation: (inputs, results) => 
      `Selling at $${inputs.sellingPrice} with a cost of $${inputs.cost} gives you a ${results.profitMargin.toFixed(1)}% profit margin ($${results.profit.toFixed(2)} profit per unit).`,
  },
  {
    id: 'break-even',
    name: 'Break Even',
    description: 'Calculate when your business becomes profitable',
    category: 'work',
    icon: 'analytics',
    isPremium: false,
    inputs: [
      { id: 'fixedCosts', label: 'Fixed Costs', type: 'number', defaultValue: 5000, prefix: '$' },
      { id: 'pricePerUnit', label: 'Price Per Unit', type: 'number', defaultValue: 50, prefix: '$' },
      { id: 'costPerUnit', label: 'Cost Per Unit', type: 'number', defaultValue: 20, prefix: '$' },
    ],
    results: [
      { id: 'breakEvenUnits', label: 'Break Even Units', format: 'number', isPrimary: true },
      { id: 'breakEvenRevenue', label: 'Break Even Revenue', format: 'currency' },
      { id: 'contributionMargin', label: 'Contribution Margin', format: 'currency' },
      { id: 'marginPercent', label: 'Margin %', format: 'percent' },
    ],
    calculate: (inputs) => {
      const contributionMargin = inputs.pricePerUnit - inputs.costPerUnit;
      const breakEvenUnits = Math.ceil(inputs.fixedCosts / contributionMargin);
      return {
        breakEvenUnits,
        breakEvenRevenue: breakEvenUnits * inputs.pricePerUnit,
        contributionMargin,
        marginPercent: (contributionMargin / inputs.pricePerUnit) * 100,
      };
    },
    explanation: (inputs, results) => 
      `You need to sell ${results.breakEvenUnits} units at $${inputs.pricePerUnit} each to cover your $${inputs.fixedCosts.toLocaleString()} in fixed costs.`,
  },

  // LIFE CATEGORY
  {
    id: 'bmi-calculator',
    name: 'BMI Calculator',
    description: 'Calculate your Body Mass Index',
    category: 'life',
    icon: 'body',
    isPremium: false,
    inputs: [
      { id: 'weight', label: 'Weight', type: 'number', defaultValue: 150, suffix: 'lbs' },
      { id: 'heightFeet', label: 'Height (ft)', type: 'slider', min: 4, max: 7, step: 1, defaultValue: 5 },
      { id: 'heightInches', label: 'Height (in)', type: 'slider', min: 0, max: 11, step: 1, defaultValue: 8 },
    ],
    results: [
      { id: 'bmi', label: 'Your BMI', format: 'number', isPrimary: true },
      { id: 'category', label: 'Category', format: 'text' },
      { id: 'healthyMin', label: 'Healthy Min', format: 'number' },
      { id: 'healthyMax', label: 'Healthy Max', format: 'number' },
    ],
    calculate: (inputs) => {
      const heightInches = (inputs.heightFeet * 12) + inputs.heightInches;
      const bmi = (inputs.weight / (heightInches * heightInches)) * 703;
      let category = 'Normal';
      if (bmi < 18.5) category = 'Underweight';
      else if (bmi >= 25 && bmi < 30) category = 'Overweight';
      else if (bmi >= 30) category = 'Obese';
      const healthyMin = Math.round((18.5 * heightInches * heightInches) / 703);
      const healthyMax = Math.round((24.9 * heightInches * heightInches) / 703);
      return { bmi, category, healthyMin, healthyMax };
    },
    explanation: (inputs, results) => 
      `At ${inputs.heightFeet}'${inputs.heightInches}" and ${inputs.weight} lbs, your BMI is ${results.bmi.toFixed(1)} (${results.category}). Healthy range: ${results.healthyMin}-${results.healthyMax} lbs.`,
  },
  {
    id: 'calorie-calculator',
    name: 'Calorie Calculator',
    description: 'Calculate daily calorie needs for your goals',
    category: 'life',
    icon: 'flame',
    isPremium: false,
    inputs: [
      { id: 'age', label: 'Age', type: 'number', defaultValue: 30 },
      { id: 'weight', label: 'Weight (lbs)', type: 'number', defaultValue: 160 },
      { id: 'heightFeet', label: 'Height (ft)', type: 'slider', min: 4, max: 7, step: 1, defaultValue: 5 },
      { id: 'heightInches', label: 'Height (in)', type: 'slider', min: 0, max: 11, step: 1, defaultValue: 9 },
      { id: 'activityLevel', label: 'Activity Level', type: 'slider', min: 1, max: 5, step: 1, defaultValue: 2 },
    ],
    results: [
      { id: 'maintenance', label: 'Maintenance', format: 'number', isPrimary: true },
      { id: 'loseWeight', label: 'Lose Weight', format: 'number' },
      { id: 'gainWeight', label: 'Gain Weight', format: 'number' },
      { id: 'bmr', label: 'BMR', format: 'number' },
    ],
    calculate: (inputs) => {
      const weightKg = inputs.weight * 0.453592;
      const heightCm = ((inputs.heightFeet * 12) + inputs.heightInches) * 2.54;
      const bmr = 10 * weightKg + 6.25 * heightCm - 5 * inputs.age + 5;
      const multipliers = [1.2, 1.375, 1.55, 1.725, 1.9];
      const maintenance = Math.round(bmr * multipliers[inputs.activityLevel - 1]);
      return {
        maintenance,
        loseWeight: maintenance - 500,
        gainWeight: maintenance + 500,
        bmr: Math.round(bmr),
      };
    },
    explanation: (inputs, results) => 
      `Based on your profile, you need ~${results.maintenance} calories/day to maintain weight. Eat ${results.loseWeight} to lose or ${results.gainWeight} to gain ~1 lb/week.`,
  },
  {
    id: 'sleep-calculator',
    name: 'Sleep Calculator',
    description: 'Find the best time to wake up or go to sleep',
    category: 'life',
    icon: 'moon',
    isPremium: false,
    inputs: [
      { id: 'wakeUpHour', label: 'Wake Up Time (Hour)', type: 'slider', min: 4, max: 12, step: 1, defaultValue: 7 },
      { id: 'wakeUpMinute', label: 'Wake Up Time (Min)', type: 'select', defaultValue: '0', options: [{ label: '00', value: '0' }, { label: '15', value: '15' }, { label: '30', value: '30' }, { label: '45', value: '45' }] },
    ],
    results: [
      { id: 'optimal', label: 'Optimal Bedtime', format: 'text', isPrimary: true },
      { id: 'sixCycles', label: '6 Cycles (9h)', format: 'text' },
      { id: 'fiveCycles', label: '5 Cycles (7.5h)', format: 'text' },
      { id: 'fourCycles', label: '4 Cycles (6h)', format: 'text' },
    ],
    calculate: (inputs) => {
      const wakeTime = inputs.wakeUpHour * 60 + parseInt(inputs.wakeUpMinute);
      const formatTime = (mins: number) => {
        let m = mins;
        if (m < 0) m += 24 * 60;
        const h = Math.floor(m / 60) % 24;
        const min = m % 60;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hour12 = h % 12 || 12;
        return `${hour12}:${min.toString().padStart(2, '0')} ${ampm}`;
      };
      return {
        optimal: formatTime(wakeTime - 90 * 5 - 14),
        sixCycles: formatTime(wakeTime - 90 * 6 - 14),
        fiveCycles: formatTime(wakeTime - 90 * 5 - 14),
        fourCycles: formatTime(wakeTime - 90 * 4 - 14),
      };
    },
    explanation: () => 
      `Sleep in 90-minute cycles for best rest. Add 14 minutes to fall asleep. 5-6 cycles is ideal for most adults.`,
  },
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    description: 'Calculate exact age in years, months, and days',
    category: 'life',
    icon: 'calendar',
    isPremium: false,
    inputs: [
      { id: 'birthYear', label: 'Birth Year', type: 'number', defaultValue: 1990 },
      { id: 'birthMonth', label: 'Birth Month', type: 'slider', min: 1, max: 12, step: 1, defaultValue: 6 },
      { id: 'birthDay', label: 'Birth Day', type: 'slider', min: 1, max: 31, step: 1, defaultValue: 15 },
    ],
    results: [
      { id: 'ageYears', label: 'Years Old', format: 'number', isPrimary: true },
      { id: 'ageMonths', label: 'Total Months', format: 'number' },
      { id: 'ageDays', label: 'Total Days', format: 'number' },
      { id: 'nextBirthday', label: 'Next Birthday', format: 'text' },
    ],
    calculate: (inputs) => {
      const birth = new Date(inputs.birthYear, inputs.birthMonth - 1, inputs.birthDay);
      const today = new Date();
      let years = today.getFullYear() - birth.getFullYear();
      let months = today.getMonth() - birth.getMonth();
      if (months < 0 || (months === 0 && today.getDate() < birth.getDate())) {
        years--;
        months += 12;
      }
      const diffTime = Math.abs(today.getTime() - birth.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const nextBday = new Date(today.getFullYear(), inputs.birthMonth - 1, inputs.birthDay);
      if (nextBday < today) nextBday.setFullYear(today.getFullYear() + 1);
      const daysToNext = Math.ceil((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return {
        ageYears: years,
        ageMonths: years * 12 + months,
        ageDays: diffDays,
        nextBirthday: `${daysToNext} days`,
      };
    },
    explanation: (inputs, results) => 
      `You are ${results.ageYears} years old (${results.ageDays.toLocaleString()} days). Your next birthday is in ${results.nextBirthday}.`,
  },

  // DAILY CATEGORY
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    description: 'Calculate percentages easily',
    category: 'daily',
    icon: 'calculator',
    isPremium: false,
    inputs: [
      { id: 'value', label: 'Value', type: 'number', defaultValue: 200 },
      { id: 'percentage', label: 'Percentage', type: 'slider', min: 0, max: 100, step: 1, defaultValue: 15, suffix: '%' },
    ],
    results: [
      { id: 'result', label: 'Result', format: 'number', isPrimary: true },
      { id: 'remaining', label: 'Remaining', format: 'number' },
      { id: 'original', label: 'Original', format: 'number' },
      { id: 'percentOf', label: 'Is % of', format: 'percent' },
    ],
    calculate: (inputs) => {
      const result = inputs.value * (inputs.percentage / 100);
      return {
        result,
        remaining: inputs.value - result,
        original: inputs.value,
        percentOf: inputs.percentage,
      };
    },
    explanation: (inputs, results) => 
      `${inputs.percentage}% of ${inputs.value} is ${results.result.toFixed(2)}. The remaining ${100 - inputs.percentage}% is ${results.remaining.toFixed(2)}.`,
  },
  {
    id: 'fuel-cost',
    name: 'Fuel Cost Calculator',
    description: 'Calculate fuel costs for your trip',
    category: 'daily',
    icon: 'car',
    isPremium: false,
    inputs: [
      { id: 'distance', label: 'Distance', type: 'number', defaultValue: 300, suffix: 'mi' },
      { id: 'mpg', label: 'Fuel Efficiency', type: 'slider', min: 10, max: 60, step: 1, defaultValue: 28, suffix: 'MPG' },
      { id: 'fuelPrice', label: 'Fuel Price', type: 'number', defaultValue: 3.50, prefix: '$', suffix: '/gal' },
    ],
    results: [
      { id: 'totalCost', label: 'Total Fuel Cost', format: 'currency', isPrimary: true },
      { id: 'gallonsNeeded', label: 'Gallons Needed', format: 'number' },
      { id: 'costPerMile', label: 'Cost Per Mile', format: 'currency' },
      { id: 'roundTrip', label: 'Round Trip Cost', format: 'currency' },
    ],
    calculate: (inputs) => {
      const gallons = inputs.distance / inputs.mpg;
      const cost = gallons * inputs.fuelPrice;
      return {
        totalCost: cost,
        gallonsNeeded: gallons,
        costPerMile: cost / inputs.distance,
        roundTrip: cost * 2,
      };
    },
    explanation: (inputs, results) => 
      `A ${inputs.distance} mile trip at ${inputs.mpg} MPG needs ${results.gallonsNeeded.toFixed(1)} gallons, costing $${results.totalCost.toFixed(2)} (${results.costPerMile.toFixed(3)}/mile).`,
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    description: 'Convert between common units',
    category: 'daily',
    icon: 'swap-horizontal',
    isPremium: false,
    inputs: [
      { id: 'value', label: 'Value', type: 'number', defaultValue: 100 },
      { id: 'conversionType', label: 'Conversion', type: 'select', defaultValue: 'km_mi', options: [
        { label: 'KM to Miles', value: 'km_mi' },
        { label: 'Miles to KM', value: 'mi_km' },
        { label: 'KG to Pounds', value: 'kg_lb' },
        { label: 'Pounds to KG', value: 'lb_kg' },
      ]},
    ],
    results: [
      { id: 'converted', label: 'Converted', format: 'number', isPrimary: true },
      { id: 'original', label: 'Original', format: 'number' },
      { id: 'factor', label: 'Factor', format: 'number' },
      { id: 'unitFrom', label: 'From Unit', format: 'text' },
    ],
    calculate: (inputs) => {
      const conversions: Record<string, { factor: number; from: string; to: string }> = {
        km_mi: { factor: 0.621371, from: 'km', to: 'miles' },
        mi_km: { factor: 1.60934, from: 'miles', to: 'km' },
        kg_lb: { factor: 2.20462, from: 'kg', to: 'lbs' },
        lb_kg: { factor: 0.453592, from: 'lbs', to: 'kg' },
      };
      const conv = conversions[inputs.conversionType];
      return {
        converted: inputs.value * conv.factor,
        original: inputs.value,
        factor: conv.factor,
        unitFrom: `${conv.from} to ${conv.to}`,
      };
    },
    explanation: (inputs, results) => 
      `${inputs.value} ${results.unitFrom.split(' to ')[0]} = ${results.converted.toFixed(2)} ${results.unitFrom.split(' to ')[1]}`,
  },
  {
    id: 'temperature-converter',
    name: 'Temperature Converter',
    description: 'Convert between Fahrenheit and Celsius',
    category: 'daily',
    icon: 'thermometer',
    isPremium: false,
    inputs: [
      { id: 'temperature', label: 'Temperature', type: 'number', defaultValue: 72 },
      { id: 'fromUnit', label: 'From', type: 'select', defaultValue: 'F', options: [
        { label: 'Fahrenheit', value: 'F' },
        { label: 'Celsius', value: 'C' },
      ]},
    ],
    results: [
      { id: 'converted', label: 'Converted', format: 'number', isPrimary: true },
      { id: 'kelvin', label: 'Kelvin', format: 'number' },
      { id: 'original', label: 'Original', format: 'number' },
      { id: 'feeling', label: 'Feels Like', format: 'text' },
    ],
    calculate: (inputs) => {
      let celsius, fahrenheit;
      if (inputs.fromUnit === 'F') {
        celsius = (inputs.temperature - 32) * 5 / 9;
        fahrenheit = inputs.temperature;
      } else {
        celsius = inputs.temperature;
        fahrenheit = inputs.temperature * 9 / 5 + 32;
      }
      const kelvin = celsius + 273.15;
      let feeling = 'Comfortable';
      if (fahrenheit < 32) feeling = 'Freezing';
      else if (fahrenheit < 50) feeling = 'Cold';
      else if (fahrenheit < 65) feeling = 'Cool';
      else if (fahrenheit < 80) feeling = 'Comfortable';
      else if (fahrenheit < 95) feeling = 'Warm';
      else feeling = 'Hot';
      return {
        converted: inputs.fromUnit === 'F' ? celsius : fahrenheit,
        kelvin,
        original: inputs.temperature,
        feeling,
      };
    },
    explanation: (inputs, results) => 
      `${inputs.temperature}° ${inputs.fromUnit} = ${results.converted.toFixed(1)}° ${inputs.fromUnit === 'F' ? 'C' : 'F'} (${results.feeling})`,
  },

  // EDUCATION CATEGORY
  {
    id: 'gpa-calculator',
    name: 'GPA Calculator',
    description: 'Calculate your Grade Point Average',
    category: 'education',
    icon: 'school',
    isPremium: false,
    inputs: [
      { id: 'grade1', label: 'Course 1 Grade', type: 'slider', min: 0, max: 4, step: 0.3, defaultValue: 3.7 },
      { id: 'credits1', label: 'Course 1 Credits', type: 'slider', min: 1, max: 6, step: 1, defaultValue: 3 },
      { id: 'grade2', label: 'Course 2 Grade', type: 'slider', min: 0, max: 4, step: 0.3, defaultValue: 3.3 },
      { id: 'credits2', label: 'Course 2 Credits', type: 'slider', min: 1, max: 6, step: 1, defaultValue: 4 },
      { id: 'grade3', label: 'Course 3 Grade', type: 'slider', min: 0, max: 4, step: 0.3, defaultValue: 4.0 },
      { id: 'credits3', label: 'Course 3 Credits', type: 'slider', min: 1, max: 6, step: 1, defaultValue: 3 },
    ],
    results: [
      { id: 'gpa', label: 'Your GPA', format: 'number', isPrimary: true },
      { id: 'totalCredits', label: 'Total Credits', format: 'number' },
      { id: 'qualityPoints', label: 'Quality Points', format: 'number' },
      { id: 'standing', label: 'Standing', format: 'text' },
    ],
    calculate: (inputs) => {
      const totalCredits = inputs.credits1 + inputs.credits2 + inputs.credits3;
      const qualityPoints = (inputs.grade1 * inputs.credits1) + (inputs.grade2 * inputs.credits2) + (inputs.grade3 * inputs.credits3);
      const gpa = qualityPoints / totalCredits;
      let standing = 'Average';
      if (gpa >= 3.7) standing = 'Dean\'s List';
      else if (gpa >= 3.0) standing = 'Good Standing';
      else if (gpa >= 2.0) standing = 'Satisfactory';
      else standing = 'Academic Probation';
      return { gpa, totalCredits, qualityPoints, standing };
    },
    explanation: (inputs, results) => 
      `Your GPA is ${results.gpa.toFixed(2)} across ${results.totalCredits} credits. Status: ${results.standing}.`,
  },
  {
    id: 'grade-calculator',
    name: 'Grade Calculator',
    description: 'Calculate what grade you need on your final',
    category: 'education',
    icon: 'document-text',
    isPremium: false,
    inputs: [
      { id: 'currentGrade', label: 'Current Grade', type: 'slider', min: 0, max: 100, step: 1, defaultValue: 85, suffix: '%' },
      { id: 'finalWeight', label: 'Final Exam Weight', type: 'slider', min: 10, max: 50, step: 5, defaultValue: 20, suffix: '%' },
      { id: 'desiredGrade', label: 'Desired Final Grade', type: 'slider', min: 60, max: 100, step: 1, defaultValue: 90, suffix: '%' },
    ],
    results: [
      { id: 'neededScore', label: 'Score Needed', format: 'percent', isPrimary: true },
      { id: 'currentContribution', label: 'Current Points', format: 'number' },
      { id: 'maxPossible', label: 'Max Possible', format: 'percent' },
      { id: 'difficulty', label: 'Difficulty', format: 'text' },
    ],
    calculate: (inputs) => {
      const currentWeight = 100 - inputs.finalWeight;
      const currentContribution = inputs.currentGrade * (currentWeight / 100);
      const neededFromFinal = inputs.desiredGrade - currentContribution;
      const neededScore = (neededFromFinal / inputs.finalWeight) * 100;
      const maxPossible = currentContribution + inputs.finalWeight;
      let difficulty = 'Achievable';
      if (neededScore > 100) difficulty = 'Impossible';
      else if (neededScore > 90) difficulty = 'Very Hard';
      else if (neededScore > 75) difficulty = 'Moderate';
      else difficulty = 'Easy';
      return { neededScore, currentContribution, maxPossible, difficulty };
    },
    explanation: (inputs, results) => 
      `You need ${results.neededScore.toFixed(1)}% on your final to get ${inputs.desiredGrade}% overall. (${results.difficulty})`,
  },
];

// PREMIUM CALCULATORS (placeholders for 180+ calculators)
export const PREMIUM_CALCULATORS: Calculator[] = [
  // Money - Premium
  { id: 'investment-return', name: 'Investment Return', description: 'Calculate ROI on investments', category: 'money', icon: 'trending-up', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'loan-payoff', name: 'Loan Payoff', description: 'Plan your loan payoff strategy', category: 'money', icon: 'card', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'retirement-planner', name: 'Retirement Planner', description: 'Plan for your retirement', category: 'money', icon: 'umbrella', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'tax-estimator', name: 'Tax Estimator', description: 'Estimate your taxes', category: 'money', icon: 'receipt', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'net-worth', name: 'Net Worth Tracker', description: 'Track your net worth', category: 'money', icon: 'pie-chart', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'car-loan', name: 'Car Loan Calculator', description: 'Calculate car payments', category: 'money', icon: 'car-sport', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'rent-vs-buy', name: 'Rent vs Buy', description: 'Should you rent or buy?', category: 'money', icon: 'key', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'debt-snowball', name: 'Debt Snowball', description: 'Pay off debts faster', category: 'money', icon: 'snow', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'credit-card-payoff', name: 'Credit Card Payoff', description: 'Pay off credit cards', category: 'money', icon: 'card', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'emergency-fund', name: 'Emergency Fund', description: 'Build your safety net', category: 'money', icon: 'shield-checkmark', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Work - Premium
  { id: 'freelance-rate', name: 'Freelance Rate', description: 'Calculate your freelance rate', category: 'work', icon: 'laptop', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'invoice-generator', name: 'Invoice Calculator', description: 'Calculate invoice totals', category: 'work', icon: 'document', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'overtime-pay', name: 'Overtime Pay', description: 'Calculate overtime earnings', category: 'work', icon: 'time', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'commission', name: 'Commission Calculator', description: 'Calculate sales commission', category: 'work', icon: 'cash', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'raise-calculator', name: 'Raise Calculator', description: 'Calculate salary increases', category: 'work', icon: 'arrow-up', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Life - Premium
  { id: 'pregnancy-due-date', name: 'Due Date Calculator', description: 'Calculate pregnancy due date', category: 'life', icon: 'heart', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'water-intake', name: 'Water Intake', description: 'Daily water needs', category: 'life', icon: 'water', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'ideal-weight', name: 'Ideal Weight', description: 'Calculate ideal weight', category: 'life', icon: 'fitness', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'body-fat', name: 'Body Fat Calculator', description: 'Estimate body fat %', category: 'life', icon: 'body', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'protein-needs', name: 'Protein Calculator', description: 'Daily protein needs', category: 'life', icon: 'nutrition', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Tech - Premium
  { id: 'data-usage', name: 'Data Usage', description: 'Track data consumption', category: 'tech', icon: 'cellular', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'storage-calculator', name: 'Storage Calculator', description: 'Convert storage units', category: 'tech', icon: 'server', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'download-time', name: 'Download Time', description: 'Estimate download time', category: 'tech', icon: 'cloud-download', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'battery-life', name: 'Battery Life', description: 'Calculate battery usage', category: 'tech', icon: 'battery-charging', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'screen-time-cost', name: 'Screen Time Cost', description: 'Value of your screen time', category: 'tech', icon: 'phone-portrait', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Travel - Premium
  { id: 'currency-converter', name: 'Currency Converter', description: 'Convert currencies', category: 'travel', icon: 'globe', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'travel-budget', name: 'Travel Budget', description: 'Plan trip expenses', category: 'travel', icon: 'airplane', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'time-zone', name: 'Time Zone Converter', description: 'Convert time zones', category: 'travel', icon: 'earth', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'flight-time', name: 'Flight Time', description: 'Calculate flight duration', category: 'travel', icon: 'airplane', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'luggage-weight', name: 'Luggage Weight', description: 'Check luggage limits', category: 'travel', icon: 'bag', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Home - Premium
  { id: 'paint-calculator', name: 'Paint Calculator', description: 'How much paint needed', category: 'home', icon: 'color-palette', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'electricity-cost', name: 'Electricity Cost', description: 'Calculate power bills', category: 'home', icon: 'flash', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'flooring-calculator', name: 'Flooring Calculator', description: 'Calculate flooring needs', category: 'home', icon: 'grid', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'btu-calculator', name: 'BTU Calculator', description: 'AC/heating needs', category: 'home', icon: 'snow', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'moving-cost', name: 'Moving Cost', description: 'Estimate moving expenses', category: 'home', icon: 'cube', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  
  // Business - Premium
  { id: 'hourly-rate-calculator', name: 'Hourly Rate Calculator', description: 'Billable rate', category: 'business', icon: 'hourglass', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
  { id: 'starting-costs-calculator', name: 'Starting Costs Calculator', description: 'Enough capital for new business', category: 'business', icon: 'cash', isPremium: true, inputs: [], results: [], calculate: () => ({}), explanation: () => '' },
];

export const ALL_CALCULATORS = [...FREE_CALCULATORS, ...PREMIUM_CALCULATORS];

export const getCalculatorById = (id: string): Calculator | undefined => {
  return ALL_CALCULATORS.find(calc => calc.id === id);
};

export const getCalculatorsByCategory = (categoryId: string): Calculator[] => {
  return ALL_CALCULATORS.filter(calc => calc.category === categoryId);
};

export const getFreeCalculators = (): Calculator[] => {
  return ALL_CALCULATORS.filter(calc => !calc.isPremium);
};

export const getPremiumCalculators = (): Calculator[] => {
  return ALL_CALCULATORS.filter(calc => calc.isPremium);
};
