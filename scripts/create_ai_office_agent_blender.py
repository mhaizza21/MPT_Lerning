import math
import os
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "assets" / "3d"
RENDER_DIR = ROOT / "public" / "assets" / "renders"
OUT_DIR.mkdir(parents=True, exist_ok=True)
RENDER_DIR.mkdir(parents=True, exist_ok=True)

BLEND_PATH = OUT_DIR / "ai-office-agent-strategy.blend"
GLB_PATH = OUT_DIR / "ai-office-agent-strategy.glb"
PREVIEW_PATH = RENDER_DIR / "ai-office-agent-strategy-preview.png"


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()


def mat(name, color, emission=None, strength=0.0, roughness=0.45, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission:
            bsdf.inputs["Emission Color"].default_value = emission
            bsdf.inputs["Emission Strength"].default_value = strength
    return material


MAT_GRAPHITE = mat("graphite armored fabric", (0.025, 0.03, 0.045, 1), roughness=0.58)
MAT_SUIT = mat("white ceramic suit panels", (0.86, 0.87, 0.82, 1), roughness=0.36)
MAT_ORANGE = mat(
    "strategy amber neon trim",
    (1.0, 0.42, 0.04, 1),
    emission=(1.0, 0.34, 0.02, 1),
    strength=1.4,
    roughness=0.32,
)
MAT_CYAN = mat(
    "cyan hologram glow",
    (0.08, 0.72, 1.0, 0.65),
    emission=(0.06, 0.72, 1.0, 1),
    strength=2.2,
    roughness=0.15,
)
MAT_SKIN = mat("warm stylized skin", (0.93, 0.62, 0.42, 1), roughness=0.42)
MAT_HAIR = mat("dark sculpted hair", (0.06, 0.045, 0.035, 1), roughness=0.52)
MAT_VISOR = mat(
    "amber translucent visor",
    (1.0, 0.45, 0.06, 0.72),
    emission=(1.0, 0.30, 0.02, 1),
    strength=0.8,
    roughness=0.18,
)
MAT_BLACK = mat("soft black rubber", (0.01, 0.012, 0.016, 1), roughness=0.68)
MAT_METAL = mat("brushed dark metal", (0.18, 0.18, 0.2, 1), roughness=0.28, metallic=0.55)


def assign(obj, material):
    obj.data.materials.append(material)
    return obj


def shade(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.shade_smooth()
    finally:
        obj.select_set(False)
    return obj


def add_uv_sphere(name, loc, scale, material, segments=48, rings=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, material)
    shade(obj)
    return obj


def add_cube(name, loc, scale, material, bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, material)
    if bevel:
        mod = obj.modifiers.new("soft bevels", "BEVEL")
        mod.width = bevel
        mod.segments = 6
        obj.modifiers.new("weighted normals", "WEIGHTED_NORMAL")
    return obj


def add_cylinder(name, loc, radius, depth, material, vertices=48, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    assign(obj, material)
    shade(obj)
    return obj


def add_cone(name, loc, radius1, radius2, depth, material, vertices=24, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(
        vertices=vertices,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
        location=loc,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    assign(obj, material)
    shade(obj)
    return obj


def add_capsule(name, loc, radius, depth, material, rotation=(0, 0, 0)):
    cyl = add_cylinder(f"{name} core", loc, radius, depth, material, rotation=rotation)
    direction = Vector((0, 0, 1))
    if rotation[1]:
        direction = Vector((math.sin(rotation[1]), 0, math.cos(rotation[1])))
    elif rotation[0]:
        direction = Vector((0, -math.sin(rotation[0]), math.cos(rotation[0])))
    offset = direction.normalized() * (depth / 2)
    add_uv_sphere(f"{name} cap A", Vector(loc) + offset, (radius, radius, radius), material, 32, 16)
    add_uv_sphere(f"{name} cap B", Vector(loc) - offset, (radius, radius, radius), material, 32, 16)
    return cyl


def create_agent():
    # Body and suit
    add_uv_sphere("oversized chibi head", (0, 0, 2.92), (0.54, 0.49, 0.52), MAT_SKIN)
    add_cube("compact armored torso", (0, 0, 1.94), (0.42, 0.26, 0.56), MAT_GRAPHITE, 0.13)
    add_cube("white front suit plate", (0, -0.255, 2.0), (0.31, 0.035, 0.37), MAT_SUIT, 0.05)
    add_cube("amber waist belt", (0, -0.01, 1.54), (0.49, 0.29, 0.07), MAT_ORANGE, 0.04)
    add_cube("strategy cape left fold", (-0.44, 0.12, 1.74), (0.12, 0.08, 0.58), MAT_ORANGE, 0.04)
    add_cube("strategy cape right fold", (0.44, 0.12, 1.74), (0.12, 0.08, 0.58), MAT_ORANGE, 0.04)

    # Legs and boots
    add_capsule("left upper leg", (-0.18, 0, 1.12), 0.11, 0.62, MAT_GRAPHITE)
    add_capsule("right upper leg", (0.18, 0, 1.12), 0.11, 0.62, MAT_GRAPHITE)
    add_cube("left oversized boot", (-0.2, -0.07, 0.58), (0.19, 0.29, 0.16), MAT_BLACK, 0.07)
    add_cube("right oversized boot", (0.2, -0.07, 0.58), (0.19, 0.29, 0.16), MAT_BLACK, 0.07)
    add_cube("left amber boot trim", (-0.2, -0.31, 0.63), (0.16, 0.025, 0.045), MAT_ORANGE, 0.02)
    add_cube("right amber boot trim", (0.2, -0.31, 0.63), (0.16, 0.025, 0.045), MAT_ORANGE, 0.02)

    # Arms, gloves, and tablet
    add_capsule("left bent arm", (-0.53, -0.04, 2.05), 0.095, 0.62, MAT_GRAPHITE, rotation=(0, math.radians(18), 0))
    add_capsule("right bent arm", (0.53, -0.03, 2.05), 0.095, 0.62, MAT_GRAPHITE, rotation=(0, math.radians(-20), 0))
    add_uv_sphere("left glove", (-0.76, -0.09, 1.82), (0.13, 0.12, 0.12), MAT_BLACK, 32, 16)
    add_uv_sphere("right glove", (0.75, -0.08, 1.84), (0.13, 0.12, 0.12), MAT_BLACK, 32, 16)
    tablet = add_cube("floating strategy tablet", (-0.95, -0.32, 2.08), (0.34, 0.025, 0.22), MAT_CYAN, 0.025)
    tablet.rotation_euler[2] = math.radians(-8)
    for i in range(4):
        bar = add_cube(f"hologram bar {i+1}", (-1.08 + i * 0.09, -0.355, 2.0 + i * 0.035), (0.025, 0.012, 0.05 + i * 0.018), MAT_ORANGE, 0.01)
        bar.rotation_euler[2] = math.radians(-8)

    # Face, visor, headset
    add_uv_sphere("left eye", (-0.18, -0.45, 3.0), (0.075, 0.035, 0.055), MAT_BLACK, 32, 16)
    add_uv_sphere("right eye", (0.18, -0.45, 3.0), (0.075, 0.035, 0.055), MAT_BLACK, 32, 16)
    add_cube("smile line", (0, -0.49, 2.82), (0.16, 0.012, 0.012), MAT_BLACK, 0.01)
    visor = add_cube("amber tactical visor", (0, -0.485, 3.05), (0.33, 0.025, 0.08), MAT_VISOR, 0.03)
    visor.rotation_euler[0] = math.radians(2)
    add_cylinder("left headset disk", (-0.53, -0.01, 3.03), 0.12, 0.08, MAT_ORANGE, rotation=(0, math.radians(90), 0))
    add_cylinder("right headset disk", (0.53, -0.01, 3.03), 0.12, 0.08, MAT_ORANGE, rotation=(0, math.radians(90), 0))
    add_cube("headset bridge", (0, 0.01, 3.38), (0.39, 0.045, 0.035), MAT_METAL, 0.02)

    # Sculpted hair spikes
    hair_specs = [
        ((0.0, -0.1, 3.43), 0.17, 0.02, 0.46, (math.radians(16), 0, 0)),
        ((-0.18, -0.08, 3.38), 0.14, 0.02, 0.38, (math.radians(24), math.radians(-20), math.radians(12))),
        ((0.2, -0.08, 3.38), 0.14, 0.02, 0.4, (math.radians(22), math.radians(18), math.radians(-12))),
        ((-0.31, -0.01, 3.27), 0.12, 0.02, 0.34, (math.radians(42), math.radians(-34), math.radians(18))),
        ((0.33, -0.01, 3.27), 0.12, 0.02, 0.34, (math.radians(42), math.radians(34), math.radians(-18))),
    ]
    for index, (loc, r1, r2, depth, rot) in enumerate(hair_specs, start=1):
        add_cone(f"stylized hair spike {index}", loc, r1, r2, depth, MAT_HAIR, rotation=rot)

    # Backpack and glowing AI core token
    add_cube("compact compute backpack", (0, 0.34, 1.95), (0.33, 0.11, 0.42), MAT_METAL, 0.06)
    add_uv_sphere("chest AI core gem", (0, -0.31, 2.11), (0.075, 0.018, 0.075), MAT_CYAN, 32, 16)

    # Ground platform
    add_cylinder("neon office base", (0, 0, 0.3), 0.82, 0.08, MAT_CYAN, vertices=96)
    add_cylinder("dark display plinth", (0, 0, 0.25), 0.76, 0.08, MAT_GRAPHITE, vertices=96)


def setup_scene():
    bpy.context.scene.render.engine = "CYCLES"
    bpy.context.scene.cycles.samples = 72
    bpy.context.scene.view_settings.view_transform = "Filmic"
    bpy.context.scene.view_settings.look = "Medium High Contrast"
    bpy.context.scene.render.resolution_x = 1400
    bpy.context.scene.render.resolution_y = 1400

    bpy.ops.object.light_add(type="AREA", location=(0, -4.2, 5.5))
    key = bpy.context.object
    key.name = "large softbox key light"
    key.data.energy = 560
    key.data.size = 4.0

    bpy.ops.object.light_add(type="POINT", location=(-2.6, -1.8, 3.4))
    rim = bpy.context.object
    rim.name = "amber rim light"
    rim.data.energy = 180
    rim.data.color = (1.0, 0.42, 0.08)

    bpy.ops.object.light_add(type="POINT", location=(2.4, 1.6, 3.2))
    cyan = bpy.context.object
    cyan.name = "cyan room glow"
    cyan.data.energy = 150
    cyan.data.color = (0.08, 0.72, 1.0)

    bpy.ops.object.camera_add(location=(0, -7.2, 2.55))
    camera = bpy.context.object
    camera.name = "preview camera"
    direction = Vector((0, 0, 2.08)) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 42
    bpy.context.scene.camera = camera

    world = bpy.context.scene.world or bpy.data.worlds.new("World")
    bpy.context.scene.world = world
    world.color = (0.015, 0.018, 0.028)


def export_assets():
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
    )
    bpy.context.scene.render.filepath = str(PREVIEW_PATH)
    bpy.ops.render.render(write_still=True)


def main():
    clear_scene()
    create_agent()
    setup_scene()
    export_assets()


if __name__ == "__main__":
    main()
