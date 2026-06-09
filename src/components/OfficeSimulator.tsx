"use client";

import { useEffect, useState } from "react";
import { Agent } from "../types";
import { Coffee, Database, Terminal, Users, Cpu } from "lucide-react";

interface OfficeSimulatorProps {
  roomName: string;
  roomDescription: string;
  initialAgents: Agent[];
  onAddLog: (text: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

const LANDMARKS = {
  desk: { name: "Agent Desk Workspace", x: 20, y: 35, icon: Cpu, color: "text-blue-400 bg-blue-950/40 border-blue-500/30 shadow-[0_0_12px_rgba(56,130,246,0.25)]" },
  coffee: { name: "Coffee Lounge", x: 80, y: 72, icon: Coffee, color: "text-amber-400 bg-amber-950/40 border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.25)]" },
  server: { name: "Server Console Desk", x: 50, y: 18, icon: Terminal, color: "text-pink-400 bg-pink-950/40 border-pink-500/30 shadow-[0_0_12px_rgba(236,72,153,0.25)]" },
  core: { name: "Central AI Swarm Core", x: 50, y: 50, icon: Database, color: "text-cyan-400 bg-cyan-950/40 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse" },
  meeting: { name: "Holographic Briefing Pod", x: 20, y: 72, icon: Users, color: "text-emerald-400 bg-emerald-950/40 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]" },
};

export default function OfficeSimulator({
  roomName,
  roomDescription,
  initialAgents,
  onAddLog,
}: OfficeSimulatorProps) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);

  // Sync state when entering a new room
  useEffect(() => {
    setAgents(initialAgents);
    setSelectedAgentId(initialAgents[0]?.id || null);
  }, [initialAgents]);

  const moveAgentTo = (agentId: number, landmarkKey: keyof typeof LANDMARKS, customTask?: string) => {
    const landmark = LANDMARKS[landmarkKey];
    const agent = agents.find((a) => a.id === agentId);
    if (!agent) return;

    const updatedStatus = landmarkKey === "desk" ? "working" : landmarkKey === "coffee" ? "idle" : "online";
    const updatedTask = customTask || (landmarkKey === "coffee" ? "Taking coffee break" : landmarkKey === "server" ? "Analyzing console logs" : landmarkKey === "core" ? "Synchronizing system core" : landmarkKey === "meeting" ? "Attending swarm sync" : "Wandering in command room");
    
    // Call onAddLog outside the state updater to avoid rendering side-effects warning
    onAddLog(`${agent.name} walking to ${landmark.name} for: "${updatedTask}"`, "info");

    setAgents((prev) =>
      prev.map((a) => {
        if (a.id === agentId) {
          return {
            ...a,
            status: updatedStatus,
            currentTask: updatedTask,
            targetLocation: landmarkKey,
            position: { x: landmark.x, y: landmark.y },
            bubbleText: updatedTask,
          };
        }
        return a;
      })
    );
  };

  const handleCommand = (command: 'coffee' | 'server' | 'task') => {
    if (!selectedAgentId) {
      onAddLog("Warning: No active agent selected for telemetry command.", "warning");
      return;
    }

    const agent = agents.find((a) => a.id === selectedAgentId);
    if (!agent) return;

    if (command === 'coffee') {
      moveAgentTo(selectedAgentId, 'coffee', "Sipping espresso coffee...");
    } else if (command === 'server') {
      moveAgentTo(selectedAgentId, 'server', "Verifying server latency & core ports...");
    } else if (command === 'task') {
      const tasks = {
        1: "Mapping strategy matrices...",
        2: "Constructing marketing creative copies...",
        3: "Closing customer leads CRM...",
        4: "Reviewing company runway cash reserves...",
        5: "Resolving pipeline queue latency bottleneck...",
      };
      const assignedTask = tasks[agent.id as keyof typeof tasks] || "Working on active dispatch...";
      moveAgentTo(selectedAgentId, 'desk', assignedTask);
    }
  };

  const handleLandmarkClick = (key: keyof typeof LANDMARKS) => {
    if (!selectedAgentId) {
      onAddLog("Alert: Please select an AI agent from the console to route.", "warning");
      return;
    }
    moveAgentTo(selectedAgentId, key);
  };

  // Sims autonomous wander simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setAgents((prev) => {
        if (prev.length === 0) return prev;
        
        // Pick a random agent to move autonomously (35% probability, and not the currently active selected agent)
        const randomIndex = Math.floor(Math.random() * prev.length);
        const agent = prev[randomIndex];

        if (Math.random() > 0.65 && agent.id !== selectedAgentId) {
          const landmarkKeys = Object.keys(LANDMARKS) as Array<keyof typeof LANDMARKS>;
          const randomLandmark = landmarkKeys[Math.floor(Math.random() * landmarkKeys.length)];
          const target = LANDMARKS[randomLandmark];

          const thoughts = {
            desk: ["Analyzing spreadsheet numbers", "Drafting logic brief", "Coding typescript components"],
            coffee: ["Chitchatting at lounge", "Grabbing a matcha tea", "Pondering logic limits"],
            server: ["Securing firewalls", "Optimizing clusters", "Rebooting terminal nodes"],
            core: ["Transmitting database queries", "Syncing weights", "Refreshing swarm logs"],
            meeting: ["Sketching roadmap diagrams", "Debating SLAs", "Drafting positioning briefs"],
          };
          const selectedThought = thoughts[randomLandmark][Math.floor(Math.random() * thoughts[randomLandmark].length)];

          return prev.map((a) => {
            if (a.id === agent.id) {
              return {
                ...a,
                position: { x: target.x, y: target.y },
                targetLocation: randomLandmark,
                currentTask: selectedThought,
                bubbleText: selectedThought,
              };
            }
            return a;
          });
        }
        return prev;
      });
    }, 7000);

    return () => clearInterval(interval);
  }, [selectedAgentId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Simulation Stage Viewport */}
      <div className="lg:col-span-2 flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-4 relative overflow-hidden backdrop-blur-md">
        <div className="flex items-center justify-between mb-4 border-b border-cyan-500/10 pb-3 z-10">
          <div>
            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest font-outfit">Sims Swarm Live</span>
            <h3 className="text-white font-bold font-outfit">{roomName} Simulator</h3>
          </div>
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 font-outfit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Simulating
          </span>
        </div>

        {/* 2D Grid Sandbox */}
        <div className="relative w-full h-[400px] border border-cyan-500/10 bg-slate-950/70 rounded-lg overflow-hidden flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,0,0,0.8)]">
          {/* Cybernetic grid visual styling */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.015)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#02040a_95%)] pointer-events-none" />
          
          {/* Rendering landmarks */}
          {Object.entries(LANDMARKS).map(([key, item]) => {
            const Icon = item.icon;
            return (
              <button
                key={key}
                onClick={() => handleLandmarkClick(key as keyof typeof LANDMARKS)}
                className={`absolute p-3 rounded-lg border flex flex-col items-center justify-center transition-all hover:scale-105 group cursor-pointer z-10`}
                style={{ left: `${item.x}%`, top: `${item.y}%`, transform: 'translate(-50%, -50%)' }}
                title={`Click to route selected agent to ${item.name}`}
              >
                <div className={`w-8 h-8 rounded border flex items-center justify-center transition-all ${item.color}`}>
                  <Icon size={16} />
                </div>
                <span className="text-[9px] text-slate-500 font-bold tracking-wider mt-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-slate-950/90 px-1.5 py-0.5 rounded border border-slate-800 absolute -bottom-5">
                  {item.name}
                </span>
              </button>
            );
          })}

          {/* Render walking agent characters */}
          {agents.map((agent) => {
            const isSelected = agent.id === selectedAgentId;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className="absolute flex flex-col items-center justify-end z-20 cursor-pointer select-none"
                style={{
                  left: `${agent.position.x}%`,
                  top: `${agent.position.y}%`,
                  transform: 'translate(-50%, -80%)',
                  transition: 'left 2s cubic-bezier(0.25, 0.8, 0.25, 1), top 2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                }}
              >
                {/* Speech thought bubble */}
                {agent.bubbleText && (
                  <div className="mb-2 relative animate-fade-in">
                    <div className="bg-slate-900/95 border border-cyan-500/30 text-cyan-300 text-[10px] font-medium font-outfit px-2.5 py-1.5 rounded-lg max-w-[140px] text-center shadow-[0_4px_15px_rgba(0,0,0,0.5)] leading-tight whitespace-normal break-words">
                      {agent.bubbleText}
                    </div>
                    {/* Speech bubble pointer */}
                    <div className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 border-r border-b border-cyan-500/30 bg-slate-900 rotate-45" />
                  </div>
                )}

                {/* Character avatar frame */}
                <div className="relative group">
                  <div
                    className={`w-11 h-11 rounded-full border-2 overflow-hidden flex items-center justify-center p-0.5 bg-slate-950 transition-all ${
                      isSelected
                        ? "border-cyan-400 scale-110 shadow-[0_0_15px_#00f0ff]"
                        : "border-slate-600 hover:border-cyan-500 shadow-lg"
                    }`}
                  >
                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>

                  {/* Character name hover overlay */}
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-black tracking-wide text-white bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                    {agent.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulator Control Room Panel */}
      <div className="flex flex-col bg-slate-900/40 border border-cyan-500/15 rounded-lg p-5 backdrop-blur-md">
        <div className="border-b border-cyan-500/10 pb-3 mb-4">
          <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest font-outfit">Swarm Controller</span>
          <h3 className="text-white font-bold font-outfit">Console Telemetry</h3>
        </div>

        {/* Selected Agent Display Card */}
        <div className="space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-outfit">Select Swarm Member</h4>
            <div className="space-y-2">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${
                    agent.id === selectedAgentId
                      ? "border-cyan-500/40 bg-cyan-950/20 text-white"
                      : "border-slate-800 bg-slate-950/30 text-slate-400 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded-full border border-slate-700 object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold font-outfit truncate">{agent.name}</p>
                    <p className="text-[10px] text-slate-500 truncate font-semibold font-outfit">{agent.role}</p>
                  </div>
                  <span className={`w-2 h-2 rounded-full ${
                    agent.status === 'working' ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : agent.status === 'idle' ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' : 'bg-cyan-400'
                  }`} />
                </button>
              ))}
            </div>

            {selectedAgentId && (
              <div className="p-3.5 bg-slate-950/50 border border-cyan-500/10 rounded-lg space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-semibold uppercase font-outfit">Destination</span>
                  <span className="text-cyan-400 font-bold uppercase font-outfit tracking-wide">
                    {agents.find((a) => a.id === selectedAgentId)?.targetLocation || "idle"}
                  </span>
                </div>
                <div className="text-xs">
                  <span className="text-slate-500 font-semibold uppercase block font-outfit mb-1">Current Logic Thought</span>
                  <p className="text-slate-300 font-medium font-outfit bg-slate-950 p-2 rounded border border-slate-900 text-[11px] leading-relaxed">
                    {agents.find((a) => a.id === selectedAgentId)?.currentTask || "Idle standby mode."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Commands */}
          <div className="space-y-2 pt-4 border-t border-cyan-500/10">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-outfit mb-2">Sims Telemetry Action</h4>
            <button
              onClick={() => handleCommand('task')}
              className="w-full flex items-center justify-center gap-2 min-height-[38px] py-2.5 rounded-lg border border-cyan-500/30 text-cyan-400 bg-cyan-950/20 font-bold text-xs uppercase tracking-wider font-outfit hover:border-cyan-400 hover:bg-cyan-950/40 hover:text-white transition-all shadow-[0_0_8px_rgba(0,240,255,0.1)] hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]"
            >
              <Cpu size={14} />
              Work on Room Task
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleCommand('coffee')}
                className="flex items-center justify-center gap-2 min-height-[38px] py-2.5 rounded-lg border border-amber-500/30 text-amber-400 bg-amber-950/20 font-bold text-xs uppercase tracking-wider font-outfit hover:border-amber-400 hover:bg-amber-950/40 hover:text-white transition-all shadow-[0_0_8px_rgba(245,158,11,0.1)] hover:shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                <Coffee size={14} />
                Coffee Break
              </button>
              <button
                onClick={() => handleCommand('server')}
                className="flex items-center justify-center gap-2 min-height-[38px] py-2.5 rounded-lg border border-pink-500/30 text-pink-400 bg-pink-950/20 font-bold text-xs uppercase tracking-wider font-outfit hover:border-pink-400 hover:bg-pink-950/40 hover:text-white transition-all shadow-[0_0_8px_rgba(236,72,153,0.1)] hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]"
              >
                <Terminal size={14} />
                Check Console
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
