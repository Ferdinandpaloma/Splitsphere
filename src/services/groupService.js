import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Create a new group
 */
export async function createGroup(groupData, userId) {
  try {
    const group = {
      name: groupData.name,
      description: groupData.description || '',
      createdBy: userId,
      members: [userId],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'groups'), group);
    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
}

/**
 * Get a group by ID
 */
export async function getGroup(groupId) {
  try {
    const groupDoc = await getDoc(doc(db, 'groups', groupId));
    if (groupDoc.exists()) {
      return { data: { id: groupDoc.id, ...groupDoc.data() }, error: null };
    }
    return { data: null, error: 'Group not found' };
  } catch (error) {
    return { data: null, error: error.message };
  }
}

/**
 * Get all groups for a user
 */
export async function getUserGroups(userId) {
  try {
    const q = query(
      collection(db, 'groups'),
      where('members', 'array-contains', userId)
    );
    const querySnapshot = await getDocs(q);
    const groups = [];
    querySnapshot.forEach((doc) => {
      groups.push({ id: doc.id, ...doc.data() });
    });
    return { data: groups, error: null };
  } catch (error) {
    return { data: [], error: error.message };
  }
}

/**
 * Subscribe to a group's real-time updates
 */
export function subscribeToGroup(groupId, callback) {
  const groupDoc = doc(db, 'groups', groupId);
  return onSnapshot(groupDoc, (snapshot) => {
    if (snapshot.exists()) {
      callback({ id: snapshot.id, ...snapshot.data() });
    } else {
      callback(null);
    }
  });
}

/**
 * Add a member to a group
 */
export async function addMemberToGroup(groupId, userId) {
  try {
    const groupRef = doc(db, 'groups', groupId);
    const groupDoc = await getDoc(groupRef);
    
    if (!groupDoc.exists()) {
      return { error: 'Group not found' };
    }

    const groupData = groupDoc.data();
    if (groupData.members.length >= 10) {
      return { error: 'Group is full (max 10 members)' };
    }

    if (groupData.members.includes(userId)) {
      return { error: 'User is already a member' };
    }

    await updateDoc(groupRef, {
      members: arrayUnion(userId),
      updatedAt: serverTimestamp()
    });

    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Remove a member from a group
 */
export async function removeMemberFromGroup(groupId, userId) {
  try {
    const groupRef = doc(db, 'groups', groupId);
    await updateDoc(groupRef, {
      members: arrayRemove(userId),
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Update group details
 */
export async function updateGroup(groupId, updates) {
  try {
    const groupRef = doc(db, 'groups', groupId);
    await updateDoc(groupRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Delete a group
 */
export async function deleteGroup(groupId) {
  try {
    await deleteDoc(doc(db, 'groups', groupId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}
