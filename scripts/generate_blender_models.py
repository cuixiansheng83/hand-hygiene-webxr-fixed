import math
import os

import bpy


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'public', 'models')
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()


def mat(name, color, roughness=0.72, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    return material


MATERIALS = {}


def material(name, color, roughness=0.72, metallic=0.0):
    key = (name, color, roughness, metallic)
    if key not in MATERIALS:
        MATERIALS[key] = mat(name, color, roughness, metallic)
    return MATERIALS[key]


def cube(name, location, scale, material_name, color, roughness=0.72, metallic=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    obj.data.materials.append(material(material_name, color, roughness, metallic))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return obj


def cylinder(name, location, radius, depth, material_name, color, vertices=32, rotation=(0, 0, 0), roughness=0.72, metallic=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material(material_name, color, roughness, metallic))
    return obj


def sphere(name, location, scale, material_name, color, roughness=0.72, metallic=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(material(material_name, color, roughness, metallic))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return obj


def bevel(obj, amount=0.04, segments=3):
    modifier = obj.modifiers.new('Soft bevel', 'BEVEL')
    modifier.width = amount
    modifier.segments = segments
    modifier.affect = 'EDGES'
    obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')


def export_glb(file_name):
    path = os.path.join(OUT_DIR, file_name)
    for obj in bpy.context.scene.objects:
        obj.select_set(True)
    kwargs = {
        'filepath': path,
        'export_format': 'GLB',
        'export_apply': True,
        'export_yup': True,
        'export_texcoords': False,
        'export_normals': True,
        'export_materials': 'EXPORT',
    }
    try:
        bpy.ops.export_scene.gltf(
            **kwargs,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=4,
        )
    except TypeError:
        bpy.ops.export_scene.gltf(**kwargs)


def make_room():
    clear_scene()
    floor = cube('clean_floor', (0, -0.02, 0), (3.6, 0.04, 3.1), 'warm_floor', (0.78, 0.86, 0.88, 1))
    wall = cube('blue_white_back_wall', (0, 1.35, -1.55), (3.6, 2.7, 0.06), 'wall_white', (0.94, 0.98, 1.0, 1))
    left = cube('left_wall', (-1.8, 1.35, 0), (0.06, 2.7, 3.1), 'wall_blue', (0.82, 0.93, 0.98, 1))
    right = cube('right_wall', (1.8, 1.35, 0), (0.06, 2.7, 3.1), 'wall_blue', (0.82, 0.93, 0.98, 1))
    stripe = cube('medical_blue_wall_band', (0, 1.28, -1.51), (3.5, 0.28, 0.07), 'medical_blue', (0.06, 0.48, 0.72, 1))
    base = cube('coved_baseboard', (0, 0.14, -1.5), (3.5, 0.12, 0.08), 'baseboard', (0.65, 0.78, 0.84, 1))
    floor.name = 'clean_non_slip_floor'
    for obj in [floor, wall, left, right, stripe, base]:
        bevel(obj, 0.01, 1)
    export_glb('hand_hygiene_room.glb')


def make_sink():
    clear_scene()
    counter = cube('sink_counter', (0, 0.68, 0), (1.55, 0.14, 0.62), 'counter_white', (0.92, 0.98, 1, 1))
    basin = cube('rounded_sink_basin', (0, 0.72, 0), (0.82, 0.1, 0.42), 'ceramic', (0.86, 0.96, 1, 1))
    basin_inner = cube('basin_water_shadow', (0, 0.78, 0), (0.58, 0.04, 0.28), 'basin_shadow', (0.56, 0.78, 0.88, 1))
    stand = cube('wall_mount_panel', (0, 0.36, -0.2), (1.35, 0.72, 0.16), 'counter_white', (0.92, 0.98, 1, 1))
    faucet_stem = cylinder('sensor_faucet_stem', (0, 1.02, -0.1), 0.04, 0.34, 'brushed_metal', (0.68, 0.76, 0.78, 1), metallic=0.4)
    faucet_stem.rotation_euler[0] = math.radians(90)
    faucet_neck = cylinder('sensor_faucet_neck', (0, 1.17, -0.01), 0.035, 0.38, 'brushed_metal', (0.68, 0.76, 0.78, 1), rotation=(math.radians(90), 0, 0), metallic=0.4)
    sensor = cube('infrared_sensor', (0, 1.02, 0.09), (0.16, 0.06, 0.02), 'sensor_black', (0.03, 0.06, 0.08, 1), roughness=0.35)
    drain = cylinder('drain', (0, 0.82, 0.02), 0.055, 0.01, 'brushed_metal', (0.58, 0.65, 0.68, 1), metallic=0.5)
    for obj in [counter, basin, basin_inner, stand, sensor]:
        bevel(obj, 0.035, 4)
    export_glb('hospital_sink.glb')


def make_soap_dispenser():
    clear_scene()
    body = cube('soap_dispenser_body', (0, 0.2, 0), (0.28, 0.42, 0.16), 'soap_body', (0.9, 0.97, 1, 1))
    window = cube('soap_level_window', (0, 0.18, 0.083), (0.16, 0.26, 0.012), 'soap_window', (0.56, 0.8, 0.88, 0.9))
    pump = cube('soap_pump_head', (0, 0.46, 0.02), (0.22, 0.06, 0.11), 'pump_blue', (0.03, 0.48, 0.72, 1))
    nozzle = cube('soap_nozzle', (0.11, 0.45, 0.11), (0.16, 0.035, 0.04), 'pump_blue', (0.03, 0.48, 0.72, 1))
    for obj in [body, window, pump, nozzle]:
        bevel(obj, 0.025, 3)
    export_glb('soap_dispenser.glb')


def make_sanitizer():
    clear_scene()
    bottle = cylinder('sanitizer_bottle_body', (0, 0.22, 0), 0.12, 0.42, 'translucent_bottle', (0.74, 0.92, 1.0, 0.82), vertices=32)
    cap = cylinder('sanitizer_cap', (0, 0.46, 0), 0.085, 0.08, 'cap_teal', (0.04, 0.55, 0.52, 1), vertices=32)
    pump = cube('sanitizer_pump', (0.08, 0.54, 0), (0.22, 0.05, 0.06), 'pump_white', (0.95, 0.98, 1, 1))
    tube = cylinder('pump_tube', (0, 0.51, 0), 0.025, 0.13, 'pump_white', (0.95, 0.98, 1, 1), vertices=20)
    label = cube('front_label', (0, 0.22, 0.121), (0.15, 0.18, 0.012), 'label_blue', (0.08, 0.45, 0.68, 1))
    bevel(pump, 0.02, 3)
    export_glb('sanitizer_bottle.glb')


def make_paper_box():
    clear_scene()
    box = cube('paper_towel_box', (0, 0.16, 0), (0.58, 0.32, 0.18), 'paper_box', (0.95, 0.98, 1, 1))
    slot = cube('paper_exit_slot', (0, 0.16, 0.095), (0.42, 0.04, 0.012), 'slot_dark', (0.08, 0.2, 0.28, 1))
    towel = cube('visible_folded_paper', (0.03, 0.1, 0.13), (0.38, 0.08, 0.035), 'paper', (1.0, 1.0, 0.96, 1))
    for obj in [box, slot, towel]:
        bevel(obj, 0.02, 3)
    export_glb('paper_towel_box.glb')


def finger(name, base_x, base_z, length=0.32, angle=0.0, side=1):
    obj = cylinder(
        name,
        (base_x, 0.03, base_z),
        0.03,
        length,
        'skin',
        (0.93, 0.68, 0.54, 1),
        vertices=18,
        rotation=(math.radians(78), 0, angle),
    )
    tip = sphere(
        f'{name}_tip',
        (base_x + math.sin(angle) * length * 0.42 * side, 0.17, base_z + math.cos(angle) * length * 0.42),
        (0.032, 0.032, 0.032),
        'skin',
        (0.93, 0.68, 0.54, 1),
    )
    return obj, tip


def make_hands():
    clear_scene()
    for side in [-1, 1]:
        palm = sphere(
            f'{"left" if side < 0 else "right"}_palm',
            (side * 0.18, 0, 0),
            (0.17, 0.055, 0.23),
            'skin',
            (0.93, 0.68, 0.54, 1),
        )
        palm.rotation_euler[2] = math.radians(8 * -side)
        wrist = cylinder(
            f'{"left" if side < 0 else "right"}_wrist',
            (side * 0.18, -0.1, -0.25),
            0.07,
            0.24,
            'skin',
            (0.93, 0.68, 0.54, 1),
            vertices=20,
            rotation=(math.radians(88), 0, 0),
        )
        for index, offset in enumerate([-0.1, -0.035, 0.035, 0.1]):
            finger(
                f'{"left" if side < 0 else "right"}_finger_{index + 1}',
                side * 0.18 + offset * side,
                0.18,
                0.3 - abs(offset) * 0.28,
                angle=math.radians(6 * -side),
                side=side,
            )
        thumb = cylinder(
            f'{"left" if side < 0 else "right"}_thumb',
            (side * 0.36, 0.0, -0.02),
            0.035,
            0.24,
            'skin',
            (0.93, 0.68, 0.54, 1),
            vertices=18,
            rotation=(math.radians(68), math.radians(12 * side), math.radians(58 * side)),
        )
        thumb_tip = sphere(
            f'{"left" if side < 0 else "right"}_thumb_tip',
            (side * 0.42, 0.14, 0.04),
            (0.038, 0.038, 0.038),
            'skin',
            (0.93, 0.68, 0.54, 1),
        )
        for obj in [palm, wrist, thumb, thumb_tip]:
            obj.rotation_euler[1] += math.radians(18 * -side)

    export_glb('hand_washing_hands.glb')


def main():
    make_room()
    make_sink()
    make_soap_dispenser()
    make_sanitizer()
    make_paper_box()
    make_hands()


if __name__ == '__main__':
    main()
