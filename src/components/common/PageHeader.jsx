export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">{title}</h1>
        {subtitle && <p className="font-jakarta text-sm text-[#484554] mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
