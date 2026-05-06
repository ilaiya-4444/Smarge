export default function Card({ children, className = '', glow = false, ...props }) {
  return (
    <div
      className={`
        rounded-2xl border border-border bg-surface
        ${glow ? 'shadow-[0_0_20px_#00FFAB22]' : 'shadow-lg'}
        transition-all duration-200
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex items-center justify-between p-5 pb-0">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-[#00FFAB15] border border-[#00FFAB33] flex items-center justify-center">
            <Icon className="w-4.5 h-4.5 text-[#00FFAB]" />
          </div>
        )}
        <div>
          <h3 className="font-display font-semibold text-textPrimary text-base tracking-wide">{title}</h3>
          {subtitle && <p className="text-xs text-textSecondary mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, unit, icon: Icon, trend, color = '#00FFAB', loading }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-8 w-32 mb-2" />
        <div className="skeleton h-3 w-20" />
      </div>
    );
  }
  
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 hover:border-[#00FFAB33] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-textSecondary uppercase tracking-widest">{label}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
               style={{ background: `${color}15`, border: `1px solid ${color}33` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display font-bold text-2xl text-textPrimary group-hover:text-white transition-colors">{value}</span>
        {unit && <span className="text-sm text-textSecondary">{unit}</span>}
      </div>
      {trend && (
        <div className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-[#00FFAB]' : 'text-red-400'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs yesterday
        </div>
      )}
    </div>
  );
}
