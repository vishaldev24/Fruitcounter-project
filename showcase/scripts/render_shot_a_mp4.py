import bpy
import os

BASE_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter-video"
BLEND_PATH = os.path.join(BASE_DIR, "fruit_counter_shot_a.blend")
OUT_MP4 = os.path.join(BASE_DIR, "render", "shot_a.mp4")

os.makedirs(os.path.dirname(OUT_MP4), exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
scene = bpy.context.scene

# Full 1080p 60fps (180 frames = 3.0 seconds)
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.fps = 60
scene.frame_start = 1
scene.frame_end = 180

# Verified crisp fast EEVEE settings (visually identical to 64s, ~4-6x faster!)
if hasattr(scene, "eevee"):
    scene.eevee.taa_render_samples = 12
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = False
    if hasattr(scene.eevee, "shadow_ray_count"):
        scene.eevee.shadow_ray_count = 1
    if hasattr(scene.eevee, "shadow_step_count"):
        scene.eevee.shadow_step_count = 4

# MP4 H.264 output
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.ffmpeg.ffmpeg_preset = 'GOOD'
scene.render.ffmpeg.gopsize = 18
scene.render.filepath = OUT_MP4
scene.render.use_file_extension = False

print(f"STARTING_MP4_RENDER: {OUT_MP4} ({scene.frame_start}-{scene.frame_end} @ {scene.render.fps}fps)")
bpy.ops.render.render(animation=True)
print(f"FINISHED_MP4_RENDER: {OUT_MP4}")
