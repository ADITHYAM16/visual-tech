import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Bell, X, Clock, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// ── ReminderModal ─────────────────────────────────────────────
function ReminderModal({ date, userId, onClose, onSaved }) {
  const [title, setTitle]   = useState('');
  const [note, setNote]     = useState('');
  const [hour, setHour]     = useState('09');
  const [minute, setMinute] = useState('00');
  const [ampm, setAmpm]     = useState('AM');
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const dateLabel = date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  async function save() {
    if (!title.trim()) { setError('Please enter a title.'); return; }
    setSaving(true); setError(null);
    try {
      let h = parseInt(hour);
      if (ampm === 'AM' && h === 12) h = 0;
      if (ampm === 'PM' && h !== 12) h += 12;
      const remindAt = new Date(date);
      remindAt.setHours(h, parseInt(minute), 0, 0);

      // Insert reminder
      const { data: reminder, error: re } = await supabase
        .from('reminders')
        .insert([{ user_id: userId, title: title.trim(), note: note.trim() || null, remind_at: remindAt.toISOString() }])
        .select().single();
      if (re) throw re;

      // Insert notification immediately so it shows in bell
      await supabase.from('notifications').insert([{
        user_id: userId,
        title: `⏰ Reminder: ${title.trim()}`,
        message: `${note.trim() || 'No notes.'} — Due: ${remindAt.toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`,
        type: 'reminder',
        read_status: false,
      }]);

      onSaved();
      onClose();
    } catch (err) {
      setError(err.message ?? 'Failed to save reminder.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col gap-4 p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#EDE9FE] flex items-center justify-center">
              <Bell size={15} className="text-[#8B5CF6]" />
            </span>
            <p className="font-jakarta font-semibold text-[#252533]">Set Reminder</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[#F0ECFF] text-[#6E6E7A]"><X size={15} /></button>
        </div>

        <p className="font-jakarta text-xs text-[#6E6E7A] -mt-2">{dateLabel}</p>

        {error && <p className="font-jakarta text-xs text-[#A8242F] bg-[#FDECEE] px-3 py-2 rounded-lg">{error}</p>}

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="font-jakarta text-xs font-semibold text-[#252533]">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Project deadline — Sprint 3"
              className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-jakarta text-xs font-semibold text-[#252533]">Note</label>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
              placeholder="Optional details…"
              className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] resize-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-jakarta text-xs font-semibold text-[#252533]">Reminder Time</label>
            <div className="flex gap-2">
              <select value={hour} onChange={e => setHour(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6]">
                {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => <option key={h} value={h}>{h}</option>)}
              </select>
              <select value={minute} onChange={e => setMinute(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6]">
                {['00','15','30','45'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={ampm} onChange={e => setAmpm(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6]">
                <option>AM</option>
                <option>PM</option>
              </select>
            </div>
          </div>
        </div>

        <button onClick={save} disabled={saving || !title.trim()}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white font-jakarta text-sm font-semibold disabled:opacity-40 hover:bg-[#7C3AED] transition-colors">
          <Bell size={14} /> {saving ? 'Saving…' : 'Set Reminder'}
        </button>
      </div>
    </div>
  );
}

// ── RemindersPanel ────────────────────────────────────────────
function RemindersPanel({ userId, month, year, refetchKey }) {
  const { data: reminders, loading, refetch } = useSupabase(async () => {
    const start = new Date(year, month, 1).toISOString();
    const end   = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .gte('remind_at', start)
      .lte('remind_at', end)
      .order('remind_at');
    if (error) return [];
    return data;
  }, null, [userId, month, year, refetchKey]);

  async function toggleDone(r) {
    await supabase.from('reminders').update({ done: !r.done }).eq('id', r.id);
    refetch();
  }

  async function deleteReminder(id) {
    await supabase.from('reminders').delete().eq('id', id);
    refetch();
  }

  if (loading) return <div className="h-20 bg-white rounded-xl border border-[#ECECF1] animate-pulse" />;
  if (!(reminders ?? []).length) return null;

  return (
    <div className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-3">
      <h2 className="font-jakarta font-semibold text-[#252533] flex items-center gap-2">
        <Clock size={15} className="text-[#8B5CF6]" /> Reminders This Month
      </h2>
      <div className="flex flex-col gap-2">
        {(reminders ?? []).map(r => (
          <div key={r.id} className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${r.done ? 'bg-[#F9F9FB] border-[#ECECF1] opacity-60' : 'bg-[#FAFAFE] border-[#EDE9FE]'}`}>
            <button onClick={() => toggleDone(r)}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${r.done ? 'bg-[#8B5CF6] border-[#8B5CF6]' : 'border-[#8B5CF6] hover:bg-[#EDE9FE]'}`}>
              {r.done && <Check size={11} className="text-white" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className={`font-jakarta text-sm font-semibold ${r.done ? 'line-through text-[#6E6E7A]' : 'text-[#252533]'}`}>{r.title}</p>
              {r.note && <p className="font-jakarta text-xs text-[#6E6E7A] mt-0.5">{r.note}</p>}
              <p className="font-jakarta text-[11px] text-[#8B5CF6] mt-1 flex items-center gap-1">
                <Clock size={10} />
                {new Date(r.remind_at).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <button onClick={() => deleteReminder(r.id)} className="p-1 rounded-lg hover:bg-[#FEE2E2] text-[#6E6E7A] hover:text-[#EF4444] transition-colors shrink-0">
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MgrCalendar ───────────────────────────────────────────────
export default function MgrCalendar() {
  const { user } = useAuth();
  const today = new Date();
  const [year, setYear]         = useState(today.getFullYear());
  const [month, setMonth]       = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [refetchKey, setRefetchKey]     = useState(0);

  const { data: events, loading, refetch } = useSupabase(async () => {
    const start = new Date(year, month, 1).toISOString().split('T')[0];
    const end   = new Date(year, month + 1, 0).toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', user?.id)
      .gte('event_date', start)
      .lte('event_date', end)
      .order('event_date');
    if (error) return [];
    return data;
  }, null, [user?.id, year, month]);

  // Group reminders by day for dot indicators
  const { data: reminders } = useSupabase(async () => {
    const start = new Date(year, month, 1).toISOString();
    const end   = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    const { data } = await supabase
      .from('reminders').select('id, remind_at, done')
      .eq('user_id', user?.id)
      .gte('remind_at', start).lte('remind_at', end);
    return data ?? [];
  }, null, [user?.id, year, month, refetchKey]);

  const remindersByDay = {};
  (reminders ?? []).forEach(r => {
    const d = new Date(r.remind_at).getDate();
    if (!remindersByDay[d]) remindersByDay[d] = [];
    remindersByDay[d].push(r);
  });

  const eventsByDay = {};
  (events ?? []).forEach(ev => {
    const d = new Date(ev.event_date).getDate();
    if (!eventsByDay[d]) eventsByDay[d] = [];
    eventsByDay[d].push(ev);
  });

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  function prev() { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }
  function next() { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }

  function handleDayClick(day) {
    const d = new Date(year, month, day);
    setSelectedDate(d);
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Calendar</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Click any date to set a reminder</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-jakarta font-semibold text-lg text-[#252533]">{MONTHS[month]} {year}</h2>
          <div className="flex gap-2">
            <button onClick={prev} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF] hover:text-[#6554E8] transition-colors"><ChevronLeft size={16} /></button>
            <button onClick={next} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF] hover:text-[#6554E8] transition-colors"><ChevronRight size={16} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {DAYS.map(d => (
            <div key={d} className="py-2 text-center font-jakarta text-xs font-semibold text-[#6E6E7A]">{d}</div>
          ))}
          {cells.map((day, i) => {
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const dayEvents    = day ? (eventsByDay[day] ?? []) : [];
            const dayReminders = day ? (remindersByDay[day] ?? []) : [];
            const hasReminder  = dayReminders.length > 0;
            const allDone      = hasReminder && dayReminders.every(r => r.done);
            return (
              <div key={i}
                onClick={() => day && handleDayClick(day)}
                className={`min-h-[72px] p-1.5 rounded-lg border transition-colors
                  ${day ? 'cursor-pointer' : 'border-transparent'}
                  ${isToday ? 'bg-[#F0ECFF] border-[#6554E8]' : day ? 'border-[#ECECF1] hover:bg-[#F9F9FB] hover:border-[#8B5CF6]' : ''}`}>
                {day && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className={`font-jakarta text-xs font-semibold ${isToday ? 'text-[#6554E8]' : 'text-[#252533]'}`}>{day}</span>
                      {hasReminder && (
                        <span className={`w-2 h-2 rounded-full shrink-0 ${allDone ? 'bg-[#20A77A]' : 'bg-[#8B5CF6]'}`} title={allDone ? 'Reminder done' : 'Reminder set'} />
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 mt-1">
                      {dayEvents.slice(0, 2).map((ev, ei) => (
                        <span key={ei} className={`block px-1.5 py-0.5 rounded font-jakarta text-[10px] font-semibold truncate ${ev.color || 'bg-[#F0ECFF] text-[#4B3C8F]'}`}>{ev.title}</span>
                      ))}
                      {dayEvents.length > 2 && <span className="font-jakarta text-[10px] text-[#6E6E7A]">+{dayEvents.length - 2}</span>}
                      {hasReminder && !allDone && (
                        <span className="flex items-center gap-0.5 font-jakarta text-[10px] text-[#8B5CF6]">
                          <Bell size={9} /> {dayReminders.filter(r => !r.done).length} reminder{dayReminders.filter(r => !r.done).length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 pt-1 border-t border-[#ECECF1]">
          <span className="flex items-center gap-1.5 font-jakarta text-[11px] text-[#6E6E7A]">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" /> Reminder pending
          </span>
          <span className="flex items-center gap-1.5 font-jakarta text-[11px] text-[#6E6E7A]">
            <span className="w-2 h-2 rounded-full bg-[#20A77A]" /> Reminder done
          </span>
          <span className="font-jakarta text-[11px] text-[#6E6E7A] ml-auto">Click any date to add a reminder</span>
        </div>
      </div>

      <RemindersPanel userId={user?.id} month={month} year={year} refetchKey={refetchKey} />

      {(events ?? []).length > 0 && (
        <div className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-3">
          <h2 className="font-jakarta font-semibold text-[#252533]">Events This Month</h2>
          <div className="flex flex-col gap-2">
            {(events ?? []).map(ev => (
              <div key={ev.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#F9F9FB]">
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-jakarta text-xs font-bold ${ev.color || 'bg-[#F0ECFF] text-[#4B3C8F]'}`}>
                  {new Date(ev.event_date).getDate()}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-jakarta text-sm text-[#252533] font-semibold truncate block">{ev.title}</span>
                  <span className="font-jakarta text-xs text-[#6E6E7A] capitalize">{ev.type}</span>
                </div>
                <span className="ml-auto font-jakarta text-xs text-[#6E6E7A] shrink-0">{ev.event_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDate && (
        <ReminderModal
          date={selectedDate}
          userId={user?.id}
          onClose={() => setSelectedDate(null)}
          onSaved={() => setRefetchKey(k => k + 1)}
        />
      )}
    </>
  );
}
