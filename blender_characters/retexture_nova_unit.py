"""
retexture_nova_unit.py
======================
Blender Python script — auto-retextures imported models (FBX / VRM / GLB)
to match the 5 Nova Command Unit AI agent accent colors with neon emission.

Usage
-----
1. Open this file in Blender's Scripting workspace.
2. Click Run Script (Alt+P) — it will scan every mesh object in the scene.
3. Objects/materials whose names match agent keywords get the correct material.
4. Unrecognised objects receive a dark navy base material (fallback).

Manual assignment (Blender Python console):
    apply_agent_material("MyMeshName", agent_index=1)   # 1–5

Agent index reference:
    1 = Nova Strategy   — Amber     #f59e0b
    2 = Pixel Marketing — Magenta   #ec4899
    3 = Rocket Sales    — Orange    #fb923c
    4 = Ledger Finance  — Sky Blue  #38bdf8
    5 = Ops Pilot       — Lime Green #a3e635
"""

import bpy


# ---------------------------------------------------------------------------
# Agent definitions
# ---------------------------------------------------------------------------

AGENTS = {
    1: {
        "name": "Nova Strategy",
        "keywords": ["nova", "strategy", "commander"],
        "accent_hex": "#f59e0b",
        "accent_rgb": (0.961, 0.620, 0.043),   # sRGB linear approx
        "emission_strength": 2.5,
        "mix_fac": 0.25,
        "material_name": "MAT_NovaStrategy",
    },
    2: {
        "name": "Pixel Marketing",
        "keywords": ["pixel", "marketing", "creative"],
        "accent_hex": "#ec4899",
        "accent_rgb": (0.929, 0.286, 0.600),
        "emission_strength": 3.5,
        "mix_fac": 0.35,
        "material_name": "MAT_PixelMarketing",
    },
    3: {
        "name": "Rocket Sales",
        "keywords": ["rocket", "sales", "scout"],
        "accent_hex": "#fb923c",
        "accent_rgb": (0.988, 0.573, 0.235),
        "emission_strength": 3.0,
        "mix_fac": 0.30,
        "material_name": "MAT_RocketSales",
    },
    4: {
        "name": "Ledger Finance",
        "keywords": ["ledger", "finance", "analyst"],
        "accent_hex": "#38bdf8",
        "accent_rgb": (0.220, 0.741, 0.976),
        "emission_strength": 2.0,
        "mix_fac": 0.20,
        "material_name": "MAT_LedgerFinance",
    },
    5: {
        "name": "Ops Pilot",
        "keywords": ["ops", "pilot", "utility"],
        "accent_hex": "#a3e635",
        "accent_rgb": (0.639, 0.902, 0.208),
        "emission_strength": 3.0,
        "mix_fac": 0.30,
        "material_name": "MAT_OpsPilot",
    },
}

FALLBACK_MATERIAL_NAME = "MAT_DarkNavyBase"
FALLBACK_RGB = (0.020, 0.039, 0.082)   # #050a15 dark navy
FALLBACK_ROUGHNESS = 0.55
FALLBACK_METALLIC = 0.30


# ---------------------------------------------------------------------------
# Material builders
# ---------------------------------------------------------------------------

def _hex_to_linear(hex_str: str) -> tuple[float, float, float]:
    """Convert a CSS hex colour (#rrggbb) to Blender linear RGB (0-1 range).

    Blender's colour inputs expect *linear* sRGB values, not gamma-encoded.
    The conversion used here is the standard sRGB gamma (approx γ=2.2).
    """
    hex_str = hex_str.lstrip("#")
    r, g, b = (int(hex_str[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    # Simple gamma linearisation
    def to_linear(c: float) -> float:
        return c ** 2.2 if c > 0.04045 else c / 12.92
    return (to_linear(r), to_linear(g), to_linear(b))


def build_agent_material(agent: dict) -> bpy.types.Material:
    """Create (or re-create) the neon accent material for a single agent.

    Node tree layout:
        Principled BSDF ──┐
                          Mix Shader (fac=agent mix_fac) → Material Output
        Emission ─────────┘
    """
    mat_name = agent["material_name"]

    # Remove stale material so we always start clean
    if mat_name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[mat_name], do_unlink=True)

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    # Use pre-computed linear RGB values (stored in AGENTS dict)
    accent = (*agent["accent_rgb"], 1.0)   # RGBA

    # Principled BSDF
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (-300, 200)
    bsdf.inputs["Base Color"].default_value = accent
    bsdf.inputs["Metallic"].default_value = 0.45
    bsdf.inputs["Roughness"].default_value = 0.15
    # Blender 4.x: Specular IOR Level replaces old Specular
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5

    # Emission
    emission = nodes.new("ShaderNodeEmission")
    emission.location = (-300, -100)
    emission.inputs["Color"].default_value = accent
    emission.inputs["Strength"].default_value = agent["emission_strength"]

    # Mix Shader
    mix = nodes.new("ShaderNodeMixShader")
    mix.location = (100, 100)
    mix.inputs["Fac"].default_value = agent["mix_fac"]

    # Material Output
    output = nodes.new("ShaderNodeOutputMaterial")
    output.location = (350, 100)

    # Wire up
    links.new(bsdf.outputs["BSDF"], mix.inputs[1])
    links.new(emission.outputs["Emission"], mix.inputs[2])
    links.new(mix.outputs["Shader"], output.inputs["Surface"])

    print(f"  [BUILD] Material '{mat_name}' created "
          f"({agent['accent_hex']}, emission {agent['emission_strength']})")
    return mat


def build_fallback_material() -> bpy.types.Material:
    """Create a plain dark-navy base material for unrecognised objects."""
    mat_name = FALLBACK_MATERIAL_NAME

    if mat_name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[mat_name], do_unlink=True)

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (-200, 0)
    bsdf.inputs["Base Color"].default_value = (*FALLBACK_RGB, 1.0)
    bsdf.inputs["Metallic"].default_value = FALLBACK_METALLIC
    bsdf.inputs["Roughness"].default_value = FALLBACK_ROUGHNESS

    output = nodes.new("ShaderNodeOutputMaterial")
    output.location = (150, 0)

    mat.node_tree.links.new(
        bsdf.outputs["BSDF"], output.inputs["Surface"]
    )

    print(f"  [BUILD] Fallback material '{mat_name}' created (dark navy base)")
    return mat


# ---------------------------------------------------------------------------
# Detection helpers
# ---------------------------------------------------------------------------

def _detect_agent_for_object(obj: bpy.types.Object) -> int | None:
    """Return the matching agent index (1-5) or None if no match.

    Checks (case-insensitive):
      1. Object name
      2. All material slot names on the object
    """
    search_tokens = [obj.name.lower()]
    for slot in obj.material_slots:
        if slot.material:
            search_tokens.append(slot.material.name.lower())

    combined = " ".join(search_tokens)

    for idx, agent in AGENTS.items():
        for keyword in agent["keywords"]:
            if keyword in combined:
                return idx

    return None


# ---------------------------------------------------------------------------
# Assignment
# ---------------------------------------------------------------------------

def _assign_material_to_object(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    """Replace all material slots on *obj* with *mat*.

    If the object has no material slots, one is added.
    """
    if len(obj.material_slots) == 0:
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.material_slot_add()

    # Replace all existing slots with the new material
    for slot in obj.material_slots:
        slot.material = mat

    # Ensure at least slot 0 is set (handles objects that had 0 slots)
    if len(obj.material_slots) == 0 or obj.material_slots[0].material is None:
        obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def apply_agent_material(obj_name: str, agent_index: int) -> None:
    """Manually assign an agent's material to a named object.

    Parameters
    ----------
    obj_name : str
        The exact name of the object in the scene (check the Outliner).
    agent_index : int
        1 = Nova Strategy, 2 = Pixel Marketing, 3 = Rocket Sales,
        4 = Ledger Finance, 5 = Ops Pilot.

    Examples
    --------
    In the Blender Scripting tab or Python Console:
        apply_agent_material("Body", 1)
        apply_agent_material("Hair.001", 2)
    """
    if agent_index not in AGENTS:
        print(f"[ERROR] agent_index must be 1–5, got: {agent_index}")
        return

    obj = bpy.data.objects.get(obj_name)
    if obj is None:
        print(f"[ERROR] Object '{obj_name}' not found in the scene.")
        return
    if obj.type != "MESH":
        print(f"[WARNING] Object '{obj_name}' is not a mesh (type={obj.type}). Skipping.")
        return

    agent = AGENTS[agent_index]
    mat = build_agent_material(agent)
    _assign_material_to_object(obj, mat)

    print(f"[MANUAL] '{obj_name}' → {agent['name']} ({agent['accent_hex']})")


def retexture_scene() -> None:
    """Scan all mesh objects in the scene and apply agent or fallback materials.

    Run this from the Scripting tab (Alt+P) to retexture an entire imported
    FBX / VRM / GLB file in one shot.
    """
    print("\n" + "=" * 60)
    print("  Nova Command Unit — Auto-Retexture")
    print("=" * 60)

    # Pre-build all agent materials (avoids redundant rebuilds in the loop)
    agent_materials = {idx: build_agent_material(agent) for idx, agent in AGENTS.items()}
    fallback_mat = build_fallback_material()

    print()
    mesh_objects = [o for o in bpy.data.objects if o.type == "MESH"]

    if not mesh_objects:
        print("[WARNING] No mesh objects found in the scene.")
        print("  Import a model first: File → Import → FBX / VRM / glTF")
        return

    print(f"[SCAN] Found {len(mesh_objects)} mesh object(s) in scene.\n")

    matched = 0
    fallback_count = 0

    for obj in mesh_objects:
        agent_idx = _detect_agent_for_object(obj)

        if agent_idx is not None:
            agent = AGENTS[agent_idx]
            _assign_material_to_object(obj, agent_materials[agent_idx])
            print(f"  [MATCH] '{obj.name}'  →  {agent['name']} ({agent['accent_hex']})")
            matched += 1
        else:
            _assign_material_to_object(obj, fallback_mat)
            print(f"  [FALLBACK] '{obj.name}'  →  Dark Navy Base (no agent keyword found)")
            fallback_count += 1

    print()
    print(f"[DONE] {matched} object(s) matched to agents.")
    print(f"       {fallback_count} object(s) assigned fallback material.")
    print()
    print("Tips:")
    print("  • Rename objects in the Outliner to include agent keywords")
    print("    (e.g., 'nova_body', 'ledger_outfit') then re-run the script.")
    print("  • Or call apply_agent_material('ObjectName', agent_index) manually.")
    print("  • Enable Bloom in Render Properties (EEVEE) to see neon glow.")
    print("=" * 60 + "\n")


# ---------------------------------------------------------------------------
# Run immediately when executed as a script
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    retexture_scene()
