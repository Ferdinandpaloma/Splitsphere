import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { subscribeToGroup, getGroup } from '../services/groupService';
import { subscribeToGroupExpenses } from '../services/expenseService';
import { getUserData } from '../services/authService';

const GroupContext = createContext();

export function useGroup() {
  const context = useContext(GroupContext);
  if (!context) {
    throw new Error('useGroup must be used within a GroupProvider');
  }
  return context;
}

export function GroupProvider({ children, groupId }) {
  const { currentUser } = useAuth();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    // Subscribe to group updates
    const unsubscribeGroup = subscribeToGroup(groupId, async (groupData) => {
      setGroup(groupData);
      
      if (groupData && groupData.members) {
        // Fetch member details
        const memberPromises = groupData.members.map(async (memberId) => {
          const { data } = await getUserData(memberId);
          return { id: memberId, name: data?.displayName || 'Unknown User', email: data?.email || '' };
        });
        const memberData = await Promise.all(memberPromises);
        setMembers(memberData);
      }
      
      setLoading(false);
    });

    // Subscribe to expense updates
    const unsubscribeExpenses = subscribeToGroupExpenses(groupId, (expensesData) => {
      setExpenses(expensesData);
    });

    return () => {
      unsubscribeGroup();
      unsubscribeExpenses();
    };
  }, [groupId]);

  const value = {
    group,
    expenses,
    members,
    loading
  };

  return (
    <GroupContext.Provider value={value}>
      {children}
    </GroupContext.Provider>
  );
}
