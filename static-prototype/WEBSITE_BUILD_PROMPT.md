# Prompt สำหรับสร้างเว็บไซต์: Business Playground AI Agents Command Center

ใช้ prompt นี้เพื่อสร้างเว็บไซต์ทั้งหมดจากคอนเซปต์ปัจจุบัน

## Main Prompt

สร้างเว็บไซต์แบบ single-page web app ชื่อ **Business Playground: AI Agents Command Center**

เว็บนี้เป็นศูนย์บัญชาการธุรกิจแนวโลกอนาคตสำหรับควบคุมทีม AI Agents หลายบทบาท เช่น Strategy, Marketing, Sales, Finance และ Operations หน้าแรกต้องเป็น dashboard ที่ใช้งานได้ทันที ไม่ใช่ landing page หรือหน้าโฆษณา

สไตล์ภาพต้องเป็น **futuristic command center** โทน dark navy / black พร้อมแสง cyan, amber, magenta และ lime ให้ความรู้สึกเท่ ล้ำสมัย สนุกแบบ sci-fi game avatar แต่ยังอ่านง่ายและดูเหมาะกับธุรกิจ

ใช้ภาษา **ไทย + อังกฤษ** ผสมกัน เช่น Business Playground, AI Agents Command Center, Mission Control, Agent Roster, Business Pulse, Task Pipeline

## Visual Direction

- พื้นหลัง dark futuristic control room พร้อม grid, glow, holographic panels หรือ orbital data map
- UI เป็น dashboard จริงจัง อ่านง่าย ไม่รก
- ใช้ card radius ไม่เกิน 8px
- หลีกเลี่ยง landing hero แบบการตลาด
- ห้ามใช้ UI ที่ดูเป็น template ธรรมดา
- ต้องมีภาพทีม AI Agents เป็น visual หลัก
- คาแรกเตอร์ควรเป็น sci-fi chibi / toy-like แต่ premium และคมกว่าเกมมือถือทั่วไป
- อารมณ์โดยรวม: command center, playful intelligence, business future, agent squad

## Required Asset

ใช้ภาพทีม AI Agents นี้เป็น artwork หลักในหน้า:

```text
assets/agents/agent-lineup.png
```

ถ้า environment ไม่มีไฟล์นี้ ให้สร้างภาพใหม่จาก prompt:

```text
Create a polished lineup of five original AI business agent characters for a futuristic Business Playground command center. The characters should feel like collectible sci-fi game avatars, energetic and toy-like, but more premium and sharp than a mobile game screenshot. Five distinct agents: Strategy commander with orange scarf and visor, Marketing energy blaster with magenta hair and headphones, Sales rocket scout, Finance shield analyst with blue glass tablet, Operations pilot with compact utility armor. Dark futuristic command center background, holographic panels, cyan amber magenta lime lighting, no text, no logo, no watermark.
```

## Page Structure

สร้างหน้าเดียวที่มีส่วนต่อไปนี้

### 1. Top Command Header

มี:

- Brand: Business Playground
- Main title: AI Agents Command Center
- ปุ่ม Sync icon
- ปุ่ม Simulate Update

### 2. Active Mission Panel

แสดง mission หลักของธุรกิจ พร้อม visual แบบ orbital command map

มี mission tabs:

- Growth
- Launch
- Finance
- Ops

เมื่อเลือก mission ให้เปลี่ยน:

- mission title
- mission description
- KPI metrics
- เพิ่ม event ใหม่ใน live feed

ข้อมูล mission:

```js
growth: {
  title: "Growth Orbit",
  copy: "ปล่อยทีม Strategy, Marketing, Sales และ Ops เพื่อเร่ง lead velocity พร้อมจับสัญญาณตลาดแบบ real-time"
}

launch: {
  title: "Product Launch",
  copy: "จัดแถว agents สำหรับเปิดตัวสินค้าใหม่ ตั้งแต่ positioning, creative, sales script ไปจนถึง launch checklist"
}

finance: {
  title: "Finance Radar",
  copy: "ให้ Finance และ Strategy agents อ่าน burn rate, margin, pricing และ cash runway เพื่อแนะนำจุดปรับธุรกิจ"
}

ops: {
  title: "Ops Autopilot",
  copy: "ส่ง Operations agent ไล่ bottleneck งานซ้ำ ตรวจ SLA และจัดลำดับ task ที่กระทบลูกค้ามากที่สุดก่อน"
}
```

### 3. Agent Squad Card

ใช้ภาพ `assets/agents/agent-lineup.png`

หัวข้อ:

```text
Agent Squad
Nova Command Unit
```

คำอธิบาย:

```text
ทีม AI Agents สำหรับจัดลำดับภารกิจ วิเคราะห์โอกาส และสั่ง deploy งานธุรกิจหลายสายจากศูนย์บัญชาการเดียว
```

แสดง stats:

- 98% Signal
- 12 Tasks
- 5 Agents

### 4. Agent Roster

แสดงรายชื่อ agents เป็น cards:

```js
[
  {
    name: "Nova Strategy",
    role: "ตลาด / Positioning",
    status: "active"
  },
  {
    name: "Pixel Marketing",
    role: "Ads / Content / Creative",
    status: "scanning"
  },
  {
    name: "Rocket Sales",
    role: "Lead / Script / CRM",
    status: "active"
  },
  {
    name: "Ledger Finance",
    role: "Margin / Pricing / Cash",
    status: "standby"
  },
  {
    name: "Ops Pilot",
    role: "Workflow / SLA / Automation",
    status: "active"
  }
]
```

ต้องมี filter:

- All agents
- Active
- Scanning
- Standby

แต่ละ agent ต้องมีปุ่ม:

- Pause ถ้า agent active
- Deploy ถ้า agent ไม่ active

เมื่อกดปุ่ม ให้เปลี่ยนสถานะ mock และเพิ่ม log ใน live feed

### 5. Business Pulse

แสดง KPI cards ตาม mission ที่เลือก

Growth:

- Lead Velocity: +38%
- Conversion Signal: 8.6/10
- Market Heat: High

Launch:

- Launch Readiness: 84%
- Creative Output: 27
- Audience Fit: 9.1/10

Finance:

- Runway: 14 mo
- Margin Signal: +12%
- Risk Index: Low

Ops:

- SLA Health: 96%
- Queue Load: 42%
- Automation Gain: +24%

แต่ละ KPI ต้องมี progress bar หรือ signal bar

### 6. Task Pipeline

แสดง task cards พร้อม progress:

```js
[
  {
    title: "Map high-intent customer clusters",
    owner: "Nova Strategy",
    progress: 76,
    detail: "แยกกลุ่มลูกค้าที่มีโอกาสซื้อสูง และส่ง brief ให้ Marketing agent"
  },
  {
    title: "Generate offer angles",
    owner: "Pixel Marketing",
    progress: 58,
    detail: "สร้าง campaign hooks สำหรับ social ads และ landing offer"
  },
  {
    title: "Score sales objections",
    owner: "Rocket Sales",
    progress: 91,
    detail: "จัดลำดับข้อโต้แย้งลูกค้าเพื่อทำ reply script แบบเร็ว"
  },
  {
    title: "Find workflow bottlenecks",
    owner: "Ops Pilot",
    progress: 63,
    detail: "ตรวจ task queue ที่ค้างนานและเสนอ automation จุดแรก"
  }
]
```

### 7. Live Event Feed

แสดง command logs เช่น:

- Nova Strategy detected 3 new market angles from audience signal.
- Pixel Marketing prepared 12 ad hooks for Growth Orbit.
- Rocket Sales boosted lead priority score by 18%.
- Ops Pilot flagged one workflow delay before SLA impact.

เมื่อกด Simulate Update ให้เพิ่ม event ใหม่แบบสุ่ม

ตัวอย่าง event:

- Command Center found a new revenue pocket in mid-market customers.
- Agent swarm completed a scan across campaign, sales, finance, and ops.
- Business pulse refreshed: Growth Orbit confidence increased.
- New automation candidate detected in repeat customer follow-up.

## Interaction Requirements

ต้องทำ interaction เหล่านี้ให้ใช้งานได้จริงใน frontend:

- เลือก mission แล้ว update title, description, KPI และ feed
- filter agents ตาม status
- deploy/pause agent แล้วเปลี่ยนสถานะ
- simulate update แล้วเพิ่ม live feed event
- responsive layout สำหรับ desktop, tablet และ mobile

ไม่ต้องมี backend, login, database หรือ API จริงในเวอร์ชันแรก

## Technical Requirements

เลือกได้หนึ่งแนวทาง:

### Static Version

สร้างด้วย:

- `index.html`
- `styles.css`
- `app.js`

เหมาะสำหรับเปิดไฟล์ได้ทันทีโดยไม่ต้อง install dependency

### React Version

สร้างด้วย:

- Vite
- React
- CSS modules หรือ plain CSS
- lucide-react สำหรับ icons ถ้ามี dependency พร้อม

ไม่ว่าจะเลือกแนวทางไหน ต้องแยก mock data ให้อ่านง่ายและต่อ API ภายหลังได้

## Responsive Behavior

Desktop:

- header เต็มความกว้าง
- mission panel และ agent squad card อยู่แถวบน
- agent roster, metrics, task pipeline, feed จัดเป็น dashboard grid

Mobile:

- ทุก section เรียงแนวตั้ง
- ปุ่มและ select กว้างเต็ม container
- รูป agent ไม่ล้นจอ
- ข้อความไม่ทับกัน

## Acceptance Criteria

งานถือว่าเสร็จเมื่อ:

- หน้าเว็บเปิดแล้วเห็น dashboard ทันที
- ภาพทีม AI Agents แสดงถูกต้อง
- mission tabs ใช้งานได้
- filter agents ใช้งานได้
- deploy/pause เปลี่ยนสถานะได้
- simulate update เพิ่ม log ได้
- layout ไม่พังบน desktop และ mobile
- ไม่มี console error สำคัญ
- ไม่มีข้อความ placeholder เช่น lorem ipsum
- ไม่มี external branding หรือ copy จากเกม/แอปอื่น

