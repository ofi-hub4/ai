
import React, { useState, useEffect } from 'react';
import { UserRole, User } from './types';
import LoginView from './views/LoginView';
import AdminDashboard from './views/AdminDashboard';
import TeacherDashboard from './views/TeacherDashboard';
import StudentDashboard from './views/StudentDashboard';

const App: React.FC = () => {
  const [isServerOnline, setIsServerOnline] = useState<boolean>(true); // Simulated server check
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedInitialRole, setSelectedInitialRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('last_selected_role');
    return saved ? (saved as UserRole) : null;
  });

  // Check for existing session
  useEffect(() => {
    const savedUser = localStorage.getItem('current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    
    // Simulate periodic server status check
    const interval = setInterval(() => {
      // In a real app, this would be an actual health check to the local server
      setIsServerOnline(true); 
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedInitialRole(role);
    localStorage.setItem('last_selected_role', role);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('current_user');
  };

  // 1. Server Required Screen
  if (!isServerOnline) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white rounded-2xl p-10 shadow-2xl">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-server text-3xl"></i>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Server Required</h1>
          <p className="text-slate-600 mb-6">Contact Admin to activate the local learning server. Connection to the hub is mandatory to access educational resources.</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // 2. Authentication Wrapper
  if (!currentUser) {
    return (
      <LoginView 
        initialRole={selectedInitialRole} 
        onRoleSelect={handleRoleSelect} 
        onLogin={handleLogin} 
      />
    );
  }

  // 3. Role-Based Dashboards
  return (
    <div className="min-h-screen bg-slate-50">
      {currentUser.role === UserRole.ADMIN && <AdminDashboard user={currentUser} onLogout={handleLogout} />}
      {currentUser.role === UserRole.TEACHER && <TeacherDashboard user={currentUser} onLogout={handleLogout} />}
      {currentUser.role === UserRole.STUDENT && <StudentDashboard user={currentUser} onLogout={handleLogout} />}
    </div>
  );
};

export default App;
