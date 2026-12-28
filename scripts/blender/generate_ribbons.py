#!/usr/bin/env blender --python --background
"""
Procedural hero light-trail ribbon generator for Portfolio-web.

Runs inside Blender via its bundled Python API (bpy):
    blender --background --python scripts/blender/generate_ribbons.py

This script constructs an authentic, layered 3D composition of translucent
flowing ribbons matching the approved portfolio palette:

    Near-black   #0E0F13   (canvas / world background)
    Deep shadow  #0C0E12
    Muted plum   #49303F
    Deep violet  #45415C
    Deep teal    #294442
    Pearl        #E7E6E1   (subtle highlights)
    Soft lavender#B7B0BB   (subtle highlights)

Design constraints honoured:
- Predominantly near-black canvas; central area kept dark and uncluttered.
- Broad, translucent flowing curves entering from left/right edges and lower corners.
- Restrained plum, burgundy, deep teal and lavender illumination only.
- No bright cyan, neon pink, saturated blue or bright green.
- No thick squiggles or arbitrary CSS-generated ribbons.

Output: renders a single still frame to the path set by
RENDER_OUTPUT (default: public/images/hero-ribbons.png).

Prerequisite: Blender must be installed and `blender` available on PATH,
or invoked via its absolute executable path.
"""

import bpy
import math
import os as _os
from mathutils import Vector

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
_REPO_ROOT = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
RENDER_OUTPUT = _os.path.join(_REPO_ROOT, 'public', 'images', 'hero-ribbons.png')
RENDER_RES_X = 1920
RENDER_RES_Y = 1080
RENDER_RES_PERCENT = 100
SAMPLES = 128

# Approved palette (hex -> RGBA linear)
PALETTE = {
    'night':      (0.055, 0.059, 0.075, 1.0),   # #0E0F13
    'shadow':     (0.047, 0.055, 0.071, 1.0),   # #0C0E12
    'plum':       (0.286, 0.188, 0.247, 1.0),   # #49303F
    'violet':     (0.271, 0.255, 0.361, 1.0),   # #45415C
    'teal':       (0.161, 0.267, 0.259, 1.0),   # #294442
    'pearl':      (0.906, 0.902, 0.882, 1.0),   # #E7E6E1
    'lavender':   (0.718, 0.690, 0.733, 1.0),   # #B7B0BB
}

RIBBON_SPECS = [
    # (name, color_key, points, bevel_depth, transmission, emission, roll)
    # Points are (x, y, z) in Blender units; camera looks down -Z roughly.
    # Left-edge sweeping ribbon (plum).
    ('ribbon_left_plum', 'plum', [
        (-6.2,  2.4,  0.0),
        (-5.6,  0.6,  0.0),
        (-4.8, -1.2,  0.0),
        (-4.2, -2.6,  0.0),
        (-3.6, -3.4,  0.0),
    ], 0.14, 0.62, 0.10, 0.0),

    # Left-lower corner ribbon (deep teal).
    ('ribbon_left_teal', 'teal', [
        (-5.8, -3.8,  0.0),
        (-4.4, -4.6,  0.0),
        (-3.0, -5.0,  0.0),
        (-1.6, -4.8,  0.0),
    ], 0.11, 0.58, 0.08, 0.0),

    # Right-edge sweeping ribbon (deep violet).
    ('ribbon_right_violet', 'violet', [
        ( 6.2,  2.0,  0.0),
        ( 5.4,  0.4,  0.0),
        ( 4.6, -1.4,  0.0),
        ( 4.0, -2.8,  0.0),
        ( 3.4, -3.6,  0.0),
    ], 0.14, 0.62, 0.10, 0.0),

    # Right-lower corner ribbon (soft lavender).
    ('ribbon_right_lavender', 'lavender', [
        ( 5.8, -3.8,  0.0),
        ( 4.4, -4.6,  0.0),
        ( 3.0, -5.0,  0.0),
        ( 1.6, -4.8,  0.0),
    ], 0.11, 0.58, 0.08, 0.0),

    # Lower-centre broad flowing ribbon (muted plum, very subtle).
    ('ribbon_bottom_plum', 'plum', [
        (-3.4, -5.6,  0.0),
        (-1.2, -6.2,  0.0),
        ( 1.2, -6.2,  0.0),
        ( 3.4, -5.6,  0.0),
    ], 0.16, 0.55, 0.06, 0.0),

    # Upper-right soft accent (deep teal, faint).
    ('ribbon_upper_right_teal', 'teal', [
        ( 7.0,  5.2,  0.0),
        ( 5.6,  4.0,  0.0),
        ( 4.2,  2.8,  0.0),
    ], 0.09, 0.50, 0.04, 0.0),

    # Upper-left soft accent (soft lavender, faint).
    ('ribbon_upper_left_lavender', 'lavender', [
        (-7.0,  5.2,  0.0),
        (-5.6,  4.0,  0.0),
        (-4.2,  2.8,  0.0),
    ], 0.09, 0.50, 0.04, 0.0),
]

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def hex_to_rgba(hex_str):
    hex_str = hex_str.lstrip('#')
    return tuple(int(hex_str[i:i+2], 16) / 255.0 for i in (0, 2, 4)) + (1.0,)


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for mesh in bpy.data.meshes:
        bpy.data.meshes.remove(mesh)
    for curve in bpy.data.curves:
        bpy.data.curves.remove(curve)
    for mat in bpy.data.materials:
        bpy.data.materials.remove(mat)
    for light in bpy.data.lights:
        bpy.data.lights.remove(light)
    for cam in bpy.data.cameras:
        bpy.data.cameras.remove(cam)


def setup_render():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.render.resolution_x = RENDER_RES_X
    scene.render.resolution_y = RENDER_RES_Y
    scene.render.resolution_percentage = RENDER_RES_PERCENT
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_depth = '16'
    scene.render.filepath = RENDER_OUTPUT
    scene.render.film_transparent = False  # keep near-black canvas


def setup_world():
    world = bpy.context.scene.world
    if world is None:
        world = bpy.data.worlds.new('World')
        bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    if bg:
        r, g, b, _ = PALETTE['night']
        bg.inputs[0].default_value = (r, g, b, 1.0)
        bg.inputs[1].default_value = 0.0  # strength


def create_camera():
    cam_data = bpy.data.cameras.new('HeroCamera')
    cam = bpy.data.objects.new('HeroCamera', cam_data)
    bpy.context.collection.objects.link(cam)
    # Frame the ribbon composition: offset above and front, looking toward origin.
    cam.location = (0.0, -12.0, 7.0)
    cam.rotation_euler = (math.radians(68), 0.0, 0.0)
    cam_data.lens = 35
    bpy.context.scene.camera = cam
    return cam


def create_lighting():
    # Soft key light to model ribbon translucency without neon glare.
    key = bpy.data.lights.new('KeyLight', 'AREA')
    key.energy = 45.0
    key.size = 8.0
    key.color = PALETTE['pearl'][:3]
    key_obj = bpy.data.objects.new('KeyLight', key)
    key_obj.location = (-6.0, -6.0, 6.0)
    key_obj.rotation_euler = (math.radians(55), math.radians(15), math.radians(-30))
    bpy.context.collection.objects.link(key_obj)

    fill = bpy.data.lights.new('FillLight', 'AREA')
    fill.energy = 18.0
    fill.size = 10.0
    fill.color = PALETTE['lavender'][:3]
    fill_obj = bpy.data.objects.new('FillLight', fill)
    fill_obj.location = (6.0, -4.0, 3.0)
    fill_obj.rotation_euler = (math.radians(50), math.radians(-10), math.radians(30))
    bpy.context.collection.objects.link(fill_obj)


def create_material(name, color_key, transmission, emission):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links

    # Clear default nodes.
    for n in list(nodes):
        nodes.remove(n)

    output = nodes.new('ShaderNodeOutputMaterial')
    principled = nodes.new('ShaderNodeBsdfPrincipled')
    emission_node = nodes.new('ShaderNodeEmission')
    add = nodes.new('ShaderNodeAddShader')

    r, g, b, _ = PALETTE[color_key]
    principled.inputs['Base Color'].default_value = (r, g, b, 1.0)
    principled.inputs['Transmission Weight'].default_value = transmission
    principled.inputs['Roughness'].default_value = 0.18
    principled.inputs['IOR'].default_value = 1.31
    principled.inputs['Alpha'].default_value = 0.72

    # Restrained luminous tint; low so it never reads as neon.
    emission_node.inputs['Color'].default_value = (r, g, b, 1.0)
    emission_node.inputs['Strength'].default_value = emission

    links.new(principled.outputs['BSDF'], add.inputs[0])
    links.new(emission_node.outputs['Emission'], add.inputs[1])
    links.new(add.outputs[0], output.inputs['Surface'])

    mat.blend_method = 'BLEND'
    return mat


def create_ribbon(name, color_key, points, bevel_depth, transmission, emission, roll):
    curve_data = bpy.data.curves.new(name, 'CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 16
    curve_data.bevel_depth = bevel_depth
    curve_data.bevel_resolution = 8
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    spline.use_cyclic_u = False

    for i, (x, y, z) in enumerate(points):
        pt = spline.bezier_points[i]
        pt.co = (x, y, z)
        pt.handle_left_type = 'AUTO'
        pt.handle_right_type = 'AUTO'

    obj = bpy.data.objects.new(name, curve_data)
    obj.data = curve_data
    mat = create_material(name + '_mat', color_key, transmission, emission)
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    clear_scene()
    setup_render()
    setup_world()
    create_camera()
    create_lighting()

    for spec in RIBBON_SPECS:
        name, color_key, points, bevel_depth, transmission, emission, roll = spec
        create_ribbon(name, color_key, points, bevel_depth, transmission, emission, roll)

    # Render a single still.
    bpy.ops.render.render(write_still=True)
    print('Rendered hero ribbon composition to:', RENDER_OUTPUT)


if __name__ == '__main__':
    main()
