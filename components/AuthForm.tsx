"use client";
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../lib/auth';

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, signup } = useAuth();

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Name validation (for signup)
    if (!isLogin && !formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!isLogin) {
      const passwordValidation = validatePassword(formData.password);
      if (!passwordValidation.isValid) {
        newErrors.password = passwordValidation.errors[0];
      }
    }

    // Confirm password validation (for signup)
    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      let result;
      
      if (isLogin) {
        result = await login(formData.email, formData.password);
      } else {
        result = await signup(formData.name, formData.email, formData.password);
      }

      if (!result.success) {
        setErrors({ submit: result.error || 'Authentication failed' });
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getPasswordStrength = (password: string): { strength: number; label: string; color: string } => {
    if (!password) return { strength: 0, label: '', color: '' };
    
    const validation = validatePassword(password);
    const score = 5 - validation.errors.length;
    
    if (score <= 1) return { strength: score, label: 'Very Weak', color: '#ff4444' };
    if (score <= 2) return { strength: score, label: 'Weak', color: '#ff8800' };
    if (score <= 3) return { strength: score, label: 'Fair', color: '#ffaa00' };
    if (score <= 4) return { strength: score, label: 'Good', color: '#88cc00' };
    return { strength: score, label: 'Strong', color: '#44cc44' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--gradient-primary)',
      padding: '20px'
    }}>
      <div className="card" style={{ 
        maxWidth: '450px', 
        width: '100%',
        boxShadow: 'var(--shadow-xl)',
        border: '2px solid var(--primary-purple)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔐</div>
          <h1 style={{ margin: '0 0 8px 0', color: 'var(--primary-purple)' }}>
            {isLogin ? 'Secure Login' : 'Create Account'}
          </h1>
          <p style={{ margin: 0, color: 'var(--gray-600)' }}>
            {isLogin 
              ? 'Access your encrypted financial dashboard' 
              : 'Join thousands of women taking control of their finances'
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Name field (signup only) */}
          {!isLogin && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter your full name"
                style={{ 
                  borderColor: errors.name ? 'var(--warning-orange)' : undefined 
                }}
                disabled={isSubmitting}
              />
              {errors.name && (
                <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  {errors.name}
                </p>
              )}
            </div>
          )}

          {/* Email field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Email Address *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Enter your email address"
              style={{ 
                borderColor: errors.email ? 'var(--warning-orange)' : undefined 
              }}
              disabled={isSubmitting}
            />
            {errors.email && (
              <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                {errors.email}
              </p>
            )}
          </div>

          {/* Password field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Password *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
                style={{ 
                  borderColor: errors.password ? 'var(--warning-orange)' : undefined,
                  paddingRight: '50px'
                }}
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.2rem'
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            
            {/* Password strength indicator (signup only) */}
            {!isLogin && formData.password && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.8rem', color: passwordStrength.color, fontWeight: '600' }}>
                    {passwordStrength.label}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                    {passwordStrength.strength}/5
                  </span>
                </div>
                <div style={{ 
                  height: '4px', 
                  background: 'var(--gray-200)', 
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    height: '100%',
                    width: `${(passwordStrength.strength / 5) * 100}%`,
                    background: passwordStrength.color,
                    transition: 'all 0.3s ease'
                  }} />
                </div>
              </div>
            )}
            
            {errors.password && (
              <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                {errors.password}
              </p>
            )}
          </div>

          {/* Confirm password field (signup only) */}
          {!isLogin && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Confirm Password *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                placeholder="Confirm your password"
                style={{ 
                  borderColor: errors.confirmPassword ? 'var(--warning-orange)' : undefined 
                }}
                disabled={isSubmitting}
              />
              {errors.confirmPassword && (
                <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {/* Submit error */}
          {errors.submit && (
            <div style={{ 
              marginBottom: '20px',
              padding: '12px',
              background: 'var(--secondary-peach)',
              border: '1px solid var(--warning-orange)',
              borderRadius: '8px',
              color: 'var(--warning-orange)'
            }}>
              {errors.submit}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="btn primary"
            disabled={isSubmitting}
            style={{ 
              width: '100%',
              fontSize: '1.1rem',
              padding: '16px',
              marginBottom: '20px'
            }}
          >
            {isSubmitting ? (
              <>
                <span style={{ marginRight: '8px' }}>🔄</span>
                {isLogin ? 'Signing In...' : 'Creating Account...'}
              </>
            ) : (
              <>
                <span style={{ marginRight: '8px' }}>{isLogin ? '🔓' : '✨'}</span>
                {isLogin ? 'Sign In Securely' : 'Create Secure Account'}
              </>
            )}
          </button>

          {/* Toggle form type */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: '0 0 8px 0', color: 'var(--gray-600)' }}>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                setErrors({});
              }}
              className="btn secondary"
              disabled={isSubmitting}
              style={{ fontSize: '0.9rem' }}
            >
              {isLogin ? 'Create New Account' : 'Sign In Instead'}
            </button>
          </div>
        </form>

        {/* Security notice */}
        <div style={{ 
          marginTop: '24px',
          padding: '16px',
          background: 'var(--secondary-lavender)',
          borderRadius: '8px',
          fontSize: '0.8rem',
          color: 'var(--primary-purple)'
        }}>
          <div style={{ fontWeight: '600', marginBottom: '4px' }}>🔒 Your Security Matters</div>
          <div>All data is encrypted end-to-end. We never store your passwords in plain text.</div>
        </div>
      </div>
    </div>
  );
}
