"""
VRoid Lineup — Blender 3D Import Script
=======================================
Business Playground: AI Agents Command Center
mptanalytics.com

Imports 5 VRoid Studio characters (.vrm), one per AI agent, lines them up,
applies a neon accent recolor to their hair + outfit (leaving skin/face natural),
adds glowing platforms, scene lights, and an orthographic camera, then is ready
to render a 6000x1200 px lineup sprite sheet.

Run from Blender's Scripting workspace:
  1. Open Blender
  2. Switch to "Scripting" workspace (top menu)
  3. Click "Open" and load this file
  4. Click "Run Script" (>) or press Alt+P

Prerequisites:
  - The "VRM Add-on for Blender" must be installed and enabled
    (https://github.com/saturday06/VRM-Addon-for-Blender/releases)
  - 5 exported .vrm files in blender_characters/vrm/ named exactly:
        nova_strategy.vrm
        pixel_marketing.vrm
        rocket_sales.vrm
        ledger_finance.vrm
        ops_pilot.vrm
    See blender_characters/VROID_RECIPES.md for how to build/export them.

Blender version: 4.x / 5.x compatible (EEVEE attribute changes handled)
"""

import bpy
import os
import math
from mathutils import Vector, Euler

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

# Folder that holds the exported .vrm files. Edit this if you saved them
# somewhere else.
VRM_DIR = r"c:\Users\Mhaiz\Documents\Codex\2026-06-09\bussiness-playground-playground-ai-agents\blender_characters\vrm"

# ---------------------------------------------------------------------------
# Agent definitions — prefix, display name, accent hex, X position, .vrm file
# ---------------------------------------------------------------------------

AGENTS = [
    {"prefix": "Nova",   "name": "Nova Strategy",   "color": "#f59e0b", "x": 0.0, "file": "nova_strategy.vrm"},
    {"prefix": "Pixel",  "name": "Pixel Marketing", "color": "#ec4899", "x": 2.2, "file": "pixel_marketing.vrm"},
    {"prefix": "Rocket", "name": "Rocket Sales",    "color": "#fb923c", "x": 4.4, "file": "rocket_sales.vrm"},
    {"prefix": "Ledger", "name": "Ledger Finance",  "color": "#38bdf8", "x": 6.6, "file": "ledger_finance.vrm"},
    {"prefix": "Ops",    "name": "Ops Pilot",       "color": "#a3e635", "x": 8.8, "file": "ops_pilot.vrm"},
]

# Material-name keywords used to decide what gets recolored.
# VRoid/VRM materials are named like "N00_000_00_Body_00_SKIN", "..._Hair_00_HAIR",
# "..._Cloth_00_CLOTH", etc.
SKIN_KEYWORDS   = {"skin", "face", "eye", "lash", "brow", "mouth", "teeth", "tooth", "body"}
HAIR_KEYWORDS   = {"hair"}
OUTFIT_KEYWORDS = {"cloth", "outfit", "tops", "top", "bottoms", "bottom", "onepiece",
                   "coat", "jacket", "shoe", "costume", "dress", "pants", "skirt"}

# ---------------------------------------------------------------------------
# Utility helpers
# ---------------------------------------------------------------------------

def hex_to_linear(hex_color: str) -> tuple:
    """Convert #RRGGBB hex to linear-space (R, G, B, 1.0) for Blender materials."""
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    # Gamma 2.2 correction: sRGB -> linear
    return (r ** 2.2, g ** 2.2, b ** 2.2, 1.0)


def deselect_all():
    bpy.ops.object.select_all(action="DESELECT")


def get_object_names() -> set:
    """Return a snapshot of all current object names in the scene."""
    return set(obj.name for obj in bpy.data.objects)


def get_new_objects(before: set) -> list:
    """Return objects added since the snapshot was taken."""
    return [bpy.data.objects[name]
            for name in bpy.data.objects.keys()
            if name not in before]


# ---------------------------------------------------------------------------
# Scene initialisation
# ---------------------------------------------------------------------------

def init_scene():
    """Remove everything in the scene and configure world + render settings."""
    print("  Clearing scene...")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    # Purge any orphaned data blocks left over from default objects
    try:
        bpy.ops.outliner.orphans_purge(do_recursive=True)
    except RuntimeError:
        pass

    # World background — deep navy (#03050d)
    world = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg is None:
        bg = world.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value   = hex_to_linear("#03050d")
    bg.inputs["Strength"].default_value = 0.1

    # Render engine and output
    scene = bpy.context.scene
    scene.render.engine       = "BLENDER_EEVEE"
    scene.render.resolution_x = 6000
    scene.render.resolution_y = 1200
    scene.render.film_transparent = True

    # EEVEE quality settings — some attributes were removed in Blender 4.2+/5.x
    eevee = scene.eevee
    for attr, val in [
        ("use_bloom",      True),
        ("bloom_threshold", 0.8),
        ("bloom_intensity", 0.5),
        ("bloom_radius",    4.0),
        ("use_gtao",        True),
    ]:
        try:
            setattr(eevee, attr, val)
        except AttributeError:
            pass  # attribute no longer exists in this Blender version

    print("  Scene ready.")


# ---------------------------------------------------------------------------
# Scene lights
# ---------------------------------------------------------------------------

def add_scene_lights():
    """Add key, fill, and rim lights tuned for a neon cyberpunk lineup."""
    lights = [
        # (name,        type,    location,         color_hex,  energy, area_size)
        ("Key",       "SUN",   (4.4, -6,   8),   "#ffffff",  8.0,    None),
        ("FrontFill", "SUN",   (4.4, -10,  2),   "#c8dff5",  4.0,    None),
        ("CyanFill",  "AREA",  (4.4, -5,   4),   "#00f0ff",  400.0,  10.0),
        ("PinkRim",   "AREA",  (4.4,  4,   3),   "#ff00a0",  200.0,  10.0),
    ]

    for name, ltype, loc, color_hex, energy, area_size in lights:
        bpy.ops.object.light_add(type=ltype, location=loc)
        light_obj = bpy.context.active_object
        light_obj.name = f"Light_{name}"
        light = light_obj.data
        light.color  = hex_to_linear(color_hex)[:3]
        light.energy = energy
        if ltype == "AREA" and area_size is not None:
            light.size = area_size

    print("  Lights added.")


# ---------------------------------------------------------------------------
# Material creation
# ---------------------------------------------------------------------------

def make_hair_material(prefix: str, accent_hex: str) -> bpy.types.Material:
    """Accent-colored material for hair, with a mild emission glow."""
    accent_lin = hex_to_linear(accent_hex)
    mat_name   = f"{prefix}_HairMat"

    if mat_name in bpy.data.materials:
        return bpy.data.materials[mat_name]

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    output = nodes.new("ShaderNodeOutputMaterial"); output.location = (600, 0)
    bsdf   = nodes.new("ShaderNodeBsdfPrincipled");  bsdf.location   = (100, 100)
    bsdf.inputs["Base Color"].default_value = accent_lin
    bsdf.inputs["Metallic"].default_value   = 0.1
    bsdf.inputs["Roughness"].default_value  = 0.4

    emission = nodes.new("ShaderNodeEmission"); emission.location = (100, -150)
    emission.inputs["Color"].default_value    = accent_lin
    emission.inputs["Strength"].default_value = 1.0

    mix = nodes.new("ShaderNodeMixShader"); mix.location = (400, 0)
    mix.inputs["Fac"].default_value = 0.25   # 25% emission glow

    links.new(bsdf.outputs["BSDF"],         mix.inputs[1])
    links.new(emission.outputs["Emission"], mix.inputs[2])
    links.new(mix.outputs["Shader"],        output.inputs["Surface"])

    # Viewport color for solid-shading preview
    mat.diffuse_color = accent_lin
    return mat


def make_outfit_material(prefix: str, accent_hex: str) -> bpy.types.Material:
    """Dark navy outfit material with a subtle accent emission trim (sci-fi look)."""
    accent_lin = hex_to_linear(accent_hex)
    dark_lin   = hex_to_linear("#0a1021")
    mat_name   = f"{prefix}_OutfitMat"

    if mat_name in bpy.data.materials:
        return bpy.data.materials[mat_name]

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    output = nodes.new("ShaderNodeOutputMaterial"); output.location = (600, 0)
    bsdf   = nodes.new("ShaderNodeBsdfPrincipled");  bsdf.location   = (100, 100)
    bsdf.inputs["Base Color"].default_value = dark_lin
    bsdf.inputs["Metallic"].default_value   = 0.6
    bsdf.inputs["Roughness"].default_value  = 0.35

    emission = nodes.new("ShaderNodeEmission"); emission.location = (100, -150)
    emission.inputs["Color"].default_value    = accent_lin
    emission.inputs["Strength"].default_value = 1.5

    mix = nodes.new("ShaderNodeMixShader"); mix.location = (400, 0)
    mix.inputs["Fac"].default_value = 0.15   # subtle accent glow trim

    links.new(bsdf.outputs["BSDF"],         mix.inputs[1])
    links.new(emission.outputs["Emission"], mix.inputs[2])
    links.new(mix.outputs["Shader"],        output.inputs["Surface"])

    mat.diffuse_color = dark_lin
    return mat


def _classify_material(mat_name_lower: str) -> str:
    """
    Decide how a VRM material should be treated based on its name.
    Returns one of: 'skin' (leave untouched), 'hair', 'outfit', 'other'.
    Skin is checked first so 'Body...SKIN' is never recolored.
    """
    if any(kw in mat_name_lower for kw in SKIN_KEYWORDS):
        return "skin"
    if any(kw in mat_name_lower for kw in HAIR_KEYWORDS):
        return "hair"
    if any(kw in mat_name_lower for kw in OUTFIT_KEYWORDS):
        return "outfit"
    return "other"


def recolor_agent(objects: list, prefix: str, accent_hex: str):
    """
    Walk every mesh in `objects` and, per material slot, recolor hair and outfit
    to the agent accent while leaving skin/face/eyes untouched. Materials that
    can't be classified are left as-is (keeps VRoid's textures intact).
    """
    mat_hair   = make_hair_material(prefix, accent_hex)
    mat_outfit = make_outfit_material(prefix, accent_hex)

    counts = {"skin": 0, "hair": 0, "outfit": 0, "other": 0}

    for obj in objects:
        if obj.type != "MESH" or obj.data is None:
            continue
        for i, slot_mat in enumerate(obj.data.materials):
            if slot_mat is None:
                continue
            kind = _classify_material(slot_mat.name.lower())
            counts[kind] += 1
            if kind == "hair":
                obj.data.materials[i] = mat_hair
            elif kind == "outfit":
                obj.data.materials[i] = mat_outfit
            # 'skin' and 'other' are intentionally left untouched

    print(f"  [{prefix}] Recolored — hair:{counts['hair']} outfit:{counts['outfit']} "
          f"| kept skin:{counts['skin']} other:{counts['other']}")


# ---------------------------------------------------------------------------
# Glowing platform
# ---------------------------------------------------------------------------

def add_platform(x: float, accent_hex: str, prefix: str) -> bpy.types.Object:
    """Dark disc platform with a glowing accent torus ring at position x."""
    accent_lin = hex_to_linear(accent_hex)
    dark_lin   = hex_to_linear("#0a1021")

    deselect_all()
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=48, radius=0.6, depth=0.05, location=(x, 0, 0),
    )
    disc = bpy.context.active_object
    disc.name = f"{prefix}_Platform"

    mat_base = bpy.data.materials.new(f"{prefix}_PlatformBase")
    mat_base.use_nodes = True
    pb = mat_base.node_tree.nodes["Principled BSDF"]
    pb.inputs["Base Color"].default_value = dark_lin
    pb.inputs["Metallic"].default_value   = 0.7
    pb.inputs["Roughness"].default_value  = 0.3
    disc.data.materials.append(mat_base)

    deselect_all()
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.6, minor_radius=0.02, location=(x, 0, 0.03),
    )
    ring = bpy.context.active_object
    ring.name = f"{prefix}_PlatformRing"

    mat_ring = bpy.data.materials.new(f"{prefix}_PlatformGlow")
    mat_ring.use_nodes = True
    nodes = mat_ring.node_tree.nodes
    links = mat_ring.node_tree.links
    nodes.clear()
    out  = nodes.new("ShaderNodeOutputMaterial"); out.location  = (400, 0)
    emit = nodes.new("ShaderNodeEmission");        emit.location = (100, 0)
    emit.inputs["Color"].default_value    = accent_lin
    emit.inputs["Strength"].default_value = 5.0
    links.new(emit.outputs["Emission"], out.inputs["Surface"])
    ring.data.materials.append(mat_ring)

    ring.parent = disc
    ring.matrix_parent_inverse = disc.matrix_world.inverted()
    return disc


# ---------------------------------------------------------------------------
# VRM import
# ---------------------------------------------------------------------------

def vrm_addon_available() -> bool:
    """Check whether the VRM import operator is registered."""
    return hasattr(bpy.ops.import_scene, "vrm")


def import_vrm(prefix: str, x_offset: float, vrm_path: str) -> dict:
    """
    Import a .vrm file and rename newly created objects with `prefix_`.
    Offsets only the top-level (root) objects so the whole rig moves once.
    Returns dict with keys 'all', 'meshes', 'armature'.
    """
    print(f"  Importing VRM for {prefix}: {os.path.basename(vrm_path)}")

    if not os.path.exists(vrm_path):
        print(f"  [{prefix}] WARNING: file not found -> {vrm_path}")
        print(f"  [{prefix}] Skipping. See VROID_RECIPES.md for how to export it.")
        return {"all": [], "meshes": [], "armature": None}

    before = get_object_names()

    try:
        bpy.ops.import_scene.vrm(filepath=vrm_path)
    except Exception as e:
        print(f"  [{prefix}] ERROR importing VRM: {e}")
        return {"all": [], "meshes": [], "armature": None}

    new_objs = get_new_objects(before)
    if not new_objs:
        print(f"  [{prefix}] WARNING: no objects imported.")
        return {"all": [], "meshes": [], "armature": None}

    # Capture parent relationships among the new objects BEFORE renaming, so we
    # can reliably identify which objects are roots of this import.
    new_obj_set = set(new_objs)

    armature = None
    meshes   = []
    for obj in new_objs:
        obj.name = f"{prefix}_{obj.name}"
        if obj.type == "ARMATURE":
            armature = obj
        elif obj.type == "MESH":
            meshes.append(obj)

    # Offset only root objects (those whose parent is not part of this import) so
    # the whole hierarchy translates exactly once instead of compounding.
    for obj in new_objs:
        if obj.parent is None or obj.parent not in new_obj_set:
            obj.location.x += x_offset

    print(f"  [{prefix}] imported {len(new_objs)} objects "
          f"({len(meshes)} meshes, armature={'yes' if armature else 'no'})")

    return {"all": new_objs, "meshes": meshes, "armature": armature}


# ---------------------------------------------------------------------------
# Camera setup
# ---------------------------------------------------------------------------

def setup_camera():
    """
    Orthographic front-facing camera framing all 5 characters.
    Characters span X = 0..8.8, centred at 4.4. Render aspect 6000/1200 = 5:1.
    """
    deselect_all()
    bpy.ops.object.camera_add(location=(4.4, -8, 1.2))
    cam_obj = bpy.context.active_object
    cam_obj.name = "LineupCamera"
    cam_obj.rotation_euler = Euler(
        (math.radians(90), math.radians(0), math.radians(0)), "XYZ"
    )
    cam = cam_obj.data
    cam.type        = "ORTHO"
    cam.ortho_scale = 3.2   # view height = 3.2 units (VRoid chars ~1.5 m + platform)

    bpy.context.scene.camera = cam_obj
    print("  Camera set up (orthographic, looking at lineup).")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print("=" * 60)
    print("VRoid Lineup — importing 5 VRoid characters...")
    print("=" * 60)

    if not vrm_addon_available():
        print()
        print("=" * 60)
        print("ERROR: VRM import add-on is not installed/enabled.")
        print()
        print("FIX:")
        print("  1. Download the VRM Add-on for Blender:")
        print("     https://github.com/saturday06/VRM-Addon-for-Blender/releases")
        print("  2. Blender: Edit > Preferences > Add-ons > Install (pick the .zip)")
        print("  3. Enable the 'VRM format' checkbox")
        print("  4. Re-run this script")
        print("=" * 60)
        return

    init_scene()
    add_scene_lights()

    found_any = False
    for agent in AGENTS:
        prefix = agent["prefix"]
        print(f"\n[{prefix}] Setting up '{agent['name']}'...")

        # 1. Glowing platform (always added, even if the .vrm is missing)
        add_platform(agent["x"], agent["color"], prefix)

        # 2. Import the VRM character
        vrm_path = os.path.join(VRM_DIR, agent["file"])
        result = import_vrm(prefix, agent["x"], vrm_path)

        # 3. Recolor hair + outfit to the agent accent
        if result["meshes"]:
            found_any = True
            recolor_agent(result["meshes"], prefix, agent["color"])

    setup_camera()

    print()
    print("=" * 60)
    if found_any:
        print("Done. VRoid lineup assembled.")
    else:
        print("Finished, but NO .vrm files were imported.")
        print(f"Put your exports in: {VRM_DIR}")
        print("Expected filenames:")
        for agent in AGENTS:
            print(f"   {agent['file']}")
    print("=" * 60)
    print()
    print("Next steps:")
    print("  1. Press Numpad 0   -> look through the lineup camera")
    print("  2. Press F12        -> render the lineup (6000x1200)")
    print("  3. Save render to:")
    print("       public/assets/agents/agent-lineup-future-office-v1.png")
    print()
    print("Agents (left -> right):")
    for agent in AGENTS:
        print(f"  X={agent['x']:.1f}  {agent['name']:18s}  {agent['color']}  <- {agent['file']}")
    print()
    print("See blender_characters/VROID_RECIPES.md to build/export characters,")
    print("and blender_characters/GUIDE.md S0.9 for usage notes.")


main()
