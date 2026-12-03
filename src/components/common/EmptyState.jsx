import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No data found', subtitle = 'Nothing to display here yet.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <span className="w-14 h-14 rounded-full bg-[#F1ECF8] flex items-center justify-center">
        <Inbox size={24} className="text-[#6D4AFE]" />
      </span>
      <p className="font-jakarta font-semibold text-[#1C1A23]">{title}</p>
      <p className="font-jakarta text-sm text-[#484554] max-w-xs">{subtitle}</p>
    </div>
  );
}
