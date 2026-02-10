
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import ChangePasswordModal from '../components/ChangePasswordModal';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals' | 'users' | 'logs'>('overview');
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center">
            <i className="fas fa-crown text-amber-500 mr-2"></i> Admin Panel
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="fa-th-large" label="Overview" />
          <SidebarItem active={activeTab === 'approvals'} onClick={() => setActiveTab('approvals')} icon="fa-user-check" label="Teacher Approvals" badge="2" />
          <SidebarItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon="fa-users" label="User Management" />
          <SidebarItem active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} icon="fa-history" label="Activity Logs" />
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="w-full flex items-center p-3 text-slate-400 hover:bg-slate-800 rounded-xl transition"
          >
            <i className="fas fa-key mr-3"></i> Security
          </button>
          <button onClick={onLogout} className="w-full flex items-center p-3 text-red-400 hover:bg-slate-800 rounded-xl transition">
            <i className="fas fa-sign-out-alt mr-3"></i> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50">
        <header className="bg-white border-b p-6 flex justify-between items-center sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-slate-800 capitalize">{activeTab}</h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-sm font-medium">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
              Server Online
            </div>
            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600">
              {user.username[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard label="Total Users" value="128" icon="fa-users" color="bg-blue-500" />
                <StatCard label="Active Lessons" value="45" icon="fa-book" color="bg-emerald-500" />
                <StatCard label="Connected Devices" value="12" icon="fa-laptop" color="bg-purple-500" />
                <StatCard label="Storage Used" value="1.2 GB" icon="fa-hdd" color="bg-amber-500" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold mb-6 flex justify-between items-center text-slate-800">
                    System Controls
                    <span className="text-xs font-normal text-slate-400">Restricted Access</span>
                  </h3>
                  <div className="space-y-4">
                    <ControlItem icon="fa-power-off" title="Restart Server" desc="Refresh all local connections" />
                    <ControlItem icon="fa-robot" title="Toggle AI Tutor" desc="Enable/Disable Gemini bridge" active />
                    <ControlItem icon="fa-database" title="Backup Database" desc="Save SQLite snapshot to disk" />
                    <ControlItem icon="fa-sync" title="Sync Content" desc="Fetch remote updates if online" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold mb-6 text-slate-800">Recent Device Activity</h3>
                  <div className="space-y-4">
                    <ActivityItem device="Lenovo Tab K10" user="Student_A" time="2 mins ago" action="Quiz: Science 101" />
                    <ActivityItem device="Chrome on Windows" user="Teacher_Smith" time="15 mins ago" action="Upload: Algebra.mp4" />
                    <ActivityItem device="iPad Air" user="Student_B" time="45 mins ago" action="AI Tutor Session" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">Teacher Name</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Subject</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Applied On</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <ApprovalRow name="Mr. Robert Wilson" subject="Advanced Physics" date="Oct 12, 2023" />
                  <ApprovalRow name="Ms. Sarah Jenkins" subject="World Literature" date="Oct 14, 2023" />
                </tbody>
              </table>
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
    className={`w-full flex items-center justify-between p-3 rounded-xl transition ${active ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800'}`}
  >
    <div className="flex items-center">
      <i className={`fas ${icon} w-5 mr-3`}></i>
      <span className="font-medium">{label}</span>
    </div>
    {badge && <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-blue-400' : 'bg-red-500 text-white'}`}>{badge}</span>}
  </button>
);

const StatCard: React.FC<{ label: string; value: string; icon: string; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
    <div className={`${color} w-10 h-10 rounded-xl flex items-center justify-center text-white mb-4`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <div className="text-2xl font-bold text-slate-800">{value}</div>
    <div className="text-sm text-slate-500">{label}</div>
  </div>
);

const ControlItem: React.FC<{ icon: string; title: string; desc: string; active?: boolean }> = ({ icon, title, desc, active }) => (
  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition cursor-pointer">
    <div className="flex items-center">
      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mr-4">
        <i className={`fas ${icon} text-slate-600`}></i>
      </div>
      <div>
        <div className="font-bold text-slate-800">{title}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
    </div>
    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${active ? 'bg-blue-500' : 'bg-slate-200'}`}>
      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
    </div>
  </div>
);

const ActivityItem: React.FC<{ device: string; user: string; time: string; action: string }> = ({ device, user, time, action }) => (
  <div className="flex items-start p-3 border-l-2 border-slate-100 hover:border-blue-400 transition-colors">
    <div className="flex-1">
      <div className="flex justify-between mb-1">
        <span className="font-bold text-slate-800">{user}</span>
        <span className="text-xs text-slate-400">{time}</span>
      </div>
      <div className="text-sm text-slate-600 mb-1">{action}</div>
      <div className="text-xs text-slate-400 italic flex items-center">
        <i className="fas fa-mobile-alt mr-1"></i> {device}
      </div>
    </div>
  </div>
);

const ApprovalRow: React.FC<{ name: string; subject: string; date: string }> = ({ name, subject, date }) => (
  <tr className="hover:bg-slate-50 transition text-slate-800">
    <td className="px-6 py-4">
      <div className="flex items-center">
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold mr-3">
          {name[0]}
        </div>
        <div className="font-bold">{name}</div>
      </div>
    </td>
    <td className="px-6 py-4">{subject}</td>
    <td className="px-6 py-4 text-slate-400 text-sm">{date}</td>
    <td className="px-6 py-4">
      <div className="flex space-x-2">
        <button className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition text-sm font-bold">Approve</button>
        <button className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition text-sm font-bold">Reject</button>
      </div>
    </td>
  </tr>
);

export default AdminDashboard;
