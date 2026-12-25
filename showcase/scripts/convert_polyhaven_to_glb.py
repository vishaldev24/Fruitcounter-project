import bpy, os, math
from mathutils import Vector

ASSETS_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter-video\assets"
OUT_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter\public\models"
os.makedirs(OUT_DIR, exist_ok=True)

# Map Poly Haven asset folder -> output GLB filename + optional mesh filter + upright rotation (deg)
TARGETS = [
    ("food_pears_asian_01_gltf", "food_pears_asian_01_1k.gltf", "pear.glb", "food_pears_asian_01_a", (0, 0, 0), 0.88),
]

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def world_bbox(objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in objs:
        if obj.type != 'MESH':
            continue
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            mins.x = min(mins.x, wc.x); mins.y = min(mins.y, wc.y); mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x); maxs.y = max(maxs.y, wc.y); maxs.z = max(maxs.z, wc.z)
    return mins, maxs

for folder, gltf_file, out_glb, filter_substr, rot_deg, target_radius in TARGETS:
    src = os.path.join(ASSETS_DIR, folder, gltf_file)
    if not os.path.exists(src):
        print(f"SKIP missing: {src}")
        continue
    reset_scene()
    bpy.ops.import_scene.gltf(filepath=src)

    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    print(f"IMPORTED {folder}: {len(meshes)} meshes -> {[m.name for m in meshes]}")

    # Keep only hero mesh if filter specified (e.g. only bananas_bunch, not loose singles!)
    if filter_substr:
        keep = [m for m in meshes if filter_substr.lower() in m.name.lower()]
        if keep:
            for m in meshes:
                if m not in keep:
                    bpy.data.objects.remove(m, do_unlink=True)
            meshes = keep
            print(f"  FILTERED to: {[m.name for m in meshes]}")

    # Clear parenting keeping world transform
    bpy.ops.object.select_all(action='DESELECT')
    for m in meshes:
        m.select_set(True)
    if meshes:
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
        if len(meshes) > 1:
            bpy.ops.object.join()
            meshes = [bpy.context.view_layer.objects.active]

    obj = meshes[0]
    if any(rot_deg):
        obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.view_layer.update()

    # Apply transforms cleanly
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Center bounding box at (0,0,0) and normalize max half-extent to target_radius
    mins, maxs = world_bbox([obj])
    center = (mins + maxs) * 0.5
    size = maxs - mins
    max_dim = max(size.x, size.y, size.z)
    scale_factor = (target_radius * 2.0) / max_dim if max_dim > 1e-6 else 1.0
    obj.location = -center
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    obj.scale = (scale_factor, scale_factor, scale_factor)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    # Check triangle count and decimate lightly only if > 20k tris (smooth on mobile!)
    tri_count = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    if tri_count > 18000:
        mod = obj.modifiers.new(name="Decimate", type='DECIMATE')
        mod.ratio = 14000.0 / tri_count
        bpy.ops.object.modifier_apply(modifier=mod.name)
        new_tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
        print(f"  DECIMATED {tri_count} -> {new_tris} tris")
    else:
        print(f"  TRIS: {tri_count} (kept full detail)")

    # Ensure smooth shading
    for p in obj.data.polygons:
        p.use_smooth = True

    # Optimize materials: keep all PBR maps intact, ensure double-sided off for crisp exterior
    for mat in obj.data.materials:
        if mat and mat.use_nodes:
            mat.use_backface_culling = False

    # Export single self-contained binary GLB with embedded JPEG textures
    out_path = os.path.join(OUT_DIR, out_glb)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='JPEG',
        export_yup=True,
    )
    sz_kb = os.path.getsize(out_path) / 1024
    mins2, maxs2 = world_bbox([obj])
    print(f"  EXPORTED {out_glb}: {sz_kb:.0f} KB | bbox={[round(v, 2) for v in (maxs2 - mins2)]}")

print("DONE exporting all Poly Haven CC0 GLBs.")
