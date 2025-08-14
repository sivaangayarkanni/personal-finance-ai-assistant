"use client";
import Link from "next/link";
import { useAuth } from "../contexts/AuthContext";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content animate-fade-in">
            <h1>💎 Empower Your Financial Future</h1>
            <p className="subtitle">
              AI-powered personal finance assistant with secure bank integration for everyone
            </p>
            <div className="quote">
              <p>"Financial independence is for everyone. Every rupee saved and tracked today builds tomorrow's freedom."</p>
              <small>— Your AI Financial Companion</small>
            </div>
            <div className="flex gap-4 justify-center mt-6">
              <Link href="/chatbot" className="btn primary">
                🤖 Start Your Journey
              </Link>
              <Link href="/bank-accounts" className="btn secondary">
                🏦 Connect Bank
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <h2 className="text-center text-gradient mb-6">Your Complete Financial Toolkit</h2>

          <div className="feature-grid">
            <div className="feature-card">
              <span className="feature-icon">🤖</span>
              <h3>AI Financial Assistant</h3>
              <p>Get personalized advice powered by IBM Granite AI. Ask anything about budgeting, investments, or savings.</p>
              <Link href="/chatbot" className="btn primary">Chat Now</Link>
            </div>

            <div className="feature-card" style={{ border: '3px solid var(--primary-gold)', position: 'relative' }}>
              <span className="feature-icon">💳</span>
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'var(--primary-gold)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.7rem',
                fontWeight: '700'
              }}>
                ✨ NEW
              </div>
              <h3>Transaction Tracker</h3>
              <p>Track expenses, categorize spending, and get AI-powered insights into your financial habits with smart analytics.</p>
              <Link href="/transactions" className="btn primary">Start Tracking</Link>
            </div>

            <div className="feature-card" style={{ border: '3px solid var(--primary-purple)', position: 'relative' }}>
              <span className="feature-icon">🏦</span>
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'var(--primary-purple)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.7rem',
                fontWeight: '700'
              }}>
                🔥 HOT
              </div>
              <h3>Bank Account Integration</h3>
              <p>Securely connect your bank accounts for automatic transaction import and real-time financial tracking.</p>
              <Link href="/bank-accounts" className="btn primary">Connect Banks</Link>
            </div>

            <div className="feature-card">
              <span className="feature-icon">💱</span>
              <h3>Live Currency Converter</h3>
              <p>Real-time exchange rates for international transactions and travel planning.</p>
              <Link href="/currency" className="btn primary">Convert Now</Link>
            </div>

            <div className="feature-card">
              <span className="feature-icon">📊</span>
              <h3>Smart Budget Analysis</h3>
              <p>AI-powered insights to optimize your spending and maximize your savings potential.</p>
              <Link href="/budget" className="btn primary">Analyze Budget</Link>
            </div>

            <div className="feature-card">
              <span className="feature-icon">🎯</span>
              <h3>Goal Tracking</h3>
              <p>Set and track your financial goals with visual progress indicators and milestone celebrations.</p>
              <Link href="/goals" className="btn primary">Set Goals</Link>
            </div>

            <div className="feature-card">
              <span className="feature-icon">📅</span>
              <h3>Monthly Reports</h3>
              <p>Comprehensive financial reports with actionable insights and improvement suggestions.</p>
              <Link href="/reports" className="btn primary">View Reports</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Women's Special Section */}
      <section className="women-section">
        <div className="container">
          <h2>🌟 Special Benefits for Women</h2>
          <div className="feature-grid">
            <div className="government-scheme">
              <div className="scheme-title">🏛️ Government Schemes</div>
              <p>Access exclusive information about women-centric financial schemes and quotas.</p>
              <div className="scheme-benefit">✨ Up to 50% quota in government programs</div>
            </div>
            <div className="government-scheme">
              <div className="scheme-title">💰 Investment Benefits</div>
              <p>Special tax benefits and investment opportunities for women entrepreneurs.</p>
              <div className="scheme-benefit">✨ Additional tax deductions available</div>
            </div>
            <div className="government-scheme">
              <div className="scheme-title">🏠 Home Loan Benefits</div>
              <p>Reduced interest rates and special schemes for women home buyers.</p>
              <div className="scheme-benefit">✨ Up to 0.5% interest rate reduction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Status (for authenticated users) */}
      {isAuthenticated && user && (
        <section style={{ padding: '40px 0' }}>
          <div className="container">
            <div style={{
              padding: '24px',
              background: 'var(--secondary-mint)',
              borderRadius: '16px',
              border: '2px solid var(--success-green)',
              textAlign: 'center'
            }}>
              <h3 style={{ color: 'var(--success-green)', marginBottom: '12px' }}>
                🔐 Your Account is Secure
              </h3>
              <p style={{ marginBottom: '16px', color: 'var(--gray-700)' }}>
                Welcome back, <strong>{user.name}</strong>! Your financial data is protected with enterprise-grade security.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <span style={{
                  background: 'var(--success-green)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '0.9rem'
                }}>
                  ✅ Data Encrypted
                </span>
                <span style={{
                  background: 'var(--success-green)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '0.9rem'
                }}>
                  ✅ Session Secure
                </span>
                <span style={{
                  background: 'var(--success-green)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '0.9rem'
                }}>
                  ✅ Audit Logged
                </span>
              </div>
              <div style={{ marginTop: '16px' }}>
                <Link href="/security" className="btn secondary" style={{ fontSize: '0.9rem' }}>
                  🔍 View Security Dashboard
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Call to Action */}
      <section style={{ padding: '60px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 className="text-gradient mb-4">
            {isAuthenticated ? 'Continue Your Financial Journey' : 'Ready to Transform Your Financial Life?'}
          </h2>
          <p className="mb-6" style={{ fontSize: '1.1rem', color: 'var(--gray-600)' }}>
            {isAuthenticated
              ? 'Connect your bank accounts and explore our secure financial tools with AI-powered insights.'
              : 'Join thousands of users who have taken control of their financial future with automated tracking'
            }
          </p>
          <Link
            href={isAuthenticated ? "/transactions" : "/chatbot"}
            className="btn women-special"
            style={{ fontSize: '1.1rem', padding: '16px 32px' }}
          >
            {isAuthenticated ? '💳 Track Your Expenses' : '🚀 Start Your Financial Journey Today'}
          </Link>
        </div>
      </section>
    </>
  );
}
