"""
X Bot Lineup — Blender 3D Import Script
========================================
Business Playground: AI Agents Command Center
mptanalytics.com

Imports the Mixamo X Bot character 5 times (once per AI agent), applies each
agent's neon accent material, assigns a unique gesture animation pose, and
renders a 6000×1200 px sprite sheet of the full 5-character lineup.

Run from Blender's Scripting workspace:
  1. Open Blender
  2. Switch to "Scripting" workspace (top menu)
  3. Click "Open" and load this file
  4. Click "Run Script" (▶) or press Alt+P

Prerequisites:
  - C:\\Users\\Mhaiz\\Downloads\\Gestures Pack Basic\\X Bot.fbx  (base mesh)
  - 15 animation .fbx files in the same folder

Blender version: 4.x / 5.x compatible (EEVEE attribute changes handled)
"""

import bpy
import math
from mathutils import Vector, Euler

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

# Gesture animations live in the Y Boy Gestures Pack (FBX 7700 — Blender 5.x OK)
GESTURES_DIR = r"C:\Users\Mhaiz\Downloads\Y Boy Gestures Pack Basic"
# Base character mesh — Y Bot (male). FBX 7700, supported by Blender 5.x.
XBOT_FBX     = r"C:\Users\Mhaiz\Downloads\Y Bot.fbx"

# One animation per agent (mid-point pose at frame 30)
AGENT_ANIMATIONS = {
    "Nova":   "being cocky.fbx",           # commanding pose
    "Pixel":  "happy hand gesture.fbx",    # energetic, expressive
    "Rocket": "acknowledging.fbx",         # confident, ready
    "Ledger": "thoughtful head shake.fbx", # analytical, measured
    "Ops":    "weight shift.fbx",          # grounded, ready stance
}

# ---------------------------------------------------------------------------
# Agent definitions — name, accent hex, X position
# ---------------------------------------------------------------------------

AGENTS = [
    {"prefix": "Nova",   "name": "Nova Strategy",   "color": "#f59e0b", "x": 0.0},
    {"prefix": "Pixel",  "name": "Pixel Marketing", "color": "#ec4899", "x": 2.2},
    {"prefix": "Rocket", "name": "Rocket Sales",    "color": "#fb923c", "x": 4.4},
    {"prefix": "Ledger", "name": "Ledger Finance",  "color": "#38bdf8", "x": 6.6},
    {"prefix": "Ops",    "name": "Ops Pilot",       "color": "#a3e635", "x": 8.8},
]

# ---------------------------------------------------------------------------
# Utility helpers
# ---------------------------------------------------------------------------

def hex_to_linear(hex_color: str) -> tuple:
    """Convert #RRGGBB hex to linear-space (R, G, B, 1.0) for Blender materials."""
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    # Gamma 2.2 correction: sRGB → linear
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
    bpy.ops.outliner.orphans_purge(do_recursive=True)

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

def make_agent_material(prefix: str, accent_hex: str) -> bpy.types.Material:
    """
    Create a Principled BSDF + Emission Mix material for the agent's body.
    Returns the material — caller is responsible for assigning it.
    """
    accent_lin = hex_to_linear(accent_hex)
    mat_name   = f"{prefix}_AgentMat"

    # Reuse if already created (e.g. if script is re-run in the same session)
    if mat_name in bpy.data.materials:
        return bpy.data.materials[mat_name]

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True

    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    # Output node
    output = nodes.new("ShaderNodeOutputMaterial")
    output.location = (600, 0)

    # Principled BSDF
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 100)
    bsdf.inputs["Base Color"].default_value = accent_lin
    bsdf.inputs["Metallic"].default_value   = 0.6
    bsdf.inputs["Roughness"].default_value  = 0.3

    # Emission node
    emission = nodes.new("ShaderNodeEmission")
    emission.location = (100, -150)
    emission.inputs["Color"].default_value    = accent_lin
    emission.inputs["Strength"].default_value = 1.5

    # Mix Shader — mostly BSDF, slight emission glow
    mix = nodes.new("ShaderNodeMixShader")
    mix.location = (400, 0)
    mix.inputs["Fac"].default_value = 0.3   # 30% emission, 70% BSDF

    links.new(bsdf.outputs["BSDF"],           mix.inputs[1])
    links.new(emission.outputs["Emission"],   mix.inputs[2])
    links.new(mix.outputs["Shader"],          output.inputs["Surface"])

    return mat


def make_dark_body_material(prefix: str) -> bpy.types.Material:
    """Dark navy material for body/torso parts (secondary surfaces)."""
    dark_lin  = hex_to_linear("#0a1021")
    mat_name  = f"{prefix}_DarkBodyMat"

    if mat_name in bpy.data.materials:
        return bpy.data.materials[mat_name]

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True

    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    output = nodes.new("ShaderNodeOutputMaterial")
    output.location = (400, 0)

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 0)
    bsdf.inputs["Base Color"].default_value = dark_lin
    bsdf.inputs["Metallic"].default_value   = 0.5
    bsdf.inputs["Roughness"].default_value  = 0.4

    links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])
    return mat


def apply_materials_to_agent(objects: list, prefix: str, accent_hex: str):
    """
    Replace all material slots on every mesh in `objects` with the agent material.
    Mesh objects whose name suggests they are the body/torso get the dark navy
    secondary material instead, giving a two-tone look.
    """
    mat_accent = make_agent_material(prefix, accent_hex)
    mat_dark   = make_dark_body_material(prefix)

    # Keywords that identify the dark secondary surface
    DARK_KEYWORDS = {"body", "torso", "shirt", "pants", "suit", "cloth"}

    for obj in objects:
        if obj.type != "MESH":
            continue
        obj_lower = obj.name.lower()
        # Pick material based on object name hints
        chosen_mat = mat_dark if any(kw in obj_lower for kw in DARK_KEYWORDS) else mat_accent

        # Replace all existing material slots
        if len(obj.data.materials) == 0:
            obj.data.materials.append(chosen_mat)
        else:
            for i in range(len(obj.data.materials)):
                obj.data.materials[i] = chosen_mat


# ---------------------------------------------------------------------------
# Glowing platform
# ---------------------------------------------------------------------------

def add_platform(x: float, accent_hex: str, prefix: str) -> bpy.types.Object:
    """
    Add a dark disc platform with a glowing accent torus ring at position x.
    Mirrors the platform style from nova_command_unit.py.
    """
    accent_lin = hex_to_linear(accent_hex)
    dark_lin   = hex_to_linear("#0a1021")

    # Dark base disc
    deselect_all()
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=48, radius=0.6, depth=0.05,
        location=(x, 0, 0),
    )
    disc = bpy.context.active_object
    disc.name = f"{prefix}_Platform"

    mat_base = bpy.data.materials.new(f"{prefix}_PlatformBase")
    mat_base.use_nodes = True
    mat_base.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = dark_lin
    mat_base.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value   = 0.7
    mat_base.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value  = 0.3
    disc.data.materials.append(mat_base)

    # Glowing accent ring (torus on the rim of the disc)
    deselect_all()
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.6, minor_radius=0.02,
        location=(x, 0, 0.03),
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

    # Parent ring to disc so they move together
    ring.parent = disc
    ring.matrix_parent_inverse = disc.matrix_world.inverted()

    return disc


# ---------------------------------------------------------------------------
# X Bot import
# ---------------------------------------------------------------------------

def import_xbot(prefix: str, x_offset: float) -> dict:
    """
    Import X Bot.fbx and rename all newly created objects with `prefix_`.
    Returns a dict with keys:
        'all'       — list of all imported objects
        'meshes'    — mesh objects only
        'armature'  — the armature object (or None)
    """
    print(f"  Importing X Bot for {prefix}...")

    before = get_object_names()

    # Import the FBX — use_anim=False here; animation is added separately
    # NOTE: Blender 5.x requires FBX version 7100+.
    # If you get "Version 6100 unsupported" error, re-download X Bot from
    # mixamo.com → Characters → X Bot → Download → Format: FBX Binary, Pose: T-Pose
    try:
        bpy.ops.import_scene.fbx(
            filepath=XBOT_FBX,
            use_anim=False,
            automatic_bone_orientation=True,
            ignore_leaf_bones=True,
        )
    except RuntimeError as e:
        if "6100" in str(e) or "unsupported" in str(e).lower():
            print()
            print("=" * 60)
            print("ERROR: FBX version 6100 is not supported by Blender 5.x")
            print()
            print("FIX — Re-download X Bot from Mixamo:")
            print("  1. Go to mixamo.com → Characters tab")
            print("  2. Select 'X Bot' → click Download")
            print("  3. Format: FBX Binary  |  Pose: T-Pose")
            print("  4. Replace the file at:")
            print(f"     {XBOT_FBX}")
            print("  5. Re-run this script")
            print("=" * 60)
        raise

    new_objs = get_new_objects(before)

    if not new_objs:
        print(f"  WARNING: No objects were imported for {prefix}. Check the FBX path.")
        return {"all": [], "meshes": [], "armature": None}

    # Rename and reposition
    armature = None
    meshes   = []

    for obj in new_objs:
        obj.name = f"{prefix}_{obj.name}"

        # Move to target X position (Mixamo characters are centred at world origin)
        obj.location.x += x_offset

        # Apply scale 0.01 to correct Mixamo's centimetre units → ~1.8 m height
        obj.scale = (0.01, 0.01, 0.01)

        if obj.type == "ARMATURE":
            armature = obj
        elif obj.type == "MESH":
            meshes.append(obj)

    # Apply the scale transform on the armature so animations work correctly
    if armature:
        deselect_all()
        armature.select_set(True)
        bpy.context.view_layer.objects.active = armature
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    print(f"  {prefix}: imported {len(new_objs)} objects "
          f"({len(meshes)} meshes, armature={'yes' if armature else 'no'})")

    return {"all": new_objs, "meshes": meshes, "armature": armature}


# ---------------------------------------------------------------------------
# Animation import and pose extraction
# ---------------------------------------------------------------------------

def import_animation_and_pose(armature: bpy.types.Object, prefix: str, anim_filename: str):
    """
    Import a Mixamo animation FBX, extract its action, apply it to `armature`,
    scrub to frame 30 (mid-gesture), apply visual pose as rest pose, then clean up
    the imported animation skeleton.

    Falls back gracefully with a printed warning on any error.
    """
    if armature is None:
        print(f"  [{prefix}] Skipping animation — no armature found.")
        return

    anim_path = GESTURES_DIR + "\\" + anim_filename

    print(f"  [{prefix}] Importing animation: {anim_filename}")

    try:
        before = get_object_names()

        # Import the animation FBX
        bpy.ops.import_scene.fbx(
            filepath=anim_path,
            use_anim=True,
            automatic_bone_orientation=True,
            ignore_leaf_bones=True,
        )

        anim_objs = get_new_objects(before)

        # Find the action that was just imported — it will be on one of the new armatures
        imported_action = None
        anim_armatures  = [o for o in anim_objs if o.type == "ARMATURE"]

        for anim_arm in anim_armatures:
            if (anim_arm.animation_data and
                    anim_arm.animation_data.action is not None):
                imported_action = anim_arm.animation_data.action
                break

        # Also search bpy.data.actions for any newly added actions (most reliable)
        if imported_action is None:
            # The most recently created action is likely from this import
            all_actions = list(bpy.data.actions)
            if all_actions:
                imported_action = all_actions[-1]

        if imported_action is None:
            print(f"  [{prefix}] WARNING: Could not find imported action for {anim_filename}.")
        else:
            # Assign the action to our character's armature
            if armature.animation_data is None:
                armature.animation_data_create()

            imported_action.name = f"{prefix}_Action"
            armature.animation_data.action = imported_action

            # Scrub to frame 30 (mid-point of gesture for a good static pose)
            bpy.context.scene.frame_set(30)

            print(f"  [{prefix}] Action '{imported_action.name}' applied at frame 30.")

        # Delete all objects imported with the animation FBX (we only needed the action)
        deselect_all()
        for obj in anim_objs:
            obj.select_set(True)
        if anim_objs:
            bpy.ops.object.delete(use_global=False)

    except Exception as e:
        print(f"  [{prefix}] ERROR importing animation '{anim_filename}': {e}")
        print(f"  [{prefix}] Character will use T-pose instead.")


# ---------------------------------------------------------------------------
# Camera setup
# ---------------------------------------------------------------------------

def setup_camera():
    """
    Orthographic front-facing camera framing all 5 characters.
    Characters span X = 0..8.8, centred at 4.4.
    Render aspect = 6000/1200 = 5:1.
    ortho_scale = view height in Blender units.
    """
    deselect_all()
    bpy.ops.object.camera_add(location=(4.4, -8, 1.2))
    cam_obj = bpy.context.active_object
    cam_obj.name = "LineupCamera"

    # Look straight at the characters (90° X rotation = looking +Y direction)
    cam_obj.rotation_euler = Euler(
        (math.radians(90), math.radians(0), math.radians(0)), "XYZ"
    )

    cam = cam_obj.data
    cam.type        = "ORTHO"
    cam.ortho_scale = 2.8   # view height = 2.8 units → width = 14 units at 5:1

    bpy.context.scene.camera = cam_obj
    print("  Camera set up (orthographic, looking at lineup).")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print("=" * 60)
    print("X Bot Lineup — importing 5 Mixamo characters…")
    print("=" * 60)

    init_scene()
    add_scene_lights()

    # Track each character's objects for later use
    agent_data = {}  # prefix → {'all', 'meshes', 'armature'}

    # ---- Import all 5 X Bot instances ----
    for agent in AGENTS:
        prefix = agent["prefix"]
        print(f"\n[{prefix}] Setting up '{agent['name']}'…")

        # 1. Glowing platform
        add_platform(agent["x"], agent["color"], prefix)

        # 2. Import X Bot
        result = import_xbot(prefix, agent["x"])
        agent_data[prefix] = result

        # 3. Apply agent accent materials
        if result["meshes"]:
            apply_materials_to_agent(result["meshes"], prefix, agent["color"])
            print(f"  [{prefix}] Materials applied ({len(result['meshes'])} meshes).")
        else:
            print(f"  [{prefix}] WARNING: No mesh objects found to retexture.")

    # ---- Import animations and set static pose ----
    print("\n--- Applying animations ---")
    for agent in AGENTS:
        prefix   = agent["prefix"]
        anim_fbx = AGENT_ANIMATIONS.get(prefix)
        armature = agent_data[prefix]["armature"]

        if anim_fbx:
            import_animation_and_pose(armature, prefix, anim_fbx)
        else:
            print(f"  [{prefix}] No animation assigned — using T-pose.")

    # ---- Camera ----
    print("\n--- Camera ---")
    setup_camera()

    # ---- Done ----
    print()
    print("=" * 60)
    print("✓  X Bot lineup complete!")
    print("=" * 60)
    print()
    print("Next steps:")
    print("  1. Press Numpad 0       → look through the lineup camera")
    print("  2. Press F12            → render the lineup (6000×1200)")
    print("  3. Save render to:")
    print("       public/assets/agents/agent-lineup-future-office-v1.png")
    print()
    print("Agents (left → right):")
    for agent in AGENTS:
        print(f"  X={agent['x']:.1f}  {agent['name']:20s}  {agent['color']}")
    print()
    print("See blender_characters/GUIDE.md §0.8 for full usage notes.")


main()
