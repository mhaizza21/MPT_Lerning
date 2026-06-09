import { Agent, Room, LogEntry } from "../types";

export const initialAgents: Agent[] = [
  {
    id: 1,
    name: "Nova Strategy",
    role: "ตลาด / Positioning",
    status: "working",
    currentTask: "Analyzing competitor market positioning...",
    priority: "high",
    avatar: "/assets/agents/agent-1-strategy.png",
    assignedRoom: "ceo",
    position: { x: 22, y: 35 },
    targetLocation: "desk",
    bubbleText: "Competitor position mapping...",
  },
  {
    id: 2,
    name: "Pixel Marketing",
    role: "Ads / Content / Creative",
    status: "working",
    currentTask: "Generating campaign hooks and copy...",
    priority: "medium",
    avatar: "/assets/agents/agent-2-marketing.png",
    assignedRoom: "marketing",
    position: { x: 22, y: 35 },
    targetLocation: "desk",
    bubbleText: "Writing campaign copy...",
  },
  {
    id: 3,
    name: "Rocket Sales",
    role: "Lead / Script / CRM",
    status: "working",
    currentTask: "Refining objection response templates...",
    priority: "high",
    avatar: "/assets/agents/agent-3-sales.png",
    assignedRoom: "marketing",
    position: { x: 80, y: 72 },
    targetLocation: "coffee",
    bubbleText: "Sipping matcha, scoring objections...",
  },
  {
    id: 4,
    name: "Ledger Finance",
    role: "Margin / Pricing / Cash",
    status: "idle",
    currentTask: "Monitoring margin elasticity metrics...",
    priority: "high",
    avatar: "/assets/agents/agent-4-finance.png",
    assignedRoom: "ceo",
    position: { x: 80, y: 72 },
    targetLocation: "coffee",
    bubbleText: "Reviewing runway indicators...",
  },
  {
    id: 5,
    name: "Ops Pilot",
    role: "Workflow / SLA / Automation",
    status: "working",
    currentTask: "Scanning task dispatch delays...",
    priority: "critical",
    avatar: "/assets/agents/agent-5-ops.png",
    assignedRoom: "ceo",
    position: { x: 50, y: 18 },
    targetLocation: "server",
    bubbleText: "Checking SLA queues on server...",
  },
];

export const initialRooms: Room[] = [
  {
    id: "ceo",
    name: "CEO Command Room",
    description: "ห้องบัญชาการหลักสำหรับผู้บริหาร เพื่อวิเคราะห์ทิศทางธุรกิจ งบประมาณ และความคุ้มค่าของการปฏิบัติการทั้งหมดแบบ Real-time",
    assignedAgentIds: [1, 4, 5],
    landmarks: {
      desk: { name: "Strategy Terminal", x: 22, y: 35 },
      coffee: { name: "Finance Coffee Pod", x: 80, y: 72 },
      server: { name: "Operations Mainframe", x: 50, y: 18 },
      core: { name: "AI Swarm Core", x: 50, y: 50 },
      meeting: { name: "Executive Sofa Lounge", x: 22, y: 72 },
    }
  },
  {
    id: "marketing",
    name: "Marketing Room",
    description: "ห้องทดลองแคมเปญการตลาดดิจิทัลและสคริปต์ปิดการขาย สำหรับเร่งดึงดูดผู้ใช้งานใหม่และแปลงทราฟฟิกเป็นยอดขาย",
    assignedAgentIds: [2, 3],
    landmarks: {
      desk: { name: "Creative Terminal", x: 22, y: 35 },
      coffee: { name: "Rocket Lounge", x: 80, y: 72 },
      server: { name: "Pixel Ad Server", x: 50, y: 18 },
      core: { name: "Growth Core", x: 50, y: 50 },
      meeting: { name: "Holographic Table", x: 22, y: 72 },
    }
  }
];

export const initialLogs: LogEntry[] = [
  { id: "1", timestamp: "07:25:01", text: "CEO Command Room simulator online.", type: "success" },
  { id: "2", timestamp: "07:25:12", text: "Nova Strategy loaded positioning metrics.", type: "info" },
  { id: "3", timestamp: "07:25:30", text: "Ledger Finance flag: cash runway exceeds 14 months.", type: "success" },
  { id: "4", timestamp: "07:25:44", text: "Ops Pilot started telemetry ping to mainframes.", type: "info" },
  { id: "5", timestamp: "07:26:00", text: "Marketing Room simulator initialized.", type: "success" },
];
