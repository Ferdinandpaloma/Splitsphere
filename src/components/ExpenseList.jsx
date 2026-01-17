import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';
import { deleteExpense } from '../services/expenseService';

export default function ExpenseList({ expenses, members, currentUserId }) {
  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await deleteExpense(expenseId);
    }
  };

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <p>No expenses yet. Add your first expense to get started!</p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      {expenses.map((expense) => {
        const amount = typeof expense.amount === 'number' ? expense.amount : parseFloat(expense.amount) || 0;
        const splitAmount = amount / (expense.splitBetween?.length || 1);
        let createdAt;
        if (expense.createdAt?.toDate) {
          createdAt = expense.createdAt.toDate();
        } else if (expense.createdAt) {
          createdAt = new Date(expense.createdAt);
        } else {
          createdAt = new Date();
        }
        
        return (
          <div key={expense.id} className="expense-card">
            <div className="expense-header">
              <div>
                <h4>{expense.description}</h4>
                <p className="expense-date">
                  {format(createdAt, 'MMM dd, yyyy • h:mm a')}
                </p>
              </div>
              <div className="expense-amount">
                ${amount.toFixed(2)}
              </div>
            </div>
            
            <div className="expense-details">
              <p>
                <strong>Paid by:</strong> {getMemberName(expense.paidBy)}
              </p>
              <p>
                <strong>Split between:</strong>{' '}
                {expense.splitBetween?.map(id => getMemberName(id)).join(', ') || 'No one'}
              </p>
              <p>
                <strong>Per person:</strong> ${splitAmount.toFixed(2)}
              </p>
            </div>

            {expense.paidBy === currentUserId && (
              <button
                className="delete-button"
                onClick={() => handleDelete(expense.id)}
                title="Delete expense"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
