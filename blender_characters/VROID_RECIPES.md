# สูตรสร้างตัวละคร VRoid Studio — Nova Command Unit

คู่มือนี้บอกวิธีสร้างตัวละคร AI agent ทั้ง 5 ตัวใน **VRoid Studio** ให้ใกล้กับภาพตัวอย่าง แล้ว export เป็น `.vrm` เพื่อนำไปจัดแถวและ render ใน Blender ด้วย script ที่เตรียมไว้

---

## ELI10 — VRoid Studio คืออะไร

ให้นึกถึงหน้าจอ **สร้างตัวละครก่อนเข้าเกม** ที่เราเลือกทรงผม หน้า สีตา เสื้อผ้า แล้วกดเสร็จเป็นตัวละครได้เลย **VRoid Studio คือโปรแกรมแบบนั้น แต่เป็นแอปฟรีสำหรับสร้างตัวละคร anime 3D**

> **เปรียบเทียบง่ายๆ:** ถ้าปั้นตัวละครใน Blender จากศูนย์ เหมือนเอาดินก้อนหนึ่งมาปั้นเป็นรูปคน ต้องใช้ฝีมือและเวลามาก แต่ VRoid เหมือนชุดแต่งตัวฟิกเกอร์ คุณเลือกหัว ผม หน้า เสื้อผ้า แล้วเปลี่ยนสีได้เร็วกว่าเยอะ และหน้าตาออกมาเป็น anime ตั้งแต่ต้น

งานจะแบ่งกันแบบนี้:

| ขั้นตอน | ใครทำ | เครื่องมือ |
|---|---|---|
| สร้างและแต่งตัวละคร 5 ตัว | คุณกดในโปรแกรม | VRoid Studio |
| Export แต่ละตัวเป็นไฟล์ `.vrm` | คุณ | VRoid Studio |
| จัดแถว ใส่แสง ใส่สี glow แล้ว render | script | Blender |

คุณทำส่วนแต่งตัวละคร ส่วน script ทำงานซ้ำๆ ที่น่าเบื่อให้

---

## ก่อนเริ่ม

1. ติดตั้งและเปิด `VRoidStudio-v2.13.0-win.exe`
2. ใช้โฟลเดอร์นี้เป็นที่เก็บไฟล์ export:
   ```
   blender_characters/vrm/
   ```
   path เต็ม:
   ```
   c:\Users\Mhaiz\Documents\Codex\2026-06-09\bussiness-playground-playground-ai-agents\blender_characters\vrm\
   ```
3. ต้อง export ไฟล์ทั้ง 5 ตัวด้วยชื่อ **ตรงตามนี้เป๊ะ**:
   ```
   nova_strategy.vrm
   pixel_marketing.vrm
   rocket_sales.vrm
   ledger_finance.vrm
   ops_pilot.vrm
   ```
   > ชื่อไฟล์สำคัญมาก เพราะ Blender script ใช้ชื่อนี้จับคู่ตัวละครกับสีของ agent

---

## ตั้งค่าพื้นฐานสำหรับทุกตัว

ตัวละคร VRoid ปกติจะสูงและสมส่วนแบบ anime ทั่วไป ถ้าอยากให้ใกล้ภาพตัวอย่างแนว chibi/toy ให้ตั้งค่าคล้ายกันทุกตัว:

1. กด **New Model** แล้วเลือก body type ที่ชอบ ใช้ฐานชายหรือหญิงก็ได้
2. ไปที่แท็บ **Body**:
   - **Head / Size:** เพิ่มประมาณ **1.4–1.6 เท่า** เพื่อให้หัวใหญ่แบบ chibi
   - **Body / Height:** ลดความสูงลงเล็กน้อย ให้ตัวดูสั้นและแน่นขึ้น
3. ไปที่แท็บ **Face → Eyes**:
   - **Eye Size / Pupil Size:** เพิ่มประมาณ **1.3–1.5 เท่า** ให้ตาโตแบบการ์ตูน
4. ปาก จมูก และรายละเอียดอื่นๆ ใช้ค่า default ได้ก่อน

แค่ 3 อย่างนี้จะทำให้ได้ความรู้สึก chibi ไปเยอะแล้ว สูตรแต่ละตัวด้านล่างจะเพิ่มบุคลิกเฉพาะของ agent

> **ทิปสำหรับลุค sci-fi:** ชุดฟรีใน VRoid อาจเป็นชุด casual หรือ school มากกว่า cyberpunk ให้เลือกชุดที่ดูเหมือน jacket/coat/techwear ที่สุด ตั้งสีพื้นเป็น navy/ดำ แล้วให้ Blender script ใส่ neon accent เพิ่มทีหลัง จุดสำคัญคือโทนมืด + เส้นสีเรืองแสง

---

## สูตร 1 — Nova Strategy (Commander สี Amber)

สีประจำตัว: `#f59e0b`

| แท็บ | ตั้งค่า |
|---|---|
| **Hair** | ผมสั้นทรง **spiky / ชี้ๆ** สีดำเทาเข้ม `#1a1a22` |
| **Face** | คิ้วจริงจัง มั่นใจ สีตา amber `#f59e0b` |
| **Outfit** | ชุดแนว jacket/coat สีพื้น dark navy `#0a1021` |
| **Accessories** | ถ้ามี ให้ใส่ **visor / glasses / headband** พาดบริเวณตา |
| **Extra** | ถ้ามี scarf ให้ใส่และตั้งสี amber `#f59e0b` |

**บุคลิก:** หัวหน้าทีม ท่าทางนิ่ง มั่นใจ ดูสั่งการได้

**Export เป็น:** `nova_strategy.vrm`

---

## สูตร 2 — Pixel Marketing (Creative สี Magenta)

สีประจำตัว: `#ec4899`

| แท็บ | ตั้งค่า |
|---|---|
| **Hair** | ผมยาว **ponytail / twin-tails** สี magenta/pink `#ec4899` |
| **Face** | หน้าสดใส ตาโต สีตา pink `#ec4899` |
| **Outfit** | ชุดแนว hoodie/streetwear สีพื้น dark navy `#0a1021` พร้อม trim สีชมพู |
| **Accessories** | ใส่ **headphones** เป็น signature prop |
| **Extra** | เพิ่ม choker หรือ wristbands ได้ถ้ามี |

**บุคลิก:** สาย creative พลังเยอะ สีสด ดูสนุกและ active

**Export เป็น:** `pixel_marketing.vrm`

---

## สูตร 3 — Rocket Sales (Scout สี Orange)

สีประจำตัว: `#fb923c`

| แท็บ | ตั้งค่า |
|---|---|
| **Hair** | ผมกลางๆ ทรง **messy / swept** สีน้ำตาล warm brown `#6b4423` |
| **Face** | สีหน้ามั่นใจ ยิ้มนิดๆ สีตา orange `#fb923c` |
| **Outfit** | ชุดแนว scout jacket / bomber สีพื้น dark navy `#0a1021` มี accent ส้ม |
| **Accessories** | ถ้ามี ให้ใส่ headset เล็กๆ หรือ collar piece |
| **Extra** | ถ้ามี belt/strap ให้ตั้งสี orange `#fb923c` |

**บุคลิก:** นักขายที่เคลื่อนที่เร็ว มั่นใจ พร้อมลุย

**Export เป็น:** `rocket_sales.vrm`

---

## สูตร 4 — Ledger Finance (Analyst สี Sky Blue)

สีประจำตัว: `#38bdf8`

| แท็บ | ตั้งค่า |
|---|---|
| **Hair** | ผมเรียบร้อยทรง **side-parted / neat** สีเงินหรือขาว `#dfe7ef` |
| **Face** | หน้านิ่ง สุขุม สีตา sky blue `#38bdf8` |
| **Outfit** | ชุดแนว coat/blazer ที่ดู smart สีพื้น dark navy `#0a1021` |
| **Accessories** | ใส่ **glasses** เป็น signature prop |
| **Extra** | tie/collar accent ใช้สี sky blue `#38bdf8` |

**บุคลิก:** นักวิเคราะห์การเงิน สุขุม แม่นยำ ดูฉลาด

**Export เป็น:** `ledger_finance.vrm`

---

## สูตร 5 — Ops Pilot (Utility สี Lime Green)

สีประจำตัว: `#a3e635`

| แท็บ | ตั้งค่า |
|---|---|
| **Hair** | ผมสั้นใช้งานจริง ทรง **cropped / practical** สีน้ำตาลเข้ม `#3a2e22` |
| **Face** | หน้าตื่นตัว พร้อมทำงาน สีตา lime green `#a3e635` |
| **Outfit** | ชุดแนว utility jumpsuit / techwear สีพื้น dark navy `#0a1021` มี detail เขียว |
| **Accessories** | ใส่ **goggles / cap / helmet** เป็น signature prop |
| **Extra** | belt/pouch ถ้ามีให้ใช้สี lime green `#a3e635` |

**บุคลิก:** สายปฏิบัติการ พร้อมซ่อม พร้อมคุมระบบ

**Export เป็น:** `ops_pilot.vrm`

---

## วิธี Export แต่ละตัวเป็น .vrm

หลังสร้างตัวละครใน VRoid เสร็จ:

1. กดไอคอน **Export / Camera** มุมขวาบนของ VRoid Studio
2. เลือก **Export as VRM**
3. ในหน้าต่าง export:
   - **Title:** ใส่ชื่อ agent เช่น `Nova Strategy` ต้องกรอก
   - **Author:** ใส่ชื่อคุณ ต้องกรอก
   - ค่าอื่นๆ ปล่อย default ได้
4. ถ้ามีตัวเลือกให้ลด **material count / polygon count** จะลดก็ได้ ช่วยให้ Blender เบาลง แต่ไม่จำเป็น
5. กด **Export** แล้วบันทึกลง `blender_characters/vrm/` ด้วยชื่อไฟล์ตามสูตร เช่น `nova_strategy.vrm`

ทำซ้ำจนครบทั้ง 5 ตัว

---

## หลัง Export เสร็จ — รัน Blender Script

1. ตรวจว่า Blender ติดตั้ง **VRM Importer add-on** แล้ว ถ้ายัง ให้ดู `GUIDE.md` Section 0.2 Step 3 หรือโหลดจาก [VRM Add-on releases](https://github.com/saturday06/VRM-Addon-for-Blender/releases)
2. เปิด Blender → ไปที่ **Scripting** workspace → **Open** → เลือก `import_vroid_lineup.py`
3. กด **`Alt+P`** เพื่อรัน script
4. script จะ import ไฟล์ `.vrm` ทั้ง 5 ตัว จัดแถว ใส่สี neon accent ใส่ platform ใส่ไฟ และตั้งกล้องให้
5. กด **`Numpad 0`** เพื่อดูผ่านกล้อง แล้วกด **`F12`** เพื่อ render
6. บันทึกภาพไปที่:
   ```
   public/assets/agents/agent-lineup-future-office-v1.png
   ```

---

## ความคาดหวังที่ตรงไปตรงมา

- วิธีนี้จะได้ตัวละคร **anime chibi สีตรงตาม agent** และใกล้ concept art มากกว่า Y Bot / X Bot เยอะ แต่จะไม่เหมือนภาพตัวอย่าง 100% เพราะภาพตัวอย่างเป็นภาพ 2D ที่ render/วาดด้วย AI
- ตัวแปรที่ทำให้ใกล้ภาพที่สุดคือ **หัวใหญ่ + ตาโต**, **accessory ประจำตัว** เช่น visor/headphones/glasses/goggles และ **ชุดสี dark navy + neon accent**
- ถ้า VRoid ไม่มีชุด sci-fi เป๊ะๆ ไม่ต้องกังวล ให้เลือกชุดมืดที่ใกล้ที่สุด แล้วใช้ script ใน Blender เพิ่มสี neon ให้

---

*Nova Command Unit — mptanalytics.com*
