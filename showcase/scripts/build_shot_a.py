import bpy
import os
import json
import math
from mathutils import Vector

BASE_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter-video"
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
RENDER_DIR = os.path.join(BASE_DIR, "render")
os.makedirs(RENDER_DIR, exist_ok=True)

def cubic_bezier_y(t, p1x=0.22, p1y=1.0, p2x=0.36, p2y=1.0):
    t = max(0.0, min(1.0, t))
    lo, hi = 0.0, 1.0
    for _ in range(18):
        u = (lo + hi) * 0.5
        inv = 1.0 - u
        x = 3.0 * inv * inv * u * p1x + 3.0 * inv * u * u * p2x + u * u * u
        if x < t:
            lo = u
        else:
            hi = u
    u = (lo + hi) * 0.5
    inv = 1.0 - u
    return 3.0 * inv * inv * u * p1y + 3.0 * inv * u * u * p2y + u * u * u

def srgb_to_linear(c):
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4

def hex_to_linear_rgba(h):
    h = h.lstrip("#")
    return (
        srgb_to_linear(int(h[0:2], 16) / 255.0),
        srgb_to_linear(int(h[2:4], 16) / 255.0),
        srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )

# 1. Clean empty scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0

# 2. EEVEE 4.5 preview settings (1920x1080, 60fps, 180 frames)
for engine_name in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        scene.render.engine = engine_name
        break
    except Exception:
        continue

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.fps = 60
scene.frame_start = 1
scene.frame_end = 180

if hasattr(scene, "eevee"):
    if hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 24
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = False
    if hasattr(scene.eevee, "shadow_ray_count"):
        scene.eevee.shadow_ray_count = 1
    if hasattr(scene.eevee, "shadow_step_count"):
        scene.eevee.shadow_step_count = 6

try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    scene.view_settings.view_transform = 'Filmic'
scene.view_settings.exposure = -0.18

# 3. Seamless curved studio cyclorama in Fruit Counter warm cream (#FBF9F5)
def create_cyclorama(width=9.0, flat_front=2.8, radius=1.8, back_height=3.8):
    pts = [(0.0, -flat_front, 0.0), (0.0, 0.0, 0.0)]
    steps = 32
    for i in range(1, steps + 1):
        ang = (i / steps) * (math.pi * 0.5)
        pts.append((0.0, math.sin(ang) * radius, radius - math.cos(ang) * radius))
    pts.append((0.0, radius, back_height))

    verts, faces = [], []
    hw = width * 0.5
    for p in pts:
        verts.append((-hw, p[1], p[2]))
        verts.append((hw, p[1], p[2]))
    for i in range(len(pts) - 1):
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))

    mesh = bpy.data.meshes.new("StudioCycloramaMesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new("StudioCyclorama", mesh)
    scene.collection.objects.link(obj)

    mat = bpy.data.materials.new("WarmCreamStudio")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    # Richer cream tone so under AgX it renders right at Fruit Counter's #FBF9F5 linen warmth
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba("#F6F0E4")
    bsdf.inputs["Roughness"].default_value = 0.86
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.14
    obj.data.materials.append(mat)
    return obj

create_cyclorama()

# 4. World Environment — Poly Haven CC0 soft studio HDRI (studio_small_09.hdr)
with open(os.path.join(ASSETS_DIR, "manifest.json"), "r") as f:
    manifest = json.load(f)

world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.28
hdri_path = os.path.join(ASSETS_DIR, manifest["hdri"]) if manifest.get("hdri") else ""
if hdri_path and os.path.exists(hdri_path):
    w_tex = wn.new("ShaderNodeTexEnvironment")
    w_tex.image = bpy.data.images.load(hdri_path, check_existing=True)
    w_map = wn.new("ShaderNodeMapping")
    w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(40))
    w_coord = wn.new("ShaderNodeTexCoord")
    wl.new(w_coord.outputs["Generated"], w_map.inputs["Vector"])
    wl.new(w_map.outputs["Vector"], w_tex.inputs["Vector"])
    wl.new(w_tex.outputs["Color"], w_bg.inputs["Color"])
else:
    w_bg.inputs["Color"].default_value = hex_to_linear_rgba("#FBF9F5")
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# 5. Clean asset importer with optional object allow-filter & exact z=0 grounding
def world_bbox(objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    found = False
    for o in objs:
        if o.type != 'MESH':
            continue
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
            found = True
    return (mins, maxs) if found else (Vector((0, 0, 0)), Vector((0, 0, 0)))

def import_blend_asset(slug, target_name, target_max_dim=None, only_names=None, pre_rot_euler=None):
    blend_path = manifest["models"][slug]["path"]
    with bpy.data.libraries.load(blend_path, link=False) as (data_from, data_to):
        if only_names:
            data_to.objects = [n for n in data_from.objects if n in only_names]
        else:
            data_to.objects = list(data_from.objects)

    imported = []
    for obj in data_to.objects:
        if obj is not None and obj.type in ('MESH', 'EMPTY'):
            scene.collection.objects.link(obj)
            imported.append(obj)

    bpy.context.view_layer.update()
    roots = [o for o in imported if o.parent not in imported]

    # Optionally apply pre-rotation (e.g., lay lime gently on its side before grounding!)
    if pre_rot_euler:
        pivot = bpy.data.objects.new(f"{target_name}_Tilt", None)
        scene.collection.objects.link(pivot)
        for r in roots:
            r.parent = pivot
        pivot.rotation_euler = pre_rot_euler
        roots = [pivot]
        bpy.context.view_layer.update()

    rig = bpy.data.objects.new(target_name, None)
    rig.empty_display_type = 'PLAIN_AXES'
    scene.collection.objects.link(rig)
    for r in roots:
        r.parent = rig

    bpy.context.view_layer.update()
    mins, maxs = world_bbox(imported)
    dims = maxs - mins
    max_d = max(dims.x, dims.y, dims.z, 1e-5)

    if target_max_dim is not None:
        s = target_max_dim / max_d
        rig.scale = (s, s, s)
        bpy.context.view_layer.update()
        mins, maxs = world_bbox(imported)

    # Re-center X, Y and drop lowest vertex cleanly onto z = 0.0 inside rig local space
    # Adjust in world space by shifting root children in rig local coordinates
    inv = rig.matrix_world.inverted()
    center_w = Vector(((mins.x + maxs.x) * 0.5, (mins.y + maxs.y) * 0.5, mins.z))
    offset_local = inv @ center_w
    for r in roots:
        r.location -= offset_local

    bpy.context.view_layer.update()
    m2, x2 = world_bbox(imported)
    print(f"GROUNDED {target_name}: dims={(x2 - m2).to_tuple(3)} min_z={m2.z:.5f}")
    return rig, imported

# 6. Import ONLY clean hero scanned CC0 assets (exclude loose bananas_a/b/c/d!)
basket, b_m       = import_blend_asset("wicker_basket_01", "Hero_Basket", target_max_dim=0.39)
bananas, ban_m    = import_blend_asset("bananas", "Hero_Bananas", target_max_dim=0.20, only_names=["bananas_bunch"])
apple, app_m      = import_blend_asset("food_apple_01", "Hero_Apple", target_max_dim=0.095)
pomegranate, p_m  = import_blend_asset("food_pomegranate_01", "Hero_Pomegranate", target_max_dim=0.105)
lime, l_m         = import_blend_asset("food_lime_01", "Hero_Lime", target_max_dim=0.068, pre_rot_euler=(math.radians(82), math.radians(10), math.radians(-18)))

# Clean editorial layout — zero overlap, exact z=0 contact!
layout = {
    basket:      (( 0.00,  0.22, 0.0), (0.0, 0.0, math.radians(-14))),
    bananas:     ((-0.14, -0.05, 0.0), (0.0, 0.0, math.radians(28))),
    apple:       (( 0.01, -0.10, 0.0), (0.0, 0.0, math.radians(16))),
    pomegranate: (( 0.14, -0.03, 0.0), (0.0, 0.0, math.radians(-28))),
    lime:        ((-0.07, -0.14, 0.0), (0.0, 0.0, math.radians(22))),
}

for obj, (loc, rot) in layout.items():
    obj.location = loc
    obj.rotation_euler = rot

# Re-ground each rig's exact world Z after parenting/rotation/scale (zero floating!)
for rig_obj, meshes in [(basket, b_m), (bananas, ban_m), (apple, app_m), (pomegranate, p_m), (lime, l_m)]:
    rig_obj.location = layout[rig_obj][0]
    rig_obj.rotation_euler = layout[rig_obj][1]
    bpy.context.view_layer.update()
    mn, _ = world_bbox(meshes)
    if abs(mn.z) > 0.0001:
        rx, ry, rz = layout[rig_obj][0]
        layout[rig_obj] = ((rx, ry, rz - mn.z), layout[rig_obj][1])
        rig_obj.location = layout[rig_obj][0]

# 7. Crisp Editorial 3-Point Soft Area Lighting (sculpted shadows on warm cream!)
def add_area_light(name, loc, target, energy, color_hex, size_x, size_y=None):
    data = bpy.data.lights.new(name=name, type='AREA')
    data.energy = energy
    data.color = hex_to_linear_rgba(color_hex)[:3]
    if size_y is None:
        data.shape = 'DISK'
        data.size = size_x
    else:
        data.shape = 'RECTANGLE'
        data.size = size_x
        data.size_y = size_y
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return obj

target_pt = (0.0, -0.04, 0.055)
add_area_light("KeyLight",  ( 1.15, -1.05, 1.18), target_pt, 78.0, "#FFF6E6", 0.68, 0.68)
add_area_light("FillLight", (-1.55, -0.95, 0.85), target_pt, 14.0, "#EEF3FA", 1.80, 1.40)
add_area_light("RimLight",  (-0.55,  1.25, 1.05), target_pt, 46.0, "#FFFFFF", 1.25, 0.45)
add_area_light("TopBounce", ( 0.05,  0.45, 2.30), (0.0, 0.30, 0.0), 16.0, "#FDF8EE", 2.2, 1.8)

# 8. 50mm Camera (shallow DoF tuned to keep all hero fruits crisp & softly blur basket)
focus_empty = bpy.data.objects.new("FocusTarget", None)
scene.collection.objects.link(focus_empty)
focus_empty.location = (-0.01, -0.07, 0.048)

cam_data = bpy.data.cameras.new("HeroCam")
cam_data.lens = 50.0
cam_data.sensor_width = 36.0
cam_data.dof.use_dof = True
cam_data.dof.focus_object = focus_empty
cam_data.dof.aperture_fstop = 4.5

cam = bpy.data.objects.new("HeroCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

track = cam.constraints.new(type='TRACK_TO')
track.target = focus_empty
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

# 9. Animate Shot A (3 seconds = 180 frames @ 60fps, ease-out [0.22, 1, 0.36, 1])
cam_start = Vector((-0.14, -1.08, 0.38))
cam_end   = Vector((-0.03, -0.78, 0.25))

for f in range(1, 181):
    t = (f - 1) / 179.0
    cam.location = cam_start.lerp(cam_end, cubic_bezier_y(t))
    cam.keyframe_insert(data_path="location", frame=f)

def animate_damped_drop(obj, rest_loc, rest_rot, start_f, dur_f, drop_h=0.14, tilt_deg=6.0):
    rx, ry, rz = rest_loc
    ax, ay, az = rest_rot
    for f in range(1, 181):
        if f < start_f:
            z = rz + drop_h
            tilt = math.radians(tilt_deg)
        elif f <= start_f + dur_f:
            t = (f - start_f) / float(dur_f)
            e = cubic_bezier_y(t)
            z = rz + (1.0 - e) * drop_h
            tilt = math.radians(tilt_deg) * (1.0 - e)
        else:
            st = (f - (start_f + dur_f)) / 18.0
            if st < 1.0:
                z = rz + math.sin(st * math.pi) * math.exp(-st * 3.0) * 0.004
                tilt = math.radians(-1.0) * math.sin(st * math.pi) * math.exp(-st * 2.5)
            else:
                z = rz
                tilt = 0.0
        obj.location = (rx, ry, z)
        obj.rotation_euler = (ax + tilt, ay - tilt * 0.4, az)
        obj.keyframe_insert(data_path="location", frame=f)
        obj.keyframe_insert(data_path="rotation_euler", frame=f)

animate_damped_drop(basket,      layout[basket][0],      layout[basket][1],      start_f=1,  dur_f=34, drop_h=0.04, tilt_deg=1.8)
animate_damped_drop(bananas,     layout[bananas][0],     layout[bananas][1],     start_f=8,  dur_f=36, drop_h=0.12, tilt_deg=5.0)
animate_damped_drop(pomegranate, layout[pomegranate][0], layout[pomegranate][1], start_f=16, dur_f=36, drop_h=0.13, tilt_deg=-6.0)
animate_damped_drop(apple,       layout[apple][0],       layout[apple][1],       start_f=24, dur_f=34, drop_h=0.14, tilt_deg=6.5)
animate_damped_drop(lime,        layout[lime][0],        layout[lime][1],        start_f=32, dur_f=32, drop_h=0.11, tilt_deg=-5.0)

try:
    bpy.ops.file.pack_all()
except Exception as exc:
    print("pack_all warning:", exc)

blend_out = os.path.join(BASE_DIR, "fruit_counter_shot_a.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_out)
print(f"SAVED BLEND: {blend_out}")

scene.render.image_settings.file_format = 'PNG'

# Frame 180 settled hero shot
scene.frame_set(180)
bpy.context.view_layer.update()
for label, meshes in [("Basket", b_m), ("Bananas", ban_m), ("Apple", app_m), ("Pomegranate", p_m), ("Lime", l_m)]:
    mn, mx = world_bbox(meshes)
    print(f"SETTLED_F180 {label}: min_z={mn.z:.4f} max_z={mx.z:.4f}")
scene.render.filepath = os.path.join(RENDER_DIR, "preview_hero_frame.png")
bpy.ops.render.render(write_still=True)

# Frame 34 mid-drop action shot
scene.frame_set(34)
scene.render.filepath = os.path.join(RENDER_DIR, "preview_drop_frame.png")
bpy.ops.render.render(write_still=True)
