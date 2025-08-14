"use client";
import { useState } from "react";
import { Transaction, TransactionCategory, EXPENSE_CATEGORIES, INCOME_CATEGORIES, generateTransactionId } from "../types/transaction";

interface TransactionFormProps {
  onSubmit: (transaction: Transaction) => void;
  onCancel?: () => void;
  initialData?: Partial<Transaction>;
  customCategories?: TransactionCategory[];
}

export default function TransactionForm({ 
  onSubmit, 
  onCancel, 
  initialData,
  customCategories = [] 
}: TransactionFormProps) {
  const [formData, setFormData] = useState({
    amount: initialData?.amount?.toString() || '',
    description: initialData?.description || '',
    category: initialData?.category || '',
    subcategory: initialData?.subcategory || '',
    date: initialData?.date?.split('T')[0] || new Date().toISOString().split('T')[0],
    type: initialData?.type || 'expense' as 'income' | 'expense',
    paymentMethod: initialData?.paymentMethod || 'card' as Transaction['paymentMethod'],
    location: initialData?.location || '',
    notes: initialData?.notes || '',
    isRecurring: initialData?.isRecurring || false,
    recurringFrequency: initialData?.recurringFrequency || 'monthly' as Transaction['recurringFrequency']
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allCategories = [
    ...(formData.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES),
    ...customCategories.filter(cat => cat.type === formData.type || cat.type === 'both')
  ];

  const selectedCategory = allCategories.find(cat => cat.id === formData.category);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Please enter a description';
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.date) {
      newErrors.date = 'Please select a date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const transaction: Transaction = {
        id: initialData?.id || generateTransactionId(),
        amount: parseFloat(formData.amount),
        description: formData.description.trim(),
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        date: new Date(formData.date).toISOString(),
        type: formData.type,
        paymentMethod: formData.paymentMethod,
        location: formData.location || undefined,
        notes: formData.notes || undefined,
        isRecurring: formData.isRecurring,
        recurringFrequency: formData.isRecurring ? formData.recurringFrequency : undefined,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      onSubmit(transaction);
    } catch (error) {
      console.error('Error submitting transaction:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Reset subcategory when category changes
    if (field === 'category') {
      setFormData(prev => ({ ...prev, subcategory: '' }));
    }

    // Reset category when type changes
    if (field === 'type') {
      setFormData(prev => ({ ...prev, category: '', subcategory: '' }));
    }
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>
        {initialData?.id ? '✏️ Edit Transaction' : '➕ Add New Transaction'}
      </h2>

      <form onSubmit={handleSubmit}>
        {/* Transaction Type */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Transaction Type *
          </label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="type"
                value="expense"
                checked={formData.type === 'expense'}
                onChange={(e) => handleInputChange('type', e.target.value)}
                style={{ transform: 'scale(1.2)' }}
              />
              <span style={{ color: 'var(--warning-orange)' }}>💸 Expense</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="radio"
                name="type"
                value="income"
                checked={formData.type === 'income'}
                onChange={(e) => handleInputChange('type', e.target.value)}
                style={{ transform: 'scale(1.2)' }}
              />
              <span style={{ color: 'var(--success-green)' }}>💰 Income</span>
            </label>
          </div>
        </div>

        {/* Amount */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Amount (₹) *
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            placeholder="Enter amount"
            style={{ 
              fontSize: '1.1rem',
              color: formData.type === 'expense' ? 'var(--warning-orange)' : 'var(--success-green)'
            }}
          />
          {errors.amount && <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>{errors.amount}</p>}
        </div>

        {/* Description */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Description *
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="What was this transaction for?"
            maxLength={100}
          />
          {errors.description && <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>{errors.description}</p>}
        </div>

        {/* Category */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Category *
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
          >
            <option value="">Select a category</option>
            {allCategories.map(category => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
          {errors.category && <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>{errors.category}</p>}
        </div>

        {/* Subcategory */}
        {selectedCategory?.subcategories && (
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Subcategory
            </label>
            <select
              value={formData.subcategory}
              onChange={(e) => handleInputChange('subcategory', e.target.value)}
            >
              <option value="">Select subcategory (optional)</option>
              {selectedCategory.subcategories.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        )}

        {/* Date */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Date *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
          />
          {errors.date && <p style={{ color: 'var(--warning-orange)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>{errors.date}</p>}
        </div>

        {/* Payment Method */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Payment Method
          </label>
          <select
            value={formData.paymentMethod}
            onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
          >
            <option value="card">💳 Card</option>
            <option value="cash">💵 Cash</option>
            <option value="upi">📱 UPI</option>
            <option value="bank_transfer">🏦 Bank Transfer</option>
            <option value="other">🔄 Other</option>
          </select>
        </div>

        {/* Location */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Location
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            placeholder="Where did this transaction occur?"
            maxLength={50}
          />
        </div>

        {/* Recurring Transaction */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={formData.isRecurring}
              onChange={(e) => handleInputChange('isRecurring', e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            <span style={{ fontWeight: '600' }}>🔄 Recurring Transaction</span>
          </label>
          
          {formData.isRecurring && (
            <div style={{ marginTop: '12px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Frequency
              </label>
              <select
                value={formData.recurringFrequency}
                onChange={(e) => handleInputChange('recurringFrequency', e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          )}
        </div>

        {/* Notes */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder="Additional notes (optional)"
            rows={3}
            maxLength={200}
            style={{ resize: 'vertical' }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn primary"
            disabled={isSubmitting}
            style={{ minWidth: '120px' }}
          >
            {isSubmitting ? '⏳ Saving...' : (initialData?.id ? '💾 Update' : '➕ Add Transaction')}
          </button>
        </div>
      </form>
    </div>
  );
}
