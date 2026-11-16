"""One-time script used to upgrade the original grafkom2.blend scene.

The web canvas now uses the GLB supplied separately by the user. Running this
script on the delivered, already upgraded .blend exits without replacing it.
"""
import bpy
import math
from pathlib import Path
from mathutils import Matrix, Vector

ROOT = Path(bpy.data.filepath).parent
ASSETS = ROOT / 'assets'
ASSETS.mkdir(exist_ok=True)
scene = bpy.context.scene
bpy.context.preferences.filepaths.save_version = 0
if 'Model_Sendiri_UV' in bpy.data.objects and 'Model_Impor_PBR' in bpy.data.objects:
    print('grafkom2.blend sudah berisi scene final; grafkom2.glb dan final_render.png telah dibuat.')
    raise SystemExit(0)

custom = bpy.data.objects['Cube.002']
imported = bpy.data.objects['Object_2']
custom.name = 'Model_Sendiri_UV'
imported.name = 'Model_Impor_PBR'
imported.matrix_world = imported.matrix_world.copy()
imported.parent = None

for obj in list(scene.objects):
    if obj not in (custom, imported):
        bpy.data.objects.remove(obj, do_unlink=True)

def bounds(obj):
    points = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    lo = Vector(tuple(min(p[i] for p in points) for i in range(3)))
    hi = Vector(tuple(max(p[i] for p in points) for i in range(3)))
    return lo, hi

def place_model(obj, x):
    lo, hi = bounds(obj)
    center = (lo + hi) / 2
    size = hi - lo
    factor = 4.6 / max(size.x, size.y, size.z)
    target = Vector((x, 0, 0.66 + size.z * factor / 2))
    obj.matrix_world = Matrix.Translation(target) @ Matrix.Scale(factor, 4) @ Matrix.Translation(-center) @ obj.matrix_world
    return factor

place_model(custom, -2.5)
place_model(imported, 2.5)

def make_map(name, pixel, colorspace='Non-Color'):
    image = bpy.data.images.new(name, width=128, height=128, alpha=False)
    values = []
    for y in range(128):
        for x in range(128):
            groove = 0.5 + 0.5 * math.sin(x * math.pi / 8) * math.sin(y * math.pi / 8)
            values.extend((*pixel(groove), 1.0))
    image.pixels[:] = values
    image.filepath_raw = str(ASSETS / (name + '.png'))
    image.file_format = 'PNG'
    image.save()
    image.colorspace_settings.name = colorspace
    image.pack()
    return image

rough = make_map('roughness', lambda g: (0.37 + g * 0.16,) * 3)
metal = make_map('metallic', lambda g: (0.78 + g * 0.08,) * 3)
normal = make_map('normal', lambda g: (0.5 + (g - 0.5) * 0.08, 0.5, 0.99))
ao = make_map('ambient_occlusion', lambda g: (0.76 + g * 0.22,) * 3)

# Repair missing source images with matching packed textures already in the .blend.
replacements = {
    'Material': 'Metal046B_1K-JPG_Color',
    'Material.003': 'Wood067_1K-JPG_Color',
}
for material in imported.data.materials:
    if not material:
        continue
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    bsdf = next((n for n in nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf:
        continue
    bsdf.inputs['Base Color'].default_value = (0.33, 0.48, 0.57, 1)
    for node in nodes:
        if node.type == 'TEX_IMAGE' and (not node.image or not node.image.has_data):
            node.image = bpy.data.images.get(replacements.get(material.name, ''))
    for image, socket in ((rough, 'Roughness'), (metal, 'Metallic')):
        node = nodes.new('ShaderNodeTexImage')
        node.image = image
        node.label = image.name
        links.new(node.outputs['Color'], bsdf.inputs[socket])
    tex_normal = nodes.new('ShaderNodeTexImage')
    tex_normal.image = normal
    normal_node = nodes.new('ShaderNodeNormalMap')
    normal_node.inputs['Strength'].default_value = 0.35
    links.new(tex_normal.outputs['Color'], normal_node.inputs['Color'])
    links.new(normal_node.outputs['Normal'], bsdf.inputs['Normal'])
    tex_ao = nodes.new('ShaderNodeTexImage')
    tex_ao.image = ao
    tex_ao.label = 'AO map for glTF/Web preview'
    # AO is exported in the web material; Blender's Principled BSDF has no AO socket.

def material(name, color, metallic=0, roughness=0.5, emission=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if emission:
        bsdf.inputs['Emission Color'].default_value = (*emission, 1)
        bsdf.inputs['Emission Strength'].default_value = 0.35
    return mat

ground_mat = material('Ground | midnight slate', (0.035, 0.055, 0.10), 0.22, 0.75)
pedestal_mat = material('Pedestal | graphite', (0.10, 0.14, 0.24), 0.55, 0.32)
accent_mat = material('Pedestal | cyan accent', (0.02, 0.62, 0.8), 0.38, 0.25, (0.02, 0.28, 0.4))

bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
ground = bpy.context.object
ground.name = 'Ground_Shadow_Catcher'
ground.data.materials.append(ground_mat)
for x in (-2.5, 2.5):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=2.0, depth=0.28, location=(x, 0, 0.14))
    stand = bpy.context.object
    stand.name = 'Display_Pedestal'
    stand.data.materials.append(pedestal_mat)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.88, minor_radius=0.026, location=(x, 0, 0.30))
    ring = bpy.context.object
    ring.name = 'Accent_Ring'
    ring.data.materials.append(accent_mat)

def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

def area_light(name, xyz, color, energy, size, target=(0, 0, 1)):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.color = color
    data.shape = 'DISK'
    data.size = size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = xyz
    aim(obj, target)
    return obj

area_light('Key | warm softbox', (-3, -4, 8), (1, 0.82, 0.68), 1600, 7)
area_light('Fill | cool softbox', (5, -2, 5), (0.52, 0.82, 1), 900, 6)
area_light('Rim | cyan edge', (0, 5, 7), (0.20, 0.8, 1), 1900, 5)

camera_data = bpy.data.cameras.new('Camera 50 mm')
camera_data.lens = 50
camera_data.sensor_width = 36
camera = bpy.data.objects.new('Camera | hero composition', camera_data)
scene.collection.objects.link(camera)
camera.location = (8.4, -12.8, 8.1)
aim(camera, (0, 0, 0.95))
scene.camera = camera
scene.world.color = (0.08, 0.10, 0.16)
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = 1600
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(ROOT / 'final_render.png')
scene.view_settings.view_transform = 'AgX'
# Export visible model and supports; camera/light are controlled independently on the web.
bpy.ops.object.select_all(action='DESELECT')
for obj in scene.objects:
    if obj.type == 'MESH':
        obj.select_set(True)
bpy.context.view_layer.objects.active = custom
bpy.ops.export_scene.gltf(filepath=str(ROOT / 'grafkom2.glb'), export_format='GLB', use_selection=True)

# Blender's Principled shader has no AO socket. Multiply AO into the imported
# model's base color for the final Blender render; web uses its separate AO map.
for mat in imported.data.materials:
    if not mat:
        continue
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = next((n for n in nodes if n.type == 'BSDF_PRINCIPLED'), None)
    ao_node = next((n for n in nodes if n.type == 'TEX_IMAGE' and n.image == ao), None)
    if not bsdf or not ao_node:
        continue
    color_link = next((l for l in links if l.to_node == bsdf and l.to_socket.name == 'Base Color'), None)
    mix = nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 0.65
    if color_link:
        links.new(color_link.from_socket, mix.inputs[1])
    else:
        mix.inputs[1].default_value = bsdf.inputs['Base Color'].default_value
    links.new(ao_node.outputs['Color'], mix.inputs[2])
    links.new(mix.outputs['Color'], bsdf.inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'grafkom2.blend'))
bpy.ops.render.render(write_still=True)
