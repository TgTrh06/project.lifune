"""Batch-build 24 Stylized Soft Clay Cozy Diorama GLB models for Lifune v0.3.0.

Coordinate convention:
- Blender is Z-up; export_yup=True maps Blender (X, Y, Z) -> Three.js (X, Z, -Y).
- Floor props rest cleanly on Blender Z = 0 -> Three.js Y = 0, facing Blender -Y -> Three.js +Z.
- Wall props have their back face flush on Blender Y = 0 -> Three.js Z = 0, facing Three.js +Z.
- Scale: 1 grid tile = 1.0 unit.
"""

import math
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from clay_materials import (
    add_arc_tube,
    add_cylinder,
    add_rounded_box,
    add_sphere,
    add_torus,
    align_wall_back,
    center_on_ground,
    clear_scene,
    export_glb,
    make_clay_mat,
)

REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "apps", "web", "public", "models")


def all_meshes():
    return [o for o in bpy.data.objects if o.type == "MESH"]


# ---------------------------------------------------------------------------
# 1. Dual-Monitor PC Desk (2x1) -> Tasks
# ---------------------------------------------------------------------------
def build_pc_desk():
    clear_scene()
    top = make_clay_mat("DeskTop", "#9b8085", roughness=0.65)
    leg = make_clay_mat("DeskLeg", "#4f3233", roughness=0.72)
    screen_frame = make_clay_mat("MonFrame", "#30323c", roughness=0.55)
    screen_glow = make_clay_mat(
        "MonGlow", "#3f4b66", roughness=0.25, emission_hex="#7ea6ff", emission_strength=0.45
    )
    kb_mat = make_clay_mat("Keyboard", "#d89cc8", roughness=0.6)
    pad_mat = make_clay_mat("MousePad", "#2c3e50", roughness=0.8)
    mouse_mat = make_clay_mat("Mouse", "#6bb6e8", roughness=0.55)

    # Tabletop & riser
    add_rounded_box("top", (1.84, 0.86, 0.08), (0, 0, 0.72), top, bevel=0.022)
    add_rounded_box("riser", (1.76, 0.28, 0.14), (0, 0.25, 0.83), top, bevel=0.02)
    # 4 legs
    for sx in (-0.82, 0.82):
        for sy in (-0.34, 0.34):
            add_rounded_box(f"leg_{sx}_{sy}", (0.09, 0.09, 0.70), (sx, sy, 0.35), leg, bevel=0.015)
    # 2 dual monitors
    for mx in (-0.42, 0.42):
        add_rounded_box(f"mon_base_{mx}", (0.20, 0.16, 0.03), (mx, 0.24, 0.915), screen_frame, bevel=0.008)
        add_rounded_box(f"mon_neck_{mx}", (0.06, 0.05, 0.18), (mx, 0.28, 1.01), screen_frame, bevel=0.008)
        add_rounded_box(f"mon_body_{mx}", (0.72, 0.055, 0.46), (mx, 0.22, 1.24), screen_frame, bevel=0.02)
        add_rounded_box(f"mon_screen_{mx}", (0.64, 0.02, 0.38), (mx, 0.188, 1.24), screen_glow, bevel=0.006)
    # Keyboard, desk pad & mouse
    add_rounded_box("kb", (0.50, 0.18, 0.035), (-0.18, -0.18, 0.775), kb_mat, bevel=0.012)
    add_rounded_box("pad", (0.26, 0.20, 0.012), (0.34, -0.18, 0.764), pad_mat, bevel=0.004)
    add_sphere("mouse", 0.055, (0.34, -0.18, 0.785), mouse_mat, scale=(0.85, 1.2, 0.55))

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "pc_desk.glb"))


# ---------------------------------------------------------------------------
# 2. Office Chair (1x1)
# ---------------------------------------------------------------------------
def build_office_chair():
    clear_scene()
    fabric = make_clay_mat("ChairFabric", "#5c5fa6", roughness=0.76)
    metal = make_clay_mat("ChairMetal", "#343742", roughness=0.38, metallic=0.4)

    add_cylinder("stem", 0.04, 0.36, (0, 0, 0.22), metal, bevel=0.005)
    for i in range(5):
        ang = i * (2 * math.pi / 5)
        lx = math.cos(ang) * 0.17
        ly = math.sin(ang) * 0.17
        add_rounded_box(
            f"arm_{i}", (0.30, 0.055, 0.045), (lx, ly, 0.09), metal, bevel=0.01, rotation=(0, 0, ang)
        )
        add_sphere(f"wheel_{i}", 0.042, (math.cos(ang) * 0.30, math.sin(ang) * 0.30, 0.042), metal)
    add_rounded_box("seat", (0.56, 0.52, 0.12), (0, -0.02, 0.44), fabric, bevel=0.045, segments=3)
    add_rounded_box(
        "back",
        (0.52, 0.11, 0.58),
        (0, 0.24, 0.76),
        fabric,
        bevel=0.045,
        segments=3,
        rotation=(math.radians(-8), 0, 0),
    )
    add_rounded_box("spine", (0.08, 0.08, 0.34), (0, 0.27, 0.55), metal, bevel=0.012)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "office_chair.glb"))


# ---------------------------------------------------------------------------
# 3. Round Rug (2x2)
# ---------------------------------------------------------------------------
def build_round_rug():
    clear_scene()
    rug = make_clay_mat("RugTeal", "#2b6380", roughness=0.9)
    rim = make_clay_mat("RugRim", "#3c7da0", roughness=0.92)
    add_cylinder("disc", 0.92, 0.032, (0, 0, 0.016), rug, vertices=40, bevel=0.012, segments=2)
    add_cylinder("inner", 0.76, 0.036, (0, 0, 0.018), rim, vertices=40, bevel=0.008, segments=2)
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "round_rug.glb"))


# ---------------------------------------------------------------------------
# 4. Speaker Tower (1x1) -> Habits
# ---------------------------------------------------------------------------
def build_speaker_tower():
    clear_scene()
    body = make_clay_mat("SpkBody", "#474143", roughness=0.62)
    bezel = make_clay_mat("SpkBezel", "#d9d1cb", roughness=0.66)
    cone = make_clay_mat("SpkCone", "#2b282b", roughness=0.55)
    cap = make_clay_mat("SpkCap", "#756a6e", roughness=0.5)

    add_rounded_box("body", (0.42, 0.36, 1.18), (0, 0, 0.59), body, bevel=0.09, segments=3)
    add_rounded_box("bezel", (0.30, 0.06, 0.94), (0, -0.17, 0.58), bezel, bevel=0.05, segments=2)
    for cz, r in ((0.80, 0.095), (0.44, 0.125)):
        add_cylinder(
            f"cone_{cz}", r, 0.06, (0, -0.195, cz), cone, rotation=(math.radians(90), 0, 0), bevel=0.01
        )
        add_sphere(f"cap_{cz}", r * 0.42, (0, -0.22, cz), cap, scale=(1, 0.55, 1))
    add_rounded_box("base", (0.46, 0.40, 0.07), (0, 0, 0.035), cone, bevel=0.02)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "speaker_tower.glb"))


# ---------------------------------------------------------------------------
# 5. Arc Floor Lamp (1x1)
# ---------------------------------------------------------------------------
def build_floor_lamp():
    clear_scene()
    yellow = make_clay_mat("LampYellow", "#dbd04f", roughness=0.58)
    pole = make_clay_mat("LampMetal", "#b8bcc6", roughness=0.32, metallic=0.65)
    bulb = make_clay_mat("LampBulb", "#fff3c4", roughness=0.2, emission_hex="#ffe194", emission_strength=2.2)

    add_cylinder("base", 0.24, 0.07, (0, 0.16, 0.035), yellow, vertices=28, bevel=0.022)
    pts = [
        (0.0, 0.16, 0.06),
        (0.0, 0.16, 1.38),
        (0.0, 0.12, 1.66),
        (0.0, -0.02, 1.84),
        (0.0, -0.20, 1.86),
        (0.0, -0.34, 1.72),
    ]
    add_arc_tube("pole", pts, 0.026, pole)
    add_cylinder("shade", 0.22, 0.18, (0, -0.34, 1.59), yellow, vertices=28, top_radius=0.08, bevel=0.02)
    add_sphere("bulb", 0.065, (0, -0.34, 1.50), bulb)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "floor_lamp.glb"))


# ---------------------------------------------------------------------------
# 6. Retro Console Desk (2x1)
# ---------------------------------------------------------------------------
def build_retro_desk():
    clear_scene()
    top = make_clay_mat("RetroTop", "#3d85b0", roughness=0.58)
    cab = make_clay_mat("RetroCab", "#d7dbe2", roughness=0.65)
    drawer = make_clay_mat("RetroDrawer", "#b9c0cc", roughness=0.68)
    console = make_clay_mat("RetroConsole", "#e2e4ea", roughness=0.55)
    btn = make_clay_mat("RetroBtn", "#8b72b5", roughness=0.5)
    dark = make_clay_mat("RetroDark", "#3a404f", roughness=0.55)

    add_rounded_box("top", (1.62, 0.80, 0.08), (0, 0, 0.72), top, bevel=0.022)
    # Left legs
    for sy in (-0.31, 0.31):
        add_rounded_box(f"leg_{sy}", (0.09, 0.09, 0.70), (-0.70, sy, 0.35), top, bevel=0.015)
    # Right 3-drawer cabinet
    add_rounded_box("cabinet", (0.60, 0.72, 0.69), (0.44, 0, 0.345), cab, bevel=0.02)
    for i, dz in enumerate((0.15, 0.36, 0.57)):
        add_rounded_box(f"drw_{i}", (0.52, 0.04, 0.17), (0.44, -0.36, dz), drawer, bevel=0.01)
        add_rounded_box(f"hdl_{i}", (0.16, 0.04, 0.03), (0.44, -0.39, dz), dark, bevel=0.008)
    # Retro game console on top-left
    add_rounded_box("console", (0.40, 0.32, 0.085), (-0.30, 0.08, 0.80), console, bevel=0.018)
    add_rounded_box("slot", (0.24, 0.09, 0.025), (-0.30, 0.08, 0.848), dark, bevel=0.005)
    # 2 tiny controllers
    for cx, cy in ((-0.46, -0.22), (0.02, -0.20)):
        add_rounded_box(f"ctrl_{cx}", (0.20, 0.09, 0.032), (cx, cy, 0.775), console, bevel=0.014)
        add_sphere(f"cbtn_{cx}", 0.018, (cx + 0.06, cy, 0.793), btn)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "retro_desk.glb"))


# ---------------------------------------------------------------------------
# 7. Retro Mint CRT TV (1x1) -> AI
# ---------------------------------------------------------------------------
def build_retro_tv():
    clear_scene()
    shell = make_clay_mat("TvMint", "#66c7a0", roughness=0.52)
    screen = make_clay_mat(
        "TvScreen", "#252932", roughness=0.22, emission_hex="#63e6be", emission_strength=0.35
    )
    dial = make_clay_mat("TvDial", "#f3ede4", roughness=0.55)
    metal = make_clay_mat("TvAnt", "#cfd4de", roughness=0.35, metallic=0.6)

    add_rounded_box("shell", (0.58, 0.44, 0.48), (0, 0, 0.28), shell, bevel=0.08, segments=3)
    add_rounded_box("screen", (0.38, 0.05, 0.32), (-0.05, -0.215, 0.29), screen, bevel=0.035, segments=2)
    for dz in (0.36, 0.24):
        add_cylinder(
            f"dial_{dz}", 0.042, 0.04, (0.20, -0.22, dz), dial, rotation=(math.radians(90), 0, 0), bevel=0.008
        )
    for fx in (-0.18, 0.18):
        for fy in (-0.12, 0.12):
            add_sphere(f"foot_{fx}_{fy}", 0.045, (fx, fy, 0.045), dial, scale=(1, 1, 0.8))
    add_arc_tube("ant_l", [(-0.04, 0.02, 0.50), (-0.18, 0.04, 0.78)], 0.012, metal)
    add_arc_tube("ant_r", [(0.04, 0.02, 0.50), (0.22, 0.04, 0.82)], 0.012, metal)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "retro_tv.glb"))


# ---------------------------------------------------------------------------
# 8. Tuni Mini Retro Robot (1x1) -> AI Buddy
# ---------------------------------------------------------------------------
def build_tuni_robot():
    clear_scene()
    body = make_clay_mat("TuniBody", "#72b8d8", roughness=0.48, coat_weight=0.15)
    cream = make_clay_mat("TuniCream", "#f4efe6", roughness=0.55)
    visor = make_clay_mat("TuniVisor", "#1e2736", roughness=0.18, coat_weight=0.4)
    glow = make_clay_mat("TuniGlow", "#7df9ff", roughness=0.15, emission_hex="#63e6ff", emission_strength=2.6)
    coral = make_clay_mat("TuniCoral", "#f28c74", roughness=0.5)

    # Stubby feet
    for fx in (-0.13, 0.13):
        add_rounded_box(f"foot_{fx}", (0.14, 0.22, 0.09), (fx, -0.02, 0.045), cream, bevel=0.03)
    # Chunky torso
    add_rounded_box("torso", (0.44, 0.34, 0.34), (0, 0, 0.26), body, bevel=0.09, segments=3)
    add_rounded_box("belly", (0.26, 0.05, 0.18), (0, -0.165, 0.26), cream, bevel=0.02)
    add_sphere("btn_core", 0.038, (0, -0.195, 0.27), coral)
    # Rounded arms
    for ax in (-0.28, 0.28):
        add_sphere(f"arm_{ax}", 0.085, (ax, -0.02, 0.28), cream, scale=(0.8, 0.9, 1.35))
    # Big cute TV-robot head
    add_rounded_box("head", (0.58, 0.44, 0.44), (0, 0, 0.64), cream, bevel=0.11, segments=3)
    add_rounded_box("visor", (0.46, 0.06, 0.28), (0, -0.205, 0.65), visor, bevel=0.045, segments=2)
    # Glowing happy eyes
    for ex in (-0.11, 0.11):
        add_sphere(f"eye_{ex}", 0.046, (ex, -0.238, 0.66), glow, scale=(0.95, 0.5, 1.1))
    # Twin side ear discs
    for ex in (-0.31, 0.31):
        add_cylinder(
            f"ear_{ex}", 0.07, 0.06, (ex, 0, 0.65), body, rotation=(0, math.radians(90), 0), bevel=0.015
        )
    # Top antenna with glowing coral bobble
    add_cylinder("ant", 0.02, 0.16, (0, 0, 0.92), body, bevel=0.005)
    add_sphere("ant_tip", 0.058, (0, 0, 1.01), coral)
    # Little halo glow dot on tip
    add_sphere("ant_glow", 0.026, (0, -0.045, 1.02), glow)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "tuni_robot.glb"))


# ---------------------------------------------------------------------------
# 9. Round Stool (1x1)
# ---------------------------------------------------------------------------
def build_stool():
    clear_scene()
    top = make_clay_mat("StoolBlue", "#5da7cc", roughness=0.58)
    leg = make_clay_mat("StoolLeg", "#488db0", roughness=0.62)
    add_cylinder("seat", 0.24, 0.09, (0, 0, 0.44), top, vertices=28, bevel=0.028, segments=3)
    for i in range(4):
        ang = i * (math.pi / 2) + math.pi / 4
        lx = math.cos(ang) * 0.14
        ly = math.sin(ang) * 0.14
        add_cylinder(
            f"leg_{i}",
            0.036,
            0.44,
            (lx, ly, 0.21),
            leg,
            top_radius=0.030,
            rotation=(math.sin(ang) * 0.10, -math.cos(ang) * 0.10, 0),
            bevel=0.008,
        )
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "stool.glb"))


# ---------------------------------------------------------------------------
# 10. Trash Bin (1x1)
# ---------------------------------------------------------------------------
def build_trash_bin():
    clear_scene()
    body = make_clay_mat("BinPeach", "#e6b8a2", roughness=0.56)
    lid = make_clay_mat("BinLid", "#f0c9b6", roughness=0.52)
    metal = make_clay_mat("BinPedal", "#8c919b", roughness=0.4, metallic=0.5)
    add_cylinder("body", 0.19, 0.44, (0, 0, 0.22), body, vertices=28, top_radius=0.20, bevel=0.02)
    add_cylinder("lid", 0.21, 0.08, (0, 0, 0.46), lid, vertices=28, bevel=0.03, segments=3)
    add_rounded_box("pedal", (0.12, 0.09, 0.025), (0, -0.20, 0.025), metal, bevel=0.006)
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "trash_bin.glb"))


# ---------------------------------------------------------------------------
# 11. Cardboard Boxes (1x1)
# ---------------------------------------------------------------------------
def build_cardboard_boxes():
    clear_scene()
    box_a = make_clay_mat("BoxWarm", "#b58567", roughness=0.78)
    box_b = make_clay_mat("BoxLight", "#9c7054", roughness=0.78)
    tape = make_clay_mat("BoxTape", "#dec1a4", roughness=0.6)
    add_rounded_box("big", (0.58, 0.46, 0.44), (0.08, -0.06, 0.22), box_a, bevel=0.02)
    add_rounded_box("big_tape", (0.59, 0.09, 0.015), (0.08, -0.06, 0.445), tape, bevel=0.004)
    add_rounded_box("small", (0.38, 0.36, 0.34), (-0.28, 0.18, 0.17), box_b, bevel=0.02, rotation=(0, 0, 0.18))
    add_rounded_box("small_tape", (0.39, 0.07, 0.012), (-0.28, 0.18, 0.345), tape, bevel=0.004, rotation=(0, 0, 0.18))
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "cardboard_boxes.glb"))


# ---------------------------------------------------------------------------
# 12. Piggy Bank (1x1) -> Finance
# ---------------------------------------------------------------------------
def build_piggy_bank():
    clear_scene()
    pink = make_clay_mat("PigPink", "#f497a9", roughness=0.52, coat_weight=0.12)
    snout = make_clay_mat("PigSnout", "#f9b4c2", roughness=0.5)
    dark = make_clay_mat("PigDark", "#332a30", roughness=0.45)
    gold = make_clay_mat("PigGold", "#ffd166", roughness=0.28, metallic=0.6, emission_hex="#ffca3a", emission_strength=0.45)

    # Plump body
    add_sphere("body", 0.30, (0, 0, 0.36), pink, scale=(1.02, 1.24, 0.94), segments=24, rings=16)
    # Snout
    add_cylinder("snout", 0.12, 0.10, (0, -0.36, 0.35), snout, rotation=(math.radians(90), 0, 0), bevel=0.03)
    for nx in (-0.04, 0.04):
        add_sphere(f"nostril_{nx}", 0.018, (nx, -0.41, 0.355), dark)
    # Cute eyes
    for ex in (-0.11, 0.11):
        add_sphere(f"eye_{ex}", 0.028, (ex, -0.29, 0.46), dark)
    # Ears
    for ex in (-0.16, 0.16):
        add_cylinder(
            f"ear_{ex}",
            0.075,
            0.12,
            (ex, -0.14, 0.62),
            pink,
            top_radius=0.025,
            rotation=(0.25, -0.35 if ex < 0 else 0.35, 0),
            bevel=0.015,
        )
    # 4 stubby legs
    for lx in (-0.15, 0.15):
        for ly in (-0.18, 0.18):
            add_cylinder(f"leg_{lx}_{ly}", 0.068, 0.15, (lx, ly, 0.08), pink, bevel=0.02)
    # Coin slot & gold coin peeking out
    add_rounded_box("slot", (0.04, 0.14, 0.02), (0, 0.02, 0.635), dark, bevel=0.005)
    add_cylinder("coin", 0.085, 0.026, (0, 0.02, 0.69), gold, rotation=(0, math.radians(90), 0), bevel=0.006)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "piggy_bank.glb"))


# ---------------------------------------------------------------------------
# 13. Mini Fridge (1x1) -> Nutrition (Personal ONLY)
# ---------------------------------------------------------------------------
def build_mini_fridge():
    clear_scene()
    mint = make_clay_mat("FridgeMint", "#92d8c5", roughness=0.45, coat_weight=0.18)
    door = make_clay_mat("FridgeDoor", "#a9e4d4", roughness=0.42, coat_weight=0.18)
    chrome = make_clay_mat("FridgeChrome", "#dde2ea", roughness=0.28, metallic=0.72)

    add_rounded_box("body", (0.64, 0.58, 1.06), (0, 0.02, 0.55), mint, bevel=0.07, segments=3)
    add_rounded_box("door_low", (0.58, 0.07, 0.62), (0, -0.28, 0.38), door, bevel=0.035)
    add_rounded_box("door_top", (0.58, 0.07, 0.30), (0, -0.28, 0.88), door, bevel=0.035)
    add_rounded_box("hdl_low", (0.045, 0.06, 0.22), (0.20, -0.33, 0.52), chrome, bevel=0.015)
    add_rounded_box("hdl_top", (0.045, 0.06, 0.14), (0.20, -0.33, 0.86), chrome, bevel=0.015)
    for fx in (-0.22, 0.22):
        for fy in (-0.18, 0.20):
            add_cylinder(f"foot_{fx}_{fy}", 0.045, 0.06, (fx, fy, 0.03), chrome, bevel=0.01)

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "mini_fridge.glb"))


# ---------------------------------------------------------------------------
# 14. Bookshelf (2x1) -> Habits
# ---------------------------------------------------------------------------
def build_bookshelf():
    clear_scene()
    wood = make_clay_mat("ShelfWood", "#e0c3a3", roughness=0.7)
    back = make_clay_mat("ShelfBack", "#c9aa88", roughness=0.75)
    book_colors = ["#62b6cb", "#f28482", "#f6bd60", "#84a59d", "#9b89c9", "#5c7cfa"]
    book_mats = [make_clay_mat(f"Book_{i}", c, roughness=0.65) for i, c in enumerate(book_colors)]

    # Frame
    add_rounded_box("left", (0.08, 0.44, 1.48), (-0.76, 0, 0.74), wood, bevel=0.018)
    add_rounded_box("right", (0.08, 0.44, 1.48), (0.76, 0, 0.74), wood, bevel=0.018)
    add_rounded_box("back", (1.56, 0.05, 1.46), (0, 0.195, 0.74), back, bevel=0.01)
    for sz in (0.06, 0.50, 0.96, 1.44):
        add_rounded_box(f"plank_{sz}", (1.60, 0.44, 0.07), (0, 0, sz), wood, bevel=0.018)
    # Chunky books on shelves
    idx = 0
    for row_z in (0.24, 0.69, 1.14):
        bx = -0.58
        for k in range(5):
            bw = 0.12 if k % 2 == 0 else 0.09
            bh = 0.28 + (k % 3) * 0.04
            add_rounded_box(f"bk_{row_z}_{k}", (bw, 0.28, bh), (bx, 0.02, row_z - 0.14 + bh / 2), book_mats[idx % len(book_mats)], bevel=0.012)
            bx += bw + 0.06
            idx += 1

    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "bookshelf.glb"))


# ---------------------------------------------------------------------------
# 15. Wall Clock (wall 1x1) -> Calendar
# ---------------------------------------------------------------------------
def build_wall_clock():
    clear_scene()
    rim = make_clay_mat("ClockPlum", "#8d3c68", roughness=0.58)
    face = make_clay_mat("ClockFace", "#f0e6ee", roughness=0.68)
    hand = make_clay_mat("ClockHand", "#35222e", roughness=0.5)
    add_cylinder("rim", 0.30, 0.09, (0, 0, 0), rim, vertices=32, rotation=(math.radians(90), 0, 0), bevel=0.022)
    add_cylinder("face", 0.24, 0.06, (0, -0.028, 0), face, vertices=32, rotation=(math.radians(90), 0, 0), bevel=0.008)
    add_rounded_box("h_hand", (0.032, 0.025, 0.14), (0, -0.062, 0.05), hand, bevel=0.006)
    add_rounded_box("m_hand", (0.026, 0.025, 0.18), (0.055, -0.066, 0.025), hand, bevel=0.006, rotation=(0, math.radians(-55), 0))
    add_sphere("pin", 0.032, (0, -0.072, 0), rim)
    align_wall_back(all_meshes())
    export_glb(os.path.join(OUT_DIR, "wall_clock.glb"))


# ---------------------------------------------------------------------------
# 16. Wall Calendar (wall 1x1) -> Calendar
# ---------------------------------------------------------------------------
def build_wall_calendar():
    clear_scene()
    page = make_clay_mat("CalPage", "#f8f9fc", roughness=0.65)
    hdr = make_clay_mat("CalHdr", "#ef6f6c", roughness=0.55)
    ring = make_clay_mat("CalRing", "#6b7280", roughness=0.35, metallic=0.6)
    dot_a = make_clay_mat("CalDotA", "#4f86c6", roughness=0.6)
    dot_b = make_clay_mat("CalDotB", "#f6bd60", roughness=0.6)

    add_rounded_box("page", (0.62, 0.06, 0.66), (0, 0, 0), page, bevel=0.025)
    add_rounded_box("hdr", (0.62, 0.07, 0.18), (0, -0.008, 0.24), hdr, bevel=0.02)
    for rx in (-0.18, 0.18):
        add_torus(f"ring_{rx}", 0.045, 0.015, (rx, -0.01, 0.34), ring, rotation=(0, math.radians(90), 0))
    for r in range(3):
        for c in range(4):
            mat = dot_b if (r == 1 and c == 2) else dot_a
            add_rounded_box(
                f"d_{r}_{c}",
                (0.095, 0.025, 0.095),
                (-0.195 + c * 0.13, -0.036, 0.05 - r * 0.13),
                mat,
                bevel=0.012,
            )
    align_wall_back(all_meshes())
    export_glb(os.path.join(OUT_DIR, "wall_calendar.glb"))


# ---------------------------------------------------------------------------
# 17. Wall Pinboard (wall 2x1) -> 3D Reminders
# ---------------------------------------------------------------------------
def build_wall_pinboard():
    clear_scene()
    frame = make_clay_mat("PinFrame", "#8d6346", roughness=0.68)
    cork = make_clay_mat("PinCork", "#d8a878", roughness=0.88)
    notes = [
        make_clay_mat("NoteY", "#ffe082", roughness=0.65, emission_hex="#ffdf7a", emission_strength=0.18),
        make_clay_mat("NoteP", "#ffab91", roughness=0.65, emission_hex="#ffab91", emission_strength=0.15),
        make_clay_mat("NoteB", "#90caf9", roughness=0.65, emission_hex="#90caf9", emission_strength=0.15),
        make_clay_mat("NoteG", "#a5d6a7", roughness=0.65, emission_hex="#a5d6a7", emission_strength=0.15),
    ]
    pin = make_clay_mat("PinRed", "#e53935", roughness=0.45)

    add_rounded_box("frame", (1.42, 0.08, 0.84), (0, 0, 0), frame, bevel=0.025)
    add_rounded_box("cork", (1.28, 0.04, 0.70), (0, -0.025, 0), cork, bevel=0.012)
    coords = [(-0.36, 0.14, 0.08), (0.04, 0.11, -0.06), (0.38, 0.06, 0.05), (-0.12, -0.17, 0.04)]
    for i, (nx, nz, rot) in enumerate(coords):
        add_rounded_box(f"note_{i}", (0.26, 0.022, 0.24), (nx, -0.052, nz), notes[i], bevel=0.008, rotation=(0, rot, 0))
        add_sphere(f"pin_{i}", 0.026, (nx, -0.072, nz + 0.08), pin)
    align_wall_back(all_meshes())
    export_glb(os.path.join(OUT_DIR, "wall_pinboard.glb"))


# ---------------------------------------------------------------------------
# 18. Wall Poster (wall 1x1)
# ---------------------------------------------------------------------------
def build_wall_poster():
    clear_scene()
    frame = make_clay_mat("PostFrame", "#2c7da0", roughness=0.58)
    art = make_clay_mat("PostArt", "#1f4e6b", roughness=0.7)
    dot = make_clay_mat("PostDot", "#d94f4f", roughness=0.55)
    accent = make_clay_mat("PostAcc", "#f4a261", roughness=0.55)

    add_rounded_box("frame", (0.56, 0.06, 0.74), (0, 0, 0), frame, bevel=0.02)
    add_rounded_box("art", (0.44, 0.03, 0.62), (0, -0.022, 0), art, bevel=0.008)
    add_sphere("sun", 0.11, (0.02, -0.038, 0.14), dot, scale=(1, 0.3, 1))
    add_rounded_box("wave", (0.32, 0.024, 0.06), (0, -0.038, -0.14), accent, bevel=0.01)
    align_wall_back(all_meshes())
    export_glb(os.path.join(OUT_DIR, "wall_poster.glb"))


# ---------------------------------------------------------------------------
# 19. Wall Shelf with Books & Mug (wall 2x1)
# ---------------------------------------------------------------------------
def build_wall_shelf():
    clear_scene()
    shelf = make_clay_mat("WShelf", "#3a7ca5", roughness=0.58)
    bk1 = make_clay_mat("WBk1", "#d9e87e", roughness=0.65)
    bk2 = make_clay_mat("WBk2", "#9ec9e6", roughness=0.65)
    bk3 = make_clay_mat("WBk3", "#f2f4f7", roughness=0.65)
    mug = make_clay_mat("WMug", "#6d597a", roughness=0.52)

    add_rounded_box("plank", (1.28, 0.34, 0.08), (0, -0.17, 0), shelf, bevel=0.02)
    add_rounded_box("b1", (0.09, 0.22, 0.30), (0.14, -0.17, 0.19), bk1, bevel=0.012, rotation=(0, -0.16, 0))
    add_rounded_box("b2", (0.09, 0.22, 0.32), (0.28, -0.17, 0.20), bk2, bevel=0.012, rotation=(0, -0.10, 0))
    add_rounded_box("b3", (0.08, 0.22, 0.26), (0.40, -0.17, 0.17), bk3, bevel=0.012, rotation=(0, -0.04, 0))
    add_cylinder("mug", 0.075, 0.15, (-0.36, -0.17, 0.115), mug, bevel=0.015)
    align_wall_back(all_meshes())
    export_glb(os.path.join(OUT_DIR, "wall_shelf.glb"))


# ---------------------------------------------------------------------------
# 20. Cozy Bed (2x2)
# ---------------------------------------------------------------------------
def build_bed_cozy():
    clear_scene()
    wood = make_clay_mat("BedWood", "#c79a76", roughness=0.7)
    sheet = make_clay_mat("BedSheet", "#f7f3ed", roughness=0.82)
    blanket = make_clay_mat("BedBlanket", "#79addc", roughness=0.85)
    pillow = make_clay_mat("BedPillow", "#f7cad0", roughness=0.82)

    add_rounded_box("frame", (1.66, 1.88, 0.28), (0, 0, 0.16), wood, bevel=0.04)
    add_rounded_box("headboard", (1.66, 0.14, 0.92), (0, 0.87, 0.48), wood, bevel=0.045)
    add_rounded_box("mattress", (1.54, 1.72, 0.24), (0, -0.04, 0.36), sheet, bevel=0.06, segments=3)
    add_rounded_box("blanket", (1.58, 1.18, 0.27), (0, -0.32, 0.39), blanket, bevel=0.08, segments=3)
    for px in (-0.38, 0.38):
        add_rounded_box(f"pillow_{px}", (0.60, 0.38, 0.16), (px, 0.56, 0.54), pillow, bevel=0.06, segments=3)
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "bed_cozy.glb"))


# ---------------------------------------------------------------------------
# 21. Potted Plant (1x1)
# ---------------------------------------------------------------------------
def build_potted_plant():
    clear_scene()
    pot = make_clay_mat("PotTerra", "#cf7a57", roughness=0.68)
    soil = make_clay_mat("PotSoil", "#543b2c", roughness=0.92)
    leaf_a = make_clay_mat("LeafA", "#5a9c6d", roughness=0.6)
    leaf_b = make_clay_mat("LeafB", "#78bd86", roughness=0.58)

    add_cylinder("pot", 0.20, 0.34, (0, 0, 0.17), pot, top_radius=0.25, bevel=0.025)
    add_cylinder("rim", 0.27, 0.08, (0, 0, 0.34), pot, bevel=0.02)
    add_cylinder("soil", 0.22, 0.04, (0, 0, 0.35), soil, bevel=0.008)
    for i in range(6):
        ang = i * (2 * math.pi / 6)
        r = 0.14 if i % 2 == 0 else 0.09
        lz = 0.56 + (i % 2) * 0.14
        add_sphere(
            f"leaf_{i}",
            0.13,
            (math.cos(ang) * r, math.sin(ang) * r, lz),
            leaf_a if i % 2 == 0 else leaf_b,
            scale=(0.8, 1.35, 0.65),
        )
    add_sphere("leaf_top", 0.15, (0, 0, 0.78), leaf_b, scale=(0.9, 0.9, 1.1))
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "potted_plant.glb"))


# ---------------------------------------------------------------------------
# 22. Coffee Table (2x1)
# ---------------------------------------------------------------------------
def build_coffee_table():
    clear_scene()
    wood = make_clay_mat("TableWood", "#d9b38c", roughness=0.65)
    leg = make_clay_mat("TableLeg", "#a67c52", roughness=0.7)
    cup = make_clay_mat("TableCup", "#f6f1ea", roughness=0.45)
    coaster = make_clay_mat("TableCoaster", "#e07a5f", roughness=0.72)

    add_rounded_box("top", (1.40, 0.74, 0.08), (0, 0, 0.42), wood, bevel=0.035, segments=3)
    for sx in (-0.54, 0.54):
        for sy in (-0.24, 0.24):
            add_cylinder(f"leg_{sx}_{sy}", 0.048, 0.40, (sx, sy, 0.20), leg, top_radius=0.038, bevel=0.01)
    add_cylinder("coaster", 0.10, 0.018, (0.28, -0.08, 0.47), coaster, bevel=0.005)
    add_cylinder("cup", 0.068, 0.11, (0.28, -0.08, 0.53), cup, bevel=0.014)
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "coffee_table.glb"))


# ---------------------------------------------------------------------------
# 23. Beanbag Chair (1x1)
# ---------------------------------------------------------------------------
def build_beanbag():
    clear_scene()
    bag = make_clay_mat("BeanCoral", "#ea8c74", roughness=0.84)
    seam = make_clay_mat("BeanLight", "#f4a993", roughness=0.86)
    add_sphere("base", 0.42, (0, 0, 0.26), bag, scale=(1.05, 1.05, 0.68), segments=24, rings=16)
    add_sphere("back", 0.34, (0, 0.14, 0.44), seam, scale=(0.95, 0.78, 0.82), segments=24, rings=16)
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "beanbag.glb"))


# ---------------------------------------------------------------------------
# 24. Mini Tabletop Arcade (1x1) -> AI / Game Decor
# ---------------------------------------------------------------------------
def build_arcade_mini():
    clear_scene()
    shell = make_clay_mat("ArcPurple", "#7d6cb3", roughness=0.52)
    panel = make_clay_mat("ArcCream", "#f2ebf8", roughness=0.58)
    screen = make_clay_mat("ArcScreen", "#1e2030", roughness=0.2, emission_hex="#ff7eb6", emission_strength=0.9)
    marquee = make_clay_mat("ArcMarq", "#ffd166", roughness=0.3, emission_hex="#ffd166", emission_strength=1.4)
    btn_a = make_clay_mat("ArcBtnA", "#48cae4", roughness=0.45)
    btn_b = make_clay_mat("ArcBtnB", "#ff758f", roughness=0.45)

    add_rounded_box("base", (0.58, 0.56, 0.72), (0, 0.02, 0.36), shell, bevel=0.04)
    add_rounded_box("top", (0.58, 0.44, 0.56), (0, 0.08, 0.96), shell, bevel=0.04)
    add_rounded_box("marquee", (0.48, 0.05, 0.14), (0, -0.14, 1.15), marquee, bevel=0.012)
    add_rounded_box("screen", (0.44, 0.05, 0.32), (0, -0.135, 0.90), screen, bevel=0.015)
    add_rounded_box("deck", (0.56, 0.24, 0.10), (0, -0.22, 0.68), panel, bevel=0.02)
    add_cylinder("joy_stick", 0.018, 0.09, (-0.13, -0.22, 0.76), btn_a, bevel=0.004)
    add_sphere("joy_ball", 0.042, (-0.13, -0.22, 0.81), btn_b)
    add_sphere("b1", 0.032, (0.09, -0.22, 0.74), btn_a, scale=(1, 1, 0.55))
    add_sphere("b2", 0.032, (0.18, -0.20, 0.74), btn_b, scale=(1, 1, 0.55))
    center_on_ground(all_meshes())
    export_glb(os.path.join(OUT_DIR, "arcade_mini.glb"))


BUILDERS = [
    build_pc_desk,
    build_office_chair,
    build_round_rug,
    build_speaker_tower,
    build_floor_lamp,
    build_retro_desk,
    build_retro_tv,
    build_tuni_robot,
    build_stool,
    build_trash_bin,
    build_cardboard_boxes,
    build_piggy_bank,
    build_mini_fridge,
    build_bookshelf,
    build_wall_clock,
    build_wall_calendar,
    build_wall_pinboard,
    build_wall_poster,
    build_wall_shelf,
    build_bed_cozy,
    build_potted_plant,
    build_coffee_table,
    build_beanbag,
    build_arcade_mini,
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[LIFUNE BLENDER] Building {len(BUILDERS)} Cozy Clay GLB assets -> {OUT_DIR}")
    for fn in BUILDERS:
        fn()
    print(f"[LIFUNE BLENDER] Done! Total files: {len(os.listdir(OUT_DIR))}")


if __name__ == "__main__":
    main()
