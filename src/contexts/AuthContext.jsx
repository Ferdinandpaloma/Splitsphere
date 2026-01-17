import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthChange, getUserData } from '../services/authService';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false); // Start as false - render immediately

  useEffect(() => {
    let unsubscribe;

    unsubscribe = onAuthChange((user) => {
      setCurrentUser(user);
      
      if (user) {
        // Fetch user data in background - don't block rendering
        getUserData(user.uid).then(({ data }) => {
          setUserData(data);
        }).catch((error) => {
          console.warn('Failed to fetch user data:', error);
          setUserData(null);
        });
      } else {
        setUserData(null);
      }
    });

    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const value = {
    currentUser,
    userData,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
