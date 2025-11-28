import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { React, useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import StoreDensityMap from './pages/Analyzer';
import BusinessPlanGenerator from './pages/BusinessPlanGenerator';
import { LoginForm, RegisterForm } from './components/Auth';
import { PricingPage, CaseStudiesPage, ResourcesPage, ComingSoonPage } from './components/ComingSoonPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
    }

    // Check for OAuth success
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromOAuth = urlParams.get('token');
    
    if (tokenFromOAuth) {
      localStorage.setItem('token', tokenFromOAuth);
      // Fetch user data with the token
      fetchUserData(tokenFromOAuth);
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async (token) => {
    try {
      const API_BASE = import.meta.env.VITE_API_BASE;
      const response = await fetch(`${API_BASE}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    // Redirect to home page after successful login
    window.location.href = '/';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/" 
          element={<LandingPage user={user} onLogout={handleLogout} />} 
        />
        <Route 
          path="/analyzer" 
          element={<StoreDensityMap user={user} onLogout={handleLogout} />} 
        />
        <Route path="/generate-business-plan" element={<BusinessPlanGenerator user={user} onLogout={handleLogout}/>} />
        
        {/* Auth Routes */}
        <Route 
          path="/login" 
          element={
            <AuthPage 
              type="login" 
              onSuccess={handleLogin}
            />
          } 
        />
        <Route 
          path="/register" 
          element={
            <AuthPage 
              type="register" 
              onSuccess={handleLogin}
            />
          } 
        />

        {/* Add Auth Success Route */}
        <Route 
          path="/auth/success" 
          element={<AuthSuccess onSuccess={handleLogin} />} 
        />
        
        {/* Coming Soon Pages */}
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/saved" element={<ComingSoonPage title="Saved Reports" description="Your previous analyses and business insights" />} />
      </Routes>
    </BrowserRouter>
  );
}

// Auth Page Component
const AuthPage = ({ type, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(type === 'login');

  return (
    <div className="min-h-screen register-bg bg-linear-to-br flex items-center justify-center py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {isLogin ? (
          <LoginForm 
            onSuccess={onSuccess}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        ) : (
          <RegisterForm 
            onSuccess={onSuccess}
            onSwitchToLogin={() => setIsLogin(true)}
          />
        )}
      </div>
    </div>
  );
};

// Auth Success Component for Google OAuth
const AuthSuccess = ({ onSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleAuthSuccess = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');
      
      if (!token) {
        setError('No authentication token found');
        setLoading(false);
        return;
      }

      try {
        localStorage.setItem('token', token);
        
        const API_BASE = import.meta.env.VITE_API_BASE;
        const response = await fetch(`${API_BASE}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          onSuccess(data.user);
        } else {
          throw new Error('Failed to fetch user data');
        }
      } catch (err) {
        setError('Failed to complete authentication');
        console.error('Auth success error:', err);
      } finally {
        setLoading(false);
      }
    };

    handleAuthSuccess();
  }, [onSuccess]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg">Completing authentication...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-red-600 mb-2">Authentication Failed</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <a 
            href="/login" 
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg">Redirecting...</p>
      </div>
    </div>
  );
};