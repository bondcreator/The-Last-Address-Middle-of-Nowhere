"""Run as an Unreal PythonScript commandlet, after materials.py."""
import math
import random
import struct
from pathlib import Path

import unreal as u


def field(rng, nx, ny):
    """Smooth periodic noise. The input period is exactly one UV tile."""
    samples = [[rng.uniform(-1, 1) for _ in range(nx)] for _ in range(ny)]

    def sample(u0, v0):
        x, y = (u0 % 1) * nx, (v0 % 1) * ny
        i, j = int(x), int(y)
        f, g = x - i, y - j
        f, g = f*f*(3-2*f), g*g*(3-2*g)
        a, b = samples[j % ny], samples[(j + 1) % ny]
        k, m = i % nx, (i + 1) % nx
        p = a[k] + f * (a[m] - a[k])
        q = b[k] + f * (b[m] - b[k])
        return p + g * (q - p)

    return sample


def grain_tga(path):
    size = 512
    rng = random.Random(2001)
    warp = field(rng, 4, 6)
    wave = field(rng, 9, 12)
    stain = field(rng, 7, 7)
    pores = field(rng, 50, 52)
    streak = field(rng, 11, 87)
    fibres = field(rng, 32, 229)
    dust = field(rng, 158, 151)
    # Uncompressed 24-bit truecolour TGA with a top-left origin.
    pixels = bytearray(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0,
                                   size, size, 24, 0x20))
    for y in range(size):
        v = (y + .5) / size
        for x in range(size):
            t = (x + .5) / size
            bent = v + .011 * warp(t, v) + .003 * wave(t, v)
            ray = streak(t, bent)
            grain = fibres(t, bent)
            weather = stain(t, v)
            pits = pores(t, v)
            grit = dust(t, v)
            growth = math.sin(math.tau * (38 * bent + .19 * ray))
            split = max(0, grain + .38 * ray - .87)
            value = (224 + 14*weather + 10*pits + 9*grit + 14*ray + 14*grain
                     - 17*max(0, growth)**6 - 132*split + rng.gauss(0, 6))
            if grit + pits > 1.25:
                value -= 31
            tone = max(0, min(255, round(value)))
            pixels.extend((tone, tone, tone))
    path.write_bytes(pixels)


def import_texture(path):
    task = u.AssetImportTask()
    for key, value in {
        'filename': str(path), 'destination_path': '/Game/Art',
        'automated': True, 'replace_existing': True, 'save': True,
    }.items():
        task.set_editor_property(key, value)
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    tex = u.EditorAssetLibrary.load_asset('/Game/Art/' + path.stem)
    if not tex:
        raise RuntimeError('Could not import ' + str(path))
    tex.set_editor_property('srgb', True)
    u.EditorAssetLibrary.save_loaded_asset(tex, False)
    return tex


def build_material(texture):
    lib = u.MaterialEditingLibrary
    assets = u.EditorAssetLibrary
    mat = (assets.load_asset('/Game/Art/M_Chalk')
           if assets.does_asset_exist('/Game/Art/M_Chalk') else
           u.AssetToolsHelpers.get_asset_tools().create_asset(
               'M_Chalk', '/Game/Art', u.Material, u.MaterialFactoryNew()))
    if not mat:
        raise RuntimeError('Missing M_Chalk')
    mat.set_editor_property('two_sided', True)
    lib.delete_all_material_expressions(mat)

    def node(cls, x, y, **values):
        expr = lib.create_material_expression(mat, cls, x, y)
        for prop, value in values.items():
            expr.set_editor_property(prop, value)
        return expr

    vertex = node(u.MaterialExpressionVertexColor, -850, -160)
    sample = node(u.MaterialExpressionTextureSample, -850, 75, texture=texture)
    paint = node(u.MaterialExpressionMultiply, -560, 0)
    ambient = node(u.MaterialExpressionMultiply, -300, 275, const_b=.18)
    rough = node(u.MaterialExpressionConstant, -300, 90, r=.77)
    for source, target, pin in [(vertex, paint, 'A'), (sample, paint, 'B'),
                                (paint, ambient, 'A')]:
        if not lib.connect_material_expressions(source, '', target, pin):
            raise RuntimeError('Material connection failed for ' + pin)
    for expr, prop in [(paint, u.MaterialProperty.MP_BASE_COLOR),
                       (rough, u.MaterialProperty.MP_ROUGHNESS),
                       (ambient, u.MaterialProperty.MP_EMISSIVE_COLOR)]:
        if not lib.connect_material_property(expr, '', prop):
            raise RuntimeError('Material output failed for ' + str(prop))
    lib.recompile_material(mat)
    if not assets.save_loaded_asset(mat, False):
        raise RuntimeError('Could not save M_Chalk')
    u.log('Saved M_Chalk with T_WeatheredGrain')


source = Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())) / 'Tools' / 'T_WeatheredGrain.tga'
grain_tga(source)
build_material(import_texture(source))
