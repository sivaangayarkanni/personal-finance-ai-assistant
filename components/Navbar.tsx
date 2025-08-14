"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import TransactionAlerts from "./TransactionAlerts";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuth();

  const navItems = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/chatbot", label: "AI Chat", icon: "🤖" },
    { href: "/transactions", label: "Transactions", icon: "💳" },
    { href: "/bank-accounts", label: "Bank Accounts", icon: "🏦" },
    { href: "/currency", label: "Currency", icon: "💱" },
    { href: "/budget", label: "Budget", icon: "📊" },
    { href: "/goals", label: "Goals", icon: "🎯" },
    { href: "/reports", label: "Reports", icon: "📅" },
    { href: "/security", label: "Security", icon: "🔐" },
    { href: "/women-finance", label: "Women's Hub", icon: "💖", special: true },
  ];

  return (
    <nav>
      <div className="container">
        <Link href="/" className="logo">
          💎 EmpowerFin
        </Link>

        {/* Desktop Navigation */}
        <div className="nav-links" style={{ display: isMenuOpen ? 'flex' : 'none' }}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${item.special ? 'women-special' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '8px',
                transition: 'all 0.3s ease',
                backgroundColor: pathname === item.href ? 'var(--secondary-lavender)' : 'transparent',
                color: pathname === item.href ? 'var(--primary-purple)' : 'inherit',
                fontWeight: pathname === item.href ? '600' : '500'
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        {/* User Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isAuthenticated && user && (
            <>
              <TransactionAlerts />
              <span style={{ fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                👤 {user.name}
              </span>
              <button
                onClick={logout}
                className="btn secondary"
                style={{ fontSize: '0.9rem', padding: '6px 12px' }}
                title="Secure logout"
              >
                🚪 Logout
              </button>
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            className="btn secondary"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{ display: 'block' }}
          >
            {isMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--white)',
          boxShadow: 'var(--shadow-lg)',
          padding: '20px',
          zIndex: 1000
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={item.special ? 'women-special' : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: pathname === item.href ? 'var(--secondary-lavender)' : 'transparent',
                  color: pathname === item.href ? 'var(--primary-purple)' : 'inherit',
                  border: item.special ? '2px solid var(--primary-pink)' : '1px solid var(--gray-200)'
                }}
                onClick={() => setIsMenuOpen(false)}
              >
                <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                <span style={{ fontWeight: '500' }}>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
