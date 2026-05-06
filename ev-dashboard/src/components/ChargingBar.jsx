export default function ChargingBar({ percent = 0, status = 'Idle' }) {
  const isCharging = status === 'Charging';
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-textSecondary font-medium">Charge Level</span>
        <span className="font-mono font-semibold text-textPrimary">{percent.toFixed(1)}%</span>
      </div>
      
      <div className="relative h-4 bg-border rounded-full overflow-hidden">
        {/* Glow track */}
        <div
          className="absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden"
          style={{ 
            width: `${percent}%`,
            background: isCharging 
              ? 'linear-gradient(90deg, #00CC88, #00FFAB, #66FFCC)' 
              : percent === 100 ? '#4ADE80' : '#00FFAB',
            boxShadow: isCharging ? '0 0 12px #00FFAB88' : undefined,
          }}
        >
          {/* Shimmer */}
          {isCharging && (
            <div 
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s linear infinite',
              }}
            />
          )}
        </div>
        
        {/* Tick marks */}
        {[25, 50, 75].map(tick => (
          <div 
            key={tick}
            className="absolute top-0 bottom-0 w-px bg-bg opacity-60"
            style={{ left: `${tick}%` }}
          />
        ))}
      </div>
      
      {/* Segment labels */}
      <div className="flex justify-between text-xs text-textSecondary">
        <span>0%</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
