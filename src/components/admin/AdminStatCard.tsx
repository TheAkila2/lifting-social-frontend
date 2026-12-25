export default function AdminStatCard({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: any
  label: string
  value: string | number
  tint: string
}) {
  return (
    <div className="bg-white rounded-[14px] p-5 border border-zinc-200/80 shadow-soft">
      <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center mb-3 ${tint}`}>
        <Icon className="text-base" />
      </div>
      <p className="text-2xl font-bold text-zinc-900 font-display">{value}</p>
      <p className="text-zinc-500 text-xs mt-0.5">{label}</p>
    </div>
  )
}
