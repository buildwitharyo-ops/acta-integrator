"""Blender 5, background mode: -P scripts/render-learn-room.py -- public/images/learn/hybrid
Render the room and export display coordinates to the same orthographic projection.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

args = sys.argv[sys.argv.index('--') + 1:]
out = Path(args[0])
out.mkdir(exist_ok=True, parents=True)
draft = 'draft' in args
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 3 if draft else 18
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 91
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.36, .41, .50)

def material(name, color, metallic=0, emission=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    node = m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Roughness'].default_value = .48
    node.inputs['Metallic'].default_value = metallic
    if emission:
        node.inputs['Emission Color'].default_value = (*color, 1)
        node.inputs['Emission Strength'].default_value = emission
    return m

ink = material('Graphite', (.017,.024,.029))
dark = material('Fabric', (.048,.064,.070))
oak = material('Oak', (.51,.24,.095))
ash = material('Ash', (.29,.127,.051))
silver = material('Steel', (.39,.43,.46), .73)
leather = material('Sand', (.56,.49,.39))
felt = material('Olive', (.097,.155,.158))
carpet = material('Wool', (.17,.203,.21))
white = material('Porcelain', (.82,.78,.66))
lamp = material('Indirect', (1,.63,.26), emission=5)
green = material('Status', (.1,.98,.64), emission=2)
black = material('Bezel', (.003,.005,.007))
blue = material('Control', (.033,.18,.25), emission=.4)

def shape(pos, size, mat=ink, bevel=.01, cyl=False, rotation=(0,0,0)):
    if cyl:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.5, depth=1, location=pos)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = bpy.context.object
    ob.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.rotation_euler = rotation
    ob.data.materials.append(mat)
    if bevel:
        mod = ob.modifiers.new('Edge', 'BEVEL')
        mod.width = bevel
        mod.segments = 4
        mod.harden_normals = True
        ob.modifiers.new('Normal', 'WEIGHTED_NORMAL')
    return ob

def light(pos, target, color, power, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    obj = bpy.context.object
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    obj.data.energy = power
    obj.data.shape = 'DISK'
    obj.data.size = size
    obj.data.color = color

shape((0,0,-.14),(6.5,5.9,.27),ink,.06)
shape((0,0,-.025),(6.42,5.84,.06),carpet)
shape((0,2.84,1.52),(6.5,.22,3.05),ink)
for i in range(6):
    shape(((i-2.5)*.81,2.699,1.52),(.798,.08,2.98),felt)
for side in (-1,1):
    for i in range(11):
        shape((side*(2.47+i*.071),2.68,1.52),(.046,.11,3.01),ash if i%3 else oak)
    shape((side*2.438,2.60,1.54),(.012,.024,2.98),lamp)
shape((0,2.57,.33),(4.75,.52,.51),ash,.024)
for i in range(6):
    shape(((i-2.5)*.782,2.30,.34),(.774,.025,.47),oak)
shape((0,2.54,.612),(4.82,.6,.06),ink)
shape((0,2.59,1.018),(.94,.126,.114),dark,.05)
shape((0,2.51,1.018),(.094,.065,.094),black,.005,True,(math.pi/2,0,0))
shape((.21,2.518,1.018),(.043,.012,.011),green)
for i in range(3):
    shape((1.87,2.48,.68+i*.083),(.51,.34,.076),ink)
    shape((1.70,2.302,.678+i*.083),(.028,.01,.01),green)
# Recessed cable trough and two independent inputs.
for y in (-1.37,.97):
    shape((0,y,.375),(.885,.24,.725),ink,.05)
    shape((0,y,.034),(1.03,.42,.056),silver)
shape((0,-.21,.748),(1.60,3.76,.10),oak,.047)
shape((0,-.21,.69),(1.49,3.59,.041),ash)
shape((0,-.10,.801),(.24,1.33,.015),ink)
for y in (-.51,.30):
    shape((0,y,.825),(.17,.17,.044),dark,.014,True)
    shape((0,y,.848),(.12,.12,.005),silver,.001,True)
shape((0,.93,.905),(.41,.06,.235),ink,.018,False,(-.52,0,0))
shape((0,.895,.926),(.373,.011,.194),blue,.005,False,(-.52,0,0))
for side in (-1,1):
    for y in (-1.49,-.25,.99):
        x = 1.24*side
        for angle in range(5):
            a = angle*math.tau/5
            shape((x+.146*math.cos(a),y+.146*math.sin(a),.09),(.327,.042,.039),silver,.014,False,(0,0,a))
            shape((x+.285*math.cos(a),y+.285*math.sin(a),.043),(.07,.07,.082),ink,.02,True)
        shape((x,y,.265),(.084,.084,.364),ink,.008,True)
        shape((x,y,.453),(.594,.565,.148),leather,.069)
        shape((x+side*.276,y,.775),(.133,.577,.745),leather,.066,False,(0,side*.139,0))
        for d in (-1,1):
            shape((x+side*.04,y+d*.286,.577),(.045,.04,.22),ink)
            shape((x+side*.056,y+d*.286,.688),(.34,.064,.044),ink,.02)
planes = {}
def display(key, x, y, z, w):
    h = w*9/16
    shape((x,y,z),(w+.054,.074,h+.054),black,.017)
    planes[key] = [(x+dx*w/2,y-.038,z+dz*h/2) for dx,dz in [(-1,1),(1,1),(-1,-1)]]

for side, key in [(-1,'a'),(1,'b')]:
    x=side*.36
    shape((x,-1.417,.818),(.534,.35,.036),silver)
    shape((x,-1.369,.84),(.476,.18,.013),dark)
    shape((x,-1.526,.84),(.15,.072,.01),carpet)
    display(key,x,-1.235,.99,.471)
dual = []
for side, key in [(-1,'local'),(1,'people')]:
    display(key,side*1.102,2.566,1.866,2.026)
    dual.append(bpy.context.object)
light((-3.8,-2.6,6.4),(0,1,0),(1,.89,.75),560,4)
light((4.7,.7,4.5),(0,0,0),(.76,.89,1),420,4)
light((0,1.86,3.27),(0,2.55,1.8),(1,.65,.32),75,3)
bpy.ops.object.camera_add()
cam=scene.camera=bpy.context.object
def view(pos, target):
    cam.location=pos
    cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.view_layer.update()

def render(name, size):
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 50 if draft else 100
    scene.render.filepath=str((out/(name+'.webp')).resolve())
    bpy.ops.render.render(write_still=True)

def xy(loc):
    p=world_to_camera_view(scene,cam,Vector(loc))
    return [round(p.x*1200,2),round((1-p.y)*800,2)]

cam.data.type='ORTHO'
cam.data.ortho_scale=10.6
meta={}
for mode in ('dual','single'):
    if mode=='single':
        for ob in dual: ob.hide_render=True
        del planes['people']
        display('local',0,2.566,1.866,2.37)
    for name, side in [('right',1),('left',-1)]:
        key=mode+'-'+name
        view((side*4.75,-11,7.66),(0,0,1.33))
        render(key,(1200,800))
        meta[key]={s:[xy(p) for p in pts] for s,pts in planes.items()}
        meta[key]['rack']=xy((1.87,2.28,.83))
        meta[key]['camera']=xy((0,2.475,1.018))
        meta[key]['hub']=xy((0,-.1,.84))
        if draft: break
    if draft: break
(out/'projection.json').write_text(json.dumps(meta,indent=2)+'\n')
# Return feed from the room camera, looking back at the table.
cam.data.type='PERSP'
cam.data.lens=18
shape((0,-3.12,1.75),(7.3,.18,3.6),dark)
for side in (-1,1):
    shape((side*3.31,0,1.75),(.16,6.2,3.6),felt)
    for i in range(4):
        shape((side*3.2,i*1.3-2,1.55),(.1,.99,1.44),leather,.04)
for i in range(32):
    shape((i*.067-1.023,-2.98,1.7),(.045,.09,3.4),ash)
shape((0,0,3.5),(7,6.5,.14),white)
light((0,-.6,3.29),(0,0,0),(1,.87,.69),380,3)
view((0,2.23,1.28),(0,-1,1.14))
render('camera',(640,360))
