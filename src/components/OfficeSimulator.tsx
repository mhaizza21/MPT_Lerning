"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Agent } from "../types";
import {
  Coffee,
  Cpu,
  Database,
  Heart,
  MessageSquare,
  Moon,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  User,
  Users,
} from "lucide-react";
import CommandAssistant, { HelpButton } from "./CommandAssistant";

interface OfficeSimulatorProps {
  roomName: string;
  roomDescription: string;
  initialAgents: Agent[];
  onAddLog: (text: string, type: "info" | "success" | "warning" | "error") => void;
}

const LANDMARKS = {
  desk_strategy: {
    name: "STRATEGY DESK",
    x: 50,
    y: 70,
    icon: Cpu,
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.18)",
    task: "Mapping strategy metrics...",
  },
  desk_marketing: {
    name: "MARKETING STUDIO",
    x: 85,
    y: 60,
    icon: Cpu,
    color: "#ec4899",
    bg: "rgba(236, 72, 153, 0.18)",
    task: "Drafting campaign angles...",
  },
  desk_sales: {
    name: "SALES CONSOLE",
    x: 60,
    y: 45,
    icon: Cpu,
    color: "#fb923c",
    bg: "rgba(251, 146, 60, 0.18)",
    task: "Reviewing lead pipeline...",
  },
  desk_finance: {
    name: "FINANCE TERMINAL",
    x: 12,
    y: 50,
    icon: Cpu,
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.18)",
    task: "Analyzing margin signals...",
  },
  desk_ops: {
    name: "OPS CONTROL",
    x: 35,
    y: 40,
    icon: Cpu,
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.18)",
    task: "Monitoring workflow queues...",
  },
  coffee: {
    name: "COFFEE BAR",
    x: 75,
    y: 25,
    icon: Coffee,
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.16)",
    task: "Need coffee before next scan.",
  },
  core: {
    name: "AI CORE",
    x: 50,
    y: 55,
    icon: Database,
    color: "#67e8f9",
    bg: "rgba(103, 232, 249, 0.14)",
    task: "Syncing with swarm core...",
  },
  meeting: {
    name: "SYNC LOUNGE",
    x: 88,
    y: 40,
    icon: Users,
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.15)",
    task: "Aligning next move...",
  },
  rest: {
    name: "REST PODS",
    x: 20,
    y: 30,
    icon: Moon,
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.14)",
    task: "Taking a standby nap...",
  },
} as const;

type LandmarkKey = keyof typeof LANDMARKS;
type LifeState = NonNullable<Agent["lifeState"]>;
type CommandKey = "desk" | "coffee" | "server" | "pair" | "rest" | "idle";

interface DialogueState {
  agentAId: number;
  agentBId: number;
  lines: { id: number; speaker: string; text: string }[];
  currentLineIndex: number;
}

const STATE_TO_LANDMARK: Partial<Record<LandmarkKey, LifeState>> = {
  desk_strategy: "working",
  desk_marketing: "working",
  desk_sales: "working",
  desk_finance: "working",
  desk_ops: "working",
  coffee: "coffee",
  core: "idle",
  meeting: "meeting",
  rest: "resting",
};

const STATE_CONFIG: Record<
  LifeState,
  { label: string; color: string; icon: typeof Cpu; vibe: string }
> = {
  working: { label: "Working", color: "#22d3ee", icon: Cpu, vibe: "desk glow active" },
  walking: { label: "Walking", color: "#fbbf24", icon: Play, vibe: "moving through office" },
  coffee: { label: "Coffee", color: "#f59e0b", icon: Coffee, vibe: "caffeine recharge" },
  chatting: { label: "Chatting", color: "#34d399", icon: MessageSquare, vibe: "idea exchange" },
  meeting: { label: "Meeting", color: "#fb923c", icon: Users, vibe: "team sync" },
  analyzing: { label: "Analyzing", color: "#ec4899", icon: Terminal, vibe: "console scan" },
  resting: { label: "Resting", color: "#a78bfa", icon: Heart, vibe: "energy recovery" },
  sleeping: { label: "Sleeping", color: "#c4b5fd", icon: Moon, vibe: "standby nap" },
  idle: { label: "Idle", color: "#94a3b8", icon: User, vibe: "awaiting directive" },
};

const COMMANDS: { command: CommandKey; icon: typeof Cpu; label: string; color: string }[] = [
  { command: "desk", icon: Cpu, label: "Work Pod", color: "#22d3ee" },
  { command: "coffee", icon: Coffee, label: "Coffee", color: "#f59e0b" },
  { command: "pair", icon: MessageSquare, label: "Pair Chat", color: "#34d399" },
  { command: "server", icon: Terminal, label: "Analyze", color: "#ec4899" },
  { command: "rest", icon: Moon, label: "Sleep", color: "#a78bfa" },
  { command: "idle", icon: User, label: "Standby", color: "#94a3b8" },
];

const ROLE_VISUALS: Record<
  number,
  { accent: string; soft: string; spritePosition: string; station: string; trait: string }
> = {
  1: {
    accent: "#f59e0b",
    soft: "rgba(245, 158, 11, 0.22)",
    spritePosition: "6% 56%",
    station: "Strategy Terminal",
    trait: "market radar",
  },
  2: {
    accent: "#ec4899",
    soft: "rgba(236, 72, 153, 0.22)",
    spritePosition: "28% 56%",
    station: "Creative Console",
    trait: "campaign sparks",
  },
  3: {
    accent: "#fb923c",
    soft: "rgba(251, 146, 60, 0.22)",
    spritePosition: "50% 56%",
    station: "CRM Rocket Dock",
    trait: "lead momentum",
  },
  4: {
    accent: "#38bdf8",
    soft: "rgba(56, 189, 248, 0.22)",
    spritePosition: "72% 56%",
    station: "Finance Tablet",
    trait: "margin sense",
  },
  5: {
    accent: "#a3e635",
    soft: "rgba(163, 230, 53, 0.2)",
    spritePosition: "93% 56%",
    station: "Ops Control Kit",
    trait: "system pulse",
  },
};

const THOUGHTS: Record<LandmarkKey, string[]> = {
  desk_strategy: [
    "Mapping strategy metrics...",
    "Updating launch checklist...",
    "Reviewing market trends...",
  ],
  desk_marketing: [
    "Drafting campaign angles...",
    "A/B testing ad copy...",
    "Optimizing user funnel...",
  ],
  desk_sales: [
    "Reviewing lead pipeline...",
    "Tuning email outreach...",
    "Updating CRM records...",
  ],
  desk_finance: [
    "Analyzing margin signals...",
    "Reconciling ledger entries...",
    "Forecasting Q3 budget...",
  ],
  desk_ops: [
    "Monitoring workflow queues...",
    "Scanning system health...",
    "Patching infrastructure...",
  ],
  coffee: [
    "Need coffee before next scan.",
    "Espresso aroma online.",
    "Recharging logic reserves.",
  ],
  core: [
    "Syncing with swarm core...",
    "Reviewing CEO dashboard...",
    "Balancing room signals...",
  ],
  meeting: [
    "Aligning strategy priorities...",
    "Brainstorming launch hooks...",
    "Scoring next team move...",
  ],
  rest: [
    "Standing by in recharge mode.",
    "Taking a standby nap...",
    "Cooling down focus cores...",
  ],
};

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

function normalizeAgents(initialAgents: Agent[]) {
  return initialAgents.map((agent) => ({
    ...agent,
    lifeState: agent.lifeState || "idle",
    energy: agent.energy !== undefined ? agent.energy : 80,
    focus: agent.focus !== undefined ? agent.focus : 80,
    progress: agent.progress !== undefined ? agent.progress : 45,
    position: agent.position || getAgentPosition(agent.id, "desk_strategy"),
  }));
}

function getAgentPosition(agentId: number, landmarkKey: LandmarkKey) {
  const landmark = LANDMARKS[landmarkKey];

  if (landmarkKey === "desk_strategy") {
    return { x: 50, y: 65 };
  }
  if (landmarkKey === "desk_marketing") {
    return { x: 80, y: 55 };
  }
  if (landmarkKey === "desk_sales") {
    return { x: 55, y: 45 };
  }
  if (landmarkKey === "desk_finance") {
    return { x: 18, y: 55 };
  }
  if (landmarkKey === "desk_ops") {
    return { x: 42, y: 40 };
  }

  if (landmarkKey === "meeting") {
    const slots = [
      { x: 85, y: 35 },
      { x: 92, y: 35 },
      { x: 88, y: 45 },
    ];
    return slots[agentId % slots.length];
  }

  if (landmarkKey === "coffee") {
    const slots = [
      { x: 70, y: 25 },
      { x: 80, y: 25 },
      { x: 75, y: 30 },
    ];
    return slots[agentId % slots.length];
  }

  if (landmarkKey === "rest") {
    const slots = [
      { x: 15, y: 30 },
      { x: 25, y: 25 },
      { x: 20, y: 35 },
    ];
    return slots[agentId % slots.length];
  }

  if (landmarkKey === "core") {
    const slots = [
      { x: 45, y: 55 },
      { x: 55, y: 55 },
      { x: 50, y: 60 },
    ];
    return slots[agentId % slots.length];
  }

  return { x: landmark.x, y: landmark.y };
}

function getRoleDestination(agent: Agent): LandmarkKey {
  if ((agent.energy ?? 80) < 28) return Math.random() > 0.45 ? "coffee" : "rest";

  const role = `${agent.name} ${agent.role}`.toLowerCase();
  if (role.includes("marketing")) return pick(["desk_marketing", "meeting", "coffee", "core"]);
  if (role.includes("sales")) return pick(["meeting", "coffee", "desk_sales", "core"]);
  if (role.includes("finance")) return pick(["desk_finance", "desk_finance", "meeting", "rest"]);
  if (role.includes("ops")) return pick(["desk_ops", "core", "desk_ops", "coffee"]);
  return pick(["desk_strategy", "meeting", "core", "desk_ops"]);
}

function getTaskFor(agent: Agent, landmarkKey: LandmarkKey) {
  return pick(THOUGHTS[landmarkKey] || THOUGHTS.core);
}

function getConversationLines(agentA: Agent, agentB: Agent) {
  const pair = `${agentA.name} ${agentA.role} ${agentB.name} ${agentB.role}`.toLowerCase();

  if (pair.includes("marketing") && pair.includes("sales")) {
    return [
      { id: agentA.id, speaker: agentA.name, text: "The hook is strong. Can Sales close it?" },
      { id: agentB.id, speaker: agentB.name, text: "Give me the angle and I will test the script." },
      { id: agentA.id, speaker: agentA.name, text: "Let's turn objections into offers." },
      { id: agentB.id, speaker: agentB.name, text: "Deal flow updated. Ready to launch." },
    ];
  }

  if (pair.includes("finance") && (pair.includes("ops") || pair.includes("strategy"))) {
    return [
      { id: agentA.id, speaker: agentA.name, text: "Budget signal is clean, but watch compute drift." },
      { id: agentB.id, speaker: agentB.name, text: "I will keep the system pulse inside target." },
      { id: agentA.id, speaker: agentA.name, text: "Good. Runway stays protected." },
      { id: agentB.id, speaker: agentB.name, text: "Telemetry lock confirmed." },
    ];
  }

  return [
    { id: agentA.id, speaker: agentA.name, text: "Let's align the next room move." },
    { id: agentB.id, speaker: agentB.name, text: "I see the same signal. Syncing now." },
    { id: agentA.id, speaker: agentA.name, text: "Push the best idea to the swarm." },
    { id: agentB.id, speaker: agentB.name, text: "Done. The room feels sharper already." },
  ];
}

export default function OfficeSimulator({
  roomName,
  roomDescription,
  initialAgents,
  onAddLog,
}: OfficeSimulatorProps) {
  const [agents, setAgents] = useState<Agent[]>(() => normalizeAgents(initialAgents));
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(() => initialAgents[0]?.id || null);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [currentTime, setCurrentTime] = useState("");
  const [showGuide, setShowGuide] = useState(false);
  const dialogueRef = useRef<DialogueState | null>(null);
  const arrivalTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const isMarketingRoom = roomName.toLowerCase().includes("marketing");
  const roomAccent = isMarketingRoom ? "#ec4899" : "#22d3ee";
  const roomGlow = isMarketingRoom ? "rgba(236, 72, 153, 0.2)" : "rgba(34, 211, 238, 0.2)";

  useEffect(() => {
    dialogueRef.current = dialogue;
  }, [dialogue]);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      arrivalTimers.current.forEach(clearTimeout);
      arrivalTimers.current = [];
    };
  }, []);

  const moveAgentTo = (
    agentId: number,
    landmarkKey: LandmarkKey,
    customState?: LifeState,
    customThought?: string
  ) => {
    const landmark = LANDMARKS[landmarkKey];
    const agent = agents.find((a) => a.id === agentId);
    if (!agent) return;

    if (dialogue && (dialogue.agentAId === agentId || dialogue.agentBId === agentId)) {
      setDialogue(null);
      onAddLog("Conversation closed because an agent received a new room command.", "warning");
    }

    const targetState = customState || STATE_TO_LANDMARK[landmarkKey] || "idle";
    const targetTask = customThought || getTaskFor(agent, landmarkKey);
    const targetPosition = getAgentPosition(agentId, landmarkKey);

    onAddLog(`${agent.name} is walking to ${landmark.name}: "${targetTask}"`, "info");

    setAgents((prev) =>
      prev.map((a) => {
        if (a.id !== agentId) return a;

        return {
          ...a,
          lifeState: "walking",
          currentTask: `Walking to ${landmark.name}...`,
          targetLocation: landmarkKey,
          position: targetPosition,
          bubbleText: `Heading to ${landmark.name}.`,
          progress: 0,
        };
      })
    );

    const arrivalTimer = setTimeout(() => {
      setAgents((prev) =>
        prev.map((a) => {
          if (a.id !== agentId || a.targetLocation !== landmarkKey) return a;

          let energy = a.energy || 80;
          let focus = a.focus || 80;

          if (landmarkKey === "coffee") {
            energy = Math.min(100, energy + 20);
            focus = Math.min(100, focus + 5);
          }

          if (landmarkKey === "rest") {
            energy = Math.min(100, energy + 30);
          }

          return {
            ...a,
            lifeState: targetState,
            currentTask: targetTask,
            bubbleText: targetState === "sleeping" ? "Zzz..." : targetTask,
            energy,
            focus,
          };
        })
      );
    }, 1700);

    arrivalTimers.current.push(arrivalTimer);
  };

  const triggerPairChat = (agentA: Agent, agentB: Agent) => {
    const lines = getConversationLines(agentA, agentB);

    onAddLog(`${agentA.name} and ${agentB.name} are chatting at the AI core.`, "success");

    setAgents((prev) =>
      prev.map((agent) => {
        if (agent.id === agentA.id) {
          return {
            ...agent,
            lifeState: "chatting",
            position: { x: 46, y: 58 },
            targetLocation: "core",
            bubbleText: lines[0].text,
            currentTask: `Chat: "${lines[0].text}"`,
            focus: Math.min(100, (agent.focus || 80) + 10),
          };
        }

        if (agent.id === agentB.id) {
          return {
            ...agent,
            lifeState: "chatting",
            position: { x: 56, y: 58 },
            targetLocation: "core",
            bubbleText: "",
            currentTask: "Listening for response...",
            focus: Math.min(100, (agent.focus || 80) + 10),
          };
        }

        return agent;
      })
    );

    setDialogue({
      agentAId: agentA.id,
      agentBId: agentB.id,
      lines,
      currentLineIndex: 0,
    });
  };

  const handleCommand = (
    command: "desk" | "coffee" | "server" | "meeting" | "pair" | "rest" | "idle"
  ) => {
    if (!selectedAgentId) {
      onAddLog("Warning: No active agent selected.", "warning");
      return;
    }

    const agent = agents.find((a) => a.id === selectedAgentId);
    if (!agent) return;

    if (command === "pair") {
      const partnerPool = agents.filter((a) => a.id !== selectedAgentId);
      const partner = pick(partnerPool);
      if (partner) triggerPairChat(agent, partner);
      return;
    }

    if (command === "idle") {
      moveAgentTo(selectedAgentId, "rest", "resting", "Standing by in recharge mode.");
      return;
    }

    if (command === "rest") {
      moveAgentTo(selectedAgentId, "rest", "sleeping", "Zzz...");
      return;
    }

    const roleStr = `${agent.name} ${agent.role}`.toLowerCase();
    let specificDesk: LandmarkKey = "desk_strategy";
    if (roleStr.includes("marketing")) specificDesk = "desk_marketing";
    if (roleStr.includes("sales")) specificDesk = "desk_sales";
    if (roleStr.includes("finance")) specificDesk = "desk_finance";
    if (roleStr.includes("ops")) specificDesk = "desk_ops";

    const mapping: Record<string, LandmarkKey> = {
      desk: specificDesk,
      coffee: "coffee",
      server: "core",
      meeting: "meeting",
    };

    moveAgentTo(selectedAgentId, mapping[command] || "desk_strategy");
  };

  const handleLandmarkClick = (key: LandmarkKey) => {
    if (!selectedAgentId) return;
    moveAgentTo(selectedAgentId, key);
  };

  useEffect(() => {
    if (!dialogue) return;

    const interval = setInterval(() => {
      setDialogue((prev) => {
        if (!prev) return null;

        const nextIndex = prev.currentLineIndex + 1;
        if (nextIndex >= prev.lines.length) {
          clearInterval(interval);

          setAgents((prevAgents) =>
            prevAgents.map((agent) => {
              if (agent.id === prev.agentAId || agent.id === prev.agentBId) {
                return {
                  ...agent,
                  lifeState: "idle",
                  bubbleText: "Sync finished.",
                  currentTask: "Awaiting next directive...",
                };
              }

              return agent;
            })
          );

          return null;
        }

        const nextLine = prev.lines[nextIndex];

        setAgents((prevAgents) =>
          prevAgents.map((agent) => {
            if (agent.id === nextLine.id) {
              return {
                ...agent,
                bubbleText: nextLine.text,
                currentTask: `Chat: "${nextLine.text}"`,
              };
            }

            if (agent.id === prev.agentAId || agent.id === prev.agentBId) {
              return { ...agent, bubbleText: "" };
            }

            return agent;
          })
        );

        return { ...prev, currentLineIndex: nextIndex };
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [dialogue]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (dialogueRef.current) return;

      setAgents((prev) => {
        if (prev.length === 0) return prev;

        return prev.map((agent) => {
          let energy = Math.max(0, (agent.energy || 80) - (agent.lifeState === "working" ? 3 : 1));
          let focus = Math.max(0, (agent.focus || 80) - (agent.lifeState === "working" ? 4 : 2));
          let progress = agent.progress || 0;
          let currentTask = agent.currentTask;
          let bubbleText = agent.bubbleText;
          let lifeState = agent.lifeState || "idle";
          let targetLocation = agent.targetLocation;
          let position = agent.position;

          if (lifeState === "sleeping") {
            energy = Math.min(100, energy + 15);
            bubbleText = "Zzz...";
            if (energy >= 95) {
              lifeState = "idle";
              currentTask = "Ready for dispatch.";
              bubbleText = "Fully charged!";
            }
          } else if (lifeState === "coffee") {
            energy = Math.min(100, energy + 10);
            focus = Math.min(100, focus + 5);
            bubbleText = "Need coffee before next scan.";
            if (energy >= 95) {
              lifeState = "idle";
              currentTask = "Break complete.";
              bubbleText = "Excellent caffeine boost!";
            }
          } else if (lifeState === "working" || lifeState === "analyzing" || lifeState === "meeting") {
            progress = Math.min(100, progress + 12);

            if (progress >= 100) {
              onAddLog(`${agent.name} completed a visible room action.`, "success");
              progress = 0;
              currentTask = pick([
                "Updating optimization pipelines...",
                "Refreshing campaign vectors...",
                "Checking pricing elasticity...",
                "Scanning compute latency...",
                "Reviewing lead thresholds...",
              ]);
              bubbleText = currentTask;
            }
          }

          if (energy < 25 && lifeState !== "sleeping" && lifeState !== "coffee") {
            const landmarkKey: LandmarkKey = Math.random() > 0.5 ? "coffee" : "rest";
            lifeState = landmarkKey === "coffee" ? "coffee" : "sleeping";
            targetLocation = landmarkKey;
            position = getAgentPosition(agent.id, landmarkKey);
            currentTask = landmarkKey === "coffee" ? "Recharging at coffee bar..." : "Sleeping in rest pod...";
            bubbleText = landmarkKey === "coffee" ? "Grabbing coffee..." : "Zzz...";
            progress = 0;
          }

          const canRoam =
            agent.id !== selectedAgentId &&
            lifeState !== "sleeping" &&
            lifeState !== "coffee" &&
            lifeState !== "chatting" &&
            lifeState !== "walking";

          if (canRoam && Math.random() < 0.32) {
            const landmarkKey = getRoleDestination(agent);
            lifeState = STATE_TO_LANDMARK[landmarkKey] || "idle";
            targetLocation = landmarkKey;
            position = getAgentPosition(agent.id, landmarkKey);
            currentTask = getTaskFor(agent, landmarkKey);
            bubbleText = currentTask;
            progress = 0;
          }

          return {
            ...agent,
            energy,
            focus,
            progress,
            currentTask,
            bubbleText,
            lifeState,
            targetLocation,
            position,
          };
        });
      });
    }, 7600);

    return () => clearInterval(interval);
  }, [onAddLog, selectedAgentId]);

  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId);
  const activeCount = agents.filter((a) => ["working", "analyzing", "meeting", "chatting"].includes(a.lifeState || "")).length;
  const roomEnergy =
    agents.length > 0
      ? Math.round(agents.reduce((sum, agent) => sum + (agent.energy || 0), 0) / agents.length)
      : 0;
  const roomMood = Math.round((activeCount / Math.max(agents.length, 1)) * 40 + roomEnergy * 0.6);

  return (
    <>
      <div className="space-y-6">
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-3 backdrop-blur-md"
        style={{ borderColor: `${roomAccent}33`, background: `linear-gradient(135deg, ${roomGlow}, rgba(15, 23, 42, 0.24))` }}
      >
        <div className="flex min-w-[220px] items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded border bg-slate-950/50"
            style={{ borderColor: `${roomAccent}66`, color: roomAccent, boxShadow: `0 0 16px ${roomGlow}` }}
          >
            <Sparkles size={19} />
          </div>
          <div>
            <span className="block font-outfit text-[9px] font-black uppercase tracking-widest text-slate-500">
              Live RPG Office
            </span>
            <h1 className="font-outfit text-sm font-black text-white">MPT AI Command Center</h1>
            <p className="mt-0.5 max-w-xl truncate font-outfit text-[10px] font-semibold text-slate-400">
              {roomDescription}
            </p>
          </div>
        </div>

        {[
          ["ROOM", roomName],
          ["AGENTS", `${activeCount} / ${agents.length} Active`],
          ["MOOD", `${roomMood}%`],
          ["TIME", currentTime || "10:42 AM"],
        ].map(([label, value]) => (
          <div key={label} className="min-w-[90px]">
            <span className="block font-outfit text-[9px] font-bold uppercase text-slate-500">{label}</span>
            <span className="font-outfit text-xs font-extrabold uppercase text-white">{value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative overflow-hidden rounded-lg border border-cyan-500/15 bg-slate-950/70 p-3 backdrop-blur-md">
            <div
              className="relative h-[560px] w-full overflow-hidden rounded-lg border border-cyan-500/10 bg-slate-950"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(2, 6, 23, 0.0), rgba(2, 6, 23, 0.1)), url('/assets/rooms/pixel_command_room_bg_bright_scifi.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_48%,rgba(34,211,238,0.12),transparent_35%),linear-gradient(180deg,transparent,rgba(2,6,23,0.3))]" />

              <svg className="absolute inset-0 h-full w-full opacity-35" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path
                  d="M 12 50 L 35 40 L 50 55 L 70 25 M 50 55 L 85 60 M 50 55 L 60 45 M 50 55 L 50 70 M 50 55 L 20 30"
                  stroke={roomAccent}
                  strokeWidth="0.35"
                  strokeDasharray="1.6 1.6"
                  fill="none"
                />
              </svg>

              {Object.entries(LANDMARKS).map(([key, landmark]) => {
                const Icon = landmark.icon;
                const zoneIsActive = agents.some((agent) => agent.targetLocation === key);
                return (
                  <button
                    key={key}
                    onClick={() => handleLandmarkClick(key as LandmarkKey)}
                    className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition-all hover:scale-105"
                    style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }}
                    title={`Route selected agent to ${landmark.name}`}
                  >
                    <span
                      className={`rpg-zone-pad ${zoneIsActive ? "rpg-zone-pad-active" : ""}`}
                      style={
                        {
                          "--zone-color": landmark.color,
                          "--zone-bg": landmark.bg,
                        } as CSSProperties
                      }
                    />
                    <span
                      className="relative -mt-7 inline-flex items-center gap-1.5 rounded border px-2 py-1 font-outfit text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-md"
                      style={{
                        color: landmark.color,
                        borderColor: `${landmark.color}66`,
                        background: "rgba(2, 6, 23, 0.82)",
                      }}
                    >
                      <Icon size={10} />
                      {landmark.name}
                    </span>
                  </button>
                );
              })}

              {agents.map((agent) => {
                const isSelected = agent.id === selectedAgentId;
                const roleVisual = ROLE_VISUALS[agent.id] || ROLE_VISUALS[1];
                const state = agent.lifeState || "idle";
                const stateConfig = STATE_CONFIG[state];
                const StateIcon = stateConfig.icon;

                return (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`rpg-agent-anchor absolute flex flex-col items-center ${isSelected ? "rpg-agent-selected" : ""}`}
                    style={{
                      left: `${agent.position.x}%`,
                      top: `${agent.position.y}%`,
                      zIndex: 40 + Math.round(agent.position.y),
                    }}
                    title={`${agent.name}: ${stateConfig.label}`}
                  >
                    {agent.bubbleText && (
                      <span
                        className="rpg-speech-bubble mb-2 max-w-[165px] rounded-lg border px-3 py-1.5 text-center font-outfit text-[10px] font-semibold leading-tight text-slate-100 shadow-2xl"
                        style={{ borderColor: `${stateConfig.color}66`, boxShadow: `0 10px 28px rgba(0,0,0,0.65), 0 0 18px ${roleVisual.soft}` }}
                      >
                        {agent.bubbleText}
                      </span>
                    )}

                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className={`rpg-agent-sprite-img rpg-state-${state}`}
                      style={{
                        "--agent-color": roleVisual.accent,
                      } as CSSProperties}
                    />

                    <span
                      className="absolute -right-2 top-[48%] flex h-8 w-8 items-center justify-center rounded-full border bg-slate-950/90 shadow-xl"
                      style={{ borderColor: `${stateConfig.color}77`, color: stateConfig.color }}
                    >
                      <StateIcon size={14} />
                    </span>

                    <span
                      className="mt-1 max-w-[110px] truncate rounded-full border bg-slate-950/85 px-2 py-1 font-outfit text-[9px] font-black uppercase tracking-wider text-white"
                      style={{ borderColor: `${roleVisual.accent}66` }}
                    >
                      {agent.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded border border-slate-700/50 bg-slate-900/80 p-3 shadow-inner">
              <div className="mb-2 flex items-center justify-between border-b border-cyan-500/10 pb-1">
                <h3 className="font-outfit text-[10px] font-black tracking-widest text-cyan-400">
                  FLOOR MAP
                </h3>
                <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              </div>
              <div
                className="relative h-24 w-full overflow-hidden rounded border border-slate-800 bg-slate-900/70"
              >
                <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.03)_1px,transparent_1px)] bg-[size:10px_10px]" />
                {agents.map((agent) => {
                  const roleVisual = ROLE_VISUALS[agent.id] || ROLE_VISUALS[1];
                  return (
                    <span
                      key={agent.id}
                      className="absolute rounded-full transition-all duration-1000"
                      style={{
                        left: `${agent.position.x}%`,
                        top: `${agent.position.y}%`,
                        width: agent.id === selectedAgentId ? 9 : 6,
                        height: agent.id === selectedAgentId ? 9 : 6,
                        background: roleVisual.accent,
                        boxShadow: `0 0 10px ${roleVisual.accent}`,
                        transform: "translate(-50%, -50%)",
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="relative overflow-hidden rounded border border-slate-700/50 bg-slate-900/80 p-3 shadow-inner">
              <h3 className="mb-2 border-b border-cyan-500/10 pb-1 font-outfit text-[10px] font-black tracking-widest text-cyan-400">
                LIVE OFFICE LOOP
              </h3>
              <p className="font-outfit text-xs leading-relaxed text-slate-400">
                Agents walk to their specific desks, the AI core, sync lounge, and rest pods based on role, energy, and focus.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-lg border border-cyan-500/15 bg-slate-900/40 p-5 backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between border-b border-cyan-500/10 pb-3">
            <div>
              <span className="font-outfit text-[10px] font-black uppercase tracking-widest text-cyan-400">
                Selected Agent
              </span>
              <h3 className="font-outfit font-bold text-white">RPG Telemetry</h3>
            </div>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>

          {selectedAgent ? (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                  <div
                    className="absolute inset-x-0 bottom-0 h-20 opacity-50"
                    style={{ background: `radial-gradient(circle at 50% 100%, ${(ROLE_VISUALS[selectedAgent.id] || ROLE_VISUALS[1]).soft}, transparent 70%)` }}
                  />
                  <div className="relative flex items-center gap-4">
                    <span
                      className="rpg-agent-sprite rpg-agent-sprite-panel"
                      style={
                        {
                          backgroundPosition: (ROLE_VISUALS[selectedAgent.id] || ROLE_VISUALS[1]).spritePosition,
                          "--agent-color": (ROLE_VISUALS[selectedAgent.id] || ROLE_VISUALS[1]).accent,
                        } as CSSProperties
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-outfit text-base font-black text-white">{selectedAgent.name}</h4>
                      <p className="mt-0.5 truncate font-outfit text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {selectedAgent.role}
                      </p>
                      <span
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-outfit text-[9px] font-black uppercase tracking-wider"
                        style={{
                          color: STATE_CONFIG[selectedAgent.lifeState || "idle"].color,
                          borderColor: `${STATE_CONFIG[selectedAgent.lifeState || "idle"].color}55`,
                          background: "rgba(15, 23, 42, 0.72)",
                        }}
                      >
                        {(() => {
                          const Icon = STATE_CONFIG[selectedAgent.lifeState || "idle"].icon;
                          return <Icon size={11} />;
                        })()}
                        {STATE_CONFIG[selectedAgent.lifeState || "idle"].label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Energy", selectedAgent.energy || 0, selectedAgent.energy && selectedAgent.energy < 40 ? "#fb7185" : "#22d3ee"],
                    ["Focus", selectedAgent.focus || 0, "#34d399"],
                  ].map(([label, value, color]) => (
                    <div key={label} className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                      <div className="mb-2 flex justify-between font-outfit text-[10px] font-bold uppercase tracking-wider">
                        <span className="text-slate-500">{label}</span>
                        <span style={{ color: color as string }}>{value}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${value}%`,
                            background: color as string,
                            boxShadow: `0 0 10px ${color}`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <div className="mb-2 flex justify-between font-outfit text-[10px] font-black uppercase tracking-wider">
                    <span className="text-slate-500">Current Action</span>
                    <span className="text-cyan-400">{selectedAgent.progress || 0}%</span>
                  </div>
                  <p className="truncate font-outfit text-[11px] font-semibold text-slate-300">
                    {selectedAgent.currentTask}
                  </p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-cyan-400 shadow-[0_0_8px_#06b6d4] transition-all duration-500"
                      style={{ width: `${selectedAgent.progress || 0}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <span className="mb-1 block font-outfit text-[9px] font-black uppercase tracking-wider text-slate-500">
                    Room Identity
                  </span>
                  <div className="grid grid-cols-2 gap-2 font-outfit text-[11px] font-semibold text-slate-300">
                    <span>{(ROLE_VISUALS[selectedAgent.id] || ROLE_VISUALS[1]).station}</span>
                    <span>{STATE_CONFIG[selectedAgent.lifeState || "idle"].vibe}</span>
                    <span>{(ROLE_VISUALS[selectedAgent.id] || ROLE_VISUALS[1]).trait}</span>
                    <span>{selectedAgent.targetLocation}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-cyan-500/10 pt-3">
                <span className="block font-outfit text-[9px] font-black uppercase tracking-widest text-slate-500">
                  Quick Commands
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {COMMANDS.map(({ command, icon: Icon, label, color }) => (
                    <button
                      key={command}
                      onClick={() => handleCommand(command)}
                      className="flex items-center justify-center gap-2 rounded-lg border bg-slate-950/30 py-2 font-outfit text-[11px] font-bold uppercase tracking-wider transition-all hover:bg-slate-950/70 hover:text-white"
                      style={{ borderColor: `${color}44`, color }}
                    >
                      <Icon size={12} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="py-10 text-center font-outfit text-xs font-semibold italic text-slate-500">
              Select an agent from the room.
            </p>
          )}
        </div>
      </div>
    </div>
    <HelpButton onClick={() => setShowGuide(true)} />
    {showGuide && <CommandAssistant onClose={() => setShowGuide(false)} />}
    </>
  );
}
