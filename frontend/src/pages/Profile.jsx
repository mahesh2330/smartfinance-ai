import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Save, AlertCircle, Sparkles, Shield, Key } from 'lucide-react';

export default function Profile() {
  const { user, updateProfile, darkMode, toggleDarkMode } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    setLoading(true);
    try {
      await updateProfile(email, fullName);
      setMsg('Profile configurations updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">User Profile</h2>
        <p className="text-xs text-slate-400 mt-1">Manage credentials and personalized UI preferences.</p>
      </div>

      {msg && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
          <Sparkles size={16} />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 text-rose-700 dark:text-rose-450 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-205 pb-3 border-b border-slate-100 dark:border-slate-850">
            Account Specifications
          </h3>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500" 
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Full Name</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
              <input 
                type="text" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)}
                className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow transition"
          >
            <Save size={14} />
            <span>{loading ? 'Saving...' : 'Update Settings'}</span>
          </button>
        </form>

        <div className="pt-6 border-t border-slate-100 dark:border-slate-850 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-205">
            System Settings
          </h3>
          
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Dark Mode Interface</p>
              <p className="text-[10px] text-slate-450 mt-0.5">Toggle default theme presentation.</p>
            </div>
            <button 
              onClick={toggleDarkMode}
              className={`w-11 h-6 rounded-full transition duration-200 relative ${
                darkMode ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-800'
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all duration-200 ${
                darkMode ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/40 flex gap-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          <Shield size={16} className="text-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-350">Data Security Pledge</p>
            <p className="text-[10px] mt-0.5">SmartFinance AI caches credentials locally and hashes database credentials securely. AI transactions processed via Gemini do not index private identity details.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
