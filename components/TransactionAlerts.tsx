"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SecureStorage, createAuditLog } from '../lib/auth';
import { SpendingAlert } from '../types/bank';
import { Transaction } from '../types/transaction';

export default function TransactionAlerts() {
  const [alerts, setAlerts] = useState<SpendingAlert[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadAlerts();
      // Set up periodic alert checking
      const interval = setInterval(checkForNewAlerts, 30000); // Check every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadAlerts = () => {
    const savedAlerts = SecureStorage.getItem(`alerts_${user?.id}`) || [];
    setAlerts(savedAlerts);
    setUnreadCount(savedAlerts.filter((alert: SpendingAlert) => !alert.isRead).length);
  };

  const checkForNewAlerts = () => {
    if (!user) return;

    const transactions = SecureStorage.getItem(`transactions_${user.id}`) || [];
    const bankTransactions = SecureStorage.getItem(`bank_transactions_${user.id}`) || [];
    const existingAlerts = SecureStorage.getItem(`alerts_${user.id}`) || [];

    const newAlerts: SpendingAlert[] = [];

    // Check for large transactions (>₹10,000)
    const recentTransactions = [...transactions, ...bankTransactions].filter((t: any) => {
      const transactionDate = new Date(t.date);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return transactionDate > oneDayAgo && t.amount > 10000;
    });

    recentTransactions.forEach((transaction: any) => {
      const alertExists = existingAlerts.some((alert: SpendingAlert) => 
        alert.transactionId === transaction.id
      );

      if (!alertExists) {
        newAlerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: user.id,
          type: 'large_transaction',
          title: 'Large Transaction Detected',
          message: `A transaction of ₹${transaction.amount.toLocaleString()} was made for ${transaction.description}`,
          amount: transaction.amount,
          category: transaction.category,
          transactionId: transaction.id,
          severity: transaction.amount > 50000 ? 'high' : 'medium',
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    // Check for unusual spending patterns
    const thisMonth = transactions.filter((t: Transaction) => {
      const transactionDate = new Date(t.date);
      const now = new Date();
      return transactionDate.getMonth() === now.getMonth() && 
             transactionDate.getFullYear() === now.getFullYear() &&
             t.type === 'expense';
    });

    // Calculate category spending
    const categorySpending = thisMonth.reduce((acc: any, t: Transaction) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

    // Check if any category exceeds typical spending (mock thresholds)
    const categoryThresholds: Record<string, number> = {
      food: 8000,
      transportation: 5000,
      shopping: 10000,
      entertainment: 3000,
      utilities: 4000
    };

    Object.entries(categorySpending).forEach(([category, amount]: [string, any]) => {
      const threshold = categoryThresholds[category];
      if (threshold && amount > threshold) {
        const alertExists = existingAlerts.some((alert: SpendingAlert) => 
          alert.type === 'budget_exceeded' && 
          alert.category === category &&
          new Date(alert.createdAt).getMonth() === new Date().getMonth()
        );

        if (!alertExists) {
          newAlerts.push({
            id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: 'budget_exceeded',
            title: 'Budget Exceeded',
            message: `You've spent ₹${amount.toLocaleString()} on ${category} this month, exceeding your typical spending of ₹${threshold.toLocaleString()}`,
            amount,
            category,
            severity: amount > threshold * 1.5 ? 'high' : 'medium',
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    // Check for duplicate transactions
    const duplicates = findDuplicateTransactions([...transactions, ...bankTransactions]);
    duplicates.forEach(duplicate => {
      const alertExists = existingAlerts.some((alert: SpendingAlert) => 
        alert.type === 'duplicate_transaction' && 
        alert.transactionId === duplicate.id
      );

      if (!alertExists) {
        newAlerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: user.id,
          type: 'duplicate_transaction',
          title: 'Possible Duplicate Transaction',
          message: `Similar transaction detected: ₹${duplicate.amount} for ${duplicate.description}`,
          amount: duplicate.amount,
          transactionId: duplicate.id,
          severity: 'low',
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    if (newAlerts.length > 0) {
      const updatedAlerts = [...existingAlerts, ...newAlerts];
      setAlerts(updatedAlerts);
      setUnreadCount(updatedAlerts.filter(alert => !alert.isRead).length);
      SecureStorage.setItem(`alerts_${user.id}`, updatedAlerts, 720);

      // Log alert generation
      const auditLog = createAuditLog(
        'ALERTS_GENERATED',
        'ALERTS',
        { count: newAlerts.length, types: newAlerts.map(a => a.type) },
        user.id,
        'low'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);
    }
  };

  const findDuplicateTransactions = (transactions: any[]): any[] => {
    const duplicates: any[] = [];
    const seen = new Map();

    transactions.forEach(transaction => {
      const key = `${transaction.amount}_${transaction.description}_${new Date(transaction.date).toDateString()}`;
      if (seen.has(key)) {
        duplicates.push(transaction);
      } else {
        seen.set(key, transaction);
      }
    });

    return duplicates;
  };

  const markAsRead = (alertId: string) => {
    const updatedAlerts = alerts.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    );
    setAlerts(updatedAlerts);
    setUnreadCount(updatedAlerts.filter(alert => !alert.isRead).length);
    SecureStorage.setItem(`alerts_${user?.id}`, updatedAlerts, 720);
  };

  const markAllAsRead = () => {
    const updatedAlerts = alerts.map(alert => ({ ...alert, isRead: true }));
    setAlerts(updatedAlerts);
    setUnreadCount(0);
    SecureStorage.setItem(`alerts_${user?.id}`, updatedAlerts, 720);
  };

  const deleteAlert = (alertId: string) => {
    const updatedAlerts = alerts.filter(alert => alert.id !== alertId);
    setAlerts(updatedAlerts);
    setUnreadCount(updatedAlerts.filter(alert => !alert.isRead).length);
    SecureStorage.setItem(`alerts_${user?.id}`, updatedAlerts, 720);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'var(--success-green)';
      case 'medium': return 'var(--primary-gold)';
      case 'high': return 'var(--warning-orange)';
      case 'critical': return '#ff4444';
      default: return 'var(--gray-500)';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'low': return '🟢';
      case 'medium': return '🟡';
      case 'high': return '🟠';
      case 'critical': return '🔴';
      default: return '⚪';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'budget_exceeded': return '📊';
      case 'unusual_spending': return '⚠️';
      case 'large_transaction': return '💰';
      case 'low_balance': return '📉';
      case 'duplicate_transaction': return '🔄';
      default: return '🔔';
    }
  };

  return (
    <>
      {/* Alert Bell Icon */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setShowAlerts(!showAlerts)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            position: 'relative'
          }}
          title={`${unreadCount} unread alerts`}
        >
          🔔
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: 'var(--warning-orange)',
              color: 'white',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '0.7rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700'
            }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Alerts Dropdown */}
        {showAlerts && (
          <div style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            width: '400px',
            maxHeight: '500px',
            background: 'var(--white)',
            border: '2px solid var(--gray-200)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-xl)',
            zIndex: 1000,
            overflowY: 'auto'
          }}>
            {/* Header */}
            <div style={{
              padding: '16px',
              borderBottom: '1px solid var(--gray-200)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h4 style={{ margin: 0 }}>🔔 Financial Alerts</h4>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="btn secondary"
                  style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                >
                  Mark All Read
                </button>
              )}
            </div>

            {/* Alerts List */}
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {alerts.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--gray-500)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🎉</div>
                  <p>No alerts! Your finances are looking good.</p>
                </div>
              ) : (
                alerts.slice().reverse().map(alert => (
                  <div
                    key={alert.id}
                    style={{
                      padding: '16px',
                      borderBottom: '1px solid var(--gray-100)',
                      background: alert.isRead ? 'var(--white)' : 'var(--secondary-lavender)',
                      cursor: 'pointer'
                    }}
                    onClick={() => !alert.isRead && markAsRead(alert.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span>{getAlertIcon(alert.type)}</span>
                          <span>{getSeverityIcon(alert.severity)}</span>
                          <strong style={{ fontSize: '0.9rem' }}>{alert.title}</strong>
                        </div>
                        <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--gray-600)' }}>
                          {alert.message}
                        </p>
                        <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>
                          {new Date(alert.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAlert(alert.id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--gray-400)',
                          cursor: 'pointer',
                          fontSize: '1rem'
                        }}
                        title="Delete alert"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
