"""
Nova Command Unit — Blender 3D Character Generator
===================================================
Business Playground: AI Agents Command Center
mptanalytics.com

Run this script from Blender's Scripting workspace:
  1. Open Blender
  2. Switch to "Scripting" workspace (top menu)
  3. Click "Open" and load this file, OR paste into the text editor
  4. Click "Run Script" (▶) or press Alt+P

Generates all 5 Nova Command Unit agents as stylised chibi characters
in a horizontal lineup, ready to render as the agent-lineup sprite sheet.

Blender version: 4.x (tested on 4.1+)
"""

import bpy
import bmesh
import math
from mathutils import Vector, Euler

# ---------------------------------------------------------------------------
# Utility helpers
# ---------------------------------------------------------------------------

def hex_to_linear(hex_color: str) -> tuple:
    """Convert #RRGGBB hex to linear-space (R, G, B, 1.0) for Blender."""
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    # Simple gamma 2.2 → linear
    return (r ** 2.2, g ** 2.2, b ** 2.2, 1.0)


def new_material(name: str, base_color: tuple, emission_color: tuple = None,
                 emission_strength: float = 2.0, alpha: float = 1.0,
                 roughness: float = 0.3, metallic: float = 0.6) -> bpy.types.Material:
    """Create a Principled BSDF material with optional emission."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.blend_method = "BLEND" if alpha < 1.0 else "OPAQUE"

    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    output = nodes.new("ShaderNodeOutputMaterial")
    output.location = (600, 0)

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (200, 0)
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Alpha"].default_value = alpha

    if emission_color:
        mix = nodes.new("ShaderNodeMixShader")
        mix.location = (400, 0)
        mix.inputs["Fac"].default_value = 0.35

        emission = nodes.new("ShaderNodeEmission")
        emission.location = (0, -200)
        emission.inputs["Color"].default_value = emission_color
        emission.inputs["Strength"].default_value = emission_strength

        links.new(bsdf.outputs["BSDF"], mix.inputs[1])
        links.new(emission.outputs["Emission"], mix.inputs[2])
        links.new(mix.outputs["Shader"], output.inputs["Surface"])
    else:
        links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])

    return mat


def assign_mat(obj: bpy.types.Object, mat: bpy.types.Material):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def deselect_all():
    bpy.ops.object.select_all(action="DESELECT")


def add_primitive(prim: str, **kwargs) -> bpy.types.Object:
    """Add a mesh primitive and return the newly created object."""
    deselect_all()
    getattr(bpy.ops.mesh, f"primitive_{prim}_add")(**kwargs)
    return bpy.context.active_object


def set_transform(obj, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    obj.location = Vector(loc)
    obj.rotation_euler = Euler((math.radians(r) for r in rot), "XYZ")
    obj.scale = Vector(scale)


def parent_to(child, parent):
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()


# ---------------------------------------------------------------------------
# Scene initialisation
# ---------------------------------------------------------------------------

def init_scene():
    """Clear the default scene and configure world/render settings."""
    # Remove all default objects
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    # World background — deep navy
    world = bpy.data.worlds["World"]
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = hex_to_linear("#03050d")
    bg.inputs["Strength"].default_value = 0.1

    # Render engine: EEVEE (fast, supports bloom/glow)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 6000
    scene.render.resolution_y = 1200
    scene.render.film_transparent = True

    # EEVEE settings — some attributes moved in Blender 4.2+/5.x
    eevee = scene.eevee
    # Bloom was removed from scene.eevee in Blender 4.2; enable via Compositor instead
    for attr, val in [
        ("use_bloom", True),
        ("bloom_threshold", 0.8),
        ("bloom_intensity", 0.5),
        ("bloom_radius", 4.0),
        ("use_gtao", True),
    ]:
        try:
            setattr(eevee, attr, val)
        except AttributeError:
            pass  # attribute no longer exists in this Blender version


def add_scene_lights():
    """Add key/fill/rim lights with neon tones for the lineup scene."""
    light_data = [
        # (name,        type,    location,          color_hex,  energy)
        ("Key",         "SUN",  (3.6, -6, 8),      "#e2f0fd",  8.0),
        ("FrontFill",   "SUN",  (3.6, -10, 2),     "#c8dff5",  4.0),
        ("CyanFill",    "AREA", (3.6, -5, 4),      "#00f0ff",  400.0),
        ("PinkRim",     "AREA", (3.6,  4, 3),      "#ff00a0",  200.0),
        ("AmberBack",   "AREA", (-2,   3, 5),      "#f59e0b",  150.0),
    ]

    for name, ltype, loc, color_hex, energy in light_data:
        bpy.ops.object.light_add(type=ltype, location=loc)
        light_obj = bpy.context.active_object
        light_obj.name = f"Light_{name}"
        light = light_obj.data
        light.color = hex_to_linear(color_hex)[:3]
        light.energy = energy
        if ltype == "AREA":
            light.size = 8.0   # wide area light to cover the full lineup


# ---------------------------------------------------------------------------
# Shared character building blocks
# ---------------------------------------------------------------------------

BASE_COLOR = hex_to_linear("#0a1021")   # dark navy armor
SKIN_COLOR = hex_to_linear("#c9a87c")   # warm humanoid skin tone

# Chibi proportions (all in Blender units)
HEAD_R     = 0.32
TORSO_H    = 0.50
TORSO_R    = 0.22
LEG_H      = 0.35
LEG_R      = 0.09
ARM_H      = 0.30
ARM_R      = 0.08
PLATFORM_R = 0.55
PLATFORM_H = 0.06


def build_platform(x_offset: float, accent_hex: str) -> bpy.types.Object:
    accent_lin = hex_to_linear(accent_hex)
    mat_base = new_material(f"Platform_Base_{accent_hex}", BASE_COLOR)
    mat_glow = new_material(
        f"Platform_Glow_{accent_hex}",
        accent_lin,
        emission_color=accent_lin,
        emission_strength=3.0,
        roughness=0.1,
        metallic=0.0,
    )

    # Main disc
    disc = add_primitive("cylinder", vertices=48, radius=PLATFORM_R,
                         depth=PLATFORM_H, location=(x_offset, 0, 0))
    disc.name = f"Platform_{accent_hex}"
    assign_mat(disc, mat_base)

    # Glowing rim ring
    ring = add_primitive("torus", major_radius=PLATFORM_R,
                         minor_radius=0.02, location=(x_offset, 0, PLATFORM_H / 2 + 0.01))
    ring.name = f"PlatformRing_{accent_hex}"
    assign_mat(ring, mat_glow)
    parent_to(ring, disc)

    return disc


def build_body(x: float, y: float = 0, accent_hex: str = "#ffffff") -> dict:
    """Build a generic chibi body and return dict of created objects."""
    accent_lin = hex_to_linear(accent_hex)
    mat_armor  = new_material(f"Armor_{accent_hex}", BASE_COLOR,
                              roughness=0.35, metallic=0.7)
    mat_accent = new_material(f"Accent_{accent_hex}", accent_lin,
                              emission_color=accent_lin, emission_strength=1.8,
                              roughness=0.2, metallic=0.5)
    mat_skin   = new_material(f"Skin_{accent_hex}", SKIN_COLOR,
                              roughness=0.6, metallic=0.0)

    z_floor = PLATFORM_H
    z_legs  = z_floor + LEG_H / 2
    z_torso = z_floor + LEG_H + TORSO_H / 2
    z_head  = z_torso + TORSO_H / 2 + HEAD_R * 0.9

    parts = {}

    # Legs (left + right)
    for side, sx in (("L", -0.10), ("R", 0.10)):
        leg = add_primitive("cylinder", vertices=16, radius=LEG_R,
                            depth=LEG_H, location=(x + sx, y, z_legs))
        leg.name = f"Leg_{side}_{accent_hex}"
        assign_mat(leg, mat_armor)
        parts[f"leg_{side}"] = leg

        # Boot glow cap
        boot = add_primitive("cylinder", vertices=16, radius=LEG_R * 1.15,
                             depth=0.06, location=(x + sx, y, z_floor + 0.03))
        boot.name = f"Boot_{side}_{accent_hex}"
        assign_mat(boot, mat_accent)
        parts[f"boot_{side}"] = boot

    # Torso
    torso = add_primitive("cylinder", vertices=20, radius=TORSO_R,
                          depth=TORSO_H, location=(x, y, z_torso))
    torso.name = f"Torso_{accent_hex}"
    assign_mat(torso, mat_armor)
    parts["torso"] = torso

    # Chest plate accent strip
    chest = add_primitive("cube", location=(x, y - TORSO_R + 0.01, z_torso))
    chest.name = f"ChestStrip_{accent_hex}"
    set_transform(chest, loc=(x, y - TORSO_R + 0.01, z_torso), scale=(0.12, 0.02, 0.18))
    assign_mat(chest, mat_accent)
    parts["chest_strip"] = chest

    # Arms (left + right)
    for side, sx in (("L", -(TORSO_R + ARM_R + 0.02)), ("R", TORSO_R + ARM_R + 0.02)):
        arm = add_primitive("cylinder", vertices=12, radius=ARM_R,
                            depth=ARM_H, location=(x + sx, y, z_torso - 0.05))
        arm.name = f"Arm_{side}_{accent_hex}"
        set_transform(arm, loc=(x + sx, y, z_torso - 0.05), rot=(0, 12, 0))
        assign_mat(arm, mat_armor)
        parts[f"arm_{side}"] = arm

    # Neck
    neck = add_primitive("cylinder", vertices=12, radius=0.09,
                         depth=0.10, location=(x, y, z_head - HEAD_R - 0.04))
    neck.name = f"Neck_{accent_hex}"
    assign_mat(neck, mat_skin)
    parts["neck"] = neck

    # Head
    head = add_primitive("uv_sphere", segments=24, ring_count=16,
                         radius=HEAD_R, location=(x, y, z_head))
    head.name = f"Head_{accent_hex}"
    assign_mat(head, mat_skin)
    parts["head"] = head

    # Eyes (simple white spheres + accent pupils)
    mat_eye_white = new_material(f"EyeWhite_{accent_hex}", (0.9, 0.9, 0.95, 1.0),
                                 roughness=0.1, metallic=0.0)
    mat_eye_pupil = new_material(f"Pupil_{accent_hex}", (0.05, 0.05, 0.1, 1.0),
                                 roughness=0.05, metallic=0.0)

    for side, ex in (("L", -0.10), ("R", 0.10)):
        ey = add_primitive("uv_sphere", segments=8, ring_count=6,
                           radius=0.06, location=(x + ex, y - HEAD_R * 0.78, z_head + 0.04))
        ey.name = f"Eye_{side}_{accent_hex}"
        assign_mat(ey, mat_eye_white)
        parts[f"eye_{side}"] = ey

        pupil = add_primitive("uv_sphere", segments=6, ring_count=4,
                              radius=0.035, location=(x + ex, y - HEAD_R * 0.84, z_head + 0.04))
        pupil.name = f"Pupil_{side}_{accent_hex}"
        assign_mat(pupil, mat_eye_pupil)
        parts[f"pupil_{side}"] = pupil

    parts["mat_armor"]  = mat_armor
    parts["mat_accent"] = mat_accent
    parts["mat_skin"]   = mat_skin
    parts["z_head"]     = z_head
    parts["z_torso"]    = z_torso
    parts["x"] = x
    parts["y"] = y
    return parts


# ---------------------------------------------------------------------------
# Agent 1 — Nova Strategy  (#f59e0b amber)
# ---------------------------------------------------------------------------

def build_nova_strategy(x_offset: float = 0.0):
    """Amber visor commander with scarf."""
    ACC = "#f59e0b"
    acc_lin = hex_to_linear(ACC)
    mat_acc = new_material("Nova_Accent", acc_lin,
                           emission_color=acc_lin, emission_strength=2.0,
                           roughness=0.15, metallic=0.5)

    plat = build_platform(x_offset, ACC)
    parts = build_body(x_offset, accent_hex=ACC)
    zh = parts["z_head"]
    xt = parts["x"]

    # Visor (flat torus over upper face)
    visor = add_primitive("torus", major_radius=0.26, minor_radius=0.045,
                          location=(xt, -HEAD_R * 0.6, zh + 0.07))
    visor.name = "Nova_Visor"
    set_transform(visor, loc=(xt, -HEAD_R * 0.6, zh + 0.07), rot=(75, 0, 0))
    assign_mat(visor, mat_acc)

    # Visor lens (flat disc)
    lens = add_primitive("cylinder", vertices=24, radius=0.22, depth=0.015,
                         location=(xt, -HEAD_R * 0.7, zh + 0.08))
    lens.name = "Nova_Lens"
    lens_mat = new_material("Nova_Lens_Mat",
                            (acc_lin[0], acc_lin[1], acc_lin[2], 0.5),
                            emission_color=acc_lin, emission_strength=1.5,
                            alpha=0.5, roughness=0.05, metallic=0.0)
    assign_mat(lens, lens_mat)
    set_transform(lens, loc=(xt, -HEAD_R * 0.72, zh + 0.07), rot=(90, 0, 0))

    # Scarf (subdivided plane wrapped around neck)
    bpy.ops.mesh.primitive_plane_add(size=0.5, location=(xt, 0, parts["z_torso"] + 0.18))
    scarf = bpy.context.active_object
    scarf.name = "Nova_Scarf"
    set_transform(scarf, loc=(xt, 0, parts["z_torso"] + 0.18),
                  scale=(0.55, 0.3, 0.18))
    assign_mat(scarf, mat_acc)

    # Shoulder pauldrons
    for sx in (-0.30, 0.30):
        paul = add_primitive("uv_sphere", segments=12, ring_count=8,
                             radius=0.11, location=(xt + sx, 0, parts["z_torso"] + 0.12))
        paul.name = f"Nova_Pauldron_{sx}"
        set_transform(paul, loc=(xt + sx, 0, parts["z_torso"] + 0.12),
                      scale=(1.0, 0.6, 0.7))
        assign_mat(paul, parts["mat_armor"])

    parent_to(visor, parts["head"])
    parent_to(lens, parts["head"])
    parent_to(scarf, parts["torso"])


# ---------------------------------------------------------------------------
# Agent 2 — Pixel Marketing  (#ec4899 magenta)
# ---------------------------------------------------------------------------

def build_pixel_marketing(x_offset: float = 1.8):
    """Magenta hair + oversized headphones creative blaster."""
    ACC = "#ec4899"
    acc_lin = hex_to_linear(ACC)
    mat_acc = new_material("Pixel_Accent", acc_lin,
                           emission_color=acc_lin, emission_strength=2.5,
                           roughness=0.1, metallic=0.3)
    mat_hair = new_material("Pixel_Hair", acc_lin,
                            emission_color=acc_lin, emission_strength=1.0,
                            roughness=0.5, metallic=0.0)

    plat = build_platform(x_offset, ACC)
    parts = build_body(x_offset, accent_hex=ACC)
    zh = parts["z_head"]
    xt = parts["x"]

    # Spiky hair (5 cones)
    hair_positions = [
        (0,    0.05, 0.22),   # center top
        (-0.13, 0.0, 0.18),   # left-front
        (0.13,  0.0, 0.18),   # right-front
        (-0.18, 0.0, 0.10),   # left-back
        (0.18,  0.0, 0.10),   # right-back
    ]
    for i, (hx, hy, hz) in enumerate(hair_positions):
        spike = add_primitive("cone", vertices=6, radius1=0.07, radius2=0.0,
                              depth=0.25, location=(xt + hx, hy, zh + hz))
        spike.name = f"Pixel_Hair_{i}"
        tilt = math.degrees(math.atan2(hx, hz)) * 0.4
        set_transform(spike, loc=(xt + hx, hy, zh + hz), rot=(0, tilt, 0))
        assign_mat(spike, mat_hair)
        parent_to(spike, parts["head"])

    # Headphone band (half-torus arc over head)
    band = add_primitive("torus", major_radius=HEAD_R * 1.05, minor_radius=0.04,
                         location=(xt, 0, zh))
    band.name = "Pixel_HpBand"
    set_transform(band, loc=(xt, 0, zh), rot=(0, 90, 0), scale=(1.0, 0.2, 1.0))
    assign_mat(band, parts["mat_armor"])
    parent_to(band, parts["head"])

    # Headphone cups (L + R)
    for sx in (-1.0, 1.0):
        cup = add_primitive("cylinder", vertices=20, radius=0.12, depth=0.06,
                            location=(xt + sx * (HEAD_R * 1.05 + 0.03), 0, zh))
        cup.name = f"Pixel_HpCup_{'L' if sx < 0 else 'R'}"
        set_transform(cup, loc=(xt + sx * (HEAD_R + 0.06), 0, zh), rot=(0, 90, 0))
        assign_mat(cup, mat_acc)
        parent_to(cup, parts["head"])

    # Mini floating camera prop (cube with lens)
    cam_body = add_primitive("cube", location=(xt + 0.45, -0.2, parts["z_torso"] + 0.05))
    cam_body.name = "Pixel_CamBody"
    set_transform(cam_body, loc=(xt + 0.45, -0.2, parts["z_torso"] + 0.05),
                  scale=(0.09, 0.07, 0.07))
    assign_mat(cam_body, parts["mat_armor"])

    cam_lens = add_primitive("cylinder", vertices=16, radius=0.04, depth=0.06,
                             location=(xt + 0.45, -0.27, parts["z_torso"] + 0.05))
    cam_lens.name = "Pixel_CamLens"
    set_transform(cam_lens, loc=(xt + 0.45, -0.27, parts["z_torso"] + 0.05), rot=(90, 0, 0))
    assign_mat(cam_lens, mat_acc)


# ---------------------------------------------------------------------------
# Agent 3 — Rocket Sales  (#fb923c orange)
# ---------------------------------------------------------------------------

def build_rocket_sales(x_offset: float = 3.6):
    """Orange rocket booster pack + scout armor forward-leaner."""
    ACC = "#fb923c"
    acc_lin = hex_to_linear(ACC)
    mat_acc = new_material("Rocket_Accent", acc_lin,
                           emission_color=acc_lin, emission_strength=2.2,
                           roughness=0.2, metallic=0.6)
    mat_exhaust = new_material("Rocket_Exhaust",
                               hex_to_linear("#fff3b0"),
                               emission_color=hex_to_linear("#ffbd2e"),
                               emission_strength=4.0, roughness=0.0, metallic=0.0)

    plat = build_platform(x_offset, ACC)
    parts = build_body(x_offset, accent_hex=ACC)
    zh = parts["z_head"]
    xt = parts["x"]
    zt = parts["z_torso"]

    # Rocket booster backpack (box)
    pack = add_primitive("cube", location=(xt, 0.28, zt))
    pack.name = "Rocket_Pack"
    set_transform(pack, loc=(xt, 0.28, zt), scale=(0.18, 0.10, 0.22))
    assign_mat(pack, parts["mat_armor"])
    parent_to(pack, parts["torso"])

    # Thruster tubes (2x cylinders)
    for tx in (-0.09, 0.09):
        thrust = add_primitive("cylinder", vertices=16, radius=0.055, depth=0.18,
                               location=(xt + tx, 0.38, zt - 0.10))
        thrust.name = f"Rocket_Thruster_{tx}"
        assign_mat(thrust, mat_acc)
        parent_to(thrust, pack)

        # Exhaust glow disc
        exhaust = add_primitive("cylinder", vertices=16, radius=0.055, depth=0.02,
                                location=(xt + tx, 0.38, zt - 0.20))
        exhaust.name = f"Rocket_Exhaust_{tx}"
        assign_mat(exhaust, mat_exhaust)
        parent_to(exhaust, thrust)

    # Scout visor/helmet crest (narrow wedge on forehead)
    crest = add_primitive("cone", vertices=4, radius1=0.08, radius2=0.02,
                          depth=0.18, location=(xt, -HEAD_R * 0.5, zh + HEAD_R * 0.8))
    crest.name = "Rocket_Crest"
    set_transform(crest, loc=(xt, -HEAD_R * 0.5, zh + HEAD_R * 0.8), rot=(-30, 0, 0))
    assign_mat(crest, mat_acc)
    parent_to(crest, parts["head"])

    # CRM data pad (thin tablet in hand)
    pad = add_primitive("cube", location=(xt - 0.38, -0.18, zt - 0.05))
    pad.name = "Rocket_DataPad"
    set_transform(pad, loc=(xt - 0.38, -0.18, zt - 0.05), scale=(0.10, 0.015, 0.14))
    pad_mat = new_material("Rocket_Pad", (0.05, 0.05, 0.08, 1.0),
                           emission_color=acc_lin, emission_strength=1.0,
                           roughness=0.1, metallic=0.2)
    assign_mat(pad, pad_mat)


# ---------------------------------------------------------------------------
# Agent 4 — Ledger Finance  (#38bdf8 sky blue)
# ---------------------------------------------------------------------------

def build_ledger_finance(x_offset: float = 5.4):
    """Sky blue glass holographic shield/tablet analyst."""
    ACC = "#38bdf8"
    acc_lin = hex_to_linear(ACC)
    mat_acc = new_material("Ledger_Accent", acc_lin,
                           emission_color=acc_lin, emission_strength=2.0,
                           roughness=0.1, metallic=0.5)
    mat_glass = new_material("Ledger_Glass",
                             (acc_lin[0] * 0.5, acc_lin[1] * 0.5, acc_lin[2] * 0.5, 0.3),
                             emission_color=acc_lin, emission_strength=1.2,
                             alpha=0.3, roughness=0.0, metallic=0.0)

    plat = build_platform(x_offset, ACC)
    parts = build_body(x_offset, accent_hex=ACC)
    zh = parts["z_head"]
    xt = parts["x"]
    zt = parts["z_torso"]

    # Holographic shield/tablet (large transparent plane)
    shield = add_primitive("plane", size=0.65, location=(xt - 0.45, -0.15, zt))
    shield.name = "Ledger_Shield"
    set_transform(shield, loc=(xt - 0.45, -0.15, zt), rot=(80, 0, -15),
                  scale=(0.85, 1.0, 1.2))
    assign_mat(shield, mat_glass)

    # Shield frame border (thin wireframe feel — 4 thin cubes)
    frame_parts = [
        (0,    0,  0.32, (0.65, 0.02, 0.02)),  # top
        (0,    0, -0.32, (0.65, 0.02, 0.02)),  # bottom
        (-0.32, 0, 0,    (0.02, 0.02, 0.65)),  # left
        ( 0.32, 0, 0,    (0.02, 0.02, 0.65)),  # right
    ]
    for fx, fy, fz, fscale in frame_parts:
        fb = add_primitive("cube", location=(xt - 0.45 + fx, -0.15, zt + fz))
        fb.name = f"Ledger_Frame_{fx}_{fz}"
        set_transform(fb, loc=(xt - 0.45 + fx, -0.15, zt + fz),
                      rot=(80, 0, -15), scale=fscale)
        assign_mat(fb, mat_acc)

    # HUD data lines on shield (tiny emissive strips)
    for row in range(4):
        strip = add_primitive("plane", size=0.3,
                              location=(xt - 0.45, -0.14, zt - 0.15 + row * 0.12))
        strip.name = f"Ledger_HUD_{row}"
        set_transform(strip, loc=(xt - 0.45, -0.14, zt - 0.15 + row * 0.12),
                      rot=(80, 0, -15), scale=(0.5, 1.0, 0.06))
        assign_mat(strip, mat_acc)

    # Glasses (small tori on face)
    for gx in (-0.10, 0.10):
        glass = add_primitive("torus", major_radius=0.06, minor_radius=0.012,
                              location=(xt + gx, -HEAD_R * 0.78, zh + 0.04))
        glass.name = f"Ledger_Glass_Frame_{gx}"
        set_transform(glass, loc=(xt + gx, -HEAD_R * 0.78, zh + 0.04), rot=(90, 0, 0))
        assign_mat(glass, mat_acc)
        parent_to(glass, parts["head"])


# ---------------------------------------------------------------------------
# Agent 5 — Ops Pilot  (#a3e635 lime green)
# ---------------------------------------------------------------------------

def build_ops_pilot(x_offset: float = 7.2):
    """Lime green compact utility armor + pilot goggles."""
    ACC = "#a3e635"
    acc_lin = hex_to_linear(ACC)
    mat_acc = new_material("Ops_Accent", acc_lin,
                           emission_color=acc_lin, emission_strength=2.3,
                           roughness=0.2, metallic=0.4)

    plat = build_platform(x_offset, ACC)
    parts = build_body(x_offset, accent_hex=ACC)
    zh = parts["z_head"]
    xt = parts["x"]
    zt = parts["z_torso"]

    # Pilot helmet (partial shell over head)
    helmet = add_primitive("uv_sphere", segments=20, ring_count=12,
                           radius=HEAD_R * 1.08, location=(xt, 0, zh + 0.04))
    helmet.name = "Ops_Helmet"
    set_transform(helmet, loc=(xt, 0, zh + 0.04), scale=(1.0, 1.0, 0.65))

    # Cut bottom of helmet: scale to cover only top half
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(helmet.data)
    for v in bm.verts:
        if v.co.z < -0.05:
            v.select = True
        else:
            v.select = False
    bpy.ops.mesh.delete(type="VERT")
    bpy.ops.object.mode_set(mode="OBJECT")
    assign_mat(helmet, parts["mat_armor"])
    parent_to(helmet, parts["head"])

    # Goggles (2 tori + bridge)
    for gx, side in ((-0.11, "L"), (0.11, "R")):
        goggle = add_primitive("torus", major_radius=0.075, minor_radius=0.02,
                               location=(xt + gx, -HEAD_R * 0.72, zh + 0.06))
        goggle.name = f"Ops_Goggle_{side}"
        set_transform(goggle, loc=(xt + gx, -HEAD_R * 0.72, zh + 0.06), rot=(90, 0, 0))
        assign_mat(goggle, mat_acc)
        parent_to(goggle, parts["head"])

        # Goggle lens (emissive disc)
        gl = add_primitive("cylinder", vertices=16, radius=0.060, depth=0.012,
                           location=(xt + gx, -HEAD_R * 0.79, zh + 0.06))
        gl.name = f"Ops_GoggleLens_{side}"
        goggle_lens_mat = new_material(f"Ops_GlassLens_{side}",
                                       (acc_lin[0] * 0.3, acc_lin[1] * 0.3, acc_lin[2] * 0.3, 0.6),
                                       emission_color=acc_lin, emission_strength=2.0,
                                       alpha=0.6, roughness=0.0, metallic=0.0)
        assign_mat(gl, goggle_lens_mat)
        set_transform(gl, loc=(xt + gx, -HEAD_R * 0.79, zh + 0.06), rot=(90, 0, 0))
        parent_to(gl, parts["head"])

    # Goggle bridge
    bridge = add_primitive("cube", location=(xt, -HEAD_R * 0.72, zh + 0.06))
    bridge.name = "Ops_GoggleBridge"
    set_transform(bridge, loc=(xt, -HEAD_R * 0.72, zh + 0.06), scale=(0.04, 0.015, 0.015))
    assign_mat(bridge, parts["mat_armor"])
    parent_to(bridge, parts["head"])

    # Utility belt (torus around waist)
    belt = add_primitive("torus", major_radius=TORSO_R * 1.05, minor_radius=0.04,
                         location=(xt, 0, zt - 0.15))
    belt.name = "Ops_Belt"
    assign_mat(belt, mat_acc)
    parent_to(belt, parts["torso"])

    # Belt pouches (3 small boxes on the belt)
    for bx, by in ((-0.15, -TORSO_R), (0, -TORSO_R * 1.05), (0.15, -TORSO_R)):
        pouch = add_primitive("cube", location=(xt + bx, by, zt - 0.15))
        pouch.name = f"Ops_Pouch_{bx}"
        set_transform(pouch, loc=(xt + bx, by, zt - 0.15), scale=(0.055, 0.04, 0.055))
        assign_mat(pouch, parts["mat_armor"])
        parent_to(pouch, belt)

    # Shoulder antenna
    antenna = add_primitive("cylinder", vertices=6, radius=0.018, depth=0.28,
                            location=(xt + TORSO_R, 0, zt + 0.25))
    antenna.name = "Ops_Antenna"
    set_transform(antenna, loc=(xt + TORSO_R + 0.05, -0.05, zt + 0.28), rot=(5, 15, 0))
    assign_mat(antenna, parts["mat_armor"])
    parent_to(antenna, parts["torso"])

    # Antenna tip glow
    tip = add_primitive("uv_sphere", segments=8, ring_count=6,
                        radius=0.03, location=(xt + TORSO_R + 0.07, -0.06, zt + 0.44))
    tip.name = "Ops_AntennaTip"
    assign_mat(tip, mat_acc)
    parent_to(tip, antenna)


# ---------------------------------------------------------------------------
# Camera setup — isometric lineup shot
# ---------------------------------------------------------------------------

def setup_camera():
    """Orthographic front-facing camera framing all 5 characters.

    Characters span X = 0..7.2, Y = 0, Z = 0..~2.
    Render aspect = 6000/1200 = 5:1.
    ortho_scale = view height.  View width = ortho_scale * aspect.
    We want ~9 units wide with 0.9 unit padding each side → width ≈ 10.
    ortho_scale = 10 / 5 = 2.0.  Add small vertical padding → 2.4.
    Camera sits in front of the lineup (Y negative) looking straight at it.
    """
    # Center of the lineup (X midpoint, height midpoint)
    cx = 3.6   # mid of 0..7.2
    cz = 1.1   # mid of 0..~2.2

    bpy.ops.object.camera_add(location=(cx, -8, cz))
    cam_obj = bpy.context.active_object
    cam_obj.name = "LineupCamera"
    # Look straight forward (+Y direction): rotate 90° around X axis
    cam_obj.rotation_euler = Euler((math.radians(90), 0, 0), "XYZ")

    cam = cam_obj.data
    cam.type = "ORTHO"
    cam.ortho_scale = 2.4   # view height = 2.4 units → width = 12 units at 5:1

    bpy.context.scene.camera = cam_obj


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main():
    print("=" * 60)
    print("Nova Command Unit — building 5 characters…")
    print("=" * 60)

    init_scene()
    add_scene_lights()

    print("[1/5] Nova Strategy (amber)…")
    build_nova_strategy(x_offset=0.0)

    print("[2/5] Pixel Marketing (magenta)…")
    build_pixel_marketing(x_offset=1.8)

    print("[3/5] Rocket Sales (orange)…")
    build_rocket_sales(x_offset=3.6)

    print("[4/5] Ledger Finance (sky blue)…")
    build_ledger_finance(x_offset=5.4)

    print("[5/5] Ops Pilot (lime green)…")
    build_ops_pilot(x_offset=7.2)

    setup_camera()

    print()
    print("✓ All 5 characters built successfully!")
    print()
    print("Next steps:")
    print("  1. Press Numpad 0  → look through the lineup camera")
    print("  2. Press F12       → render the lineup (6000×1200)")
    print("  3. Save render to  /public/assets/agents/agent-lineup-future-office-v1.png")
    print()
    print("See blender_characters/GUIDE.md for refinement & export instructions.")


main()
