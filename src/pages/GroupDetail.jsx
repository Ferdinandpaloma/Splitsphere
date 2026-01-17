import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, ArrowLeft, BarChart3, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GroupProvider, useGroup } from '../contexts/GroupContext';
import { calculateSettlements } from '../utils/settlement';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import ExpenseCharts from '../components/ExpenseCharts';
import SettlementList from '../components/SettlementList';

function GroupDetailContent() {
  const { groupId } = useParams();
  const { currentUser } = useAuth();
  const { group, expenses, members, loading } = useGroup();
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [activeTab, setActiveTab] = useState('expenses');
  const navigate = useNavigate();

  if (loading) {
    return <div className="loading">Loading group...</div>;
  }

  if (!group) {
    return (
      <div className="error-state">
        <p>Group not found</p>
        <button className="btn-primary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const settlements = calculateSettlements(expenses, members);
  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  return (
    <div className="group-detail">
      <header className="group-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={20} />
          Back
        </button>
        <div>
          <h1>{group.name}</h1>
          {group.description && <p className="group-description">{group.description}</p>}
        </div>
      </header>

      <div className="group-stats">
        <div className="stat-card">
          <DollarSign size={24} />
          <div>
            <p className="stat-label">Total Expenses</p>
            <p className="stat-value">${totalExpenses.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <BarChart3 size={24} />
          <div>
            <p className="stat-label">Transactions</p>
            <p className="stat-value">{expenses.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <p className="stat-label">Members</p>
          <p className="stat-value">{members.length}</p>
        </div>
      </div>

      <div className="tab-navigation">
        <button
          className={activeTab === 'expenses' ? 'tab-button active' : 'tab-button'}
          onClick={() => setActiveTab('expenses')}
        >
          Expenses
        </button>
        <button
          className={activeTab === 'settlements' ? 'tab-button active' : 'tab-button'}
          onClick={() => setActiveTab('settlements')}
        >
          Settlements
        </button>
        <button
          className={activeTab === 'charts' ? 'tab-button active' : 'tab-button'}
          onClick={() => setActiveTab('charts')}
        >
          Charts
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'expenses' && (
          <div>
            <div className="section-header">
              <h2>Expenses</h2>
              <button
                className="btn-primary"
                onClick={() => setShowExpenseForm(true)}
              >
                <Plus size={20} />
                Add Expense
              </button>
            </div>
            <ExpenseList
              expenses={expenses}
              members={members}
              currentUserId={currentUser?.uid}
            />
          </div>
        )}

        {activeTab === 'settlements' && (
          <div>
            <SettlementList
              settlements={settlements}
              members={members}
              groupId={groupId}
            />
          </div>
        )}

        {activeTab === 'charts' && (
          <div>
            <h2>Expense Analytics</h2>
            <ExpenseCharts expenses={expenses} members={members} />
          </div>
        )}
      </div>

      {showExpenseForm && (
        <ExpenseForm
          groupId={groupId}
          members={members}
          currentUserId={currentUser?.uid}
          onClose={() => setShowExpenseForm(false)}
          onSuccess={() => {}}
        />
      )}
    </div>
  );
}

export default function GroupDetail() {
  const { groupId } = useParams();
  return (
    <GroupProvider groupId={groupId}>
      <GroupDetailContent />
    </GroupProvider>
  );
}
