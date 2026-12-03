import { useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';

const DAYS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function MgrCalendar() {
  const { user } = useAuth();
  const today = new Date();
  const [year, setYear]   = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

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

  // Group events by day number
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

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Calendar</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Project deadlines, milestones and team schedules</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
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
            const dayEvents = day ? (eventsByDay[day] || []) : [];
            return (
              <div key={i} className={`min-h-[72px] p-1.5 rounded-lg border transition-colors ${day ? 'border-[#ECECF1] hover:bg-[#F9F9FB]' : 'border-transparent'} ${isToday ? 'bg-[#F0ECFF] border-[#6554E8]' : ''}`}>
                {day && (
                  <>
                    <span className={`font-jakarta text-xs font-semibold ${isToday ? 'text-[#6554E8]' : 'text-[#252533]'}`}>{day}</span>
                    <div className="flex flex-col gap-0.5 mt-1">
                      {dayEvents.slice(0, 2).map((ev, ei) => (
                        <span key={ei} className={`block px-1.5 py-0.5 rounded font-jakarta text-[10px] font-semibold truncate ${ev.color || 'bg-[#F0ECFF] text-[#4B3C8F]'}`}>{ev.title}</span>
                      ))}
                      {dayEvents.length > 2 && <span className="font-jakarta text-[10px] text-[#6E6E7A]">+{dayEvents.length - 2} more</span>}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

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
    </>
  );
}
