import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// Check if Firebase is initialized
if (!auth || !db) {
  console.error('⚠️ Firebase not initialized. Please check your .env file and restart the server.');
}

/**
 * Sign up a new user
 */
export async function signUp(email, password, displayName) {
  if (!auth) {
    return { user: null, error: 'Firebase is not initialized. Please check your configuration.' };
  }
  
  try {
    console.log('Starting signup process...');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('User created in Firebase Auth:', userCredential.user.uid);
    
    try {
      await updateProfile(userCredential.user, { displayName });
      console.log('Profile updated');
    } catch (profileError) {
      console.warn('Profile update failed (non-critical):', profileError);
      // Continue even if profile update fails
    }
    
    // Create user document in Firestore (non-blocking - signup succeeds even if this fails)
    if (db) {
      try {
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email,
          displayName,
          createdAt: new Date().toISOString()
        });
        console.log('User document created in Firestore');
      } catch (firestoreError) {
        console.warn('Firestore write failed (non-critical, user can still sign in):', firestoreError);
        // Don't block signup - user document can be created later
        // The user is authenticated and can use the app
      }
    } else {
      console.warn('Firestore not available, skipping user document creation');
    }

    return { user: userCredential.user, error: null };
  } catch (error) {
    console.error('Signup error:', error);
    return { user: null, error: error.message };
  }
}

/**
 * Sign in an existing user
 */
export async function signIn(email, password) {
  if (!auth) {
    return { user: null, error: 'Firebase is not initialized. Please check your configuration.' };
  }
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user, error: null };
  } catch (error) {
    return { user: null, error: error.message };
  }
}

/**
 * Sign out the current user
 */
export async function logOut() {
  if (!auth) {
    return { error: 'Firebase is not initialized.' };
  }
  
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
}

/**
 * Get current user
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Subscribe to auth state changes
 */
export function onAuthChange(callback) {
  if (!auth) {
    // Return a no-op unsubscribe function if auth is not initialized
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Get user data from Firestore
 */
export async function getUserData(uid) {
  if (!db) {
    return { data: null, error: 'Firestore is not initialized.' };
  }
  
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { data: userDoc.data(), error: null };
    }
    return { data: null, error: 'User not found' };
  } catch (error) {
    return { data: null, error: error.message };
  }
}
