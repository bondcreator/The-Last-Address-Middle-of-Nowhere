import unreal as u
lib=u.MaterialEditingLibrary
for name,glow in [('M_Chalk',False),('M_Lantern',True)]:
    m=u.AssetToolsHelpers.get_asset_tools().create_asset(name,'/Game/Art',u.Material,u.MaterialFactoryNew())
    m.set_editor_property('two_sided',True)
    v=lib.create_material_expression(m,u.MaterialExpressionVertexColor,-600,0)
    if glow:
        m.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
        mul=lib.create_material_expression(m,u.MaterialExpressionMultiply,-350,0)
        mul.set_editor_property('const_b',3.5)
        lib.connect_material_expressions(v,'',mul,'A')
        lib.connect_material_property(mul,'',u.MaterialProperty.MP_EMISSIVE_COLOR)
    else:
        lib.connect_material_property(v,'',u.MaterialProperty.MP_BASE_COLOR)
        mul=lib.create_material_expression(m,u.MaterialExpressionMultiply,-350,180)
        mul.set_editor_property('const_b',0.23)
        lib.connect_material_expressions(v,'',mul,'A')
        lib.connect_material_property(mul,'',u.MaterialProperty.MP_EMISSIVE_COLOR)
    lib.recompile_material(m)
    u.EditorAssetLibrary.save_loaded_asset(m)
    u.log('Saved '+name)
