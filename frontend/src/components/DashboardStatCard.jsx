const COLOR_VARIANTS = {
  navy: 'bg-[#101D36]/10 text-[#101D36]',
  blue: 'bg-blue-50 text-[#2563EB]',
  orange: 'bg-orange-50 text-orange-600',
  green: 'bg-emerald-50 text-emerald-600',
  cyan: 'bg-cyan-50 text-cyan-600',
};

const DashboardStatCard = ({ title, value, subtitle, icon: Icon, variant = 'blue' }) => {
  const iconClass = COLOR_VARIANTS[variant] || COLOR_VARIANTS.blue;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 text-3xl font-extrabold text-[#101D36]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardStatCard;
