import { useState, useEffect } from 'react';
import { BrainCircuit, Plus, Trash2, Bell, BellOff, Sparkles, Clock, CheckCircle2, Circle, AlertCircle } from 'lucide-react';

const PRIORITY_COLORS = {
  High:   'bg-red-100 text-red-700 border-red-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Low:    'bg-green-100 text-green-700 border-green-200',
};

const PRIORITY_ICONS = {
  High:   <AlertCircle size={13} />,
  Medium: <Clock size={13} />,
  Low:    <CheckCircle2 size={13} />,
};

const STORAGE_KEY = 'vt_dev_reminders';

function loadReminders() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; }
  catch { return []; }
}

function saveReminders(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Simple AI priority suggestion based on keywords in title/description
function suggestPriority(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const highKeywords = ['urgent', 'critical', 'asap', 'bug', 'fix', 'crash', 'broken', 'deadline', 'blocker', 'hotfix', 'production', 'error'];
  const lowKeywords  = ['later', 'optional', 'nice to have', 'refactor', 'cleanup', 'docs', 'documentation', 'minor', 'style', 'typo'];
  if (highKeywords.some(k => text.includes(k))) return 'High';
  if (lowKeywords.some(k => text.includes(k)))  return 'Low';
  return 'Medium';
}

function suggestMessage(title, priority) {
  const msgs = {
    High:   `⚠️ "${title}" is high priority — tackle this first before other tasks.`,
    Medium: `📌 "${title}" is scheduled. Stay on track and complete it on time.`,
    Low:    `✅ "${title}" is low priority. Handle it when your main tasks are done.`,
  };
  return msgs[priority];
}

const EMPTY_FORM = { title: '', description: '', dueDate: '', dueTime: '', priority: 'Medium', enabled: true };

export default function AIReminder() {
  const [reminders, setReminders] = useState(loadReminders);
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [filter, setFilter]       = useState('All');

  // Persist on change
  useEffect(() => { saveReminders(reminders); }, [reminders]);

  // Browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Check due reminders every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      reminders.forEach(r => {
        if (!r.enabled || r.notified) return;
        if (!r.dueDate) return;
        const due = new Date(`${r.dueDate}T${r.dueTime || '09:00'}`);
        if (now >= due) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`⏰ Reminder: ${r.title}`, {
              body: r.description || `Priority: ${r.priority}`,
              icon: '/logo.png',
            });
          }
          setReminders(prev => prev.map(x => x.id === r.id ? { ...x, notified: true } : x));
        }
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [reminders]);

  function handleAnalyze() {
    if (!form.title.trim()) return;
    setAnalyzing(true);
    // Simulate AI processing delay
    setTimeout(() => {
      const priority = suggestPriority(form.title, form.description);
      const message  = suggestMessage(form.title, priority);
      setAiSuggestion({ priority, message });
      setForm(f => ({ ...f, priority }));
      setAnalyzing(false);
    }, 900);
  }

  function handleAdd() {
    if (!form.title.trim()) return;
    const newReminder = {
      id:          crypto.randomUUID(),
      ...form,
      createdAt:   new Date().toISOString(),
      notified:    false,
      done:        false,
    };
    setReminders(prev => [newReminder, ...prev]);
    setForm(EMPTY_FORM);
    setAiSuggestion(null);
    setShowForm(false);
  }

  function toggleDone(id) {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, done: !r.done } : r));
  }

  function toggleEnabled(id) {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  }

  function deleteReminder(id) {
    setReminders(prev => prev.filter(r => r.id !== id));
  }

  const filtered = reminders.filter(r => {
    if (filter === 'Active')    return !r.done && r.enabled;
    if (filter === 'Done')      return r.done;
    if (filter === 'Snoozed')   return !r.enabled;
    if (filter === 'High')      return r.priority === 'High';
    return true;
  });

  const counts = {
    total:   reminders.length,
    active:  reminders.filter(r => !r.done && r.enabled).length,
    high:    reminders.filter(r => r.priority === 'High' && !r.done).length,
    done:    reminders.filter(r => r.done).length,
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#073B3B] flex items-center justify-center shrink-0">
            <BrainCircuit size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-instrument font-bold text-2xl text-[#183B3B]">AI Reminder</h1>
            <p className="font-instrument text-sm text-[#516261]">Smart reminders with AI priority suggestions</p>
          </div>
        </div>
        <button
          onClick={() => { setShowForm(true); setAiSuggestion(null); setForm(EMPTY_FORM); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#073B3B] text-white font-instrument text-sm font-semibold hover:bg-[#0a4f4f] transition-colors"
        >
          <Plus size={16} /><span>New Reminder</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',  value: counts.total,  color: 'bg-[#E5F5F2] text-[#073B3B]' },
          { label: 'Active', value: counts.active, color: 'bg-blue-50 text-blue-700' },
          { label: 'High Priority', value: counts.high, color: 'bg-red-50 text-red-700' },
          { label: 'Completed', value: counts.done, color: 'bg-green-50 text-green-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`${color} rounded-xl p-4 flex flex-col gap-1`}>
            <span className="font-instrument text-2xl font-bold">{value}</span>
            <span className="font-instrument text-xs font-medium opacity-80">{label}</span>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['All', 'Active', 'High', 'Done', 'Snoozed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full font-instrument text-xs font-semibold transition-colors ${
              filter === f ? 'bg-[#073B3B] text-white' : 'bg-white border border-[#D4E6E5] text-[#516261] hover:bg-[#E5F5F2]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Add Reminder Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#D4E6E5] p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-instrument font-bold text-base text-[#183B3B]">New Reminder</h2>
            <button onClick={() => setShowForm(false)} className="text-[#516261] hover:text-[#183B3B] text-lg leading-none">✕</button>
          </div>

          <div className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Reminder title (e.g. Fix login bug, Deploy hotfix...)"
              value={form.title}
              onChange={e => { setForm(f => ({ ...f, title: e.target.value })); setAiSuggestion(null); }}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] placeholder:text-[#516261] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B]"
            />
            <textarea
              placeholder="Description (optional — helps AI suggest better priority)"
              value={form.description}
              onChange={e => { setForm(f => ({ ...f, description: e.target.value })); setAiSuggestion(null); }}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] placeholder:text-[#516261] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B] resize-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-instrument text-xs font-semibold text-[#516261]">Due Date</span>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-instrument text-xs font-semibold text-[#516261]">Time</span>
                <input
                  type="time"
                  value={form.dueTime}
                  onChange={e => setForm(f => ({ ...f, dueTime: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-instrument text-xs font-semibold text-[#516261]">Priority</span>
              <select
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B]"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>
          </div>

          {/* AI Suggestion */}
          {aiSuggestion && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-[#E5F5F2] border border-[#D4E6E5]">
              <Sparkles size={16} className="text-[#073B3B] shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-instrument text-xs font-bold text-[#073B3B]">AI Suggestion — {aiSuggestion.priority} Priority</span>
                <span className="font-instrument text-xs text-[#516261]">{aiSuggestion.message}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleAnalyze}
              disabled={!form.title.trim() || analyzing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#073B3B] text-[#073B3B] font-instrument text-sm font-semibold hover:bg-[#E5F5F2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles size={14} />
              {analyzing ? 'Analyzing...' : 'AI Suggest Priority'}
            </button>
            <button
              onClick={handleAdd}
              disabled={!form.title.trim()}
              className="flex-1 py-2.5 rounded-xl bg-[#073B3B] text-white font-instrument text-sm font-semibold hover:bg-[#0a4f4f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Reminder
            </button>
          </div>
        </div>
      )}

      {/* Reminders List */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#D4E6E5] py-16 flex flex-col items-center gap-3 text-[#516261]">
            <BrainCircuit size={36} className="opacity-30" />
            <p className="font-instrument text-sm">No reminders here. Add one above!</p>
          </div>
        )}

        {filtered.map(r => (
          <div
            key={r.id}
            className={`bg-white rounded-2xl border p-4 flex items-start gap-4 transition-opacity ${
              r.done ? 'opacity-60 border-[#D4E6E5]' : 'border-[#D4E6E5] hover:border-[#073B3B]/30'
            }`}
          >
            {/* Done toggle */}
            <button onClick={() => toggleDone(r.id)} className="mt-0.5 shrink-0 text-[#516261] hover:text-[#073B3B] transition-colors">
              {r.done ? <CheckCircle2 size={20} className="text-green-500" /> : <Circle size={20} />}
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`font-instrument text-sm font-semibold text-[#183B3B] ${r.done ? 'line-through' : ''}`}>
                  {r.title}
                </span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-semibold font-instrument ${PRIORITY_COLORS[r.priority]}`}>
                  {PRIORITY_ICONS[r.priority]}{r.priority}
                </span>
                {r.notified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-semibold font-instrument">
                    <Bell size={11} />Fired
                  </span>
                )}
              </div>
              {r.description && (
                <p className="font-instrument text-xs text-[#516261] truncate">{r.description}</p>
              )}
              {r.dueDate && (
                <div className="flex items-center gap-1 font-instrument text-xs text-[#516261]">
                  <Clock size={12} />
                  <span>{new Date(`${r.dueDate}T${r.dueTime || '09:00'}`).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => toggleEnabled(r.id)}
                title={r.enabled ? 'Snooze' : 'Enable'}
                className="p-1.5 rounded-lg text-[#516261] hover:bg-[#E5F5F2] hover:text-[#073B3B] transition-colors"
              >
                {r.enabled ? <Bell size={15} /> : <BellOff size={15} />}
              </button>
              <button
                onClick={() => deleteReminder(r.id)}
                className="p-1.5 rounded-lg text-[#516261] hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
