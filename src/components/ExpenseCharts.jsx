import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0'];

export default function ExpenseCharts({ expenses, members }) {
  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    return member?.name || 'Unknown';
  };

  // Calculate expenses by payer
  const expensesByPayer = {};
  expenses.forEach(expense => {
    const name = getMemberName(expense.paidBy);
    expensesByPayer[name] = (expensesByPayer[name] || 0) + expense.amount;
  });

  const payerData = Object.entries(expensesByPayer).map(([name, amount]) => ({
    name,
    amount: parseFloat(amount.toFixed(2))
  }));

  // Calculate total expenses by category (if we had categories, for now use description first word)
  const expensesByCategory = {};
  expenses.forEach(expense => {
    const category = expense.category || expense.description.split(' ')[0] || 'Other';
    expensesByCategory[category] = (expensesByCategory[category] || 0) + expense.amount;
  });

  const categoryData = Object.entries(expensesByCategory).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }));

  // Calculate balances
  const balanceData = members.map(member => {
    let totalPaid = 0;
    let totalOwed = 0;

    expenses.forEach(expense => {
      if (expense.paidBy === member.id) {
        totalPaid += expense.amount;
      }
      if (expense.splitBetween?.includes(member.id)) {
        totalOwed += expense.amount / expense.splitBetween.length;
      }
    });

    return {
      name: member.name,
      balance: parseFloat((totalPaid - totalOwed).toFixed(2))
    };
  });

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <p>No expense data to display yet. Add some expenses to see charts!</p>
      </div>
    );
  }

  return (
    <div className="charts-container">
      <div className="chart-section">
        <h3>Expenses by Payer</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={payerData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
            <Legend />
            <Bar dataKey="amount" fill="#0088FE" name="Amount ($)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Expenses by Category</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Member Balances</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={balanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
            <Legend />
            <Bar dataKey="balance" name="Balance ($)">
              {balanceData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.balance >= 0 ? '#00C49F' : '#FF8042'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
