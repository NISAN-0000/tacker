interface ProgressBarProps {
  value: number;
  label?: string;
  color?: string;
}

export function ProgressBar({ value, label, color = 'var(--accent-cyan)' }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      {label && <div className="mb-2 flex justify-between text-[11px] uppercase tracking-wide text-cyber-muted">{label}</div>}
      <div className="h-2 overflow-hidden rounded-full bg-[#1A2035]">
        <div className="progress-fill h-full rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
