
import React, { useState } from 'react';

interface ChangePasswordModalProps {
  username: string;
  onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ username, onClose }) => {
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const savedPw = localStorage.getItem(`pw_${username.toLowerCase()}`) || '123';

    if (currentPw !== savedPw) {
      setError('Current password is incorrect.');
      return;
    }

    if (newPw.length < 3) {
      setError('New password must be at least 3 characters.');
      return;
    }

    if (newPw !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }

    localStorage.setItem(`pw_${username.toLowerCase()}`, newPw);
    setSuccess(true);
    setTimeout(onClose, 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
      <div className="bg-white rounded-2xl max-w-sm w-full p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <i className="fas fa-times"></i>
        </button>
        
        <h3 className="text-xl font-bold text-slate-800 mb-2">Change Password</h3>
        <p className="text-slate-500 text-sm mb-6">Updating security for <b>{username}</b></p>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              <i className="fas fa-check"></i>
            </div>
            <p className="font-bold text-slate-800 tracking-tight">Password Updated!</p>
            <p className="text-slate-500 text-sm">Closing window...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Current Password</label>
              <input 
                required
                type="password" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">New Password</label>
              <input 
                required
                type="password" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Confirm New Password</label>
              <input 
                required
                type="password" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
              />
            </div>

            {error && (
              <div className="text-xs text-red-500 flex items-center font-medium">
                <i className="fas fa-exclamation-triangle mr-1.5"></i> {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChangePasswordModal;
