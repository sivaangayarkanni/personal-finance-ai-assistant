"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SecureStorage, createAuditLog } from '../lib/auth';
import { 
  BankAccount, 
  BankInstitution, 
  BankAccountSummary,
  MOCK_BANKS,
  formatAccountNumber,
  getAccountTypeIcon,
  getAccountTypeColor,
  generateBankAccountId
} from '../types/bank';

export default function BankAccountManager() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [selectedBank, setSelectedBank] = useState<BankInstitution | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [summary, setSummary] = useState<BankAccountSummary | null>(null);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadBankAccounts();
    }
  }, [user]);

  useEffect(() => {
    if (accounts.length > 0) {
      calculateSummary();
    }
  }, [accounts]);

  const loadBankAccounts = () => {
    const savedAccounts = SecureStorage.getItem(`bank_accounts_${user?.id}`) || [];
    setAccounts(savedAccounts);
    
    // Log data access
    const auditLog = createAuditLog(
      'BANK_ACCOUNTS_LOADED',
      'BANK_ACCOUNTS',
      { count: savedAccounts.length },
      user?.id,
      'low'
    );
    SecureStorage.setItem('auditLogs', [
      ...(SecureStorage.getItem('auditLogs') || []),
      auditLog
    ]);
  };

  const calculateSummary = () => {
    const totalBalance = accounts.reduce((sum, acc) => {
      return sum + (acc.accountType === 'credit' ? -acc.balance : acc.balance);
    }, 0);

    const accountsByType = accounts.reduce((counts, acc) => {
      counts[acc.accountType] = (counts[acc.accountType] || 0) + 1;
      return counts;
    }, {} as any);

    // Calculate monthly income/expenses from recent transactions
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // This would normally come from bank transactions
    const monthlyIncome = 45000; // Mock data
    const monthlyExpenses = 32000; // Mock data

    setSummary({
      totalBalance,
      totalAccounts: accounts.length,
      monthlyIncome,
      monthlyExpenses,
      netWorth: totalBalance,
      lastSyncTime: new Date().toISOString(),
      accountsByType: {
        checking: accountsByType.checking || 0,
        savings: accountsByType.savings || 0,
        credit: accountsByType.credit || 0,
        investment: accountsByType.investment || 0
      }
    });
  };

  const connectBankAccount = async (bank: BankInstitution) => {
    setIsConnecting(true);
    setSelectedBank(bank);

    try {
      // Simulate bank connection process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create mock account
      const newAccount: BankAccount = {
        id: generateBankAccountId(),
        userId: user?.id || '',
        bankName: bank.name,
        accountType: 'checking',
        accountNumber: Math.random().toString().slice(2, 14),
        balance: Math.floor(Math.random() * 100000) + 10000,
        currency: 'INR',
        isActive: true,
        lastSynced: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        institutionId: bank.id,
        accessToken: 'encrypted_access_token',
        nickname: `${bank.name} Account`,
        color: bank.primaryColor,
        icon: bank.logo
      };

      const updatedAccounts = [...accounts, newAccount];
      setAccounts(updatedAccounts);
      
      // Save to secure storage
      SecureStorage.setItem(`bank_accounts_${user?.id}`, updatedAccounts, 720); // 30 days

      // Log successful connection
      const auditLog = createAuditLog(
        'BANK_ACCOUNT_CONNECTED',
        'BANK_ACCOUNTS',
        { 
          bankName: bank.name,
          accountType: newAccount.accountType,
          accountId: newAccount.id
        },
        user?.id,
        'medium'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);

      setShowAddAccount(false);
      setSelectedBank(null);
      
    } catch (error) {
      console.error('Bank connection failed:', error);
      
      // Log failed connection
      const auditLog = createAuditLog(
        'BANK_CONNECTION_FAILED',
        'BANK_ACCOUNTS',
        { 
          bankName: bank.name,
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        user?.id,
        'high'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectAccount = (accountId: string) => {
    const updatedAccounts = accounts.filter(acc => acc.id !== accountId);
    setAccounts(updatedAccounts);
    SecureStorage.setItem(`bank_accounts_${user?.id}`, updatedAccounts, 720);
    
    // Log disconnection
    const auditLog = createAuditLog(
      'BANK_ACCOUNT_DISCONNECTED',
      'BANK_ACCOUNTS',
      { accountId },
      user?.id,
      'medium'
    );
    SecureStorage.setItem('auditLogs', [
      ...(SecureStorage.getItem('auditLogs') || []),
      auditLog
    ]);
  };

  const syncAccount = async (accountId: string) => {
    // Simulate sync process
    const account = accounts.find(acc => acc.id === accountId);
    if (!account) return;

    // Update last synced time
    const updatedAccounts = accounts.map(acc => 
      acc.id === accountId 
        ? { ...acc, lastSynced: new Date().toISOString() }
        : acc
    );
    setAccounts(updatedAccounts);
    SecureStorage.setItem(`bank_accounts_${user?.id}`, updatedAccounts, 720);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="text-gradient">🏦 Bank Account Manager</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)' }}>
          Securely connect and manage your bank accounts for automatic transaction tracking
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px', 
          marginBottom: '32px' 
        }}>
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-mint)' }}>
            <h3 style={{ color: 'var(--success-green)', margin: '0 0 8px 0' }}>💰 Total Balance</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--success-green)' }}>
              {formatCurrency(summary.totalBalance)}
            </p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-lavender)' }}>
            <h3 style={{ color: 'var(--primary-purple)', margin: '0 0 8px 0' }}>🏦 Connected Accounts</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--primary-purple)' }}>
              {summary.totalAccounts}
            </p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-mint)' }}>
            <h3 style={{ color: 'var(--success-green)', margin: '0 0 8px 0' }}>📈 Monthly Income</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--success-green)' }}>
              {formatCurrency(summary.monthlyIncome)}
            </p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-peach)' }}>
            <h3 style={{ color: 'var(--warning-orange)', margin: '0 0 8px 0' }}>📉 Monthly Expenses</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--warning-orange)' }}>
              {formatCurrency(summary.monthlyExpenses)}
            </p>
          </div>
        </div>
      )}

      {/* Connected Accounts */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>🔗 Connected Accounts</h3>
          <button
            onClick={() => setShowAddAccount(true)}
            className="btn primary"
          >
            ➕ Add Account
          </button>
        </div>

        {accounts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-500)' }}>
            <h4>🏦 No bank accounts connected</h4>
            <p>Connect your first bank account to start automatic transaction tracking</p>
            <button
              onClick={() => setShowAddAccount(true)}
              className="btn primary"
              style={{ marginTop: '16px' }}
            >
              🔗 Connect Your First Account
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {accounts.map(account => (
              <div
                key={account.id}
                className="card"
                style={{
                  padding: '20px',
                  borderLeft: `4px solid ${account.color || 'var(--gray-400)'}`,
                  background: 'var(--gray-50)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '1.5rem' }}>{account.icon}</span>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>
                          {account.nickname || account.bankName}
                        </h4>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                          {getAccountTypeIcon(account.accountType)} {account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} • 
                          ****{formatAccountNumber(account.accountNumber)}
                        </p>
                      </div>
                    </div>
                    
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                      Last synced: {new Date(account.lastSynced).toLocaleString()}
                    </div>
                  </div>
                  
                  <div style={{ textAlign: 'right', marginLeft: '20px' }}>
                    <div style={{ 
                      fontSize: '1.3rem', 
                      fontWeight: '700',
                      color: getAccountTypeColor(account.accountType),
                      marginBottom: '8px'
                    }}>
                      {formatCurrency(account.balance)}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => syncAccount(account.id)}
                        className="btn secondary"
                        style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                        title="Sync account"
                      >
                        🔄
                      </button>
                      <button
                        onClick={() => disconnectAccount(account.id)}
                        className="btn secondary"
                        style={{ fontSize: '0.8rem', padding: '4px 8px', color: 'var(--warning-orange)' }}
                        title="Disconnect account"
                      >
                        🔌
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Account Modal */}
      {showAddAccount && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0 }}>🏦 Connect Bank Account</h3>
              <button
                onClick={() => setShowAddAccount(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {isConnecting ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🔄</div>
                <h4>Connecting to {selectedBank?.name}...</h4>
                <p style={{ color: 'var(--gray-600)' }}>
                  Please wait while we securely connect your account
                </p>
              </div>
            ) : (
              <>
                <p style={{ marginBottom: '24px', color: 'var(--gray-600)' }}>
                  Select your bank to securely connect your account for automatic transaction tracking
                </p>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  {MOCK_BANKS.map(bank => (
                    <button
                      key={bank.id}
                      onClick={() => connectBankAccount(bank)}
                      className="card"
                      style={{
                        padding: '20px',
                        border: '2px solid var(--gray-200)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = bank.primaryColor || 'var(--primary-purple)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--gray-200)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '1.5rem' }}>{bank.logo}</span>
                        <h4 style={{ margin: 0, color: bank.primaryColor }}>{bank.name}</h4>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', margin: 0 }}>
                        {bank.products.join(', ')} accounts
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Security Notice */}
      <div className="card" style={{ 
        background: 'var(--secondary-amber)',
        border: '2px solid var(--primary-gold)',
        marginTop: '32px'
      }}>
        <h3 style={{ color: 'var(--primary-gold)', marginBottom: '12px' }}>🔒 Your Security is Our Priority</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--gray-700)' }}>
          <li>All bank connections use bank-grade 256-bit encryption</li>
          <li>We never store your banking passwords or credentials</li>
          <li>Your data is encrypted and stored securely</li>
          <li>You can disconnect accounts at any time</li>
          <li>We comply with financial data protection standards</li>
        </ul>
      </div>
    </div>
  );
}
