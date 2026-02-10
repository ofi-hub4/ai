
import React, { useState } from 'react';
import { UserRole, User } from '../types';

interface LoginViewProps {
  initialRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
  onLogin: (user: User) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ initialRole, onRoleSelect, onLogin }) => {
  const [step, setStep] = useState<'role' | 'auth'>(initialRole ? 'auth' : 'role');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleRoleSelection = (role: UserRole) => {
    onRoleSelect(role);
    setStep('auth');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check for saved password in localStorage, otherwise default to '123'
    const savedPassword = localStorage.getItem(`pw_${username.toLowerCase()}`) || '123';

    if (username.length > 2 && password === savedPassword) {
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        username,
        role: initialRole || UserRole.STUDENT,
        isApproved: (initialRole !== UserRole.TEACHER), // Teachers need admin approval
        joinedDate: new Date().toISOString()
      };
      
      if (initialRole === UserRole.TEACHER && !mockUser.isApproved) {
        setError('Teacher account pending admin approval.');
        return;
      }
      
      onLogin(mockUser);
    } else {
      setError('Invalid credentials. Hint: Default password is 123');
    }
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-6">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-2">EduNexus Hub</h1>
            <p className="text-blue-100">Welcome to your offline school companion</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <RoleCard 
              icon="fa-user-graduate" 
              title="Student" 
              desc="Access lessons, quizzes, and your AI tutor."
              color="bg-emerald-500"
              onClick={() => handleRoleSelection(UserRole.STUDENT)}
            />
            <RoleCard 
              icon="fa-chalkboard-teacher" 
              title="Teacher" 
              desc="Manage lessons, create quizzes, and track students."
              color="bg-amber-500"
              onClick={() => handleRoleSelection(UserRole.TEACHER)}
            />
            <RoleCard 
              icon="fa-user-shield" 
              title="Admin" 
              desc="Full system control, approvals, and logs."
              color="bg-indigo-500"
              onClick={() => handleRoleSelection(UserRole.ADMIN)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-10 border border-slate-100">
        <button 
          onClick={() => setStep('role')}
          className="text-slate-400 hover:text-slate-600 mb-6 flex items-center"
        >
          <i className="fas fa-arrow-left mr-2"></i> Change Role
        </button>
        
        <div className="mb-8">
          <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm font-medium mb-4">
            {initialRole} LOGIN
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Secure Access</h2>
          <p className="text-slate-500">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              required
              type="password" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center">
              <i className="fas fa-exclamation-circle mr-2"></i> {error}
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg"
          >
            Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

const RoleCard: React.FC<{ icon: string; title: string; desc: string; color: string; onClick: () => void }> = ({ icon, title, desc, color, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 text-left group border-b-4 border-transparent hover:border-blue-500"
  >
    <div className={`${color} w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl mb-6 shadow-md`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <h3 className="text-2xl font-bold text-slate-800 mb-3">{title}</h3>
    <p className="text-slate-500">{desc}</p>
    <div className="mt-8 flex items-center text-blue-600 font-semibold group-hover:translate-x-2 transition-transform">
      Select Role <i className="fas fa-arrow-right ml-2 text-sm"></i>
    </div>
  </button>
);

export default LoginView;
