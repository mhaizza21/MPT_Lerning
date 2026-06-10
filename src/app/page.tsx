"use client";

import { useState } from "react";
import Link from "next/link";
import { initialAgents, initialRooms, initialLogs } from "@/data/mockData";
import { LogEntry } from "@/types";
import { Cpu, Network, RefreshCw, Activity, CheckCircle, Database } from "lucide-react";

export default function DashboardPage() {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [isSyncing, setIsSyncing] = useState(false);

  const activeAgentsCount = initialAgents.length;
  const runningTasksCount = initialAgents.filter((a) => a.status === "working").length;

  const handleSyncSwarm = () => {
    setIsSyncing(true);
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const logId = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setLogs((prev) => [
      {
        id: logId,
        timestamp,
        text: "Initiating global swarm sync... connecting to neural channels.",
        type: "info",
      },
      ...prev,
    ]);

    setTimeout(() => {
      const completionTime = new Date().toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const completeId = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      setLogs((prev) => [
        {
          id: completeId,
          timestamp: completionTime,
          text: "Global swarm sync complete. Swarm latency: 8ms. Coordinates matched.",
          type: "success",
        },
        ...prev,
      ]);
      setIsSyncing(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-cyan-500/10 pb-4 gap-4">
        <div>
          <span className="text-[10px] font-black text-cyan-400 tracking-[0.2em] font-outfit uppercase">Headquarters Overview</span>
          <h1 className="text-2xl font-black text-white font-outfit mt-1">Swarm Control Dashboard</h1>
          <p className="text-slate-400 text-sm font-medium font-outfit mt-1.5">
            Operational dashboard monitoring active telemetry nodes, department room grid simulations, and live task dispatches for mptanalytics.com.
          </p>
        </div>
        <button
          onClick={handleSyncSwarm}
          disabled={isSyncing}
          className="h-10 px-4 self-start md:self-auto border border-cyan-500/30 text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40 hover:text-white rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_8px_rgba(0,240,255,0.1)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
          <span className="text-xs font-bold uppercase tracking-wider font-outfit">Sync Swarm Core</span>
        </button>
      </div>

      {/* Metric Status Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Status */}
        <div className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex items-center gap-4 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
          <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.1)]">
            <Activity size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-outfit">System Swarm</span>
            <span className="text-white font-black text-lg font-outfit uppercase">OPERATIONAL</span>
          </div>
        </div>

        {/* Active Agents */}
        <div className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex items-center gap-4 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
          <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.1)]">
            <CheckCircle size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-outfit">Active Agents</span>
            <span className="text-white font-black text-xl font-outfit">{activeAgentsCount} Swarms</span>
          </div>
        </div>

        {/* Running Tasks */}
        <div className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex items-center gap-4 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.1)]">
            <Cpu size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-outfit">Running Tasks</span>
            <span className="text-white font-black text-xl font-outfit">{runningTasksCount} / {activeAgentsCount} Deployed</span>
          </div>
        </div>

        {/* Sync telemetry */}
        <div className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex items-center gap-4 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
          <div className="p-3 rounded-lg bg-pink-950/20 border border-pink-500/20 text-pink-400 shadow-[0_0_10px_rgba(236,72,153,0.1)]">
            <Database size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-outfit">Data Integrity</span>
            <span className="text-white font-black text-xl font-outfit">98.4% Telemetry</span>
          </div>
        </div>
      </div>

      {/* Swarm Command Rooms Layout */}
      <div>
        <h2 className="text-base font-bold text-white font-outfit uppercase tracking-wider border-b border-cyan-500/10 pb-2 mb-4">Command Department Rooms</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {initialRooms.map((room) => {
            const roomAgents = initialAgents.filter((a) => room.assignedAgentIds.includes(a.id));
            const activeRoomTasks = roomAgents.filter((a) => a.status === "working");
            return (
              <div key={room.id} className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex flex-col justify-between relative overflow-hidden backdrop-blur-md group hover:border-cyan-500/35 transition-all">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-500/30 rounded-br-lg pointer-events-none" />
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-black text-white font-outfit">{room.name}</h3>
                    {room.id === "ceo" ? (
                      <Cpu size={18} className="text-cyan-400" />
                    ) : (
                      <Network size={18} className="text-pink-400" />
                    )}
                  </div>
                  <p className="text-slate-400 text-xs font-semibold leading-relaxed font-outfit mb-5 min-h-[48px]">
                    {room.description}
                  </p>
                  
                  {/* Avatars of active agents in the room */}
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-outfit">Staffed Swarm:</span>
                    <div className="flex -space-x-2.5 overflow-hidden">
                      {roomAgents.map((agent) => (
                        <img
                          key={agent.id}
                          src={agent.avatar}
                          alt={agent.name}
                          className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-950 object-cover border border-slate-800"
                          title={`${agent.name} - ${agent.role}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-cyan-500/10">
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider font-outfit">
                    {activeRoomTasks.length} / {roomAgents.length} Tasks active
                  </span>
                  <Link
                    href={`/rooms/${room.id}`}
                    className="px-3.5 py-1.5 rounded border border-cyan-500/30 text-cyan-400 hover:text-white bg-cyan-950/20 hover:bg-cyan-950/40 text-[11px] font-black uppercase tracking-wider font-outfit transition-all cursor-pointer shadow-[0_0_8px_rgba(0,240,255,0.1)]"
                  >
                    Enter Command Simulator
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Command logs Terminal */}
      <div className="flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
        <div className="flex items-center justify-between border-b border-cyan-500/10 pb-3 mb-4">
          <h3 className="text-white font-bold font-outfit flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            Global Activity Telemetry
          </h3>
          <span className="text-[10px] text-slate-500 font-bold tracking-widest font-outfit uppercase">Swarm Sync Feed</span>
        </div>

        <div className="h-44 overflow-y-auto space-y-2.5 pr-2 scrollbar-thin">
          {logs.map((log) => {
            const typeColors = {
              info: "text-slate-400",
              success: "text-cyan-400",
              warning: "text-amber-400",
              error: "text-rose-400",
            };
            return (
              <div key={log.id} className="text-[11px] font-semibold tracking-wide font-outfit flex gap-2.5 border-b border-slate-900 pb-1.5">
                <time className="text-slate-600 select-none">[{log.timestamp}]</time>
                <p className={typeColors[log.type]}>{log.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
