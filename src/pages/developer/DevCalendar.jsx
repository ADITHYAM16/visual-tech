import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const EVENTS = {
  4: [{ label: 'TSK-001 Due', color: 'bg-[#F2BFC8] text-[#073B3B]' }],
  6: [{ label: 'TSK-003 Due', color: 'bg-[#C9C9EF] text-[#073B3B]' }],
  9: [{ label: 'TSK-005 Due', color: 'bg-[#A9DDD6] text-[#073B3B]' }],
  12: [{ label: 'TSK-006 Due', color: 'bg-[#D8EFB7] text-[#073B3B]' }],
  18: [{ label: 'TSK-007 Due', color: 'bg-[#C9C9EF] text-[#073B3B]' }],
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function DevCalendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function prev() { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }
  function next() { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <>
      <div>
        <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">Calendar</h1>
        <p className="font-instrument text-sm text-[#516261] mt-1">Your task deadlines and schedule</p>
      </div>

      <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-wix font-semibold text-lg text-[#183B3B]">{MONTHS[month]} {year}</h2>
          <div className="flex gap-2">
            <button onClick={prev} className="p-2 rounded-full border border-[#D4E6E5] text-[#516261] hover:bg-[#EAF5F2] hover:text-[#073B3B] transition-colors"><ChevronLeft size={16} /></button>
            <button onClick={next} className="p-2 rounded-full border border-[#D4E6E5] text-[#516261] hover:bg-[#EAF5F2] hover:text-[#073B3B] transition-colors"><ChevronRight size={16} /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {DAYS.map(d => (
            <div key={d} className="py-2 text-center font-instrument text-xs font-semibold text-[#516261]">{d}</div>
          ))}
          {cells.map((day, i) => {
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const events = day ? EVENTS[day] || [] : [];
            return (
              <div key={i} className={`min-h-[72px] p-1.5 rounded-xl border transition-colors ${day ? 'border-[#D4E6E5] hover:bg-[#EAF5F2]' : 'border-transparent'} ${isToday ? 'bg-[#EAF5F2] border-[#073B3B]' : ''}`}>
                {day && (
                  <>
                    <span className={`font-instrument text-xs font-semibold ${isToday ? 'text-[#073B3B]' : 'text-[#183B3B]'}`}>{day}</span>
                    <div className="flex flex-col gap-0.5 mt-1">
                      {events.map((ev, ei) => (
                        <span key={ei} className={`block px-1.5 py-0.5 rounded font-instrument text-[10px] font-semibold truncate ${ev.color}`}>{ev.label}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
