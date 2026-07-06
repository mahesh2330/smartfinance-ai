import React from 'react';
import { api } from '../utils/api';
import { BellRing, Check, CheckCheck, X } from 'lucide-react';

export default function NotificationPanel({ notifications, setNotifications, onClose }) {
  
  const markAsRead = async (id) => {
    try {
      await api.notifications.read(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.notifications.readAll();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadList = notifications.filter(n => !n.is_read);

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-3 z-50 animate-in fade-in slide-in-from-top-3 duration-250">
      <div className="flex items-center justify-between px-4 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <BellRing size={16} className="text-emerald-500" />
          <h3 className="font-semibold text-sm">Notifications</h3>
          {unreadList.length > 0 && (
            <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {unreadList.length} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadList.length > 0 && (
            <button 
              onClick={markAllRead}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
              title="Mark all as read"
            >
              <CheckCheck size={14} />
              <span>All</span>
            </button>
          )}
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 px-4 text-center text-xs text-slate-450">
            No alerts or notifications at this time.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {notifications.map((noti) => (
              <div 
                key={noti.id} 
                className={`p-3 flex items-start gap-3 transition ${
                  noti.is_read ? 'opacity-60 bg-transparent' : 'bg-slate-50/50 dark:bg-slate-850/30'
                }`}
              >
                <div className="flex-1">
                  <p className={`text-xs text-slate-800 dark:text-slate-200 ${!noti.is_read ? 'font-medium' : ''}`}>
                    {noti.message}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {new Date(noti.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                {!noti.is_read && (
                  <button 
                    onClick={() => markAsRead(noti.id)}
                    className="p-1 rounded-full hover:bg-emerald-100 dark:hover:bg-emerald-950 text-slate-400 hover:text-emerald-600 transition shrink-0"
                    title="Mark as read"
                  >
                    <Check size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
