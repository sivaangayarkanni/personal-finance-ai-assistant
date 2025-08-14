"use client";
import { useState } from "react";

const currencies = [
  { code: "USD", name: "US Dollar", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", flag: "🇬🇧" },
  { code: "INR", name: "Indian Rupee", flag: "🇮🇳" },
  { code: "JPY", name: "Japanese Yen", flag: "🇯🇵" },
  { code: "CAD", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "AUD", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "CHF", name: "Swiss Franc", flag: "🇨🇭" },
  { code: "CNY", name: "Chinese Yuan", flag: "🇨🇳" },
  { code: "SGD", name: "Singapore Dollar", flag: "🇸🇬" },
  { code: "AED", name: "UAE Dirham", flag: "🇦🇪" },
  { code: "SAR", name: "Saudi Riyal", flag: "🇸🇦" },
];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [result, setResult] = useState<number | null>(null);
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const convert = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/convert?amount=${amount}&from=${from}&to=${to}`);
      const data = await res.json();
      setResult(data?.result ?? null);
      setRate(data?.rate ?? null);
    } catch {
      setResult(null);
      setRate(null);
    } finally {
      setLoading(false);
    }
  };

  const fromCurrency = currencies.find(c => c.code === from);
  const toCurrency = currencies.find(c => c.code === to);

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '24px' }}>💱 Currency Converter</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', alignItems: 'end' }}>
        {/* From Currency */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--gray-700)' }}>
            From
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="number"
              value={amount}
              onChange={(e: any) => setAmount(parseFloat(e.target.value) || 0)}
              style={{
                width: '100%',
                fontSize: '1.2rem',
                fontWeight: '600',
                paddingRight: '60px'
              }}
              placeholder="Enter amount"
            />
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '1.2rem'
            }}>
              {fromCurrency?.flag}
            </div>
          </div>
          <select
            value={from}
            onChange={(e: any) => setFrom(e.target.value)}
            style={{ width: '100%', marginTop: '8px' }}
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Swap Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            className="btn secondary"
            onClick={() => {
              setFrom(to);
              setTo(from);
              setResult(null);
              setRate(null);
            }}
            style={{
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem'
            }}
            title="Swap currencies"
          >
            ⇄
          </button>
        </div>

        {/* To Currency */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--gray-700)' }}>
            To
          </label>
          <div style={{
            padding: '12px 16px',
            background: 'var(--gray-100)',
            borderRadius: '12px',
            fontSize: '1.2rem',
            fontWeight: '600',
            minHeight: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span>{result !== null ? result.toLocaleString() : '---'}</span>
            <span style={{ fontSize: '1.2rem' }}>{toCurrency?.flag}</span>
          </div>
          <select
            value={to}
            onChange={(e: any) => setTo(e.target.value)}
            style={{ width: '100%', marginTop: '8px' }}
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        className="btn primary"
        onClick={convert}
        disabled={loading || amount <= 0}
        style={{
          width: '100%',
          marginTop: '24px',
          fontSize: '1.1rem',
          padding: '16px'
        }}
      >
        {loading ? "🔄 Converting..." : "💱 Convert Currency"}
      </button>

      {result !== null && rate !== null && (
        <div style={{
          marginTop: '24px',
          padding: '20px',
          background: 'var(--secondary-lavender)',
          borderRadius: '12px',
          border: '2px solid var(--primary-purple)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary-purple)', marginBottom: '8px' }}>
              {amount.toLocaleString()} {from} = {result.toLocaleString()} {to}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--gray-600)' }}>
              Exchange Rate: 1 {from} = {rate} {to}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginTop: '8px' }}>
              💡 Rates updated in real-time from financial markets
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
