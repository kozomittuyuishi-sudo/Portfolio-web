#!/usr/bin/env blender --python --background
"""
Procedural 3D flowing translucent ribbon generator for Portfolio-web.

Produces three render variations (A / B / C) at 2560x1440 using genuine
ribbon mesh geometry (parametric center curves + variable-width offset
surfaces with twist, tapered ends, subdivision). Materials use Cycles
Principled BSDF with transmission, roughness, IOR and alpha for
overlapping translucent surfaces. Lighting is controlled area + backlight
on a deep black world.

Usage:
    blender --background --python scripts/blender/render_ribbons_variations.py -- <variation>

where <variation> is 1, 2 or 3. Runs all three when no argument given.

Outputs go to a temp directory OUTSIDE the production website until an
artwork is approved (per repository discipline).
"""

import bpy
import bmesh
import math
import os
import sys
import tempfile
from mathutils import Vector, Matrix, Color


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
RENDER_W = 2560
RENDER_H = 1440
SAMPLES = 200
SEGMENTS = 48          # ribbon longitudinal resolution
WIDTH_STEPS = 16       # ribbon cross-section sampling (2 edges)

# Palette (approved)
C_BLACK   = (0.055, 0.059, 0.075)   # #0E0F13
C_SHADOW  = (0.047, 0.055, 0.071)   # #0C0E12
C_BURGUNDY= (0.286, 0.188, 0.247)   # #49303F
C_VIOLET  = (0.271, 0.255, 0.361)   # #45415C
C_TEAL    = (0.161, 0.267, 0.259)   # #294442
C_MAGENTA = (0.35, 0.18, 0.42)
C_INDIGO  = (0.12, 0.10, 0.26)
C_CYAN    = (0.10, 0.30, 0.34)

OUTPUT_DIR = os.path.join(tempfile.gettempdir(), 'kilo', 'ribbon_renders')


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for m in bpy.data.meshes:
        bpy.data.meshes.remove(m)
    for c in bpy.data.curves:
        bpy.data.curves.remove(c)
    for mat in bpy.data.materials:
        bpy.data.materials.remove(mat)
    for tex in bpy.data.textures:
        bpy.data.textures.remove(tex)
    for img in bpy.data.images:
        bpy.data.images.remove(img)
    for cam in bpy.data.cameras:
        bpy.data.cameras.remove(cam)
    for light in bpy.data.lights:
        bpy.data.lights.remove(light)
    for world in bpy.data.worlds:
        bpy.data.worlds.remove(world)


def setup_render(res_x, res_y):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_depth = '16'
    scene.render.film_transparent = False


def setup_world():
    world = bpy.data.worlds.new('World')
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    bg = nt.nodes.new('ShaderNodeBackground')
    r, g, b = C_BLACK
    bg.inputs[0].default_value = (r, g, b, 1.0)
    bg.inputs[1].default_value = 0.0
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(bg.outputs[0], out.inputs[0])


def make_camera():
    cam_data = bpy.data.cameras.new('Cam')
    cam = bpy.data.objects.new('Cam', cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = Vector((0.0, -13.5, 7.2))
    cam.rotation_euler = (math.radians(66), 0.0, 0.0)
    cam_data.lens = 38
    bpy.context.scene.camera = cam
    return cam


def make_area_light(name, location, rotation, energy, size, color):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy
    ld.size = size
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    ob.location = location
    ob.rotation_euler = rotation
    bpy.context.collection.objects.link(ob)
    return ob


def setup_lighting(variation):
    # Soft key + backlight; deep black preserved.
    if variation == 1:
        make_area_light('Key',  (-6.5, -6.0, 5.5), (0.9, 0.15, -0.4), 60.0, 8.0, (0.95, 0.90, 0.85))
        make_area_light('Back', ( 4.0,  6.5, 4.0), (-0.7, -0.2,  0.5), 40.0, 9.0, (0.30, 0.22, 0.45))
        make_area_light('Fill', ( 5.5, -3.0, 2.5), (0.6, -0.1,  0.3), 18.0, 10.0, (0.20, 0.28, 0.30))
    elif variation == 2:
        make_area_light('Key',  (-7.0, -7.0, 6.0), (0.9, 0.1, -0.3), 45.0, 9.0, (0.92, 0.88, 0.84))
        make_area_light('Back', ( 5.0,  7.0, 5.0), (-0.8, -0.1, 0.4), 30.0, 10.0, (0.25, 0.18, 0.40))
        make_area_light('Fill', ( 6.0, -2.5, 3.0), (0.5, -0.1, 0.2), 14.0, 11.0, (0.16, 0.22, 0.26))
    else:  # variation 3
        make_area_light('Key',  (-5.5, -5.5, 5.0), (0.9, 0.1, -0.35), 50.0, 7.0, (0.94, 0.90, 0.86))
        make_area_light('Back', ( 3.5,  6.0, 3.5), (-0.75, -0.15, 0.45), 35.0, 8.0, (0.34, 0.26, 0.48))
        make_area_light('Fill', ( 5.0, -3.5, 2.0), (0.55, -0.05, 0.25), 16.0, 9.0, (0.18, 0.24, 0.28))


def ribbon_color_at(variation, t, side):
    """Return base tint for a ribbon at longitudinal t (0..1), side (-1 left, 1 right)."""
    if variation == 1:
        # Reference A: burgundy outer, violet/magenta upper, indigo/blue, cyan/teal lower
        # t controls height; side shifts hue slightly for overlap richness
        burg = Vector(C_BURGUNDY)
        vio  = Vector(C_VIOLET)
        mag  = Vector(C_MAGENTA)
        ind  = Vector(C_INDIGO)
        teal = Vector(C_TEAL)
        if t < 0.30:
            return burg.lerp(vio, t / 0.30)
        elif t < 0.55:
            return vio.lerp(mag, (t - 0.30) / 0.25)
        elif t < 0.78:
            return mag.lerp(ind, (t - 0.55) / 0.23)
        else:
            return ind.lerp(teal, (t - 0.78) / 0.22)
    elif variation == 2:
        # Restrained cinematic: deep violet -> indigo -> muted teal
        vio = Vector(C_VIOLET); ind = Vector(C_INDIGO); teal = Vector(C_TEAL)
        if t < 0.5:
            return vio.lerp(ind, t / 0.5)
        return ind.lerp(teal, (t - 0.5) / 0.5)
    else:
        # Portfolio-adapted: darker center, violet/teal edges
        vio = Vector(C_VIOLET); ind = Vector(C_INDIGO); teal = Vector(C_TEAL)
        if t < 0.45:
            return ind.lerp(vio, t / 0.45)
        return vio.lerp(teal, (t - 0.45) / 0.55)


def make_transmission_material(name, base_color, transmission, roughness, ior, alpha, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    add = nt.nodes.new('ShaderNodeAddShader')
    emis = nt.nodes.new('ShaderNodeEmission')
    r, g, b = base_color
    bsdf.inputs['Base Color'].default_value = (r, g, b, 1.0)
    bsdf.inputs['Transmission Weight'].default_value = transmission
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['IOR'].default_value = ior
    bsdf.inputs['Alpha'].default_value = alpha
    bsdf.inputs['Specular IOR Level'].default_value = 0.5
    # Very subtle edge tint emission so surfaces read as illuminated, not glowing tubes
    emis.inputs['Color'].default_value = (r, g, b, 1.0)
    emis.inputs['Strength'].default_value = emission
    nt.links.new(bsdf.outputs[0], add.inputs[0])
    nt.links.new(emis.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs[0])
    mat.blend_method = 'BLEND'
    if hasattr(mat, 'shadow_method'):
        mat.shadow_method = 'NONE'
    return mat


def compute_frame(points, i):
    """Frenet-ish frame at index i."""
    n = len(points)
    im1 = max(0, i - 1)
    ip1 = min(n - 1, i + 1)
    tangent = (points[ip1] - points[im1]).normalized()
    # reference up
    up = Vector((0.0, 0.0, 1.0))
    if abs(tangent.dot(up)) > 0.98:
        up = Vector((0.0, 1.0, 0.0))
    normal = tangent.cross(up).normalized()
    if normal.length < 1e-6:
        normal = Vector((1.0, 0.0, 0.0))
    binormal = tangent.cross(normal).normalized()
    return tangent, normal, binormal


def make_ribbon_mesh(name, points, width_fn, twist_fn, taper=True, subsurf_levels=2):
    """Build a genuine ribbon surface mesh from a center curve.

    Two offset edge curves are generated (left/right) at variable width
    with a twist applied along the curve; quads are stitched between them.
    Taper drives width to zero at both ends.
    """
    n = len(points)
    bm = bmesh.new()
    verts = []

    # Precompute frames
    frames = [compute_frame(points, i) for i in range(n)]

    # Generate vertices along the ribbon: two edges (side -1 and +1) x segments
    for i in range(n):
        pt = points[i]
        tangent, normal, binormal = frames[i]
        # surface normal used for offset is binormal (perp to tangent & up)
        offset_dir = binormal
        w = width_fn(i, n)
        if taper:
            # taper at ends
            tpos = i / max(1, n - 1)
            taper_factor = 1.0 - (1.0 - min(tpos * 3.0, 1.0)) * 0.92
            taper_factor = max(0.0, taper_factor)
            w *= taper_factor
        twist = twist_fn(i, n)
        # rotate offset_dir around tangent by twist
        rot = Matrix.Rotation(twist, 4, tangent)
        off_dir = (rot @ offset_dir).normalized()
        for side in (-1.0, 1.0):
            v = pt + off_dir * (w * side)
            verts.append(bm.verts.new(v))

    # Faces: quads between consecutive segments and between the two edges
    def vid(i, side):
        # side -1 -> index 2*i, side +1 -> 2*i+1
        return 2 * i + (0 if side < 0 else 1)

    for i in range(n - 1):
        v00 = vid(i, -1.0)
        v01 = vid(i, 1.0)
        v10 = vid(i + 1, -1.0)
        v11 = vid(i + 1, 1.0)
        try:
            bm.faces.new((bm.verts[v00], bm.verts[v01], bm.verts[v11], bm.verts[v10]))
        except Exception:
            pass

    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    # Smooth normals
    for f in bm.faces:
        f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    # Subdivision for smooth organic surface
    mod = ob.modifiers.new('Subsurf', 'SUBSURF')
    mod.levels = subsurf_levels
    mod.render_levels = subsurf_levels
    return ob


def ribbon_points_v1(twist_amp=1.1):
    """Variation A reference-style: broad sweeping curves entering from edges/lower corners."""
    pts = []
    # Left-edge sweeping ribbon (broad, enters from left, sweeps toward center-lower)
    for i in range(0, SEGMENTS + 1):
        t = i / SEGMENTS
        x = -7.2 + 5.2 * t
        y = 2.6 * math.sin(t * math.pi) - 1.6 * math.sin(2 * t * math.pi) - 3.2
        z = 0.45 * math.sin(3 * t * math.pi) * math.cos(t * math.pi)
        pts.append(Vector((x, y, z)))
    return pts


def ribbon_points_v2():
    pts = []
    for i in range(0, SEGMENTS + 1):
        t = i / SEGMENTS
        x = 6.8 - 4.8 * t
        y = -2.2 + 1.8 * math.sin(t * math.pi * 1.5) - 2.4
        z = 0.5 * math.cos(2.2 * t * math.pi)
        pts.append(Vector((x, y, z)))
    return pts


def ribbon_points_v3():
    pts = []
    for i in range(0, SEGMENTS + 1):
        t = i / SEGMENTS
        x = -5.5 + 3.4 * math.sin(t * math.pi)
        y = 3.0 * math.cos(t * math.pi * 0.7) - 4.0
        z = 0.6 * math.sin(4 * t * math.pi)
        pts.append(Vector((x, y, z)))
    return pts


ALL_POINTS_FNS = [ribbon_points_v1, ribbon_points_v2, ribbon_points_v3]


def width_fn_broad(i, n):
    t = i / max(1, n - 1)
    return 0.75 + 0.55 * math.sin(t * math.pi)


def width_fn_thin(i, n):
    t = i / max(1, n - 1)
    return 0.42 + 0.30 * math.sin(t * math.pi)


def width_fn_mid(i, n):
    t = i / max(1, n - 1)
    return 0.55 + 0.40 * math.sin(t * math.pi)


def twist_fn_slow(i, n):
    t = i / max(1, n - 1)
    return 0.5 * math.sin(2 * math.pi * t)


def twist_fn_med(i, n):
    t = i / max(1, n - 1)
    return 0.9 * math.sin(2.5 * math.pi * t + 0.6)


def build_variation(variation):
    clear_scene()
    setup_render(RENDER_W, RENDER_H)
    setup_world()
    make_camera()
    setup_lighting(variation)

    # Ribbon specs per variation: (points_fn, width_fn, twist_fn, transmission, roughness, ior, alpha, emission, subsurf)
    specs = {
        1: [
            (ribbon_points_v1, width_fn_broad, twist_fn_slow, 0.62, 0.14, 1.32, 0.72, 0.06, 2),
            (ribbon_points_v2, width_fn_thin,  twist_fn_med,  0.55, 0.16, 1.30, 0.68, 0.04, 2),
            (ribbon_points_v3, width_fn_broad, twist_fn_slow, 0.58, 0.15, 1.34, 0.70, 0.05, 2),
        ],
        2: [
            (ribbon_points_v1, width_fn_thin,  twist_fn_slow, 0.48, 0.18, 1.28, 0.62, 0.03, 2),
            (ribbon_points_v2, width_fn_mid,   twist_fn_med,  0.45, 0.20, 1.30, 0.60, 0.02, 2),
            (ribbon_points_v3, width_fn_thin,  twist_fn_slow, 0.50, 0.17, 1.32, 0.64, 0.03, 2),
        ],
        3: [
            (ribbon_points_v1, width_fn_mid,   twist_fn_slow, 0.52, 0.16, 1.30, 0.66, 0.04, 2),
            (ribbon_points_v2, width_fn_broad, twist_fn_med,  0.55, 0.15, 1.32, 0.68, 0.05, 2),
            (ribbon_points_v3, width_fn_thin,  twist_fn_slow, 0.46, 0.19, 1.29, 0.60, 0.03, 2),
        ],
    }[variation]

    for idx, (pts_fn, wfn, tfn, trans, rough, ior, alpha, emis, subsurf) in enumerate(specs):
        pts = pts_fn()
        ob = make_ribbon_mesh(f'ribbon_{variation}_{idx}', pts, wfn, tfn, taper=True, subsurf_levels=subsurf)
        mat = make_transmission_material(
            f'ribbon_mat_{variation}_{idx}',
            ribbon_color_at(variation, 0.5, 0),
            transmission=trans, roughness=rough, ior=ior, alpha=alpha, emission=emis,
        )
        ob.data.materials.append(mat)

    # Render
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    out = os.path.join(OUTPUT_DIR, f'variation_{variation}.png')
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print(f'VARIATION {variation} rendered -> {out}')


def main():
    args = sys.argv
    variations = [1, 2, 3]
    if '--' in args:
        idx = args.index('--')
        rest = args[idx + 1:]
        for a in rest:
            if a in ('1', '2', '3'):
                variations = [int(a)]
                break
    for v in variations:
        build_variation(v)


if __name__ == '__main__':
    main()
