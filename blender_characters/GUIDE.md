# Nova Command Unit — Blender 3D Character Guide

Complete reference for generating, refining, rigging, and exporting all 5 AI agent characters for the **Business Playground: AI Agents Command Center** dashboard.

---

## Table of Contents

0. [Using Ready-Made Models (Recommended Fast Path)](#0-using-ready-made-models-recommended-fast-path)
   - [0.8 Using the X Bot Import Script](#08-using-the-x-bot-import-script)
   - [0.9 ใช้ VRoid Lineup Script](#09-ใช้-vroid-lineup-script) — ใกล้ภาพตัวอย่างที่สุด (ดู [VROID_RECIPES.md](VROID_RECIPES.md))
1. [Running the Script](#1-running-the-script)
2. [Character Overview](#2-character-overview)
3. [Refining Each Character in Sculpt / Edit Mode](#3-refining-each-character)
4. [Shader Node Trees — Neon Glow Materials](#4-shader-node-trees)
5. [Rigging with Rigify](#5-rigging-with-rigify)
6. [Exporting as .glb for Next.js / Three.js](#6-exporting-as-glb)
7. [Render Settings — Lineup Sprite Sheet](#7-render-settings)
8. [Individual Character Renders (Avatars)](#8-individual-character-renders)
9. [Troubleshooting](#9-troubleshooting)

---

## 0. Using Ready-Made Models (Recommended Fast Path)

Building characters from scratch with `nova_command_unit.py` gives you full parametric control, but if you want production-quality anime/chibi aesthetics faster, start with a ready-made 3D model and retexture it. This section covers the full workflow — from sourcing free models to applying neon accent colors in Blender.

---

### 0.1 Where to Find Free Chibi / Anime 3D Models

| Source | What It Offers | Best For |
|--------|---------------|----------|
| **[VRoid Studio](https://vroid.com/en/studio)** | Full anime avatar creator, free desktop app, exports `.vrm` | Best overall — purpose-built anime style, huge customization |
| **[Mixamo](https://www.mixamo.com)** | Free rigged humanoid characters + 100s of animations, exports `.fbx` | Getting a rigged base quickly; great animation library |
| **[Sketchfab](https://sketchfab.com/features/free-3d-models)** | Community uploads — filter "Downloadable → Free" for anime/chibi | Finding specific styles, props, or full character designs |
| **[ReadyPlayerMe](https://readyplayer.me)** | Browser-based avatar generator, semi-realistic style | Quick placeholder avatars; less anime-accurate |
| **[Booth.pm](https://booth.pm)** (bonus) | Japanese 3D model marketplace — many free VRM/VRChat chibi models | High-quality anime chibi, some free tier listings |

> **Recommendation:** Use **VRoid Studio** first. It produces clean, anime-style characters with separable materials (hair, body, clothing, accessories) — ideal for per-agent retexturing. Pair with **Mixamo** for animations.

---

### 0.2 VRoid Studio Workflow (Best Option)

VRoid Studio creates stylised anime characters with adjustable body proportions and automatically generates UV-mapped clothing textures you can replace.

#### Step 1 — Create the character in VRoid Studio

1. Download and open [VRoid Studio](https://vroid.com/en/studio) (free, Windows/Mac)
2. Click **New Model** → choose body type
3. Adjust proportions — for chibi style:
   - **Head size:** increase to ~1.4–1.6×
   - **Body height:** reduce overall scale
   - **Eye size:** increase to 1.3–1.5×
4. In the **Hairstyle** tab, choose a style and set its color to your agent's accent color
5. In the **Outfit** tab, select a sci-fi/futuristic outfit preset (or the closest available)
6. *(Optional)* In the **Accessories** tab, add headgear, props, or eye pieces

#### Step 2 — Export as .vrm

1. Click the **Camera/Export** icon (top right)
2. Select **Export as VRM**
3. Fill in the title (e.g., `NovaStrategy`) and author fields (required)
4. Click **Export** → save as `nova_strategy.vrm`

#### Step 3 — Install the VRM Importer add-on in Blender

1. Download [VRM Add-on for Blender](https://github.com/saturday06/VRM-Addon-for-Blender/releases) — get the latest `.zip`
2. In Blender: `Edit → Preferences → Add-ons → Install`
3. Select the downloaded `.zip` → click **Install Add-on**
4. Search for "VRM" in the add-on list → enable the checkbox

#### Step 4 — Import into Blender

1. `File → Import → VRM (.vrm)`
2. Select your exported `nova_strategy.vrm`
3. The character imports with full armature, shape keys, and separated materials
4. Check the **Outliner** — mesh objects are typically named: `Body`, `Hair`, `Face`, `Outfit`, etc.

#### Step 5 — Retexture to agent accent colors

See **Section 0.4** for the full retexturing workflow. You can also run `retexture_nova_unit.py` (see Section 1 note) to automate material replacement.

---

### 0.3 Mixamo Workflow

Mixamo provides auto-rigging and a library of pre-rigged humanoid characters. Great when you need an animation-ready base.

#### Step 1 — Get a base mesh (if you don't have one)

- On [Mixamo](https://www.mixamo.com), click **Characters** → browse free characters (Malcolm, Ybot, Xbot are popular)
- Or upload your own OBJ/FBX mesh for auto-rigging

#### Step 2 — Auto-rig with Mixamo

1. Log in (free Adobe account required)
2. Click **Upload Character** → upload your mesh (`.obj` or `.fbx`)
3. Place the 4 marker points (chin, wrists, groin) on the preview
4. Click **Next** → Mixamo auto-rigs the character in ~30 seconds
5. In the **Animations** panel, select **T-pose** (for clean import)
6. Click **Download** → Format: **FBX**, Pose: **T-pose**, check **With Skin**

#### Step 3 — Import FBX into Blender

1. `File → Import → FBX (.fbx)`
2. In import options:
   - ✓ **Automatic Bone Orientation**
   - ✓ **Ignore Leaf Bones**
3. The character imports with armature and mesh bound together
4. Select the mesh, apply `S → 0.01 → Enter` if the character is oversized (Mixamo uses centimeter units)

#### Step 4 — Retexture

See **Section 0.4** below.

---

### 0.4 Retexturing to Match Agent Accent Colors

Once your model is in Blender, use the **Material Properties** panel to swap or update materials for each of the 5 agents.

#### The 5 Agent Colors

| Agent | Role | Accent Color | Hex |
|-------|------|-------------|-----|
| Nova Strategy | Commander | Amber | `#f59e0b` |
| Pixel Marketing | Creative | Magenta | `#ec4899` |
| Rocket Sales | Scout | Orange | `#fb923c` |
| Ledger Finance | Analyst | Sky Blue | `#38bdf8` |
| Ops Pilot | Utility | Lime Green | `#a3e635` |

#### Step-by-step: Replace a material's base color

1. Select the mesh object you want to retexture (click it in the viewport)
2. Open **Material Properties** (sphere icon in the Properties panel, right side)
3. Click on the material slot you want to change (e.g., `Outfit_Base`)
4. In the **Surface** section, find **Base Color** under Principled BSDF
5. Click the color swatch → in the hex field at the bottom, type the accent hex (e.g., `f59e0b`)
6. Set **Metallic** to `0.45` and **Roughness** to `0.15` for a polished sci-fi look
7. Repeat for any other material slots that should carry the accent (trim, accessories, etc.)

#### Step-by-step: Replace an image texture with a solid accent color

If the material uses a texture node (image map):

1. Open the **Shader Editor** (`Shift+F3` or the editor dropdown)
2. Find the **Image Texture** node connected to the Principled BSDF's Base Color input
3. Disconnect it (click the dot on the output socket and drag away)
4. Add a **RGB** node: `Shift+A → Input → RGB`
5. Set the RGB node's color to your accent hex
6. Connect the RGB node's **Color** output → Principled BSDF **Base Color**

> **Tip:** Keep the original material as a backup. Before editing, press the material's **shield icon** (next to the name) to create a single-user copy — this prevents editing the shared original.

---

### 0.5 Adding Neon Emission Glow

The cyberpunk aesthetic requires neon glow on accent parts (trim, eyes, visor, accessories). This is done with an **Emission** node mixed into the material.

#### In the Shader Editor

```
[Principled BSDF]              [Emission]
  Base Color: accent hex         Color: accent hex
  Metallic: 0.45                 Strength: 2.5
  Roughness: 0.15                    │
        │                            │
        └──────────[Mix Shader]──────┘
                      Fac: 0.25
                         │
                  [Material Output]
```

**Node-by-node steps:**

1. With the material open in the Shader Editor, press `Shift+A → Shader → Emission`
2. Set Emission **Color** to the accent hex, **Strength** to `2.5`
3. Press `Shift+A → Shader → Mix Shader`
4. Connect:
   - Principled BSDF output → Mix Shader **Shader 1**
   - Emission output → Mix Shader **Shader 2**
   - Mix Shader output → Material Output **Surface**
5. Set the Mix Shader **Fac** to `0.25` (25% emission, 75% diffuse)
6. For a stronger glow effect, increase **Fac** to `0.4` and Emission Strength to `4.0`

#### Enable Bloom in EEVEE (required for visible glow)

1. Go to `Properties → Render Properties`
2. Under **EEVEE** (or **EEVEE Next** in Blender 4.2+), enable **Bloom**
3. Set **Threshold**: `0.8`, **Intensity**: `0.5`, **Radius**: `4.0`

> In **Cycles**, glow is physically accurate — just use high Emission Strength (5–10). Use a Bloom compositor node (`Compositor → Filter → Glare`) for a stylised halo.

#### Quick-reference emission strengths per agent

| Agent | Emission Strength | Fac (Mix) | Visual Effect |
|-------|------------------|-----------|---------------|
| Nova Strategy | 2.5 | 0.25 | Warm amber commander glow |
| Pixel Marketing | 3.5 | 0.35 | Vibrant magenta pop |
| Rocket Sales | 3.0 | 0.30 | Hot orange exhaust shimmer |
| Ledger Finance | 2.0 | 0.20 | Cool blue analytical tint |
| Ops Pilot | 3.0 | 0.30 | Sharp lime utility highlight |

---

### 0.6 Automating Retexture with the Python Script

Instead of manually reassigning every material, run the included automation script from the Blender **Scripting** tab:

```
blender_characters/retexture_nova_unit.py
```

This script scans all mesh objects in the scene and:
- Detects which agent each object belongs to (by object name or existing material name)
- Replaces or creates a new material with the correct accent color + neon emission
- Falls back to a dark navy base material for unrecognised objects
- Prints a full log to the System Console

To assign a specific agent to any object manually, call from the console:

```python
# In Blender's Python console or Scripting tab
apply_agent_material("YourObjectName", agent_index=1)  # 1=Nova, 2=Pixel, 3=Rocket, 4=Ledger, 5=Ops
```

---

### 0.7 Recommended Free Blender Add-ons

| Add-on | Purpose | Download |
|--------|---------|---------|
| **VRM Add-on for Blender** | Import/export VRM files from VRoid Studio | [GitHub](https://github.com/saturday06/VRM-Addon-for-Blender/releases) |
| **Rigify** (built-in) | Professional humanoid rigging — no download needed, just enable in Preferences | Blender built-in |
| **Node Wrangler** (built-in) | Faster shader node editing (`Ctrl+Shift+Click` to preview any node) | Blender built-in |
| **Mesh: F2** (built-in) | Smarter face fill for retopology and model cleanup | Blender built-in |
| **Materials Utilities** | Batch-assign, merge, and clean up materials across multiple objects | [Blender Extensions](https://extensions.blender.org) |

> **Enable built-in add-ons:** `Edit → Preferences → Add-ons` → search by name → check the box. They are already installed but disabled by default.

---

### 0.8 Using the X Bot Import Script

`blender_characters/import_xbot_lineup.py` is a ready-to-run Blender Python script that builds the full 5-agent lineup from the **Mixamo X Bot** character and a set of Mixamo gesture animations — no manual modelling required.

#### What the script does

| Step | Action |
|------|--------|
| Scene init | Clears default objects, sets dark navy world background (`#03050d`) |
| Render config | BLENDER_EEVEE, 6000×1200, film transparent |
| Lights | Key SUN, FrontFill SUN, CyanFill AREA, PinkRim AREA |
| Platforms | One glowing disc + ring per agent (accent color, emissive torus rim) |
| X Bot import | Imports `X Bot.fbx` 5 times; renames all objects with agent prefix |
| Scale fix | Applies `0.01` scale to each import (Mixamo uses cm — see note below) |
| Materials | Replaces every mesh material with a Principled BSDF + Emission mix in the agent's accent color |
| Animations | Imports one gesture `.fbx` per agent, applies the action to the armature, scrubs to frame 30 for a mid-gesture static pose |
| Camera | Orthographic camera at `(4.4, -8, 1.2)`, looking forward, `ortho_scale = 2.8` |

#### How to run it

1. Open Blender (4.1 or later)
2. Switch to the **Scripting** workspace (top menu)
3. Click **Open** → navigate to `blender_characters/import_xbot_lineup.py`
4. Click **Run Script** (▶) or press `Alt+P`
5. Watch the System Console (`Window → Toggle System Console`) for progress
6. After completion, press `Numpad 0` → `F12` to render

#### The 5 character slots

| Slot | Agent | Accent | Animation | X Position |
|------|-------|--------|-----------|------------|
| 1 | **Nova Strategy** | `#f59e0b` Amber | `being cocky.fbx` | 0.0 |
| 2 | **Pixel Marketing** | `#ec4899` Magenta | `happy hand gesture.fbx` | 2.2 |
| 3 | **Rocket Sales** | `#fb923c` Orange | `acknowledging.fbx` | 4.4 |
| 4 | **Ledger Finance** | `#38bdf8` Sky Blue | `thoughtful head shake.fbx` | 6.6 |
| 5 | **Ops Pilot** | `#a3e635` Lime Green | `weight shift.fbx` | 8.8 |

#### How to swap animations manually

To change which gesture is used for any agent, edit the `AGENT_ANIMATIONS` dict near the top of the script:

```python
AGENT_ANIMATIONS = {
    "Nova":   "being cocky.fbx",           # ← change this filename
    "Pixel":  "happy hand gesture.fbx",
    "Rocket": "acknowledging.fbx",
    "Ledger": "thoughtful head shake.fbx",
    "Ops":    "weight shift.fbx",
}
```

Any `.fbx` file from `C:\Users\Mhaiz\Downloads\Gestures Pack Basic\` can be used.  Available animations include:

```
acknowledging.fbx          angry gesture.fbx
annoyed head shake.fbx     being cocky.fbx
dismissing gesture.fbx     happy hand gesture.fbx
hard head nod.fbx          head nod yes.fbx
lengthy head nod.fbx       look away gesture.fbx
relieved sigh.fbx          sarcastic head nod.fbx
shaking head no.fbx        thoughtful head shake.fbx
weight shift.fbx
```

To change the pose frame (default `30`), find the line `bpy.context.scene.frame_set(30)` inside `import_animation_and_pose()` and change `30` to any frame number within the animation.

#### Note on X Bot scaling

The Mixamo X Bot is exported in **centimetre units** — when imported raw into Blender (which uses metres), the character is approximately 170 units tall (roughly a 10-storey building).

The script automatically applies a uniform scale of **`0.01`** to each import, bringing the character to approximately 1.7–1.8 m — correct human height in Blender units. This scale is applied with `bpy.ops.object.transform_apply()` so animations work correctly on the armature.

> If you manually re-import `X Bot.fbx` outside this script, remember to select the armature and press `S → 0.01 → Enter`, then `Ctrl+A → Apply Scale`.

---

### 0.9 ใช้ VRoid Lineup Script

ถ้าอยากให้ใกล้ภาพตัวอย่างที่สุด ให้สร้างตัวละคร anime ใน **VRoid Studio** ก่อน แล้วค่อยใช้ `blender_characters/import_vroid_lineup.py` จัดแถว ใส่สี ใส่ไฟ และตั้งกล้องอัตโนมัติ วิธีนี้เหมาะที่สุดเมื่ออยากได้ตัวละครที่มีผม หน้า และชุดจริง ไม่ใช่หุ่น mannequin ธรรมดา

> สูตรสร้างตัวละครแบบทีละตัวอยู่ใน **[VROID_RECIPES.md](VROID_RECIPES.md)** ให้เริ่มจากไฟล์นั้นก่อน เพื่อสร้างและ export ไฟล์ `.vrm` ทั้ง 5 ตัว

#### ภาพรวม workflow

1. **สร้างตัวละคร 5 ตัวใน VRoid Studio** ตาม [VROID_RECIPES.md](VROID_RECIPES.md) โดยใช้หัวใหญ่ ตาโต และ accessory ประจำตัวของแต่ละ agent
2. **Export แต่ละตัวเป็น `.vrm`** ลงใน `blender_characters/vrm/` ด้วยชื่อไฟล์ตรงตามนี้:
   ```
   nova_strategy.vrm    pixel_marketing.vrm    rocket_sales.vrm
   ledger_finance.vrm   ops_pilot.vrm
   ```
3. **ติดตั้ง VRM Add-on** ใน Blender ถ้ายังไม่ได้ติดตั้ง ให้ดู Section 0.2 Step 3
4. **รัน script:** ไปที่ Scripting workspace → Open `import_vroid_lineup.py` → กด `Alt+P`
5. กด `Numpad 0` → `F12` เพื่อ render

#### Script ทำอะไรให้บ้าง

| ขั้นตอน | สิ่งที่ทำ |
|---|---|
| เช็ค VRM add-on | ถ้ายังไม่ได้ติดตั้ง importer จะหยุดพร้อมบอกวิธีแก้ |
| ตั้งค่า scene | ล้าง object เดิม ตั้ง world สี dark navy (`#03050d`), BLENDER_EEVEE, 6000×1200, film transparent |
| แสง | Key/FrontFill SUN + Cyan/Pink AREA เหมือน setup neon ของ X Bot script |
| Platform | ใส่ฐานวงกลมเรืองแสง 1 อันต่อ agent |
| Import VRM | import `.vrm` แต่ละไฟล์ ใส่ prefix ตาม agent แล้วเลื่อนเฉพาะ root เพื่อไม่ให้ rig เพี้ยน |
| Recolor | เปลี่ยนสี **ผม** เป็นสีประจำ agent และเปลี่ยน **ชุด** เป็น dark navy + accent glow แต่คง **ผิว/หน้า/ตา** เดิมไว้ |
| Camera | ตั้งกล้อง orthographic ที่ `(4.4, -8, 1.2)`, `ortho_scale = 3.2` |

#### ช่องตัวละครทั้ง 5

| ช่อง | Agent | Accent | ไฟล์ VRM | ตำแหน่ง X |
|---|---|---|---|---|
| 1 | **Nova Strategy** | `#f59e0b` Amber | `nova_strategy.vrm` | 0.0 |
| 2 | **Pixel Marketing** | `#ec4899` Magenta | `pixel_marketing.vrm` | 2.2 |
| 3 | **Rocket Sales** | `#fb923c` Orange | `rocket_sales.vrm` | 4.4 |
| 4 | **Ledger Finance** | `#38bdf8` Sky Blue | `ledger_finance.vrm` | 6.6 |
| 5 | **Ops Pilot** | `#a3e635` Lime Green | `ops_pilot.vrm` | 8.8 |

#### ปรับการ recolor เอง

- Script ตัดสินใจว่าจะเปลี่ยนสีอะไรจาก **keyword ในชื่อ material** เช่น VRoid มักตั้งชื่อ material เป็น `..._Hair_00_HAIR`, `..._Cloth_00_CLOTH`, `..._Body_00_SKIN`
- ถ้า model ของคุณใช้ชื่อ material ต่างออกไป ให้แก้ชุดคำใน `HAIR_KEYWORDS`, `OUTFIT_KEYWORDS`, และ `SKIN_KEYWORDS` ที่อยู่ด้านบนของ `import_vroid_lineup.py`
- ถ้าอยากเก็บสีผมเดิมจาก VRoid ไม่ให้ script เปลี่ยนสี ให้ลบ `"hair"` ออกจาก `HAIR_KEYWORDS`
- ถ้า import แล้วตัวละครหันหลังให้กล้อง ให้เลือก armature ของตัวนั้น แล้ว rotate แกน Z `180°`

#### หมายเหตุเรื่อง scale ของ VRM

ไฟล์ `.vrm` จาก VRoid ไม่เหมือน Mixamo FBX เพราะ import เข้ามาด้วย scale ที่ถูกต้องอยู่แล้ว ประมาณ 1.4–1.6 เมตร จึง **ไม่ต้องแก้ scale `0.01`** กล้องจึงตั้ง `ortho_scale = 3.2` เพื่อให้เห็นเต็มตัวพร้อม platform

---

## 1. Running the Script

### Requirements
- **Blender 4.1+** (download at [blender.org](https://www.blender.org))
- No external add-ons required for the base script

### Steps

1. Open Blender → click the **Scripting** tab in the top workspace switcher
2. In the text editor panel, click **Open** and navigate to:
   ```
   blender_characters/nova_command_unit.py
   ```
3. Click **Run Script** (▶ button, top right of text editor) or press `Alt + P`
4. Watch the **Info** bar (top of Blender) and the **System Console** for progress logs
5. After completion, press `Numpad 0` to look through the lineup camera

> **Tip:** Open the system console first (`Window → Toggle System Console` on Windows) to see the print output from the script.

### What the script builds

| Step | Action |
|------|--------|
| Scene init | Clears default cube/camera/light, sets dark world background |
| Lights | Adds 4 scene lights: warm sun key, cyan fill, magenta rim, amber back |
| Characters | Builds all 5 agents at X offsets 0, 1.8, 3.6, 5.4, 7.2 |
| Camera | Places an orthographic isometric camera framing the full lineup |
| Render config | Sets resolution 6000×1200, EEVEE, bloom ON, film transparent |

---

## 2. Character Overview

| # | Agent | Accent | Key Props | X Position |
|---|-------|--------|-----------|------------|
| 1 | **Nova Strategy** | `#f59e0b` Amber | Tactical visor + scarf + pauldrons | 0.0 |
| 2 | **Pixel Marketing** | `#ec4899` Magenta | Spiky hair + oversized headphones + floating camera | 1.8 |
| 3 | **Rocket Sales** | `#fb923c` Orange | Booster backpack + thrusters + CRM data pad | 3.6 |
| 4 | **Ledger Finance** | `#38bdf8` Sky Blue | Holographic glass shield + HUD strips + glasses | 5.4 |
| 5 | **Ops Pilot** | `#a3e635` Lime Green | Pilot helmet + goggles + utility belt + antenna | 7.2 |

---

## 3. Refining Each Character

The script creates characters from Blender primitives (cylinders, spheres, cones). For production-quality results, refine using the techniques below.

### 3.1 General Refinements (all characters)

**Add Subdivision Surface modifier:**
1. Select body part (e.g., torso cylinder)
2. `Properties Panel → Modifier Properties (wrench icon) → Add Modifier → Subdivision Surface`
3. Set **Levels Viewport**: 2, **Render**: 3
4. Click **Apply** when satisfied

**Smooth shading:**
- Select all meshes (`A`) → `Right-click → Shade Smooth`

**Loop cuts for sharper edges:**
- Enter Edit Mode (`Tab`) → `Ctrl + R` → click edge ring → scroll to add cuts → `Enter`
- Loop cuts near sharp corners prevent over-smoothing from subdivision

### 3.2 Nova Strategy (Amber Commander)

- **Visor:** In Edit Mode, select the lens disc → `S → Z → 0.01` to flatten it further → bevel edges with `Ctrl+B` for sharp rim
- **Scarf:** Add a **Cloth** simulation (Physics Properties) for draping. Set pinning group to keep it attached to neck area
- **Pauldrons:** Subdivide and sculpt slight dents/wear in Sculpt Mode using the **Draw** brush at low strength

### 3.3 Pixel Marketing (Magenta Creative)

- **Hair spikes:** Select each cone → `Ctrl+B` → bevel the tip slightly for a stylised rounded point
- **Headphone cups:** Add an **Array** modifier to the band arc segment for cleaner arc geometry. Alternatively, model from a curve
- **Camera prop:** Add a small **Camera** object (`Shift+A → Camera`) as a reference, then model a stylised version around it

### 3.4 Rocket Sales (Orange Scout)

- **Booster pack:** Bevel all edges of the box (`Ctrl+B → V → drag`) for a worn sci-fi tech aesthetic. Add small panel lines using the **Loop Cut** tool
- **Thrusters:** In Edit Mode, select the inner bottom faces → `I` (inset) → `E` (extrude inward) → add emission material to the inset for the exhaust cone interior
- **Forward lean:** After rigging (Step 5), rotate the spine bones ~8° forward for a dynamic pose

### 3.5 Ledger Finance (Sky Blue Analyst)

- **Holographic shield:** The transparent plane uses `Alpha Blend` mode. Add a **Displacement** modifier to create subtle holographic ripples, driven by a `Wave Texture` node
- **HUD strips:** Replace flat planes with actual text using `Shift+A → Text`, type financial symbols (↑ ↓ %, numbers), convert to mesh (`Alt+C`), and extrude slightly
- **Glasses:** The torus frames can be made more precise by modeling from a bezier circle — `Shift+A → Curve → Circle`, set Bevel depth 0.012

### 3.6 Ops Pilot (Lime Green Utility)

- **Helmet:** The script cuts the bottom half via vertex deletion. In Sculpt Mode, add the **Smooth** brush around the cut edge to remove any jagged geometry. Add a face shield visor (flat curve path extruded)
- **Goggles:** Connect both goggle tori with a small bridge using `Ctrl+E → Bridge Edge Loops` between the inner edges
- **Belt pouches:** Use a **Mirror** modifier (X-axis) on the pouch so both sides are symmetric. Snap origin to pouch center first

---

## 4. Shader Node Trees — Neon Glow Materials

All accent materials use a **Mix Shader** combining Principled BSDF + Emission.

### Standard Accent Material Setup

Open the **Shader Editor** and recreate this node tree for any accent part:

```
[Texture Coordinate] → [Noise Texture] ──┐
                                          ▼
[Principled BSDF]                    [Color Ramp]
  Base Color: accent hex               0.0 → dark navy #0a1021
  Roughness: 0.15                      1.0 → accent color
  Metallic: 0.50                           │
                    ┌────────────────────────┘
                    ▼
[Mix Shader] ← Fac: 0.30
  ├── Input 1: Principled BSDF
  └── Input 2: Emission (accent color, strength 2.0)
                    │
              [Material Output]
```

### Holographic Glass (Ledger Finance)

```
[Principled BSDF]
  Base Color: sky blue rgba(0.05, 0.25, 0.5, 0.3)
  Transmission: 0.85
  IOR: 1.45
  Roughness: 0.0
      │
[Emission]
  Color: #38bdf8
  Strength: 1.2
      │
[Mix Shader] Fac: 0.25
      │
[Material Output]
```

> Set material **Blend Mode** to `Alpha Blend` and enable **Backface Culling** for correct glass rendering.

### Exhaust Flame (Rocket Sales)

```
[Gradient Texture] (type: Radial)
      │
[Color Ramp]
  0.0 → #ffbd2e (amber center)
  0.5 → #fb923c (orange mid)
  1.0 → transparent (alpha 0)
      │
[Emission]
  Strength: 5.0
      │
[Material Output]
```

---

## 5. Rigging with Rigify

Rigify creates a production-quality humanoid rig for animation.

### Enable Rigify

1. `Edit → Preferences → Add-ons` → search **Rigify** → enable checkbox

### Generate the Rig

1. `Shift+A → Armature → Human (Meta-Rig)`
2. In Edit Mode, align metarig bones to the character's body:
   - `Spine`: center of torso column
   - `Upper arm / forearm`: follow arm cylinders
   - `Thigh / shin`: follow leg cylinders
   - `Head`: at the neck/head sphere boundary

3. In Object Mode, select metarig → `Properties → Object Data Properties → Rigify → Generate Rig`
4. A new rig object `rig` is created — **this is the final rig**

### Bind mesh to rig

1. Select all character mesh objects (`Shift+click` each)
2. Lastly select the `rig` object (it must be active/highlighted)
3. `Ctrl+P → Armature Deform → With Automatic Weights`
4. Test by switching to **Pose Mode** on the rig and rotating bones

### Per-character pose suggestions

| Agent | Pose Idea |
|-------|-----------|
| Nova Strategy | Arms crossed, chin slightly raised — commanding |
| Pixel Marketing | Arms out, one pointing up — energetic |
| Rocket Sales | Leaning forward, arm extended forward — momentum |
| Ledger Finance | One arm holding shield, other arm down — analytical calm |
| Ops Pilot | Hands on utility belt, slightly wide stance — ready |

---

## 6. Exporting as .glb for Next.js / Three.js

### Export Steps

1. Select all objects belonging to one character (platform + all meshes)
2. `File → Export → glTF 2.0 (.glb/.gltf)`
3. In the export dialog, set:
   - **Format**: glTF Binary (.glb)
   - **Include**: ✓ Selected Objects
   - **Transform**: ✓ +Y Up
   - **Geometry**: ✓ Apply Modifiers, ✓ UVs, ✓ Normals
   - **Animation**: ✓ if rigged with Rigify
   - **Compression**: Draco (optional, reduces file size ~60%)
4. Save to:
   ```
   public/assets/agents/
   ├── agent-nova-strategy.glb
   ├── agent-pixel-marketing.glb
   ├── agent-rocket-sales.glb
   ├── agent-ledger-finance.glb
   └── agent-ops-pilot.glb
   ```

### Using in Next.js with React Three Fiber

Install dependencies:
```bash
npm install three @react-three/fiber @react-three/drei
```

Load a character:
```tsx
import { useGLTF } from "@react-three/drei";

export function NovaStrategy({ position }: { position: [number, number, number] }) {
  const { scene } = useGLTF("/assets/agents/agent-nova-strategy.glb");
  return <primitive object={scene} position={position} />;
}

// Pre-load all agents
useGLTF.preload("/assets/agents/agent-nova-strategy.glb");
```

Place in a Three.js Canvas:
```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";

export function AgentViewer() {
  return (
    <Canvas camera={{ position: [0, 2, 8], fov: 50 }}>
      <ambientLight intensity={0.2} />
      <pointLight position={[5, 5, 5]} color="#00f0ff" intensity={2} />
      <NovaStrategy position={[0, 0, 0]} />
      <OrbitControls />
      <Environment preset="night" />
    </Canvas>
  );
}
```

---

## 7. Render Settings — Lineup Sprite Sheet

The lineup render should match the reference path used in the Next.js app:
```
/public/assets/agents/agent-lineup-future-office-v1.png
```

### EEVEE Render Setup

In `Properties → Render Properties`:

| Setting | Value |
|---------|-------|
| Render Engine | EEVEE |
| Resolution X | 6000 px |
| Resolution Y | 1200 px |
| Output Format | PNG (RGBA) |
| Color Management → View Transform | Filmic |
| Bloom | ✓ Enabled |
| Bloom Threshold | 0.8 |
| Bloom Intensity | 0.5 |
| Ambient Occlusion | ✓ Enabled |
| Film → Transparent | ✓ (preserves alpha channel) |

### Camera

- **Type**: Orthographic
- **Ortho Scale**: 12.0
- **Location**: (4.5, -14, 7)
- **Rotation**: (70°, 0°, 0°)

This gives a slightly elevated isometric-feeling view of all 5 characters in a row.

### Render and save

1. `F12` → render
2. In the Image Editor that opens: `Image → Save As`
3. Navigate to `public/assets/agents/`
4. Filename: `agent-lineup-future-office-v1.png`
5. Format: PNG, Color: RGBA

---

## 8. Individual Character Renders (Avatars)

For the individual avatar images referenced in the dashboard:
```
/public/assets/agents/
├── agent-1-strategy.png    (512×512)
├── agent-2-marketing.png   (512×512)
├── agent-3-sales.png       (512×512)
├── agent-4-finance.png     (512×512)
└── agent-5-ops.png         (512×512)
```

### Setup per character render

1. Set resolution to **512×512**
2. Move camera to face the individual character:
   - Location example for Nova (x=0): `(0, -5, 2.5)`
   - Rotation: `(80°, 0°, 0°)`
   - Type: Orthographic, Ortho Scale: 2.8
3. Render with `F12`, save as `agent-1-strategy.png`

Alternatively, run the included Python crop script after the lineup render:
```bash
cd public/assets/agents/
python crop_avatars.py
```
This crops the 6000×1200 lineup into 5 individual 1200×1200 sections automatically.

---

## 9. Troubleshooting

### Script runs but scene is empty
- Check System Console for Python errors (`Window → Toggle System Console`)
- Ensure Blender 4.1+ is used — some `bpy.ops.mesh` calls differ in older versions

### Characters appear dark / no glow
- Go to `Render Properties → EEVEE` and enable **Bloom**
- Check that each accent material has `Emission` node with strength ≥ 2.0

### Transparent glass (Ledger shield) renders solid
- Select the shield object → Material Properties
- Set **Blend Mode** to `Alpha Blend`
- Set **Shadow Mode** to `None`

### .glb export is missing materials
- Before exporting, select all mesh objects (not the rig)
- Ensure **Apply Modifiers** is checked in the export dialog
- Verify materials use **Principled BSDF** — custom node setups may not export cleanly; bake textures first if needed

### React Three Fiber shows incorrect scaling
- Add `scale={[0.01, 0.01, 0.01]}` to `<primitive>` — Blender units (meters) vs Three.js units often differ
- Or re-export with **Scene Unit → Meters** set in Blender's Scene Properties

---

*Nova Command Unit — mptanalytics.com*
