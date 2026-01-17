import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Add a new expense
 */
export async function addExpense(expenseData, groupId) {
  try {
    const expense = {
      ...expenseData,
      amount: parseFloat(expenseData.amount),
      groupId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'expenses'), expense);
    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
}

/**
 * Update an expense
 */
export async function updateExpense(expenseId, updates) {
  try {
    const expenseRef = doc(db, 'expenses', expenseId);
    await updateDoc(expenseRef, {
      ...updates,
      amount: updates.amount ? parseFloat(updates.amount) : undefined,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Delete an expense
 */
export async function deleteExpense(expenseId) {
  try {
    await deleteDoc(doc(db, 'expenses', expenseId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Get expenses for a group
 */
export async function getGroupExpenses(groupId) {
  try {
    const q = query(
      collection(db, 'expenses'),
      where('groupId', '==', groupId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const expenses = [];
    querySnapshot.forEach((doc) => {
      expenses.push({ id: doc.id, ...doc.data() });
    });
    return { data: expenses, error: null };
  } catch (error) {
    return { data: [], error: error.message };
  }
}

/**
 * Subscribe to real-time expense updates for a group
 */
export function subscribeToGroupExpenses(groupId, callback) {
  const q = query(
    collection(db, 'expenses'),
    where('groupId', '==', groupId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const expenses = [];
    snapshot.forEach((doc) => {
      expenses.push({ id: doc.id, ...doc.data() });
    });
    callback(expenses);
  });
}
