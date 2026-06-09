"use client";

import { useState } from "react";
import { initialAgents } from "@/data/mockData";
import { Agent } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import { Cpu, Terminal, Play, Pause, Search } from "lucide-react";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLogs, setActionLogs] = useState<string[]>([
    "Swarms database loaded successfully. 5 AI nodes reported ready.",
  ]);

  const addActionLog = (text: string) => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setActionLogs((prev) => [`[${timestamp}] ${text}`, ...prev.slice(0, 10)]);
  };

  const handleToggleAgent = (agentId: number) => {
    setAgents((prev) =>
      prev.map((agent) => {
        if (agent.id === agentId) {
          const isWorking = agent.status === "working" || agent.status === "online";
          const newStatus = isWorking ? "idle" : "working";
          const newTask = isWorking ? "Awaiting manual command dispatch..." : "Working on core department optimization...";
          
          addActionLog(`${agent.name} telemetry signal updated: ${newStatus.toUpperCase()}`);
          
          return {
            ...agent,
            status: newStatus,
            currentTask: newTask,
            bubbleText: newTask,
          };
        }
        return agent;
      })
    );
  };

  const filteredAgents = agents.filter((agent) => {
    const matchesDept = filterDepartment === "all" || agent.assignedRoom === filterDepartment;
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          agent.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-cyan-500/10 pb-4 gap-4">
        <div>
          <span className="text-[10px] font-black text-cyan-400 tracking-[0.2em] font-outfit uppercase">Agent Telemetry</span>
          <h1 className="text-2xl font-black text-white font-outfit mt-1">Swarm Agents Roster</h1>
          <p className="text-slate-400 text-sm font-medium font-outfit mt-1.5">
            List of active business optimization agents, their assigned workspaces, operational stats, priority indexes, and direct controllers.
          </p>
        </div>
      </div>

      {/* Filter and Command Row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/40 border border-cyan-500/15 rounded-lg p-4 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-cyan-500/30 rounded-tl-lg pointer-events-none" />
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agents..."
            className="w-full h-10 pl-9 pr-4 border border-slate-800 bg-slate-950/70 text-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-cyan-500/30 font-outfit placeholder:text-slate-600"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="w-full md:w-48 h-10 px-3 border border-slate-800 bg-slate-950/70 text-slate-200 rounded-lg text-xs font-bold font-outfit outline-none focus:border-cyan-500/30"
          >
            <option value="all">All Rooms</option>
            <option value="ceo">CEO Command Room</option>
            <option value="marketing">Marketing Room</option>
          </select>
        </div>
      </div>

      {/* List Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredAgents.map((agent) => {
          const isWorking = agent.status === "working";
          return (
            <div
              key={agent.id}
              className="bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden backdrop-blur-md group hover:border-cyan-500/35 transition-all"
            >
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg border border-slate-800 overflow-hidden bg-slate-950/50 shadow-md">
                  <img src={agent.avatar} alt={agent.name} className="w-full h-full object-cover object-center" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-white font-outfit">{agent.name}</h3>
                    <StatusBadge status={agent.status} />
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-slate-800 bg-slate-950 text-slate-400 font-outfit`}>
                      {agent.assignedRoom === "ceo" ? "CEO Room" : "Marketing Room"}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs font-semibold font-outfit mt-1">{agent.role}</p>
                  
                  {/* Current Active task summary */}
                  <div className="mt-3 flex items-center gap-2 bg-slate-950/40 border border-slate-900 px-3 py-1.5 rounded-lg max-w-lg md:max-w-xl">
                    <Cpu size={12} className="text-cyan-400 shrink-0" />
                    <span className="text-[11px] font-medium text-slate-300 font-outfit leading-relaxed truncate">
                      {agent.currentTask}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-end border-t border-slate-800 md:border-t-0 pt-4 md:pt-0">
                <div className="text-right">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block font-outfit">Priority Index</span>
                  <span className={`text-xs font-extrabold uppercase font-outfit tracking-wider ${
                    agent.priority === "critical" ? "text-rose-400 animate-pulse" : agent.priority === "high" ? "text-amber-400" : "text-cyan-400"
                  }`}>
                    {agent.priority}
                  </span>
                </div>

                <button
                  onClick={() => handleToggleAgent(agent.id)}
                  className={`h-9 px-4 rounded border text-xs font-black uppercase tracking-wider font-outfit flex items-center gap-2 transition-all cursor-pointer ${
                    isWorking
                      ? "border-amber-500/30 text-amber-400 bg-amber-950/10 hover:bg-amber-950/30 hover:border-amber-400"
                      : "border-cyan-500/30 text-cyan-400 bg-cyan-950/10 hover:bg-cyan-950/30 hover:border-cyan-400 shadow-[0_0_8px_rgba(0,240,255,0.1)]"
                  }`}
                >
                  {isWorking ? (
                    <>
                      <Pause size={12} />
                      Pause Swarm
                    </>
                  ) : (
                    <>
                      <Play size={12} />
                      Deploy Swarm
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
        {filteredAgents.length === 0 && (
          <p className="text-slate-500 text-xs italic font-outfit text-center py-12">No AI agents found matching query parameters.</p>
        )}
      </div>

      {/* Deploy logs Console */}
      <div className="flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-lg pointer-events-none" />
        <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-3 mb-4">
          <Terminal className="text-cyan-400" size={16} />
          <h3 className="text-white font-bold font-outfit">Deployment Actions Telemetry</h3>
        </div>

        <div className="h-32 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
          {actionLogs.map((log, index) => (
            <p key={index} className="text-[11px] font-semibold tracking-wide font-outfit text-cyan-400/80 leading-relaxed">
              {log}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
