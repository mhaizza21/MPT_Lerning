const missions = {
  growth: {
    title: "Growth Orbit",
    copy: "ปล่อยทีม Strategy, Marketing, Sales และ Ops เพื่อเร่ง lead velocity พร้อมจับสัญญาณตลาดแบบ real-time",
    metrics: [
      ["Lead Velocity", "+38%", 78],
      ["Conversion Signal", "8.6/10", 86],
      ["Market Heat", "High", 72],
    ],
  },
  launch: {
    title: "Product Launch",
    copy: "จัดแถว agents สำหรับเปิดตัวสินค้าใหม่ ตั้งแต่ positioning, creative, sales script ไปจนถึง launch checklist",
    metrics: [
      ["Launch Readiness", "84%", 84],
      ["Creative Output", "27", 67],
      ["Audience Fit", "9.1/10", 91],
    ],
  },
  finance: {
    title: "Finance Radar",
    copy: "ให้ Finance และ Strategy agents อ่าน burn rate, margin, pricing และ cash runway เพื่อแนะนำจุดปรับธุรกิจ",
    metrics: [
      ["Runway", "14 mo", 70],
      ["Margin Signal", "+12%", 62],
      ["Risk Index", "Low", 31],
    ],
  },
  ops: {
    title: "Ops Autopilot",
    copy: "ส่ง Operations agent ไล่ bottleneck งานซ้ำ ตรวจ SLA และจัดลำดับ task ที่กระทบลูกค้ามากที่สุดก่อน",
    metrics: [
      ["SLA Health", "96%", 96],
      ["Queue Load", "42%", 42],
      ["Automation Gain", "+24%", 74],
    ],
  },
};

let agents = [
  {
    id: 1,
    name: "Nova Strategy",
    role: "ตลาด / Positioning",
    status: "active",
    avatar: "assets/agents/agent-1-strategy.png",
    color: "linear-gradient(135deg, #00f0ff, #39ff14)",
  },
  {
    id: 2,
    name: "Pixel Marketing",
    role: "Ads / Content / Creative",
    status: "scanning",
    avatar: "assets/agents/agent-2-marketing.png",
    color: "linear-gradient(135deg, #ff00a0, #ffbd2e)",
  },
  {
    id: 3,
    name: "Rocket Sales",
    role: "Lead / Script / CRM",
    status: "active",
    avatar: "assets/agents/agent-3-sales.png",
    color: "linear-gradient(135deg, #ff6a00, #ff00a0)",
  },
  {
    id: 4,
    name: "Ledger Finance",
    role: "Margin / Pricing / Cash",
    status: "standby",
    avatar: "assets/agents/agent-4-finance.png",
    color: "linear-gradient(135deg, #3882ff, #00f0ff)",
  },
  {
    id: 5,
    name: "Ops Pilot",
    role: "Workflow / SLA / Automation",
    status: "active",
    avatar: "assets/agents/agent-5-ops.png",
    color: "linear-gradient(135deg, #39ff14, #ffbd2e)",
  },
];

const tasks = [
  {
    title: "Map high-intent customer clusters",
    owner: "Nova Strategy",
    progress: 76,
    detail: "แยกกลุ่มลูกค้าที่มีโอกาสซื้อสูง และส่ง brief ให้ Marketing agent",
  },
  {
    title: "Generate offer angles",
    owner: "Pixel Marketing",
    progress: 58,
    detail: "สร้าง campaign hooks สำหรับ social ads และ landing offer",
  },
  {
    title: "Score sales objections",
    owner: "Rocket Sales",
    progress: 91,
    detail: "จัดลำดับข้อโต้แย้งลูกค้าเพื่อทำ reply script แบบเร็ว",
  },
  {
    title: "Find workflow bottlenecks",
    owner: "Ops Pilot",
    progress: 63,
    detail: "ตรวจ task queue ที่ค้างนานและเสนอ automation จุดแรก",
  },
];

let feed = [
  "Nova Strategy detected 3 new market angles from audience signal.",
  "Pixel Marketing prepared 12 ad hooks for Growth Orbit.",
  "Rocket Sales boosted lead priority score by 18%.",
  "Ops Pilot flagged one workflow delay before SLA impact.",
];

const missionTitle = document.querySelector("#missionTitle");
const missionCopy = document.querySelector("#missionCopy");
const missionTabs = document.querySelector("#missionTabs");
const agentList = document.querySelector("#agentList");
const agentFilter = document.querySelector("#agentFilter");
const metricList = document.querySelector("#metricList");
const taskList = document.querySelector("#taskList");
const feedList = document.querySelector("#feedList");
const simulateBtn = document.querySelector("#simulateBtn");
const syncBtn = document.querySelector("#syncBtn");
const orbitStage = document.querySelector("#orbitStage");

let activeMission = "growth";

function renderMission() {
  const mission = missions[activeMission];
  missionTitle.textContent = mission.title;
  missionCopy.textContent = mission.copy;

  document.querySelectorAll(".mission-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mission === activeMission);
  });

  metricList.innerHTML = mission.metrics
    .map(
      ([label, value, percent]) => `
        <div class="metric-card">
          <div class="metric-top">
            <h3>${label}</h3>
            <span class="metric-value">${value}</span>
          </div>
          <div class="bar"><span style="width:${percent}%"></span></div>
        </div>
      `,
    )
    .join("");
}

function updateOrbitStage() {
  agents.forEach((agent) => {
    const node = document.querySelector(`.agent-node[data-agent-id="${agent.id}"]`);
    if (node) {
      // Synchronize classes
      node.classList.remove("active", "scanning", "standby");
      node.classList.add(agent.status);
    }
  });
}

function renderAgents() {
  const filter = agentFilter.value;
  const visible = agents.filter((agent) => filter === "all" || agent.status === filter);

  agentList.innerHTML = visible
    .map(
      (agent) => `
        <div class="agent-card">
          <div class="roster-avatar-container">
            <img class="roster-avatar ${agent.status}" src="${agent.avatar}" alt="${agent.name}">
          </div>
          <div class="agent-info">
            <h3>${agent.name}</h3>
            <p>${agent.role}</p>
            <span class="status ${agent.status}">${agent.status}</span>
          </div>
          <button class="agent-control ${agent.status === "active" ? "active-btn" : ""}" data-agent="${agent.id}">
            ${agent.status === "active" ? "Pause" : "Deploy"}
          </button>
        </div>
      `,
    )
    .join("");

  updateOrbitStage();
}

function renderTasks() {
  taskList.innerHTML = tasks
    .map(
      (task) => `
        <div class="task-card">
          <div class="task-top">
            <h3>${task.title}</h3>
            <span class="task-progress">${task.progress}%</span>
          </div>
          <p>${task.owner} · ${task.detail}</p>
          <div class="bar"><span style="width:${task.progress}%"></span></div>
        </div>
      `,
    )
    .join("");
}

function renderFeed() {
  feedList.innerHTML = feed
    .slice(0, 8)
    .map(
      (item, index) => `
        <div class="feed-item">
          <time>${String(index + 1).padStart(2, "0")} / LIVE</time>
          <p>${item}</p>
        </div>
      `,
    )
    .join("");
}

// Click mission tab handler
missionTabs.addEventListener("click", (event) => {
  const tab = event.target.closest(".mission-tab");
  if (!tab) return;
  activeMission = tab.dataset.mission;
  feed.unshift(`Mission switched to ${missions[activeMission].title}. Swarm recalibrating telemetry.`);
  renderMission();
  renderFeed();
});

// Dropdown filter agent roster handler
agentFilter.addEventListener("change", renderAgents);

// Toggle agent status handler from list button
agentList.addEventListener("click", (event) => {
  const button = event.target.closest(".agent-control");
  if (!button) return;

  const agentId = Number(button.dataset.agent);
  const agent = agents.find((item) => item.id === agentId);
  if (!agent) return;

  agent.status = agent.status === "active" ? "standby" : "active";
  feed.unshift(`${agent.name} telemetry state updated to ${agent.status.toUpperCase()}.`);
  renderAgents();
  renderFeed();
});

// Click handler for Orbit Map Nodes to toggle status
if (orbitStage) {
  orbitStage.addEventListener("click", (event) => {
    const node = event.target.closest(".agent-node");
    if (!node) return;

    const agentId = Number(node.dataset.agentId);
    const agent = agents.find((item) => item.id === agentId);
    if (!agent) return;

    // Cycle state: active -> scanning -> standby -> active
    const nextStates = { active: "scanning", scanning: "standby", standby: "active" };
    agent.status = nextStates[agent.status] || "active";
    
    feed.unshift(`${agent.name} direct orbital trigger. Swarm state: ${agent.status.toUpperCase()}.`);
    renderAgents();
    renderFeed();
  });
}

// Simulate event feed additions
simulateBtn.addEventListener("click", () => {
  const updates = [
    "Command Center found a new revenue pocket in mid-market customers.",
    "Agent swarm completed a scan across campaign, sales, finance, and ops.",
    "Business pulse refreshed: Growth Orbit confidence increased.",
    "New automation candidate detected in repeat customer follow-up.",
    "Pixel Marketing generated high-engaging ad copy sequence. Conversion +4.2%.",
    "Ledger Finance verified pricing elasticity limits. Margin optimization primed.",
    "Ops Pilot resolved a task SLA bottleneck in lead nurturing pipeline.",
    "Nova Strategy updated market positioning vectors for Launch Orbit.",
  ];
  feed.unshift(updates[Math.floor(Math.random() * updates.length)]);
  renderFeed();
});

// Sync button interaction handler
if (syncBtn) {
  syncBtn.addEventListener("click", () => {
    syncBtn.classList.add("spinning");
    feed.unshift("Syncing command center with autonomous neural swarm...");
    renderFeed();

    setTimeout(() => {
      syncBtn.classList.remove("spinning");
      feed.unshift("Sync complete. 5 AI Agents telemetry synchronized. Swarm latency: 8ms.");
      renderFeed();
    }, 1200);
  });
}

// Initial initialization render
renderMission();
renderAgents();
renderTasks();
renderFeed();
