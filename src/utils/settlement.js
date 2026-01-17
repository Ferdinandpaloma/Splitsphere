/**
 * Settlement calculation engine
 * Optimizes expense settlements to minimize transactions
 */

/**
 * Calculate who owes whom and optimize settlements
 * @param {Array} expenses - Array of expense objects
 * @param {Array} members - Array of member objects with id and name
 * @returns {Array} Optimized settlement transactions
 */
export function calculateSettlements(expenses, members) {
  // Calculate net balance for each member
  const balances = new Map();
  members.forEach(member => {
    balances.set(member.id, 0);
  });

  // Process each expense
  expenses.forEach(expense => {
    const amount = parseFloat(expense.amount);
    const paidBy = expense.paidBy;
    const splitBetween = expense.splitBetween || [];

    // Add to payer's balance (they paid)
    balances.set(paidBy, (balances.get(paidBy) || 0) + amount);

    // Subtract from each split member's balance (they owe)
    const splitAmount = amount / splitBetween.length;
    splitBetween.forEach(memberId => {
      balances.set(memberId, (balances.get(memberId) || 0) - splitAmount);
    });
  });

  // Separate debtors and creditors
  const debtors = [];
  const creditors = [];

  balances.forEach((balance, memberId) => {
    if (balance > 0.01) {
      creditors.push({ memberId, amount: balance });
    } else if (balance < -0.01) {
      debtors.push({ memberId, amount: Math.abs(balance) });
    }
  });

  // Optimize settlements using greedy algorithm
  const settlements = [];
  
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];

    const settlementAmount = Math.min(creditor.amount, debtor.amount);

    if (settlementAmount > 0.01) {
      settlements.push({
        from: debtor.memberId,
        to: creditor.memberId,
        amount: parseFloat(settlementAmount.toFixed(2))
      });

      creditor.amount -= settlementAmount;
      debtor.amount -= settlementAmount;
    }

    if (creditor.amount < 0.01) creditorIndex++;
    if (debtor.amount < 0.01) debtorIndex++;
  }

  return settlements;
}

/**
 * Get balance summary for each member
 * @param {Array} expenses - Array of expense objects
 * @param {Array} members - Array of member objects
 * @returns {Map} Member ID to balance
 */
export function getBalanceSummary(expenses, members) {
  const balances = new Map();
  members.forEach(member => {
    balances.set(member.id, { totalPaid: 0, totalOwed: 0, netBalance: 0 });
  });

  expenses.forEach(expense => {
    const amount = parseFloat(expense.amount);
    const paidBy = expense.paidBy;
    const splitBetween = expense.splitBetween || [];

    // Track what was paid
    const paidData = balances.get(paidBy);
    if (paidData) {
      paidData.totalPaid += amount;
      paidData.netBalance += amount;
    }

    // Track what is owed
    const splitAmount = amount / splitBetween.length;
    splitBetween.forEach(memberId => {
      const memberData = balances.get(memberId);
      if (memberData) {
        memberData.totalOwed += splitAmount;
        memberData.netBalance -= splitAmount;
      }
    });
  });

  return balances;
}
