# Business Playground AI Agents Command Center

## ภาพรวมโปรเจกต์

โปรเจกต์นี้เป็นเว็บต้นแบบสำหรับ **Business Playground / AI Agents Command Center** แนวศูนย์บัญชาการธุรกิจโลกอนาคต ใช้เป็น playground สำหรับจำลองทีม AI Agents ที่ช่วยดูแล Strategy, Marketing, Sales, Finance และ Operations

ทิศทางหลักคือ dashboard ที่เปิดมาแล้วใช้งานได้ทันที ไม่ใช่ landing page ขายของ ตัวเว็บควรให้ความรู้สึกเหมือน command room สำหรับเจ้าของธุรกิจหรือทีมที่อยากควบคุม agents หลายตัวจากจุดเดียว

## สไตล์ภาพและอารมณ์

- แนว futuristic command center
- พื้นหลัง dark navy / black พร้อมแสง cyan, amber, magenta, lime
- คาแรกเตอร์ agent เป็น sci-fi chibi / toy-like แต่ยกระดับให้ดูเท่ คม และเหมาะกับธุรกิจ
- ได้แรงบันดาลใจจากภาพเกมมือถือสีสดที่ผู้ใช้ส่งมา แต่ไม่ลอกตัวละครหรือ UI เดิม
- ภาพรวมควรดูสนุก มีพลัง แต่ยังอ่านง่ายและใช้งานได้จริง

## โครงเว็บปัจจุบัน

ไฟล์หลักในโปรเจกต์:

- `index.html` - โครงหน้าเว็บ
- `styles.css` - visual design, responsive layout, CSS character illustration
- `app.js` - mock data และ interaction ของ dashboard
- `assets/agents/agent-lineup.png` - ภาพ preview ทีม AI Agents ที่ผูกเข้าในหน้าเว็บแล้ว

เปิดดูเว็บได้โดยตรงจาก:

```text
C:/Users/Mhaiz/Documents/Codex/2026-06-09/bussiness-playground-playground-ai-agents/index.html
```

เว็บเป็น static HTML/CSS/JS ไม่ต้องติดตั้ง dependency และยังไม่มี backend

## โมดูลในหน้าเว็บ

### Mission Control

ส่วนเลือกภารกิจหลักของธุรกิจ เช่น:

- Growth
- Launch
- Finance
- Ops

เมื่อเลือก mission ข้อความและ KPI signals จะเปลี่ยนตามภารกิจนั้น

### Lead Agent

มีตัวละครนำชื่อ **Nova Commander** เป็นหัวหน้าทีม AI Agents ใช้เป็นคาแรกเตอร์หลักของ command center

ตอนนี้ใช้ภาพทีม AI Agents จริงจากไฟล์ `assets/agents/agent-lineup.png` ใน card นี้แล้ว

### Agent Roster

รายชื่อทีม AI Agents:

- Nova Strategy - ตลาด / Positioning
- Pixel Marketing - Ads / Content / Creative
- Rocket Sales - Lead / Script / CRM
- Ledger Finance - Margin / Pricing / Cash
- Ops Pilot - Workflow / SLA / Automation

มี filter ตามสถานะ:

- All agents
- Active
- Scanning
- Standby

มีปุ่ม Deploy / Pause สำหรับเปลี่ยนสถานะ mock ของ agent

### Business Pulse

แสดง KPI signals จำลอง เช่น:

- Lead Velocity
- Conversion Signal
- Market Heat
- Launch Readiness
- Runway
- SLA Health

### Task Pipeline

แสดงภารกิจที่ agents กำลังทำ พร้อม progress bar และรายละเอียดสั้นๆ

### Live Event Feed

แสดง command log แบบ real-time feel เมื่อผู้ใช้เปลี่ยน mission, deploy/pause agent หรือกด simulate update

## Interaction ที่มีแล้ว

- เลือก mission แล้ว dashboard เปลี่ยนข้อมูล
- filter agents ตามสถานะ
- deploy/pause agent เพื่อเปลี่ยนสถานะในหน้า
- simulate update เพื่อเพิ่ม event ใหม่เข้า live feed
- responsive layout สำหรับ desktop, tablet และ mobile

## ภาพตัวละคร AI Agents ที่สร้างไว้

มีการ generate preview concept art สำหรับทีม AI Agents 5 ตัว:

- Strategy Commander
- Marketing Energy Blaster
- Sales Rocket Scout
- Finance Shield Analyst
- Operations Pilot

ไฟล์ภาพ preview ต้นฉบับอยู่ที่:

```text
C:/Users/Mhaiz/.codex/generated_images/019ea90a-be8d-7f60-8b50-61acfccf99aa/ig_0b89fa81682bc34a016a274dbde4c88191a3811b4f7038dc43.png
```

ภาพนี้ถูก copy เข้าโปรเจกต์เว็บแล้ว โดยยังเก็บไฟล์ต้นฉบับไว้ที่ `.codex` ตามเดิม

สำเนาที่ใช้งานในเว็บถูก copy เข้า workspace แล้วที่:

```text
C:/Users/Mhaiz/Documents/Codex/2026-06-09/bussiness-playground-playground-ai-agents/assets/agents/agent-lineup.png
```

## แนวทางพัฒนาต่อ

1. เลือกทิศทางตัวละครจากภาพ preview ว่าชอบหรืออยากปรับอะไร
2. ทำ asset จริงสำหรับเว็บ เช่น hero banner หรือ avatar แยกแต่ละ agent
3. copy asset เข้าโฟลเดอร์โปรเจกต์ เช่น `assets/agents/`
4. ปรับ `index.html` และ `styles.css` ให้ใช้ภาพ agent จริงแทน CSS illustration บางส่วน
5. เพิ่มหน้า detail ของแต่ละ agent เช่น skill, mission history, recommended action
6. ถ้าต้องการใช้งานจริง ค่อยเพิ่ม backend หรือ API integration ภายหลัง

## ข้อจำกัดปัจจุบัน

- ยังเป็น mock dashboard ไม่มี AI/API จริง
- ยังไม่มีระบบ login หรือ database
- ยังไม่ได้บันทึก state ถาวร
- ภาพ agent preview ถูกผูกเข้าในหน้าเว็บแล้ว แต่ยังเป็นภาพ lineup รวม ยังไม่ได้ crop แยกเป็น avatar ราย agent
- ไม่ได้ตรวจ visual ผ่าน browser automation เพราะ session นี้ไม่มี browser tool ให้เรียก และ `node.exe` ถูก Windows ปฏิเสธสิทธิ์ตอนตรวจ syntax
