import { useState } from 'react';
import { addExpense } from '../services/expenseService';

export default function ExpenseForm({ groupId, members, currentUserId, onClose, onSuccess }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [splitBetween, setSplitBetween] = useState(new Set([currentUserId]));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSplitToggle = (memberId) => {
    const newSplit = new Set(splitBetween);
    if (newSplit.has(memberId)) {
      if (newSplit.size > 1) {
        newSplit.delete(memberId);
      }
    } else {
      newSplit.add(memberId);
    }
    setSplitBetween(newSplit);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (splitBetween.size === 0) {
      setError('At least one member must be included in the split');
      return;
    }

    setLoading(true);

    const expenseData = {
      description: description.trim(),
      amount: parseFloat(amount),
      paidBy,
      splitBetween: Array.from(splitBetween)
    };

    const { id, error: expenseError } = await addExpense(expenseData, groupId);

    if (expenseError) {
      setError(expenseError);
      setLoading(false);
    } else {
      if (onSuccess) onSuccess();
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Expense</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <input
              type="text"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="e.g., Dinner at Restaurant"
            />
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount ($)</label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min="0.01"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div className="form-group">
            <label htmlFor="paidBy">Paid By</label>
            <select
              id="paidBy"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              required
            >
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Split Between</label>
            <div className="checkbox-group">
              {members.map((member) => (
                <label key={member.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={splitBetween.has(member.id)}
                    onChange={() => handleSplitToggle(member.id)}
                  />
                  <span>{member.name}</span>
                </label>
              ))}
            </div>
            <small>Split amount: ${amount ? (parseFloat(amount) / splitBetween.size).toFixed(2) : '0.00'} per person</small>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
