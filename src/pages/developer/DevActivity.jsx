const activities = [
  { id: 1, action: 'Updated task status', detail: 'TSK-001 → In Review', time: '10 min ago', icon: '✅', color: 'bg-[#A9DDD6]' },
  { id: 2, action: 'Commented on task', detail: 'TSK-003: Added WebSocket reconnect logic notes', time: '1 hr ago', icon: '💬', color: 'bg-[#C9C9EF]' },
  { id: 3, action: 'Completed task', detail: 'TSK-004: Schema stitching unit tests', time: '3 hr ago', icon: '🎉', color: 'bg-[#D8EFB7]' },
  { id: 4, action: 'Started task', detail: 'TSK-005: Docker layer cache optimization', time: '5 hr ago', icon: '🚀', color: 'bg-[#A9DDD6]' },
  { id: 5, action: 'Received new assignment', detail: 'TSK-007: JWT blacklist Redis cache', time: '1 day ago', icon: '📋', color: 'bg-[#F2BFC8]' },
  { id: 6, action: 'Logged in', detail: 'developer@visualtech.io', time: '1 day ago', icon: '🔐', color: 'bg-[#C9C9EF]' },
  { id: 7, action: 'Updated task status', detail: 'TSK-002 → Overdue (missed deadline)', time: '2 days ago', icon: '⚠️', color: 'bg-[#F2BFC8]' },
];

export default function DevActivity() {
  return (
    <>
      <div>
        <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">Activity</h1>
        <p className="font-instrument text-sm text-[#516261] mt-1">Your recent work history</p>
      </div>

      <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow flex flex-col divide-y divide-[#D4E6E5]">
        {activities.map(({ id, action, detail, time, icon, color }) => (
          <div key={id} className="flex items-center gap-4 p-4 hover:bg-[#EAF5F2]/50 transition-colors">
            <span className={`w-10 h-10 rounded-full ${color} flex items-center justify-center text-lg shrink-0`}>{icon}</span>
            <div className="flex-1 min-w-0">
              <p className="font-instrument text-sm font-semibold text-[#183B3B]">{action}</p>
              <p className="font-instrument text-xs text-[#516261] mt-0.5">{detail}</p>
            </div>
            <span className="font-instrument text-xs text-[#516261] shrink-0">{time}</span>
          </div>
        ))}
      </div>
    </>
  );
}
