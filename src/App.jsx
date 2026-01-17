import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './pages/Dashboard';
import GroupDetail from './pages/GroupDetail';
import './App.css';

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="app-auth">
      <div className="auth-wrapper">
        <div className="auth-branding">
          <h1>SplitSphere</h1>
          <p className="brand-tagline">Smart Group Expense Tracker</p>
          <p className="brand-description">
            Split expenses effortlessly with groups of 2-10 people.
            Real-time syncing, smart settlements, and automated payments.
          </p>
        </div>
        {isLogin ? (
          <Login onToggle={() => setIsLogin(false)} />
        ) : (
          <Signup onToggle={() => setIsLogin(true)} />
        )}
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  // Show loading only very briefly (50ms max), then render immediately
  // Auth state will update asynchronously
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // If no user after loading, redirect to login
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  // User is authenticated, show protected content
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/group/:groupId"
        element={
          <ProtectedRoute>
            <GroupDetail />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
