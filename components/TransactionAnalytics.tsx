"use client";
import { useMemo } from "react";
import { Transaction, TransactionSummary, formatCurrency, getCategoryById } from "../types/transaction";

interface TransactionAnalyticsProps {
  transactions: Transaction[];
  timeRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
}

export default function TransactionAnalytics({ 
  transactions, 
  timeRange = 'month' 
}: TransactionAnalyticsProps) {
  
  const analytics = useMemo(() => {
    // Filter transactions by time range
    const now = new Date();
    let filteredTransactions = transactions;
    
    if (timeRange !== 'all') {
      const startDate = new Date();
      switch (timeRange) {
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          startDate.setMonth(now.getMonth() - 3);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      filteredTransactions = transactions.filter(txn => new Date(txn.date) >= startDate);
    }

    // Calculate totals
    const totalIncome = filteredTransactions
      .filter(txn => txn.type === 'income')
      .reduce((sum, txn) => sum + txn.amount, 0);
    
    const totalExpenses = filteredTransactions
      .filter(txn => txn.type === 'expense')
      .reduce((sum, txn) => sum + txn.amount, 0);

    // Category breakdown
    const categoryMap = new Map<string, { amount: number; count: number; type: 'income' | 'expense' }>();
    
    filteredTransactions.forEach(txn => {
      const key = txn.category;
      const existing = categoryMap.get(key) || { amount: 0, count: 0, type: txn.type };
      categoryMap.set(key, {
        amount: existing.amount + txn.amount,
        count: existing.count + 1,
        type: txn.type
      });
    });

    const categoryBreakdown = Array.from(categoryMap.entries()).map(([categoryId, data]) => {
      const category = getCategoryById(categoryId);
      const total = data.type === 'expense' ? totalExpenses : totalIncome;
      return {
        category: category?.name || categoryId,
        categoryId,
        icon: category?.icon || '📄',
        color: category?.color || '#gray',
        amount: data.amount,
        count: data.count,
        percentage: total > 0 ? (data.amount / total) * 100 : 0,
        type: data.type
      };
    }).sort((a, b) => b.amount - a.amount);

    // Monthly trend (last 6 months)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthTransactions = transactions.filter(txn => {
        const txnDate = new Date(txn.date);
        return txnDate >= monthStart && txnDate <= monthEnd;
      });
      
      const monthIncome = monthTransactions
        .filter(txn => txn.type === 'income')
        .reduce((sum, txn) => sum + txn.amount, 0);
      
      const monthExpenses = monthTransactions
        .filter(txn => txn.type === 'expense')
        .reduce((sum, txn) => sum + txn.amount, 0);
      
      monthlyTrend.push({
        month: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        income: monthIncome,
        expenses: monthExpenses,
        net: monthIncome - monthExpenses
      });
    }

    return {
      totalIncome,
      totalExpenses,
      netAmount: totalIncome - totalExpenses,
      transactionCount: filteredTransactions.length,
      categoryBreakdown,
      monthlyTrend,
      avgDailySpending: totalExpenses / Math.max(1, getDaysInRange(timeRange)),
      topExpenseCategory: categoryBreakdown.filter(c => c.type === 'expense')[0],
      topIncomeCategory: categoryBreakdown.filter(c => c.type === 'income')[0]
    };
  }, [transactions, timeRange]);

  const getDaysInRange = (range: string): number => {
    switch (range) {
      case 'week': return 7;
      case 'month': return 30;
      case 'quarter': return 90;
      case 'year': return 365;
      default: return Math.max(1, (Date.now() - new Date(transactions[0]?.date || Date.now()).getTime()) / (1000 * 60 * 60 * 24));
    }
  };

  const getInsightMessage = () => {
    const { netAmount, totalExpenses, topExpenseCategory } = analytics;
    
    if (netAmount > 0) {
      return `🎉 Great job! You saved ${formatCurrency(netAmount)} this ${timeRange}. Keep up the good work!`;
    } else if (netAmount < 0) {
      return `⚠️ You spent ${formatCurrency(Math.abs(netAmount))} more than you earned this ${timeRange}. Consider reviewing your ${topExpenseCategory?.category || 'expenses'}.`;
    } else {
      return `💰 You broke even this ${timeRange}. Try to save a little more for your future goals!`;
    }
  };

  return (
    <div>
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-mint)' }}>
          <h3 style={{ color: 'var(--success-green)', margin: '0 0 8px 0' }}>💰 Total Income</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--success-green)' }}>
            {formatCurrency(analytics.totalIncome)}
          </p>
        </div>
        
        <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-peach)' }}>
          <h3 style={{ color: 'var(--warning-orange)', margin: '0 0 8px 0' }}>💸 Total Expenses</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--warning-orange)' }}>
            {formatCurrency(analytics.totalExpenses)}
          </p>
        </div>
        
        <div className="card" style={{ 
          textAlign: 'center', 
          background: analytics.netAmount >= 0 ? 'var(--secondary-mint)' : 'var(--secondary-peach)' 
        }}>
          <h3 style={{ 
            color: analytics.netAmount >= 0 ? 'var(--success-green)' : 'var(--warning-orange)', 
            margin: '0 0 8px 0' 
          }}>
            📊 Net Amount
          </h3>
          <p style={{ 
            fontSize: '1.5rem', 
            fontWeight: '700', 
            margin: 0,
            color: analytics.netAmount >= 0 ? 'var(--success-green)' : 'var(--warning-orange)'
          }}>
            {analytics.netAmount >= 0 ? '+' : ''}{formatCurrency(analytics.netAmount)}
          </p>
        </div>
        
        <div className="card" style={{ textAlign: 'center', background: 'var(--secondary-lavender)' }}>
          <h3 style={{ color: 'var(--primary-purple)', margin: '0 0 8px 0' }}>📝 Transactions</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0, color: 'var(--primary-purple)' }}>
            {analytics.transactionCount}
          </p>
        </div>
      </div>

      {/* Insight Message */}
      <div className="card" style={{ 
        background: 'var(--secondary-amber)', 
        border: '2px solid var(--primary-gold)',
        marginBottom: '24px'
      }}>
        <h3 style={{ color: 'var(--primary-gold)', margin: '0 0 8px 0' }}>💡 Financial Insight</h3>
        <p style={{ margin: 0, fontSize: '1rem' }}>{getInsightMessage()}</p>
      </div>

      {/* Category Breakdown */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>📊 Spending by Category</h3>
        
        {analytics.categoryBreakdown.filter(c => c.type === 'expense').length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--gray-500)' }}>No expense data available</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {analytics.categoryBreakdown.filter(c => c.type === 'expense').slice(0, 8).map(category => (
              <div key={category.categoryId} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.2rem' }}>{category.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600' }}>{category.category}</span>
                    <span style={{ fontWeight: '700', color: 'var(--warning-orange)' }}>
                      {formatCurrency(category.amount)}
                    </span>
                  </div>
                  <div style={{ 
                    background: 'var(--gray-200)', 
                    borderRadius: '8px', 
                    height: '8px',
                    overflow: 'hidden'
                  }}>
                    <div style={{ 
                      background: category.color,
                      height: '100%',
                      width: `${Math.min(category.percentage, 100)}%`,
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '2px' }}>
                    {category.percentage.toFixed(1)}% • {category.count} transactions
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Monthly Trend */}
      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>📈 6-Month Trend</h3>
        
        {analytics.monthlyTrend.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--gray-500)' }}>No trend data available</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {analytics.monthlyTrend.map((month, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px',
                background: 'var(--gray-50)',
                borderRadius: '8px'
              }}>
                <span style={{ fontWeight: '600', minWidth: '80px' }}>{month.month}</span>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1, justifyContent: 'flex-end' }}>
                  <span style={{ color: 'var(--success-green)', fontSize: '0.9rem' }}>
                    ↗️ {formatCurrency(month.income)}
                  </span>
                  <span style={{ color: 'var(--warning-orange)', fontSize: '0.9rem' }}>
                    ↘️ {formatCurrency(month.expenses)}
                  </span>
                  <span style={{ 
                    fontWeight: '700',
                    color: month.net >= 0 ? 'var(--success-green)' : 'var(--warning-orange)',
                    minWidth: '100px',
                    textAlign: 'right'
                  }}>
                    {month.net >= 0 ? '+' : ''}{formatCurrency(month.net)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
        gap: '12px', 
        marginTop: '24px' 
      }}>
        <div style={{ 
          textAlign: 'center', 
          padding: '12px', 
          background: 'var(--gray-50)', 
          borderRadius: '8px' 
        }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>Avg Daily Spending</div>
          <div style={{ fontWeight: '700', color: 'var(--warning-orange)' }}>
            {formatCurrency(analytics.avgDailySpending)}
          </div>
        </div>
        
        {analytics.topExpenseCategory && (
          <div style={{ 
            textAlign: 'center', 
            padding: '12px', 
            background: 'var(--gray-50)', 
            borderRadius: '8px' 
          }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>Top Expense</div>
            <div style={{ fontWeight: '700' }}>
              {analytics.topExpenseCategory.icon} {analytics.topExpenseCategory.category}
            </div>
          </div>
        )}
        
        {analytics.topIncomeCategory && (
          <div style={{ 
            textAlign: 'center', 
            padding: '12px', 
            background: 'var(--gray-50)', 
            borderRadius: '8px' 
          }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>Top Income</div>
            <div style={{ fontWeight: '700' }}>
              {analytics.topIncomeCategory.icon} {analytics.topIncomeCategory.category}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
