"use client";
import { useState, useMemo } from "react";
import { Transaction, TransactionFilter, formatCurrency, formatDate, getCategoryById, ALL_CATEGORIES } from "../types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transactionId: string) => void;
  showFilters?: boolean;
}

export default function TransactionList({ 
  transactions, 
  onEdit, 
  onDelete, 
  showFilters = true 
}: TransactionListProps) {
  const [filter, setFilter] = useState<TransactionFilter>({
    type: 'all',
    searchTerm: '',
    startDate: '',
    endDate: '',
    categories: [],
    paymentMethods: []
  });
  
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Filter by type
    if (filter.type !== 'all') {
      filtered = filtered.filter(txn => txn.type === filter.type);
    }

    // Filter by search term
    if (filter.searchTerm) {
      const searchLower = filter.searchTerm.toLowerCase();
      filtered = filtered.filter(txn => 
        txn.description.toLowerCase().includes(searchLower) ||
        txn.notes?.toLowerCase().includes(searchLower) ||
        txn.location?.toLowerCase().includes(searchLower)
      );
    }

    // Filter by date range
    if (filter.startDate) {
      filtered = filtered.filter(txn => new Date(txn.date) >= new Date(filter.startDate!));
    }
    if (filter.endDate) {
      filtered = filtered.filter(txn => new Date(txn.date) <= new Date(filter.endDate!));
    }

    // Filter by categories
    if (filter.categories && filter.categories.length > 0) {
      filtered = filtered.filter(txn => filter.categories!.includes(txn.category));
    }

    // Filter by payment methods
    if (filter.paymentMethods && filter.paymentMethods.length > 0) {
      filtered = filtered.filter(txn => filter.paymentMethods!.includes(txn.paymentMethod));
    }

    // Filter by amount range
    if (filter.minAmount !== undefined) {
      filtered = filtered.filter(txn => txn.amount >= filter.minAmount!);
    }
    if (filter.maxAmount !== undefined) {
      filtered = filtered.filter(txn => txn.amount <= filter.maxAmount!);
    }

    // Sort transactions
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [transactions, filter, sortBy, sortOrder]);

  const handleFilterChange = (key: keyof TransactionFilter, value: any) => {
    setFilter(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilter({
      type: 'all',
      searchTerm: '',
      startDate: '',
      endDate: '',
      categories: [],
      paymentMethods: []
    });
  };

  const handleDelete = (transactionId: string) => {
    if (onDelete) {
      onDelete(transactionId);
      setShowDeleteConfirm(null);
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return '💵';
      case 'card': return '💳';
      case 'upi': return '📱';
      case 'bank_transfer': return '🏦';
      default: return '🔄';
    }
  };

  return (
    <div>
      {/* Filters */}
      {showFilters && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>🔍 Filters & Search</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            {/* Search */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: '600' }}>
                Search
              </label>
              <input
                type="text"
                placeholder="Search transactions..."
                value={filter.searchTerm || ''}
                onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>

            {/* Type Filter */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: '600' }}>
                Type
              </label>
              <select
                value={filter.type || 'all'}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                style={{ fontSize: '0.9rem' }}
              >
                <option value="all">All Transactions</option>
                <option value="income">💰 Income Only</option>
                <option value="expense">💸 Expenses Only</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: '600' }}>
                From Date
              </label>
              <input
                type="date"
                value={filter.startDate || ''}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: '600' }}>
                To Date
              </label>
              <input
                type="date"
                value={filter.endDate || ''}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>
          </div>

          {/* Sort Options */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label style={{ marginRight: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{ fontSize: '0.9rem', marginRight: '8px' }}
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="category">Category</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                style={{ fontSize: '0.9rem' }}
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
            
            <button
              onClick={clearFilters}
              className="btn secondary"
              style={{ fontSize: '0.9rem', padding: '6px 12px' }}
            >
              🗑️ Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Transaction Count */}
      <div style={{ marginBottom: '16px', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
        Showing {filteredTransactions.length} of {transactions.length} transactions
      </div>

      {/* Transaction List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredTransactions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-500)' }}>
            <h3>📝 No transactions found</h3>
            <p>Try adjusting your filters or add your first transaction!</p>
          </div>
        ) : (
          filteredTransactions.map(transaction => {
            const category = getCategoryById(transaction.category);
            const isExpense = transaction.type === 'expense';
            
            return (
              <div
                key={transaction.id}
                className="card"
                style={{
                  padding: '16px',
                  borderLeft: `4px solid ${category?.color || 'var(--gray-400)'}`,
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '1.2rem' }}>{category?.icon || '📄'}</span>
                      <h4 style={{ margin: 0, fontSize: '1rem' }}>{transaction.description}</h4>
                      {transaction.isRecurring && (
                        <span style={{ 
                          fontSize: '0.7rem', 
                          background: 'var(--secondary-lavender)', 
                          color: 'var(--primary-purple)',
                          padding: '2px 6px',
                          borderRadius: '4px'
                        }}>
                          🔄 {transaction.recurringFrequency}
                        </span>
                      )}
                    </div>
                    
                    <div style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '8px' }}>
                      <span>{category?.name}</span>
                      {transaction.subcategory && <span> • {transaction.subcategory}</span>}
                      <span> • {formatDate(transaction.date)}</span>
                      <span> • {getPaymentMethodIcon(transaction.paymentMethod)} {transaction.paymentMethod.replace('_', ' ')}</span>
                    </div>
                    
                    {transaction.location && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: '4px' }}>
                        📍 {transaction.location}
                      </div>
                    )}
                    
                    {transaction.notes && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', fontStyle: 'italic' }}>
                        💭 {transaction.notes}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ textAlign: 'right', marginLeft: '16px' }}>
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700',
                      color: isExpense ? 'var(--warning-orange)' : 'var(--success-green)',
                      marginBottom: '8px'
                    }}>
                      {isExpense ? '-' : '+'}{formatCurrency(transaction.amount)}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {onEdit && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(transaction);
                          }}
                          className="btn secondary"
                          style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                          title="Edit transaction"
                        >
                          ✏️
                        </button>
                      )}
                      
                      {onDelete && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowDeleteConfirm(transaction.id);
                          }}
                          className="btn secondary"
                          style={{ fontSize: '0.8rem', padding: '4px 8px', color: 'var(--warning-orange)' }}
                          title="Delete transaction"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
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
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '400px', margin: '20px' }}>
            <h3 style={{ marginBottom: '16px' }}>🗑️ Delete Transaction</h3>
            <p style={{ marginBottom: '20px' }}>
              Are you sure you want to delete this transaction? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="btn secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="btn primary"
                style={{ background: 'var(--warning-orange)' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
