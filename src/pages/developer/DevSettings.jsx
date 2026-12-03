import { useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { CheckCircle2, Camera } from 'lucide-react';

function ProfilePhotoSection() {
  const { user, refreshProfile } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      await userService.uploadProfileImage(user.id, file);
      await refreshProfile();
    } catch (err) {
      setError('Upload failed. Try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="lg:col-span-2 bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex items-center gap-6">
      <div className="relative group cursor-pointer shrink-0" onClick={() => inputRef.current?.click()}>
        {user?.profile_image
          ? <img src={user.profile_image} alt={user.full_name} className="w-20 h-20 rounded-full object-cover border-2 border-[#073B3B]" />
          : <span className="w-20 h-20 rounded-full bg-[#D8F0E8] flex items-center justify-center text-[#073B3B] font-bold text-2xl border-2 border-[#073B3B]">{user?.full_name?.[0]}</span>
        }
        <span className={`absolute inset-0 rounded-full flex items-center justify-center bg-black/40 transition-opacity ${uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          {uploading
            ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <Camera size={18} className="text-white" />}
        </span>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-wix font-semibold text-[#183B3B]">{user?.full_name}</p>
        <p className="font-instrument text-sm text-[#516261]">{user?.email}</p>
        <p className="font-instrument text-xs text-[#516261] capitalize">{user?.role}</p>
        <button onClick={() => inputRef.current?.click()} className="mt-2 self-start px-4 py-1.5 rounded-full bg-[#073B3B] text-white font-instrument text-xs font-semibold hover:bg-[#183B3B] transition-colors">
          Change Photo
        </button>
        {error && <p className="font-instrument text-xs text-red-500 mt-1">{error}</p>}
      </div>
    </div>
  );
}

export default function DevSettings() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    taskAssignments: true,
    deadlineReminders: true,
    projectUpdates: true,
    weeklyDigest: false,
  });
  const [appearance, setAppearance] = useState('light');

  function toggle(key) { setNotifications(n => ({ ...n, [key]: !n[key] })); }
  function handleSave() { setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <>
      <div>
        <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">Settings</h1>
        <p className="font-instrument text-sm text-[#516261] mt-1">Manage your account and workspace preferences</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#D8EFB7] text-[#073B3B] max-w-md">
          <CheckCircle2 size={16} /><span className="font-instrument text-sm font-semibold">Settings saved successfully!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <ProfilePhotoSection />

        <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-wix font-semibold text-[#183B3B]">Profile Settings</h2>
          <div className="flex flex-col gap-3">
            {[['Full Name', user?.full_name, 'text'], ['Email Address', user?.email, 'email']].map(([label, val, type]) => (
              <label key={label} className="flex flex-col gap-1">
                <span className="font-instrument text-xs font-semibold text-[#183B3B]">{label}</span>
                <input type={type} defaultValue={val} className="px-3 py-2 rounded-xl border border-[#D4E6E5] bg-[#EAF5F2] font-instrument text-sm text-[#183B3B] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B] focus:bg-white transition-colors" />
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-wix font-semibold text-[#183B3B]">Change Password</h2>
          <div className="flex flex-col gap-3">
            {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
              <label key={label} className="flex flex-col gap-1">
                <span className="font-instrument text-xs font-semibold text-[#183B3B]">{label}</span>
                <input type="password" placeholder="••••••••" className="px-3 py-2 rounded-xl border border-[#D4E6E5] bg-[#EAF5F2] font-instrument text-sm text-[#183B3B] placeholder:text-[#516261] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B] focus:bg-white transition-colors" />
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-wix font-semibold text-[#183B3B]">Appearance</h2>
          <div className="flex gap-3">
            {['light', 'dark', 'system'].map(mode => (
              <button key={mode} onClick={() => setAppearance(mode)}
                className={`flex-1 py-2.5 rounded-xl border font-instrument text-sm font-semibold capitalize transition-colors ${appearance === mode ? 'border-[#073B3B] bg-[#073B3B] text-white' : 'border-[#D4E6E5] bg-[#EAF5F2] text-[#516261] hover:bg-[#E2F4F3]'}`}>
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-wix font-semibold text-[#183B3B]">Notification Preferences</h2>
          <div className="flex flex-col gap-3">
            {[
              ['taskAssignments', 'Task Assignments', 'Get notified when new tasks are assigned to you.'],
              ['deadlineReminders', 'Deadline Reminders', 'Receive reminders before task due dates.'],
              ['projectUpdates', 'Project Updates', 'Notifications for project status changes.'],
              ['weeklyDigest', 'Weekly Digest', 'Receive a weekly summary of your activity.'],
            ].map(([key, label, desc]) => (
              <div key={key} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-[#EAF5F2]">
                <div>
                  <p className="font-instrument text-sm font-semibold text-[#183B3B]">{label}</p>
                  <p className="font-instrument text-xs text-[#516261] mt-0.5">{desc}</p>
                </div>
                <button onClick={() => toggle(key)} className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${notifications[key] ? 'bg-[#073B3B]' : 'bg-[#D4E6E5]'}`} role="switch" aria-checked={notifications[key]}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${notifications[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="px-6 py-2.5 rounded-full bg-[#073B3B] text-white font-instrument text-sm font-semibold hover:bg-[#183B3B] transition-colors">
        Save Settings
      </button>
    </>
  );
}
