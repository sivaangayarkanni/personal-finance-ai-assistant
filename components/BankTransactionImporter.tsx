"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SecureStorage, createAuditLog } from '../lib/auth';
import { 
  BankAccount, 
  BankTransaction, 
  BankSyncResult,
  generateMockTransactions,
  categorizeBankTransaction,
  formatAccountNumber,
  getAccountTypeIcon
} from '../types/bank';
import { Transaction, generateTransactionId } from '../types/transaction';

export default function BankTransactionImporter() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<BankSyncResult[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<string>>(new Set());
  
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadBankData();
    }
  }, [user]);

  const loadBankData = () => {
    const accounts = SecureStorage.getItem(`bank_accounts_${user?.id}`) || [];
    const transactions = SecureStorage.getItem(`bank_transactions_${user?.id}`) || [];
    
    setBankAccounts(accounts);
    setBankTransactions(transactions);
  };

  const syncAllAccounts = async () => {
    setIsSyncing(true);
    setSyncResults([]);

    try {
      const results: BankSyncResult[] = [];

      for (const account of bankAccounts) {
        if (!account.isActive) continue;

        // Simulate API call to bank
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Generate mock transactions
        const newTransactions = generateMockTransactions(account.id, user?.id || '', 5);
        
        // Filter out transactions we already have
        const existingTransactionIds = new Set(
          bankTransactions
            .filter(t => t.bankAccountId === account.id)
            .map(t => t.bankTransactionId)
        );
        
        const actuallyNewTransactions = newTransactions.filter(
          t => !existingTransactionIds.has(t.bankTransactionId)
        );

        // Add to our transaction list
        setBankTransactions(prev => [...prev, ...actuallyNewTransactions]);

        results.push({
          accountId: account.id,
          newTransactions: actuallyNewTransactions.length,
          updatedTransactions: 0,
          errors: [],
          lastSyncTime: new Date().toISOString()
        });

        // Update account last sync time
        const updatedAccounts = bankAccounts.map(acc => 
          acc.id === account.id 
            ? { ...acc, lastSynced: new Date().toISOString() }
            : acc
        );
        setBankAccounts(updatedAccounts);
        SecureStorage.setItem(`bank_accounts_${user?.id}`, updatedAccounts, 720);
      }

      // Save new transactions
      const allTransactions = [...bankTransactions, ...results.flatMap(r => 
        generateMockTransactions(r.accountId, user?.id || '', r.newTransactions)
      )];
      SecureStorage.setItem(`bank_transactions_${user?.id}`, allTransactions, 720);

      setSyncResults(results);

      // Log sync completion
      const auditLog = createAuditLog(
        'BANK_SYNC_COMPLETED',
        'BANK_TRANSACTIONS',
        { 
          accountsCount: bankAccounts.length,
          newTransactions: results.reduce((sum, r) => sum + r.newTransactions, 0)
        },
        user?.id,
        'medium'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);

    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const importSelectedTransactions = () => {
    const transactionsToImport = bankTransactions.filter(t => 
      selectedTransactions.has(t.id)
    );

    // Convert bank transactions to manual transactions
    const manualTransactions: Transaction[] = transactionsToImport.map(bankTxn => ({
      id: generateTransactionId(),
      amount: bankTxn.amount,
      description: bankTxn.description,
      category: categorizeBankTransaction(bankTxn.description, bankTxn.merchantCategory),
      subcategory: bankTxn.merchantCategory,
      date: bankTxn.date,
      type: bankTxn.type === 'credit' ? 'income' : 'expense',
      paymentMethod: 'card', // Default for bank transactions
      location: bankTxn.location?.city,
      notes: `Imported from ${bankAccounts.find(acc => acc.id === bankTxn.bankAccountId)?.bankName}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

    // Save to manual transactions
    const existingTransactions = SecureStorage.getItem(`transactions_${user?.id}`) || [];
    const updatedTransactions = [...existingTransactions, ...manualTransactions];
    SecureStorage.setItem(`transactions_${user?.id}`, updatedTransactions, 720);

    // Mark bank transactions as reconciled
    const updatedBankTransactions = bankTransactions.map(t => 
      selectedTransactions.has(t.id) 
        ? { ...t, isReconciled: true }
        : t
    );
    setBankTransactions(updatedBankTransactions);
    SecureStorage.setItem(`bank_transactions_${user?.id}`, updatedBankTransactions, 720);

    // Log import
    const auditLog = createAuditLog(
      'TRANSACTIONS_IMPORTED',
      'TRANSACTIONS',
      { count: manualTransactions.length },
      user?.id,
      'medium'
    );
    SecureStorage.setItem('auditLogs', [
      ...(SecureStorage.getItem('auditLogs') || []),
      auditLog
    ]);

    setSelectedTransactions(new Set());
    setShowImportModal(false);
  };

  const filteredTransactions = selectedAccount === 'all' 
    ? bankTransactions 
    : bankTransactions.filter(t => t.bankAccountId === selectedAccount);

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
        <h1 className="text-gradient">🔄 Bank Transaction Sync</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)' }}>
          Automatically import and categorize transactions from your connected bank accounts
        </p>
      </div>

      {/* Sync Controls */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>⚡ Quick Sync</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              style={{ minWidth: '200px' }}
            >
              <option value="all">All Accounts</option>
              {bankAccounts.map(account => (
                <option key={account.id} value={account.id}>
                  {account.icon} {account.bankName} - {formatAccountNumber(account.accountNumber)}
                </option>
              ))}
            </select>
            <button
              onClick={syncAllAccounts}
              disabled={isSyncing || bankAccounts.length === 0}
              className="btn primary"
            >
              {isSyncing ? '🔄 Syncing...' : '🔄 Sync Now'}
            </button>
          </div>
        </div>

        {/* Sync Results */}
        {syncResults.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '12px' }}>📊 Sync Results</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {syncResults.map(result => {
                const account = bankAccounts.find(acc => acc.id === result.accountId);
                return (
                  <div
                    key={result.accountId}
                    style={{
                      padding: '12px',
                      background: 'var(--gray-50)',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <strong>{account?.icon} {account?.bankName}</strong>
                      <span style={{ marginLeft: '8px', color: 'var(--gray-600)' }}>
                        {formatAccountNumber(account?.accountNumber || '')}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      <span style={{ color: 'var(--success-green)' }}>
                        ✅ {result.newTransactions} new
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                        {new Date(result.lastSyncTime).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>📋 Recent Bank Transactions</h3>
          {filteredTransactions.filter(t => !t.isReconciled).length > 0 && (
            <button
              onClick={() => setShowImportModal(true)}
              className="btn secondary"
            >
              📥 Import to Manual Tracker
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-500)' }}>
            <h4>📭 No transactions found</h4>
            <p>Connect bank accounts and sync to see your transactions here</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredTransactions.slice(0, 20).map(transaction => {
              const account = bankAccounts.find(acc => acc.id === transaction.bankAccountId);
              const isCredit = transaction.type === 'credit';
              
              return (
                <div
                  key={transaction.id}
                  className="card"
                  style={{
                    padding: '16px',
                    background: transaction.isReconciled ? 'var(--gray-50)' : 'var(--white)',
                    borderLeft: `4px solid ${isCredit ? 'var(--success-green)' : 'var(--warning-orange)'}`,
                    opacity: transaction.isReconciled ? 0.7 : 1
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '1.2rem' }}>
                          {getAccountTypeIcon(account?.accountType || 'checking')}
                        </span>
                        <h4 style={{ margin: 0, fontSize: '1rem' }}>{transaction.description}</h4>
                        {transaction.isReconciled && (
                          <span style={{ 
                            fontSize: '0.7rem', 
                            background: 'var(--success-green)', 
                            color: 'white',
                            padding: '2px 6px',
                            borderRadius: '4px'
                          }}>
                            ✅ IMPORTED
                          </span>
                        )}
                      </div>
                      
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '4px' }}>
                        <span>{account?.icon} {account?.bankName}</span>
                        <span> • {new Date(transaction.date).toLocaleDateString()}</span>
                        <span> • {transaction.merchantCategory}</span>
                      </div>
                      
                      {transaction.location && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                          📍 {transaction.location.city}
                        </div>
                      )}
                    </div>
                    
                    <div style={{ textAlign: 'right', marginLeft: '16px' }}>
                      <div style={{ 
                        fontSize: '1.2rem', 
                        fontWeight: '700',
                        color: isCredit ? 'var(--success-green)' : 'var(--warning-orange)'
                      }}>
                        {isCredit ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                        {transaction.status}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Import Modal */}
      {showImportModal && (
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
              <h3 style={{ margin: 0 }}>📥 Import Transactions</h3>
              <button
                onClick={() => setShowImportModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <p style={{ marginBottom: '20px', color: 'var(--gray-600)' }}>
              Select transactions to import into your manual transaction tracker
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
              {filteredTransactions.filter(t => !t.isReconciled).map(transaction => (
                <label
                  key={transaction.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    background: 'var(--gray-50)',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedTransactions.has(transaction.id)}
                    onChange={(e) => {
                      const newSelected = new Set(selectedTransactions);
                      if (e.target.checked) {
                        newSelected.add(transaction.id);
                      } else {
                        newSelected.delete(transaction.id);
                      }
                      setSelectedTransactions(newSelected);
                    }}
                    style={{ transform: 'scale(1.2)' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600' }}>{transaction.description}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>
                      {new Date(transaction.date).toLocaleDateString()} • {transaction.merchantCategory}
                    </div>
                  </div>
                  <div style={{ 
                    fontWeight: '700',
                    color: transaction.type === 'credit' ? 'var(--success-green)' : 'var(--warning-orange)'
                  }}>
                    {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </div>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button
                onClick={() => setShowImportModal(false)}
                className="btn secondary"
              >
                Cancel
              </button>
              <button
                onClick={importSelectedTransactions}
                disabled={selectedTransactions.size === 0}
                className="btn primary"
              >
                📥 Import {selectedTransactions.size} Transactions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
