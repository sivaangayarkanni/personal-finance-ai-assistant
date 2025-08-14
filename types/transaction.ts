export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: string; // ISO date string
  type: 'income' | 'expense';
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'other';
  tags?: string[];
  location?: string;
  isRecurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense' | 'both';
  subcategories?: string[];
  isCustom: boolean;
}

export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  categories?: string[];
  type?: 'income' | 'expense' | 'all';
  paymentMethods?: string[];
  minAmount?: number;
  maxAmount?: number;
  searchTerm?: string;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  netAmount: number;
  transactionCount: number;
  categoryBreakdown: {
    category: string;
    amount: number;
    percentage: number;
    count: number;
  }[];
  monthlyTrend: {
    month: string;
    income: number;
    expenses: number;
    net: number;
  }[];
}

export interface BudgetAlert {
  id: string;
  category: string;
  budgetLimit: number;
  currentSpent: number;
  percentage: number;
  alertType: 'warning' | 'danger' | 'info';
  message: string;
}

// Predefined expense categories
export const EXPENSE_CATEGORIES: TransactionCategory[] = [
  {
    id: 'food',
    name: 'Food & Dining',
    icon: '🍽️',
    color: '#FF6B6B',
    type: 'expense',
    subcategories: ['Groceries', 'Restaurants', 'Takeout', 'Coffee/Tea', 'Snacks'],
    isCustom: false
  },
  {
    id: 'transportation',
    name: 'Transportation',
    icon: '🚗',
    color: '#4ECDC4',
    type: 'expense',
    subcategories: ['Fuel', 'Public Transport', 'Taxi/Uber', 'Parking', 'Vehicle Maintenance'],
    isCustom: false
  },
  {
    id: 'shopping',
    name: 'Shopping',
    icon: '🛍️',
    color: '#45B7D1',
    type: 'expense',
    subcategories: ['Clothing', 'Electronics', 'Home & Garden', 'Books', 'Gifts'],
    isCustom: false
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '🎬',
    color: '#96CEB4',
    type: 'expense',
    subcategories: ['Movies', 'Games', 'Sports', 'Hobbies', 'Subscriptions'],
    isCustom: false
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    icon: '🏥',
    color: '#FFEAA7',
    type: 'expense',
    subcategories: ['Doctor Visits', 'Medicines', 'Insurance', 'Dental', 'Wellness'],
    isCustom: false
  },
  {
    id: 'utilities',
    name: 'Bills & Utilities',
    icon: '💡',
    color: '#DDA0DD',
    type: 'expense',
    subcategories: ['Electricity', 'Water', 'Internet', 'Phone', 'Gas'],
    isCustom: false
  },
  {
    id: 'education',
    name: 'Education',
    icon: '📚',
    color: '#98D8C8',
    type: 'expense',
    subcategories: ['Tuition', 'Books', 'Courses', 'Training', 'Supplies'],
    isCustom: false
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    icon: '💄',
    color: '#F7DC6F',
    type: 'expense',
    subcategories: ['Cosmetics', 'Skincare', 'Haircare', 'Salon', 'Spa'],
    isCustom: false
  },
  {
    id: 'family',
    name: 'Family & Children',
    icon: '👨‍👩‍👧‍👦',
    color: '#BB8FCE',
    type: 'expense',
    subcategories: ['Childcare', 'School Fees', 'Toys', 'Baby Care', 'Family Events'],
    isCustom: false
  },
  {
    id: 'travel',
    name: 'Travel',
    icon: '✈️',
    color: '#85C1E9',
    type: 'expense',
    subcategories: ['Flights', 'Hotels', 'Local Transport', 'Food', 'Activities'],
    isCustom: false
  }
];

// Predefined income categories
export const INCOME_CATEGORIES: TransactionCategory[] = [
  {
    id: 'salary',
    name: 'Salary',
    icon: '💰',
    color: '#2ECC71',
    type: 'income',
    subcategories: ['Base Salary', 'Bonus', 'Overtime', 'Commission'],
    isCustom: false
  },
  {
    id: 'freelance',
    name: 'Freelance',
    icon: '💼',
    color: '#3498DB',
    type: 'income',
    subcategories: ['Consulting', 'Projects', 'Services', 'Contracts'],
    isCustom: false
  },
  {
    id: 'business',
    name: 'Business',
    icon: '🏢',
    color: '#9B59B6',
    type: 'income',
    subcategories: ['Sales', 'Services', 'Products', 'Partnerships'],
    isCustom: false
  },
  {
    id: 'investments',
    name: 'Investments',
    icon: '📈',
    color: '#E67E22',
    type: 'income',
    subcategories: ['Dividends', 'Interest', 'Capital Gains', 'Rental Income'],
    isCustom: false
  },
  {
    id: 'other_income',
    name: 'Other Income',
    icon: '💎',
    color: '#1ABC9C',
    type: 'income',
    subcategories: ['Gifts', 'Refunds', 'Cashback', 'Rewards'],
    isCustom: false
  }
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

// Utility functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const generateTransactionId = (): string => {
  return `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const getCategoryById = (categoryId: string): TransactionCategory | undefined => {
  return ALL_CATEGORIES.find(cat => cat.id === categoryId);
};

export const getTransactionsByDateRange = (
  transactions: Transaction[],
  startDate: string,
  endDate: string
): Transaction[] => {
  return transactions.filter(txn => {
    const txnDate = new Date(txn.date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return txnDate >= start && txnDate <= end;
  });
};

export const calculateCategoryTotal = (
  transactions: Transaction[],
  categoryId: string
): number => {
  return transactions
    .filter(txn => txn.category === categoryId)
    .reduce((total, txn) => total + (txn.type === 'expense' ? -txn.amount : txn.amount), 0);
};
