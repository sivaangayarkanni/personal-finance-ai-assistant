"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SecureStorage, AuditLog } from '../lib/auth';

export default function SecurityDashboard() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityStats, setSecurityStats] = useState({
    totalLogins: 0,
    lastLogin: '',
    dataEncrypted: true,
    sessionActive: true,
    twoFactorEnabled: false
  });
  const [showLogs, setShowLogs] = useState(false);
  
  const { user, logout } = useAuth();

  useEffect(() => {
    if (user) {
      loadSecurityData();
    }
  }, [user]);

  const loadSecurityData = () => {
    // Load audit logs
    const logs = SecureStorage.getItem('auditLogs') || [];
    setAuditLogs(logs.slice(-50)); // Show last 50 logs

    // Calculate security stats
    const loginLogs = logs.filter((log: AuditLog) => log.action === 'LOGIN_SUCCESS');
    const lastLoginLog = loginLogs[loginLogs.length - 1];
    
    setSecurityStats({
      totalLogins: loginLogs.length,
      lastLogin: lastLoginLog ? new Date(lastLoginLog.timestamp).toLocaleString() : 'Never',
      dataEncrypted: true,
      sessionActive: true,
      twoFactorEnabled: user?.twoFactorEnabled || false
    });
  };

  const clearAuditLogs = () => {
    SecureStorage.removeItem('auditLogs');
    setAuditLogs([]);
  };

  const exportSecurityData = () => {
    const data = {
      user: {
        id: user?.id,
        email: user?.email,
        name: user?.name,
        createdAt: user?.createdAt
      },
      securityStats,
      auditLogs: auditLogs.slice(-100) // Last 100 logs
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="text-gradient">🔐 Security Dashboard</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)' }}>
          Monitor your account security and data protection status
        </p>
      </div>

      {/* Security Status Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px', 
        marginBottom: '32px' 
      }}>
        <div className="card" style={{ background: 'var(--secondary-mint)' }}>
          <h3 style={{ color: 'var(--success-green)', margin: '0 0 8px 0' }}>🔒 Data Encryption</h3>
          <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 8px 0' }}>
            {securityStats.dataEncrypted ? 'Active' : 'Inactive'}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', margin: 0 }}>
            All sensitive data is encrypted with AES-256
          </p>
        </div>

        <div className="card" style={{ background: 'var(--secondary-lavender)' }}>
          <h3 style={{ color: 'var(--primary-purple)', margin: '0 0 8px 0' }}>🕐 Session Status</h3>
          <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 8px 0' }}>
            {securityStats.sessionActive ? 'Active' : 'Expired'}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', margin: 0 }}>
            Secure session with JWT token
          </p>
        </div>

        <div className="card" style={{ background: 'var(--secondary-amber)' }}>
          <h3 style={{ color: 'var(--primary-gold)', margin: '0 0 8px 0' }}>📊 Total Logins</h3>
          <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 8px 0' }}>
            {securityStats.totalLogins}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', margin: 0 }}>
            Successful authentication attempts
          </p>
        </div>

        <div className="card" style={{ 
          background: securityStats.twoFactorEnabled ? 'var(--secondary-mint)' : 'var(--secondary-peach)' 
        }}>
          <h3 style={{ 
            color: securityStats.twoFactorEnabled ? 'var(--success-green)' : 'var(--warning-orange)', 
            margin: '0 0 8px 0' 
          }}>
            🔐 Two-Factor Auth
          </h3>
          <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 8px 0' }}>
            {securityStats.twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', margin: 0 }}>
            {securityStats.twoFactorEnabled ? 'Extra security layer active' : 'Consider enabling for better security'}
          </p>
        </div>
      </div>

      {/* Account Information */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px' }}>👤 Account Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <strong>Email:</strong>
            <p style={{ margin: '4px 0 0 0', color: 'var(--gray-600)' }}>{user?.email}</p>
          </div>
          <div>
            <strong>Account Created:</strong>
            <p style={{ margin: '4px 0 0 0', color: 'var(--gray-600)' }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
            </p>
          </div>
          <div>
            <strong>Last Login:</strong>
            <p style={{ margin: '4px 0 0 0', color: 'var(--gray-600)' }}>{securityStats.lastLogin}</p>
          </div>
          <div>
            <strong>Account Status:</strong>
            <p style={{ margin: '4px 0 0 0', color: 'var(--success-green)' }}>
              {user?.isVerified ? '✅ Verified' : '⚠️ Unverified'}
            </p>
          </div>
        </div>
      </div>

      {/* Security Actions */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px' }}>🛡️ Security Actions</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="btn secondary"
          >
            {showLogs ? '🙈 Hide' : '👁️ View'} Audit Logs
          </button>
          <button
            onClick={exportSecurityData}
            className="btn secondary"
          >
            📥 Export Security Report
          </button>
          <button
            onClick={clearAuditLogs}
            className="btn secondary"
            style={{ color: 'var(--warning-orange)' }}
          >
            🗑️ Clear Audit Logs
          </button>
          <button
            onClick={logout}
            className="btn primary"
            style={{ background: 'var(--warning-orange)' }}
          >
            🚪 Secure Logout
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      {showLogs && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>📋 Recent Security Events</h3>
          {auditLogs.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--gray-500)' }}>No audit logs available</p>
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {auditLogs.slice().reverse().map((log, index) => (
                <div
                  key={log.id}
                  style={{
                    padding: '12px',
                    marginBottom: '8px',
                    background: 'var(--gray-50)',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${getSeverityColor(log.severity)}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span>{getSeverityIcon(log.severity)}</span>
                        <strong>{log.action.replace(/_/g, ' ')}</strong>
                        <span style={{ 
                          fontSize: '0.8rem', 
                          background: getSeverityColor(log.severity),
                          color: 'white',
                          padding: '2px 6px',
                          borderRadius: '4px'
                        }}>
                          {log.severity.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '4px' }}>
                        Resource: {log.resource}
                      </div>
                      {log.details && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                          {JSON.stringify(log.details, null, 2)}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', textAlign: 'right' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Security Tips */}
      <div className="card" style={{ 
        marginTop: '32px',
        background: 'var(--secondary-amber)',
        border: '2px solid var(--primary-gold)'
      }}>
        <h3 style={{ color: 'var(--primary-gold)', marginBottom: '16px' }}>💡 Security Best Practices</h3>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>Use a strong, unique password for your account</li>
          <li>Enable two-factor authentication for extra security</li>
          <li>Regularly review your audit logs for suspicious activity</li>
          <li>Log out from shared or public computers</li>
          <li>Keep your browser and device updated</li>
          <li>Never share your login credentials with anyone</li>
        </ul>
      </div>
    </div>
  );
}
