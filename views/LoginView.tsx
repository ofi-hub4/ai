
import React, { useState, useEffect } from 'react';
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
  const [status, setStatus] = useState('');

  // Simulation of a global user database
  const getUsers = (): User[] => {
    const stored = localStorage.getItem('edunexus_users');
    return stored ? JSON.parse(stored) : [];
  };

  const saveUser = (user: User) => {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('edunexus_users', JSON.stringify(users));
  };

  const handleRoleSelection = (role: UserRole) => {
    onRoleSelect(role);
    setStep('auth');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('');

    const users = getUsers();
    const existingUser = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    const savedPassword = localStorage.getItem(`pw_${username.toLowerCase()}`) || '123';

    if (existingUser) {
      if (password === savedPassword) {
        if (existingUser.role !== initialRole) {
          setError(`This username is registered as a ${existingUser.role}.`);
          return;
        }
        
        if (!existingUser.isApproved) {
          setStatus('Account found! Waiting for Admin approval...');
          return;
        }
        
        onLogin(existingUser);
      } else {
        setError('Invalid password. Hint: Default is 123');
      }
    } else {
      // Automatic Registration for new users
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        username: username,
        role: initialRole || UserRole.STUDENT,
        isApproved: (initialRole === UserRole.ADMIN), // Admin is self-approved
        joinedDate: new Date().toISOString()
      };
      
      saveUser(newUser);
      
      if (newUser.role === UserRole.ADMIN) {
        onLogin(newUser);
      } else {
        setStatus('Registration successful! Please wait for Admin approval.');
      }
    }
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-6">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">EduNexus</h1>
            <p className="text-xl text-blue-100">Local Learning Hub & AI Resource</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <RoleCard 
              icon="fa-user-graduate" 
              title="Student" 
              desc="Learn with AI, take quizzes, and track your growth."
              color="bg-emerald-500"
              onClick={() => handleRoleSelection(UserRole.STUDENT)}
            />
            <RoleCard 
              icon="fa-chalkboard-teacher" 
              title="Teacher" 
              desc="Create content, mentor students, and manage class."
              color="bg-amber-500"
              onClick={() => handleRoleSelection(UserRole.TEACHER)}
            />
            <RoleCard 
              icon="fa-user-shield" 
              title="Admin" 
              desc="Manage users, approve roles, and system health."
              color="bg-slate-700"
              onClick={() => handleRoleSelection(UserRole.ADMIN)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border border-slate-100">
        <button 
          onClick={() => { setStep('role'); setStatus(''); setError(''); }}
          className="text-slate-400 hover:text-slate-600 mb-6 flex items-center font-medium transition"
        >
          <i className="fas fa-arrow-left mr-2"></i> Change Role
        </button>
        
        <div className="mb-8 text-center">
          <div className={`inline-block px-4 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-widest ${
            initialRole === UserRole.ADMIN ? 'bg-slate-100 text-slate-600' :
            initialRole === UserRole.TEACHER ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
          }`}>
            {initialRole} PORTAL
          </div>
          <h2 className="text-3xl font-bold text-slate-800">Secure Access</h2>
          <p className="text-slate-500 mt-2">New users will be automatically registered.</p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Username</label>
            <div className="relative">
               <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
               <input 
                required
                type="text" 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition font-medium"
                placeholder="Unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Password</label>
            <div className="relative">
              <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
              <input 
                required
                type="password" 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 text-sm rounded-2xl flex items-center border border-red-100 animate-shake">
              <i className="fas fa-exclamation-circle mr-3"></i> {error}
            </div>
          )}

          {status && (
            <div className="p-4 bg-blue-50 text-blue-600 text-sm rounded-2xl flex items-center border border-blue-100">
              <i className="fas fa-info-circle mr-3"></i> {status}
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-200"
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
    className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 text-left group border-b-8 border-transparent hover:border-blue-500"
  >
    <div className={`${color} w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl mb-6 shadow-md transition-transform group-hover:scale-110`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <h3 className="text-2xl font-bold text-slate-800 mb-3">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
    <div className="mt-8 flex items-center text-blue-600 font-bold group-hover:translate-x-2 transition-transform">
      Continue <i className="fas fa-chevron-right ml-2 text-xs"></i>
    </div>
  </button>
);

export default LoginView;
