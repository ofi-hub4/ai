
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import ChangePasswordModal from '../components/ChangePasswordModal';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals' | 'users' | 'logs'>('overview');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadUsers = () => {
      const stored = localStorage.getItem('edunexus_users');
      if (stored) setUsers(JSON.parse(stored));
    };
    loadUsers();
    window.addEventListener('storage', loadUsers);
    return () => window.removeEventListener('storage', loadUsers);
  }, []);

  const handleApprove = (id: string) => {
    const updated = users.map(u => u.id === id ? { ...u, isApproved: true } : u);
    setUsers(updated);
    localStorage.setItem('edunexus_users', JSON.stringify(updated));
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently remove this user?')) {
      const updated = users.filter(u => u.id !== id);
      setUsers(updated);
      localStorage.setItem('edunexus_users', JSON.stringify(updated));
    }
  };

  const pendingUsers = users.filter(u => !u.isApproved);

  return (
    <div className="flex h-screen overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-8 border-b border-slate-800">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
               <i className="fas fa-shield-alt"></i>
             </div>
             <h2 className="text-xl font-bold text-white tracking-tight">Nexus HQ</h2>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <SidebarItem active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="fa-th-large" label="Overview" />
          <SidebarItem 
            active={activeTab === 'approvals'} 
            onClick={() => setActiveTab('approvals')} 
            icon="fa-user-check" 
            label="Approvals" 
            badge={pendingUsers.length > 0 ? pendingUsers.length.toString() : undefined} 
          />
          <SidebarItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon="fa-users" label="User Manager" />
          <SidebarItem active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} icon="fa-history" label="System Logs" />
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="w-full flex items-center p-3 text-slate-400 hover:bg-slate-800 rounded-xl transition font-medium"
          >
            <i className="fas fa-key mr-3 text-xs opacity-50"></i> Security
          </button>
          <button onClick={onLogout} className="w-full flex items-center p-3 text-red-400 hover:bg-red-900/30 rounded-xl transition font-medium">
            <i className="fas fa-power-off mr-3 text-xs opacity-50"></i> Shutdown
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50">
        <header className="bg-white border-b px-10 py-6 flex justify-between items-center sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-slate-800 capitalize tracking-tight">{activeTab}</h1>
          <div className="flex items-center space-x-6">
            <div className="flex flex-col items-end">
               <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Administrator</span>
               <span className="text-sm font-bold text-slate-700">{user.username}</span>
            </div>
            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-slate-600 border border-slate-200 shadow-sm">
              {user.username[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="p-10">
          {activeTab === 'overview' && (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard label="Total Users" value={users.length.toString()} icon="fa-users" color="bg-blue-600" />
                <StatCard label="Pending" value={pendingUsers.length.toString()} icon="fa-hourglass-half" color="bg-amber-500" />
                <StatCard label="AI Uptime" value="100%" icon="fa-robot" color="bg-emerald-500" />
                <StatCard label="Hub Storage" value="1.2 GB" icon="fa-hdd" color="bg-indigo-500" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold mb-6 flex justify-between items-center text-slate-800">
                    System Controls
                  </h3>
                  <div className="space-y-4">
                    <ControlItem icon="fa-sync" title="Sync Gemini Knowledge" desc="Last updated 12h ago" active />
                    <ControlItem icon="fa-microchip" title="Local AI Engine" desc="Standard response time 1.2s" active />
                    <ControlItem icon="fa-wifi" title="Public Hub Mesh" desc="14 active node points" active />
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold mb-6 text-slate-800">Quick Approval Pool</h3>
                  {pendingUsers.length === 0 ? (
                    <div className="text-center py-10">
                      <i className="fas fa-check-circle text-emerald-400 text-4xl mb-4"></i>
                      <p className="text-slate-500">All current requests cleared.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingUsers.slice(0, 3).map(u => (
                        <div key={u.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm mr-4 font-bold text-slate-700">
                               {u.username[0].toUpperCase()}
                             </div>
                             <div>
                               <div className="font-bold text-slate-800">{u.username}</div>
                               <div className="text-xs text-slate-400 uppercase font-bold tracking-tighter">{u.role}</div>
                             </div>
                          </div>
                          <button 
                            onClick={() => handleApprove(u.id)}
                            className="bg-emerald-500 text-white p-2 rounded-xl hover:bg-emerald-600 transition"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-8 border-b">
                 <h2 className="text-xl font-bold">Registration Requests</h2>
                 <p className="text-sm text-slate-400">Users cannot access the hub until approved.</p>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Identity</th>
                    <th className="px-8 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Requested Role</th>
                    <th className="px-8 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Joined</th>
                    <th className="px-8 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingUsers.length === 0 ? (
                    <tr><td colSpan={4} className="p-20 text-center text-slate-400 font-medium">No pending approvals.</td></tr>
                  ) : (
                    pendingUsers.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50 transition">
                        <td className="px-8 py-5">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold mr-4">
                              {u.username[0].toUpperCase()}
                            </div>
                            <div className="font-bold text-slate-800">{u.username}</div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                            u.role === UserRole.TEACHER ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-slate-400 text-sm">
                           {new Date(u.joinedDate).toLocaleDateString()}
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex space-x-3">
                            <button 
                              onClick={() => handleApprove(u.id)}
                              className="px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition text-xs font-bold shadow-lg shadow-emerald-100"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleDelete(u.id)}
                              className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition text-xs font-bold"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'users' && (
             <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-8 border-b">
                   <h2 className="text-xl font-bold">Community Directory</h2>
                   <p className="text-sm text-slate-400">Total registered members across all roles.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-8">
                   {users.map(u => (
                     <div key={u.id} className="p-5 border rounded-2xl hover:border-blue-500 transition-colors group">
                       <div className="flex justify-between items-start mb-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-md ${
                           u.role === UserRole.ADMIN ? 'bg-slate-800' :
                           u.role === UserRole.TEACHER ? 'bg-amber-500' : 'bg-emerald-500'
                         }`}>
                           <i className={`fas ${u.role === UserRole.ADMIN ? 'fa-user-shield' : u.role === UserRole.TEACHER ? 'fa-chalkboard-teacher' : 'fa-user-graduate'}`}></i>
                         </div>
                         <button 
                           onClick={() => handleDelete(u.id)}
                           className="text-slate-200 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                         >
                           <i className="fas fa-trash-alt"></i>
                         </button>
                       </div>
                       <h4 className="font-bold text-slate-800 text-lg">{u.username}</h4>
                       <p className="text-xs text-slate-400 mb-4">{u.role} • Joined {new Date(u.joinedDate).toLocaleDateString()}</p>
                       <div className="flex items-center">
                         <div className={`w-2 h-2 rounded-full mr-2 ${u.isApproved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></div>
                         <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                           {u.isApproved ? 'Active' : 'Pending Approval'}
                         </span>
                       </div>
                     </div>
                   ))}
                </div>
             </div>
          )}
        </div>
      </main>

      {showPasswordModal && (
        <ChangePasswordModal username={user.username} onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
};

const SidebarItem: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string; badge?: string }> = ({ active, onClick, icon, label, badge }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between p-4 rounded-2xl transition ${active ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40' : 'hover:bg-slate-800/50'}`}
  >
    <div className="flex items-center">
      <i className={`fas ${icon} w-5 mr-4 opacity-70`}></i>
      <span className="font-bold tracking-tight">{label}</span>
    </div>
    {badge && <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${active ? 'bg-blue-400' : 'bg-red-500 text-white'}`}>{badge}</span>}
  </button>
);

const StatCard: React.FC<{ label: string; value: string; icon: string; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
    <div className={`${color} w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <div>
      <div className="text-3xl font-black text-slate-800 leading-none mb-1">{value}</div>
      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</div>
    </div>
  </div>
);

const ControlItem: React.FC<{ icon: string; title: string; desc: string; active?: boolean }> = ({ icon, title, desc, active }) => (
  <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-100 bg-slate-50/30 hover:bg-slate-50 hover:border-slate-200 transition-all cursor-pointer">
    <div className="flex items-center">
      <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center mr-5 shadow-sm">
        <i className={`fas ${icon} text-slate-500`}></i>
      </div>
      <div>
        <div className="font-bold text-slate-800">{title}</div>
        <div className="text-xs text-slate-400 font-medium">{desc}</div>
      </div>
    </div>
    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${active ? 'bg-emerald-500' : 'bg-slate-300'}`}>
      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
    </div>
  </div>
);

export default AdminDashboard;
