"use client";

import { useState } from "react";
import { Agent, LogEntry } from "../types";
import OfficeSimulator from "./OfficeSimulator";
import { Terminal, Send, ShieldCheck } from "lucide-react";
import { initialLogs } from "../data/mockData";

interface RoomTemplateProps {
  roomId: string;
  roomTitle: string;
  roomDescription: string;
  departmentAgents: Agent[];
}

export default function RoomTemplate({
  roomId,
  roomTitle,
  roomDescription,
  departmentAgents,
}: RoomTemplateProps) {
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    initialLogs.filter((log) => log.text.includes(roomTitle) || log.text.includes("Swarm") || log.type === "success")
  );
  const [consoleInput, setConsoleInput] = useState("");

  const handleAddLog = (text: string, type: 'info' | 'success' | 'warning' | 'error') => {
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const logId = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setLogs((prev) => [
      { id: logId, timestamp, text, type },
      ...prev.slice(0, 15),
    ]);
  };

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consoleInput.trim()) return;

    const command = consoleInput.trim();
    handleAddLog(`CLI CMD: ${command}`, "success");
    setConsoleInput("");

    // Simulate response delay
    setTimeout(() => {
      if (command.toLowerCase().startsWith("help")) {
        handleAddLog("Systems commands: status | sync | scan | reboot", "info");
      } else if (command.toLowerCase().startsWith("status")) {
        handleAddLog(`Department status: Operational. ${departmentAgents.length} agents reporting live telemetry.`, "success");
      } else if (command.toLowerCase().startsWith("sync")) {
        handleAddLog("Syncing node clocks with master clock... complete. Latency: 4ms.", "success");
      } else {
        handleAddLog(`Processing instruction: "${command}"... complete. Command sent to swarm node.`, "info");
      }
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-cyan-500/10 pb-4 gap-4">
        <div>
          <span className="text-[10px] font-black text-cyan-400 tracking-[0.2em] font-outfit uppercase">Command Room</span>
          <h1 className="text-2xl font-black text-white font-outfit mt-1">{roomTitle}</h1>
          <p className="text-slate-400 text-sm font-medium font-outfit max-w-2xl mt-1.5">{roomDescription}</p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
          <ShieldCheck className="text-cyan-400" size={18} />
          <span className="text-[11px] font-bold text-slate-400 font-outfit uppercase tracking-wider">SECURE TELEMETRY LIVE</span>
        </div>
      </div>

      {/* Simulator Interface Wrapper */}
      <OfficeSimulator
        roomName={roomTitle}
        roomDescription={roomDescription}
        initialAgents={departmentAgents}
        onAddLog={handleAddLog}
      />

      {/* Console Input & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Terminal Input Simulator */}
        <div className="flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-3 mb-4">
            <Terminal className="text-cyan-400" size={16} />
            <h3 className="text-white font-bold font-outfit">CLI Console Input</h3>
          </div>
          <p className="text-xs text-slate-500 font-medium font-outfit mb-4">
            Type CLI command inputs to route instructions to the rooms swarm grid. (Try typing <code className="text-cyan-400">help</code>, <code className="text-cyan-400">status</code>, or <code className="text-cyan-400">sync</code>).
          </p>
          <form onSubmit={handleConsoleSubmit} className="flex gap-2 mt-auto">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 font-bold font-outfit text-sm select-none">&gt;</span>
              <input
                type="text"
                value={consoleInput}
                onChange={(e) => setConsoleInput(e.target.value)}
                placeholder="type command..."
                className="w-full h-11 pl-8 pr-4 border border-slate-800 bg-slate-950/70 text-slate-200 rounded-lg text-sm font-semibold tracking-wide outline-none focus:border-cyan-500/30 focus:shadow-[0_0_10px_rgba(0,240,255,0.1)] transition-all font-outfit placeholder:text-slate-600"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-4 border border-cyan-500/30 text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40 hover:text-white rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-[0_0_8px_rgba(0,240,255,0.1)]"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

        {/* Room Activity Feed */}
        <div className="flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-cyan-500/10 pb-3 mb-4">
            <h3 className="text-white font-bold font-outfit">Telemetry Feed Log</h3>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"></span>
          </div>

          <div className="h-32 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
            {logs.map((log) => {
              const colors = {
                info: "text-slate-400",
                success: "text-cyan-400",
                warning: "text-amber-400 animate-pulse",
                error: "text-rose-400",
              };
              return (
                <div key={log.id} className="text-[11px] font-semibold leading-relaxed tracking-wide font-outfit flex gap-2">
                  <time className="text-slate-600 select-none">[{log.timestamp}]</time>
                  <p className={colors[log.type]}>{log.text}</p>
                </div>
              );
            })}
            {logs.length === 0 && (
              <p className="text-slate-600 text-xs italic font-outfit text-center py-4">No recent activity detected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
