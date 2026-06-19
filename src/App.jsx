import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import DriverVerification from './components/DriverVerification';
import SubscriptionManagement from './components/SubscriptionManagement';
import RideMonitoring from './components/RideMonitoring';
import Reports from './components/Reports';
import Notifications from './components/Notifications';
import AdminProfile from './components/Profile';
import Plan from './components/SubscriptionPlan';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  // Check for existing session on component mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const user = localStorage.getItem('adminUser');
    
    if (token && user) {
      setIsLoggedIn(true);
    } else {
      // Clear any invalid data
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      setIsLoggedIn(false);
    }
    setLoading(false);
  }, []);

  const handleLogin = (data) => {
    console.log('Login data:', data);
    // Store token and user info if not already stored
    if (data.token && !localStorage.getItem('adminToken')) {
      localStorage.setItem('adminToken', data.token);
    }
    if (data.user && !localStorage.getItem('adminUser')) {
      localStorage.setItem('adminUser', JSON.stringify(data.user));
    }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    // Clear all auth-related data
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setIsLoggedIn(false);
    setActiveTab('dashboard');
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-teal-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <UserManagement />;
      case 'verification':
        return <DriverVerification />;
      case 'subscriptions':
        return <SubscriptionManagement />;
      case 'rides':
        return <RideMonitoring />;
      case 'reports':
        return <Reports />;
      case 'notifications':
        return <Notifications />;
      case 'profile':
        return <AdminProfile />;
      case 'plan':
        return <Plan />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="ml-64 flex flex-col min-h-screen">
        <Header onLogout={handleLogout} setActiveTab={setActiveTab} />
        <main className="flex-1 p-6">
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  );
}

export default App;