import { CreditCard, ArrowRight } from 'lucide-react';

export default function SettlementList({ settlements, members, groupId }) {
  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  };

  const handlePayNow = async (settlement) => {
    // This would trigger Stripe payment flow
    alert(`Payment processing would be initiated for $${settlement.amount} from ${getMemberName(settlement.from)} to ${getMemberName(settlement.to)}`);
    // In a real app, you would call the Stripe service here
  };

  if (settlements.length === 0) {
    return (
      <div className="empty-state">
        <p>All settled up! No payments needed.</p>
      </div>
    );
  }

  return (
    <div className="settlement-list">
      <h3>Settlement Suggestions</h3>
      <p className="settlement-description">
        Optimized to minimize the number of transactions:
      </p>
      {settlements.map((settlement, index) => (
        <div key={index} className="settlement-card">
          <div className="settlement-info">
            <div className="settlement-arrow">
              <span className="settlement-from">{getMemberName(settlement.from)}</span>
              <ArrowRight size={20} />
              <span className="settlement-to">{getMemberName(settlement.to)}</span>
            </div>
            <div className="settlement-amount">
              ${settlement.amount.toFixed(2)}
            </div>
          </div>
          <button
            className="btn-pay"
            onClick={() => handlePayNow(settlement)}
          >
            <CreditCard size={16} />
            Pay Now
          </button>
        </div>
      ))}
    </div>
  );
}
