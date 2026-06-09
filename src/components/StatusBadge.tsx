import React from "react";

interface StatusBadgeProps {
  status: 'online' | 'working' | 'idle' | 'error';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    online: "text-cyan-400 bg-cyan-950/20 border-cyan-500/30 shadow-[0_0_8px_rgba(0,240,255,0.2)]",
    working: "text-emerald-400 bg-emerald-950/20 border-emerald-500/30 shadow-[0_0_8px_rgba(52,211,153,0.2)]",
    idle: "text-amber-400 bg-amber-950/20 border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.2)]",
    error: "text-rose-400 bg-rose-950/20 border-rose-500/30 shadow-[0_0_8px_rgba(244,63,94,0.2)]",
  };

  const labels = {
    online: "Online",
    working: "Working",
    idle: "Idle",
    error: "Error",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-bold tracking-wide uppercase border ${styles[status]} font-outfit`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current ${status === 'working' ? 'animate-pulse' : ''}`} />
      {labels[status]}
    </span>
  );
}
