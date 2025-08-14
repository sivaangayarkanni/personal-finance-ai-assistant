"use client";
import { useState, useEffect } from "react";
import { Transaction, generateTransactionId } from "../../types/transaction";
import TransactionForm from "../../components/TransactionForm";
import TransactionList from "../../components/TransactionList";
import TransactionAnalytics from "../../components/TransactionAnalytics";
import BankTransactionImporter from "../../components/BankTransactionImporter";
import { SecureStorage, createAuditLog } from "../../lib/auth";
import { useAuth, withAuth } from "../../contexts/AuthContext";

function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'analytics' | 'import'>('list');
  const [isLoading, setIsLoading] = useState(true);

  const { user } = useAuth();

  // Load transactions from secure storage on component mount
  useEffect(() => {
    if (user) {
      const savedTransactions = SecureStorage.getItem(`transactions_${user.id}`);
      if (savedTransactions) {
        try {
          setTransactions(savedTransactions);

          // Log data access
          const auditLog = createAuditLog(
            'TRANSACTIONS_LOADED',
            'TRANSACTIONS',
            { count: savedTransactions.length },
            user.id,
            'low'
          );
          SecureStorage.setItem('auditLogs', [
            ...(SecureStorage.getItem('auditLogs') || []),
            auditLog
          ]);
        } catch (error) {
          console.error('Error loading transactions:', error);
        }
      }
    }
    setIsLoading(false);
  }, [user]);

  // Save transactions to secure storage whenever transactions change
  useEffect(() => {
    if (!isLoading && user && transactions.length >= 0) {
      SecureStorage.setItem(`transactions_${user.id}`, transactions, 720); // 30 days

      // Log data save
      const auditLog = createAuditLog(
        'TRANSACTIONS_SAVED',
        'TRANSACTIONS',
        { count: transactions.length },
        user.id,
        'low'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);
    }
  }, [transactions, isLoading, user]);

  const handleAddTransaction = (transaction: Transaction) => {
    setTransactions(prev => [transaction, ...prev]);
    setShowForm(false);
    
    // Show success message
    const message = `✅ ${transaction.type === 'income' ? 'Income' : 'Expense'} of ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(transaction.amount)} added successfully!`;
    
    // You could replace this with a proper toast notification
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      speechSynthesis.speak(utterance);
    }
  };

  const handleEditTransaction = (updatedTransaction: Transaction) => {
    setTransactions(prev => 
      prev.map(txn => txn.id === updatedTransaction.id ? updatedTransaction : txn)
    );
    setEditingTransaction(null);
    setShowForm(false);
  };

  const handleDeleteTransaction = (transactionId: string) => {
    setTransactions(prev => prev.filter(txn => txn.id !== transactionId));
  };

  const startEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingTransaction(null);
  };

  // Quick add buttons for common transactions
  const quickAddTransactions = [
    { description: "Groceries", category: "food", amount: 500, type: "expense" as const },
    { description: "Fuel", category: "transportation", amount: 1000, type: "expense" as const },
    { description: "Coffee", category: "food", amount: 150, type: "expense" as const },
    { description: "Salary", category: "salary", amount: 50000, type: "income" as const },
  ];

  const handleQuickAdd = (quickTransaction: typeof quickAddTransactions[0]) => {
    const transaction: Transaction = {
      id: generateTransactionId(),
      amount: quickTransaction.amount,
      description: quickTransaction.description,
      category: quickTransaction.category,
      date: new Date().toISOString(),
      type: quickTransaction.type,
      paymentMethod: 'card',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    handleAddTransaction(transaction);
  };

  if (isLoading) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <h1>⏳ Loading your transactions...</h1>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="text-gradient">💳 Transaction Tracker</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)', maxWidth: '600px', margin: '0 auto' }}>
          Take control of your finances with personalized expense tracking, smart categorization, and AI-powered insights.
        </p>
      </div>

      {/* Quick Stats */}
      {transactions.length > 0 && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '16px', 
          marginBottom: '32px' 
        }}>
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-mint)' }}>
            <h3 style={{ color: 'var(--success-green)', margin: '0 0 4px 0', fontSize: '0.9rem' }}>
              This Month Income
            </h3>
            <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0, color: 'var(--success-green)' }}>
              ₹{transactions
                .filter(t => t.type === 'income' && new Date(t.date).getMonth() === new Date().getMonth())
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString()}
            </p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-peach)' }}>
            <h3 style={{ color: 'var(--warning-orange)', margin: '0 0 4px 0', fontSize: '0.9rem' }}>
              This Month Expenses
            </h3>
            <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0, color: 'var(--warning-orange)' }}>
              ₹{transactions
                .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === new Date().getMonth())
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString()}
            </p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-lavender)' }}>
            <h3 style={{ color: 'var(--primary-purple)', margin: '0 0 4px 0', fontSize: '0.9rem' }}>
              Total Transactions
            </h3>
            <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0, color: 'var(--primary-purple)' }}>
              {transactions.length}
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '32px', 
        flexWrap: 'wrap',
        justifyContent: 'center'
      }}>
        <button
          onClick={() => setShowForm(true)}
          className="btn primary"
          style={{ fontSize: '1rem', padding: '12px 24px' }}
        >
          ➕ Add Transaction
        </button>
        
        {/* Quick Add Buttons */}
        {transactions.length > 0 && (
          <>
            <span style={{ alignSelf: 'center', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              Quick Add:
            </span>
            {quickAddTransactions.map((quick, index) => (
              <button
                key={index}
                onClick={() => handleQuickAdd(quick)}
                className="btn secondary"
                style={{ fontSize: '0.9rem', padding: '8px 16px' }}
              >
                {quick.type === 'income' ? '💰' : '💸'} {quick.description}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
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
          <div style={{ 
            maxHeight: '90vh', 
            overflowY: 'auto',
            width: '100%',
            maxWidth: '600px'
          }}>
            <TransactionForm
              onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
              onCancel={cancelForm}
              initialData={editingTransaction || undefined}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      {transactions.length === 0 ? (
        /* Empty State */
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <h2 style={{ marginBottom: '16px' }}>📝 Start Tracking Your Finances</h2>
          <p style={{ marginBottom: '24px', color: 'var(--gray-600)' }}>
            Add your first transaction to begin your journey towards financial awareness and control.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="btn primary"
            style={{ fontSize: '1.1rem', padding: '16px 32px' }}
          >
            ➕ Add Your First Transaction
          </button>
          
          <div style={{ 
            marginTop: '40px', 
            padding: '24px', 
            background: 'var(--secondary-amber)', 
            borderRadius: '12px',
            textAlign: 'left'
          }}>
            <h3 style={{ color: 'var(--primary-gold)', marginBottom: '12px' }}>💡 Pro Tips:</h3>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li>Track both income and expenses for complete financial picture</li>
              <li>Use categories to understand your spending patterns</li>
              <li>Add notes and locations for better context</li>
              <li>Set up recurring transactions for regular payments</li>
              <li>Review analytics to make informed financial decisions</li>
            </ul>
          </div>
        </div>
      ) : (
        /* Tabs and Content */
        <>
          {/* Tab Navigation */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '24px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => setActiveTab('list')}
              className={`btn ${activeTab === 'list' ? 'primary' : 'secondary'}`}
              style={{ fontSize: '0.9rem' }}
            >
              📋 Manual Transactions
            </button>
            <button
              onClick={() => setActiveTab('import')}
              className={`btn ${activeTab === 'import' ? 'primary' : 'secondary'}`}
              style={{ fontSize: '0.9rem' }}
            >
              🏦 Bank Import
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`btn ${activeTab === 'analytics' ? 'primary' : 'secondary'}`}
              style={{ fontSize: '0.9rem' }}
            >
              📊 Analytics & Insights
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'list' ? (
            <TransactionList
              transactions={transactions}
              onEdit={startEdit}
              onDelete={handleDeleteTransaction}
            />
          ) : activeTab === 'import' ? (
            <BankTransactionImporter />
          ) : (
            <TransactionAnalytics transactions={transactions} />
          )}
        </>
      )}
    </div>
  );
}

// Export the protected component
export default withAuth(TransactionsPage);
