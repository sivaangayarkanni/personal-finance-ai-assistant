export interface BankAccount {
  id: string;
  userId: string;
  bankName: string;
  accountType: 'checking' | 'savings' | 'credit' | 'investment';
  accountNumber: string; // Last 4 digits only for security
  routingNumber?: string;
  balance: number;
  currency: string;
  isActive: boolean;
  lastSynced: string;
  createdAt: string;
  updatedAt: string;
  
  // Bank-specific metadata
  institutionId: string;
  accessToken: string; // Encrypted
  refreshToken?: string; // Encrypted
  tokenExpiresAt?: string;
  
  // Display information
  nickname?: string;
  color?: string;
  icon?: string;
}

export interface BankTransaction {
  id: string;
  bankAccountId: string;
  userId: string;
  
  // Transaction details
  amount: number;
  description: string;
  date: string;
  type: 'debit' | 'credit';
  category?: string;
  subcategory?: string;
  
  // Bank-specific data
  bankTransactionId: string;
  merchantName?: string;
  merchantCategory?: string;
  location?: {
    address?: string;
    city?: string;
    region?: string;
    country?: string;
    coordinates?: {
      lat: number;
      lon: number;
    };
  };
  
  // Processing status
  status: 'pending' | 'posted' | 'cancelled';
  isReconciled: boolean;
  manualTransactionId?: string; // Link to manually entered transaction
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

export interface BankInstitution {
  id: string;
  name: string;
  logo?: string;
  primaryColor?: string;
  url?: string;
  country: string;
  products: ('checking' | 'savings' | 'credit' | 'investment')[];
  isSupported: boolean;
}

export interface BankConnectionRequest {
  institutionId: string;
  publicToken?: string;
  accountIds?: string[];
  userId: string;
}

export interface BankSyncResult {
  accountId: string;
  newTransactions: number;
  updatedTransactions: number;
  errors: string[];
  lastSyncTime: string;
}

export interface SpendingAlert {
  id: string;
  userId: string;
  type: 'budget_exceeded' | 'unusual_spending' | 'large_transaction' | 'low_balance' | 'duplicate_transaction';
  title: string;
  message: string;
  amount?: number;
  category?: string;
  accountId?: string;
  transactionId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  createdAt: string;
}

export interface BankAccountSummary {
  totalBalance: number;
  totalAccounts: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  netWorth: number;
  lastSyncTime: string;
  accountsByType: {
    checking: number;
    savings: number;
    credit: number;
    investment: number;
  };
}

// Mock bank institutions for demo
export const MOCK_BANKS: BankInstitution[] = [
  {
    id: 'hdfc_bank',
    name: 'HDFC Bank',
    logo: '🏦',
    primaryColor: '#004C8F',
    url: 'https://www.hdfcbank.com',
    country: 'IN',
    products: ['checking', 'savings', 'credit'],
    isSupported: true
  },
  {
    id: 'icici_bank',
    name: 'ICICI Bank',
    logo: '🏛️',
    primaryColor: '#F37021',
    url: 'https://www.icicibank.com',
    country: 'IN',
    products: ['checking', 'savings', 'credit', 'investment'],
    isSupported: true
  },
  {
    id: 'sbi_bank',
    name: 'State Bank of India',
    logo: '🏢',
    primaryColor: '#1F4E79',
    url: 'https://www.onlinesbi.com',
    country: 'IN',
    products: ['checking', 'savings', 'credit'],
    isSupported: true
  },
  {
    id: 'axis_bank',
    name: 'Axis Bank',
    logo: '🏪',
    primaryColor: '#97144D',
    url: 'https://www.axisbank.com',
    country: 'IN',
    products: ['checking', 'savings', 'credit'],
    isSupported: true
  },
  {
    id: 'kotak_bank',
    name: 'Kotak Mahindra Bank',
    logo: '🏬',
    primaryColor: '#ED1C24',
    url: 'https://www.kotak.com',
    country: 'IN',
    products: ['checking', 'savings', 'credit'],
    isSupported: true
  }
];

// Utility functions
export const formatAccountNumber = (accountNumber: string): string => {
  if (accountNumber.length <= 4) return accountNumber;
  return `****${accountNumber.slice(-4)}`;
};

export const getAccountTypeIcon = (type: string): string => {
  switch (type) {
    case 'checking': return '💳';
    case 'savings': return '💰';
    case 'credit': return '💸';
    case 'investment': return '📈';
    default: return '🏦';
  }
};

export const getAccountTypeColor = (type: string): string => {
  switch (type) {
    case 'checking': return 'var(--primary-blue)';
    case 'savings': return 'var(--success-green)';
    case 'credit': return 'var(--warning-orange)';
    case 'investment': return 'var(--primary-purple)';
    default: return 'var(--gray-500)';
  }
};

export const generateBankAccountId = (): string => {
  return `bank_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generateBankTransactionId = (): string => {
  return `btxn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Mock transaction generator for demo
export const generateMockTransactions = (accountId: string, userId: string, count: number = 10): BankTransaction[] => {
  const mockMerchants = [
    { name: 'Amazon India', category: 'Shopping' },
    { name: 'Swiggy', category: 'Food & Dining' },
    { name: 'Uber', category: 'Transportation' },
    { name: 'Netflix', category: 'Entertainment' },
    { name: 'Reliance Fresh', category: 'Groceries' },
    { name: 'Indian Oil', category: 'Fuel' },
    { name: 'Zomato', category: 'Food & Dining' },
    { name: 'BookMyShow', category: 'Entertainment' },
    { name: 'Myntra', category: 'Shopping' },
    { name: 'Paytm', category: 'Utilities' }
  ];

  const transactions: BankTransaction[] = [];
  
  for (let i = 0; i < count; i++) {
    const merchant = mockMerchants[Math.floor(Math.random() * mockMerchants.length)];
    const isCredit = Math.random() > 0.8; // 20% chance of credit transaction
    const amount = isCredit 
      ? Math.floor(Math.random() * 50000) + 1000 // Credit: 1000-51000
      : Math.floor(Math.random() * 5000) + 50;   // Debit: 50-5050
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30)); // Last 30 days
    
    transactions.push({
      id: generateBankTransactionId(),
      bankAccountId: accountId,
      userId,
      amount,
      description: merchant.name,
      date: date.toISOString(),
      type: isCredit ? 'credit' : 'debit',
      category: merchant.category,
      bankTransactionId: `bank_${Math.random().toString(36).substr(2, 12)}`,
      merchantName: merchant.name,
      merchantCategory: merchant.category,
      status: 'posted',
      isReconciled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const categorizeBankTransaction = (description: string, merchantCategory?: string): string => {
  const lowerDesc = description.toLowerCase();
  
  // Use merchant category if available
  if (merchantCategory) {
    const categoryMap: Record<string, string> = {
      'grocery': 'food',
      'restaurant': 'food',
      'gas_station': 'transportation',
      'retail': 'shopping',
      'entertainment': 'entertainment',
      'healthcare': 'healthcare',
      'utilities': 'utilities'
    };
    
    const mapped = categoryMap[merchantCategory.toLowerCase()];
    if (mapped) return mapped;
  }
  
  // Fallback to description-based categorization
  if (lowerDesc.includes('swiggy') || lowerDesc.includes('zomato') || lowerDesc.includes('restaurant')) {
    return 'food';
  }
  if (lowerDesc.includes('uber') || lowerDesc.includes('ola') || lowerDesc.includes('fuel') || lowerDesc.includes('petrol')) {
    return 'transportation';
  }
  if (lowerDesc.includes('amazon') || lowerDesc.includes('flipkart') || lowerDesc.includes('myntra')) {
    return 'shopping';
  }
  if (lowerDesc.includes('netflix') || lowerDesc.includes('spotify') || lowerDesc.includes('bookmyshow')) {
    return 'entertainment';
  }
  if (lowerDesc.includes('electricity') || lowerDesc.includes('water') || lowerDesc.includes('gas') || lowerDesc.includes('internet')) {
    return 'utilities';
  }
  
  return 'other';
};
