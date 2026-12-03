import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2 } from 'lucide-react';

export default function MgrSettings() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({ taskUpdates: true, deadlineReminders: true, teamMessages: true, weeklyReport: false });

  function toggle(key) { setNotifications(n => ({ ...n, [key]: !n[key] })); }
  function handleSave() { setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <>
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Settings</h1>
        <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Manage your account preferences</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#E8F8F2] text-[#136F50] max-w-md">
          <CheckCircle2 size={16} /><span className="font-jakarta text-sm font-semibold">Settings saved successfully!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#252533]">Profile Settings</h2>
          <div className="flex flex-col gap-3">
            {[['Full Name', user?.full_name, 'text'], ['Email Address', user?.email, 'email']].map(([label, val, type]) => (
              <label key={label} className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#252533]">{label}</span>
                <input type={type} defaultValue={val} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#252533]">Change Password</h2>
          <div className="flex flex-col gap-3">
            {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
              <label key={label} className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#252533]">{label}</span>
                <input type="password" placeholder="••••••••" className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-jakarta font-semibold text-[#252533]">Notification Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['taskUpdates', 'Task Updates', 'Get notified when task statuses change.'],
              ['deadlineReminders', 'Deadline Reminders', 'Receive reminders before task deadlines.'],
              ['teamMessages', 'Team Messages', 'Notifications for new inbox messages.'],
              ['weeklyReport', 'Weekly Report', 'Receive a weekly project summary email.'],
            ].map(([key, label, desc]) => (
              <div key={key} className="flex items-start justify-between gap-4 p-3 rounded-lg bg-[#F9F9FB]">
                <div>
                  <p className="font-jakarta text-sm font-semibold text-[#252533]">{label}</p>
                  <p className="font-jakarta text-xs text-[#6E6E7A] mt-0.5">{desc}</p>
                </div>
                <button onClick={() => toggle(key)} className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${notifications[key] ? 'bg-[#6554E8]' : 'bg-[#DCDCE4]'}`} role="switch" aria-checked={notifications[key]}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${notifications[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="px-6 py-2.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">Save Settings</button>
    </>
  );
}
