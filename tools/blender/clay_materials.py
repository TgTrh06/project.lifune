"""Shared helpers for building Stylized Soft Clay GLB models in Blender 4.2+."""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler


def clear_scene():
    """Remove all objects, meshes, materials, and orphan data."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for col in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.curves):
        for item in list(col):
            if item.users == 0:
                col.remove(item)


def hex_to_linear(hex_color: str):
    """Convert #RRGGBB hex string to linear RGBA tuple for Blender."""
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def srgb_to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), 1.0)


def make_clay_mat(
    name: str,
    hex_color: str,
    roughness: float = 0.68,
    metallic: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
    coat_weight: float = 0.0,
):
    """Create or reuse a soft matte clay Principled BSDF material."""
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = hex_to_linear(hex_color)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = 0.35
        if "Coat Weight" in bsdf.inputs and coat_weight > 0.0:
            bsdf.inputs["Coat Weight"].default_value = coat_weight
        if emission_hex and emission_strength > 0.0:
            bsdf.inputs["Emission Color"].default_value = hex_to_linear(emission_hex)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def _assign_mat(obj, mat):
    if mat is None:
        return
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def _shade_smooth(obj):
    if obj.type != "MESH":
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def _apply_bevel(obj, width: float = 0.025, segments: int = 2):
    if width <= 0.0 or segments <= 0:
        return obj
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32.0)
    mod.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    _shade_smooth(obj)
    return obj


def add_rounded_box(
    name: str,
    size: tuple[float, float, float],
    location: tuple[float, float, float],
    mat,
    bevel: float = 0.03,
    segments: int = 2,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
):
    """Add a soft clay beveled box in Blender Z-up coordinates.

    `size` is (sx, sy, sz) = (width X, depth Y, height Z).
    `location` is the box center.
    """
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    _apply_bevel(obj, width=min(bevel, min(size) * 0.35), segments=segments)
    _assign_mat(obj, mat)
    return obj


def add_cylinder(
    name: str,
    radius: float,
    height: float,
    location: tuple[float, float, float],
    mat,
    vertices: int = 24,
    bevel: float = 0.015,
    segments: int = 2,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    top_radius: float | None = None,
):
    """Add a rounded clay cylinder (or tapered cone if top_radius != radius)."""
    r2 = radius if top_radius is None else top_radius
    bpy.ops.mesh.primitive_cone_add(
        vertices=vertices,
        radius1=radius,
        radius2=r2,
        depth=height,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    _apply_bevel(obj, width=min(bevel, min(radius, height) * 0.28), segments=segments)
    _assign_mat(obj, mat)
    return obj


def add_sphere(
    name: str,
    radius: float,
    location: tuple[float, float, float],
    mat,
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
    segments: int = 20,
    rings: int = 14,
):
    """Add a smooth clay UV sphere or ellipsoid."""
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments,
        ring_count=rings,
        radius=radius,
        location=location,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    _shade_smooth(obj)
    _assign_mat(obj, mat)
    return obj


def add_torus(
    name: str,
    major_radius: float,
    minor_radius: float,
    location: tuple[float, float, float],
    mat,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    major_seg: int = 24,
    minor_seg: int = 10,
):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=major_seg,
        minor_segments=minor_seg,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    _shade_smooth(obj)
    _assign_mat(obj, mat)
    return obj


def add_arc_tube(
    name: str,
    points: list[tuple[float, float, float]],
    radius: float,
    mat,
    resolution: int = 10,
):
    """Add a smooth rounded tube curve converted to mesh."""
    curve_data = bpy.data.curves.new(name=f"{name}_curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = resolution
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 4
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for idx, (x, y, z) in enumerate(points):
        spline.points[idx].co = (x, y, z, 1.0)

    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    _shade_smooth(obj)
    _assign_mat(obj, mat)
    obj.select_set(False)
    return obj


def center_on_ground(objs, ground_z: float = 0.0):
    """Shift objects so the group's lowest vertex rests exactly on Z = ground_z."""
    min_z = float("inf")
    for obj in objs:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            world_c = obj.matrix_world @ Vector(corner)
            if world_c.z < min_z:
                min_z = world_c.z
    if math.isfinite(min_z) and abs(min_z - ground_z) > 1e-4:
        dz = ground_z - min_z
        for obj in objs:
            obj.location.z += dz


def align_wall_back(objs, back_y: float = 0.0):
    """For wall-mounted props facing +Y in Blender (-Z/+Z after glTF Y-up export),
    place the back face flush against Y = back_y.
    Note: Blender +Y maps to glTF -Z when export_yup=True; placing back at +Y=0
    and front towards -Y puts front facing +Z in Three.js!
    """
    max_y = -float("inf")
    for obj in objs:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            world_c = obj.matrix_world @ Vector(corner)
            if world_c.y > max_y:
                max_y = world_c.y
    if math.isfinite(max_y) and abs(max_y - back_y) > 1e-4:
        dy = back_y - max_y
        for obj in objs:
            obj.location.y += dy


def export_glb(filepath: str):
    """Export entire scene to a Draco-compressed Y-up GLB."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )
    size_kb = os.path.getsize(filepath) / 1024.0
    print(f"[EXPORTED] {os.path.basename(filepath)} ({size_kb:.1f} KB)")
