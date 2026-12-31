# Lifune 3D Asset Pipeline (Blender 4.2+ LTS)

This folder generates all **24 Stylized Soft Clay `.glb` models** (Draco-compressed, Y-up) for the Lifune 3D Room Diorama (`apps/web/public/models/*.glb`).

## Regenerate All Models

With Blender 4.2+ installed (e.g. portable at `D:\tools\blender\blender-4.2.9-windows-x64\blender.exe`):

```powershell
& 'D:\tools\blender\blender-4.2.9-windows-x64\blender.exe' --background --python tools/blender/build_catalog.py
```

## Coordinate Convention
- Blender Z-up -> exported with `export_yup=True` into Three.js Y-up.
- Scale: `1 grid tile = 1.0 unit`.
- Floor items rest cleanly at `Y = 0` facing `+Z`.
- Wall items have their back flush at `Z = 0` facing `+Z`.
