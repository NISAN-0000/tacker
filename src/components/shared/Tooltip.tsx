export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded border border-[var(--border-subtle)] bg-cyber-secondary px-2 py-1 text-[11px] text-cyber-text shadow-glow group-hover:block">
        {label}
      </span>
    </span>
  );
}
