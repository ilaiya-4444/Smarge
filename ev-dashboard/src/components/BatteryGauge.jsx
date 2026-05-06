export default function BatteryGauge({ percent = 0, voltage = 0, status = 'Idle', size = 200 }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (percent / 100) * circumference;
  
  const color = percent > 60 ? '#00FFAB' : percent > 30 ? '#FCD34D' : '#F87171';
  const statusColors = { Charging: '#00FFAB', Idle: '#8BA3B8', Completed: '#4ADE80' };
  const statusColor = statusColors[status] || '#8BA3B8';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer pulse rings when charging */}
      {status === 'Charging' && (
        <>
          <div className="absolute inset-0 rounded-full opacity-20 animate-pulse-ring"
               style={{ border: `2px solid ${color}`, animation: 'pulse-ring 2s ease-out infinite' }} />
          <div className="absolute inset-0 rounded-full opacity-10 animate-pulse-ring"
               style={{ border: `2px solid ${color}`, animation: 'pulse-ring 2s ease-out 0.7s infinite' }} />
        </>
      )}
      
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke="#2A3A4A" strokeWidth={10}
        />
        {/* Animated progress */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={color} strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - strokeDash}
          style={{ 
            transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease',
            filter: `drop-shadow(0 0 8px ${color}88)`
          }}
        />
        {/* Inner ring */}
        <circle
          cx={size/2} cy={size/2} r={62}
          fill="none" stroke="#2A3A4A" strokeWidth={1}
          strokeDasharray="4 4"
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-display font-bold text-4xl text-textPrimary">{typeof percent === 'number' ? percent.toFixed(1) : percent}<span className="text-xl">%</span></div>
        <div className="text-xs font-mono mt-0.5" style={{ color }}>{typeof voltage === 'number' ? voltage.toFixed(1) : voltage} V</div>
        <div className="flex items-center gap-1.5 mt-2">
          <div className="status-dot" style={{ background: statusColor, width: 7, height: 7, borderRadius: '50%', boxShadow: status === 'Charging' ? `0 0 6px ${statusColor}` : 'none' }} />
          <span className="text-xs font-semibold" style={{ color: statusColor }}>{status}</span>
        </div>
      </div>
    </div>
  );
}
