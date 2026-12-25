import bpy, os, glob, sys

BASE = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter-video"
FRAMES_DIR = os.path.join(BASE, "render", "showreel_frames")
SHOT_A = os.path.join(BASE, "render", "shot_a.mp4")
SHOT_B = os.path.join(BASE, "render", "shot_b.mp4")
AUDIO_WAV = os.path.join(BASE, "render", "showreel_audio.wav")
OUT_MP4 = os.path.join(BASE, "render", "fruit_counter_design_system_showreel.mp4")

FPS = 30
HTML_FRAMES = sorted(glob.glob(os.path.join(FRAMES_DIR, "frame_*.jpg")))
print(f"Found {len(HTML_FRAMES)} HTML frames")
assert len(HTML_FRAMES) >= 1689, f"Expected 1689 frames, found {len(HTML_FRAMES)}"

scene = bpy.context.scene
scene.sequence_editor_clear()
se = scene.sequence_editor_create()

# Exact 1080x1080 @ 30fps crisp H.264 + AAC MP4
scene.render.resolution_x = 1080
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.render.fps_base = 1.0
scene.render.use_sequencer = True
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.ffmpeg.ffmpeg_preset = 'GOOD'
scene.render.ffmpeg.gopsize = 30
scene.render.ffmpeg.audio_codec = 'AAC'
scene.render.ffmpeg.audio_bitrate = 192
scene.render.ffmpeg.audio_channels = 'STEREO'
scene.render.filepath = OUT_MP4

# Exact sRGB color management (zero washout)
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.view_settings.exposure = 0.0
scene.view_settings.gamma = 1.0

def add_img_range(name, files, start_frame, channel=1):
    strip = se.sequences.new_image(
        name=name,
        filepath=files[0],
        channel=channel,
        frame_start=start_frame
    )
    for f in files[1:]:
        strip.elements.append(os.path.basename(f))
    return strip

def fade_strip(strip, s, e, fade=8):
    strip.blend_type = 'ALPHA_OVER'
    strip.blend_alpha = 0.0
    strip.keyframe_insert(data_path="blend_alpha", frame=s)
    strip.blend_alpha = 1.0
    strip.keyframe_insert(data_path="blend_alpha", frame=s + fade)
    strip.blend_alpha = 1.0
    strip.keyframe_insert(data_path="blend_alpha", frame=e - fade)
    strip.blend_alpha = 0.0
    strip.keyframe_insert(data_path="blend_alpha", frame=e)

def add_3d_segment(name, filepath, start_frame, dur_frames, bg_rgb, scale, top_label, bot_label, base_ch=2):
    end_frame = start_frame + dur_frames
    # Channel base_ch: solid studio background color matte (no black flash!)
    bg = se.sequences.new_effect(name=f"{name}_bg", type='COLOR', channel=base_ch, frame_start=start_frame, frame_end=end_frame)
    bg.color = bg_rgb
    bg.blend_alpha = 1.0

    # Channel base_ch+1: movie scaled to full frame width (no cropped subjects!)
    mv = se.sequences.new_movie(name=name, filepath=filepath, channel=base_ch + 1, frame_start=start_frame)
    mv.transform.scale_x = scale
    mv.transform.scale_y = scale
    orig_len = mv.frame_final_duration
    print(f"SEGMENT {name}: orig_len={orig_len}f -> {dur_frames}f @ scale={scale}")
    mv.frame_final_end = end_frame
    mv.blend_type = 'ALPHA_OVER'

    # Speed strip maps entire 60fps clip smoothly into dur_frames at 30fps
    sp = se.sequences.new_effect(
        name=f"{name}_speed",
        type='SPEED',
        channel=base_ch + 2,
        frame_start=start_frame,
        frame_end=end_frame,
        input1=mv
    )
    sp.speed_control = 'STRETCH'
    fade_strip(sp, start_frame, end_frame, fade=8)
    # Mute raw underlying movie strip? No, keep mv feeding sp and rely on sp render.
    mv.blend_alpha = 1.0

    # Minimal editorial top & bottom captions in #0D3829 forest ink
    t_top = se.sequences.new_effect(name=f"{name}_top", type='TEXT', channel=base_ch + 3, frame_start=start_frame, frame_end=end_frame)
    t_top.text = top_label
    t_top.font_size = 24
    t_top.color = (0.051, 0.220, 0.161, 1.0)  # #0D3829
    t_top.location = (0.5, 0.895)
    t_top.alignment_x = 'CENTER'
    t_top.anchor_y = 'CENTER'
    fade_strip(t_top, start_frame, end_frame, fade=10)

    t_bot = se.sequences.new_effect(name=f"{name}_bot", type='TEXT', channel=base_ch + 4, frame_start=start_frame, frame_end=end_frame)
    t_bot.text = bot_label
    t_bot.font_size = 21
    t_bot.color = (0.32, 0.35, 0.36, 1.0)  # #52585C
    t_bot.location = (0.5, 0.105)
    t_bot.alignment_x = 'CENTER'
    t_bot.anchor_y = 'CENTER'
    fade_strip(t_bot, start_frame, end_frame, fade=10)

    return end_frame

# Timeline layout (62.3s = 1869 frames @ 30fps):
#   0.0s - 10.6s (f    1.. 318): HTML s1..s5 (Bézier, Type Trio, Logo, Hatched Matrix, 5-Screen Real Deck)
#  10.6s - 13.6s (f  319.. 408): LIVE BLENDER 3D shot_b.mp4 (90f = 3.0s)
#  13.6s - 29.8s (f  409.. 894): HTML s6..s11 (Pill Grid, Corner Morph, Nutrition, Toast, Icons, Studio Fruit Photos)
#  29.8s - 32.8s (f  895.. 984): LIVE BLENDER 3D shot_a.mp4 (90f = 3.0s)
#  32.8s - 62.3s (f  985..1869): HTML s12..s20 (Fidelity Ramp, 23 Components, Color Ramp, Cart, Glass WCAG, Checkout, Bento Wall, 3D Tiles, Logo End Card)

f_a = HTML_FRAMES[0:318]
f_b = HTML_FRAMES[318:804]
f_c = HTML_FRAMES[804:1689]

# Overlap HTML underneath edges by 8 frames so cross-dissolves never dip to black!
cursor = 1
add_img_range("html_part_a", f_a, cursor, channel=1)
cursor += len(f_a)  # 319

# Slight 8-frame hold extension under splice start/end
cursor = add_3d_segment(
    "blender_shot_b", SHOT_B, cursor, 90,
    bg_rgb=(0.865, 0.858, 0.840), scale=0.5625,
    top_label="BLENDER 3D  ·  REAL-TIME PRODUCT STAGE",
    bot_label="FLOATING APP TABLETS  ·  CC0 STUDIO FRUITS  ·  EEVEE NEXT",
    base_ch=2
)  # 409

add_img_range("html_part_b", f_b, cursor, channel=1)
cursor += len(f_b)  # 895

cursor = add_3d_segment(
    "blender_shot_a", SHOT_A, cursor, 90,
    bg_rgb=(0.935, 0.925, 0.905), scale=0.64,
    top_label="BLENDER 3D  ·  STUDIO BASKET DROP",
    bot_label="CC0 POLY HAVEN ASSETS  ·  STUDIO HDRI  ·  60 FPS MASTER",
    base_ch=2
)  # 985

add_img_range("html_part_c", f_c, cursor, channel=1)
cursor += len(f_c)  # 1870

total_frames = cursor - 1
print(f"TOTAL TIMELINE FRAMES: {total_frames} ({total_frames / FPS:.2f}s @ {FPS}fps)")

# Add ambient marimba + chord pad soundtrack
if os.path.exists(AUDIO_WAV):
    snd = se.sequences.new_sound(name="soundtrack", filepath=AUDIO_WAV, channel=10, frame_start=1)
    snd.volume = 0.85
    print(f"Added audio track: {snd.frame_final_duration}f")

scene.frame_start = 1
scene.frame_end = total_frames

if "--check-splice" in sys.argv:
    scene.render.image_settings.file_format = 'PNG'
    for label, fr in [("final_check_b", 364), ("final_check_a", 940)]:
        scene.frame_set(fr)
        scene.render.filepath = os.path.join(BASE, "render", f"{label}.png")
        bpy.ops.render.render(write_still=True)
    print("DONE final splice checks.")
else:
    bpy.ops.render.render(animation=True)
    print("DONE encoding FINAL MP4:", OUT_MP4, "size_MB:", round(os.path.getsize(OUT_MP4) / (1024 * 1024), 2))
