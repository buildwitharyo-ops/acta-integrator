"""Export three room presets, keeping each projection fixed for MatrixView.tsx.

From the repository root, with Blender 5.x and the project dependencies:
    blender -b --factory-startup --python-exit-code 1 --python scripts/learn/render-matrix.py
Outputs PNGs into a temporary directory then encodes WebP via the project's sharp.
"""
import math as m
import subprocess
import tempfile
from pathlib import Path

import bpy as b
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.render.resolution_x=1600
s.render.resolution_y=800
s.render.resolution_percentage=100
s.render.film_transparent=True
s.cycles.samples=16
s.cycles.max_bounces=4
s.cycles.use_denoising=True
s.world=b.data.worlds.new("Studio")
s.world.color=(.24,.30,.36)
s.view_settings.look="AgX - Medium High Contrast"
def mat(name,c,metal=0,emit=0):
    a=b.data.materials.new(name)
    a.use_nodes=True
    p=a.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=(*c,1)
    p['Metallic'].default_value=metal
    if emit:
        p['Emission Color'].default_value=(*c,1)
        p['Emission Strength'].default_value=emit
    return a
coal=mat('Basalt',(.019,.026,.029))
slate=mat('Felt',(.11,.14,.14))
oak=mat('Oak',(.53,.30,.14))
ash=mat('Ash',(.69,.45,.23))
pale=mat('Plaster',(.64,.61,.54))
black=mat('Screen',(.004,.008,.012),.45)
brass=mat('Rail',(.42,.23,.09),.55)
alu=mat('Aluminium',(.36,.38,.42),.7)
seat=mat('Linen',(.28,.35,.33))
lamp=mat('Light',(1,.66,.32),0,5)
screen=[mat(str(i),c,0,1) for i,c in enumerate([(1,.45,.11),(.13,.57,.96),(.24,.73,.4)])]
cache={}
def part(pos,dims,material,r=0,rot=(0,0,0),cyl=False):
    key=(dims,material,r,cyl)
    if key in cache:
        ob=cache[key].copy()
        s.collection.objects.link(ob)
    else:
        if cyl: b.ops.mesh.primitive_cylinder_add(vertices=24,radius=dims[0],depth=dims[2])
        else: b.ops.mesh.primitive_cube_add(size=1)
        ob=b.context.object
        if not cyl:
            for v in ob.data.vertices:
                for i,d in enumerate(dims):v.co[i]*=d
        ob.data.materials.append(material)
        if r:
            mod=ob.modifiers.new('Round','BEVEL')
            mod.width=r
            mod.segments=4
            mod.harden_normals=True
        cache[key]=ob
    ob.location=pos
    ob.rotation_euler=rot
    return ob
def box(x,y,z,w,d,h,*args):
    return part((x,y,z),(w,d,h),*args)
def tube(x,y,z,r,h,a):
    return part((x,y,z),(r,r,h),a,0,(0,0,0),True)
def light(x,y,z,power,size,color,target):
    l=b.data.lights.new('Softbox','AREA')
    l.size=size
    l.energy=power
    l.color=color
    obj=b.data.objects.new('Softbox',l)
    s.collection.objects.link(obj)
    obj.location=x,y,z
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
light(-6,-4,9,1400,7,(1,.86,.71),(0,0,0))
light(6,-1,7,950,6,(.8,.88,1),(2,0,1))
box(0,0,-.16,14.04,5.78,.32,coal,.045)
box(0,0,-.035,14,5.72,.08,slate,.02)
box(0,2.77,1.62,14.03,.24,3.24,coal,.016)
box(0,2.52,3.21,14.03,.54,.1,coal,.01)
box(0,2.36,3.149,13.85,.049,.02,lamp)
for side in [-1,1]:
    box(side*6.955,0,1.62,.12,5.76,3.24,pale,.015)
    box(side*6.955,0,3.235,.124,5.76,.03,coal)
def chair(x,y,side):
    tube(x,y,.255,.042,.37,alu)
    for n in range(5):
        t=n*2*m.pi/5
        box(x+.151*m.cos(t),y+.151*m.sin(t),.1,.34,.036,.038,coal,.009,(0,0,t))
        tube(x+.286*m.cos(t),y+.286*m.sin(t),.046,.04,.092,black)
    box(x,y,.445,.57,.57,.14,seat,.065)
    box(x+side*.265,y,.757,.115,.575,.655,seat,.055,(0,side*.105,0))
    for k in [-1,1]:
        box(x,y+k*.29,.592,.044,.032,.272,coal,.012)
        box(x,y+k*.29,.722,.339,.055,.045,coal,.02)
for i,x in enumerate([-4.6,0,4.6]):
    light(x,1.73,3.11,85,1.7,(1,.61,.31),(x,2.59,1))
    for side in [-1,1]:
        for n in range(9):
            box(x+side*(1.56+n*.082),2.59,1.56,.046,.11,3.12,oak if n%3 else ash,.004)
        box(x+side*1.37,.07,.01,.016,5.61,.021,brass)
        for k in range(3):chair(x+side*1.073,-1.51+k*1.02,side)
    box(x,2.6,1.58,2.95,.088,3.11,slate)
    box(x,2.44,1.96,2.86,.135,1.645,black,.033)
    box(x,2.272,.397,3.56,.59,.59,oak,.016)
    for k in range(4):box(x+(k-1.5)*.884,1.97,.39,.874,.04,.548,ash,.01)
    box(x,2.318,.973,.861,.13,.091,coal,.027)
    box(x,2.245,.973,.084,.03,.081,black,.013)
    box(x,-.48,.753,1.46,3.40,.092,ash,.045)
    for k in [-1,1]:
        box(x,-.48+k*.985,.356,.91,.162,.71,coal,.034)
        box(x,-.48+k*.505,.802,.17,.405,.012,coal,.006)
    box(x,-1.61,.818,.61,.421,.033,alu,.013)
    box(x,-1.54,.836,.56,.2,.011,black,.005)
    box(x,-1.399,1.006,.614,.032,.391,coal,.012)
    box(x,-1.417,1.006,.567,.008,.336,screen[i])
    for k in [-1,1]:
        box(x+.48*k,-.62,.822,.241,.34,.032,pale,.006,(0,0,.085*k))
        tube(x+.44*k,-.27,.874,.057,.147,pale)
    for k in [-1,1]:
        for j in range(3):
            box(x+k*(1.16+j*.064),2.15,.755+j*.06,.055,.24,.11+j*.12,coal if j%2 else pale,.004)
panels=[]
for x in [-2.3,2.3]:
    closed=[]
    folded=[]
    box(x,-.09,.007,.075,5.51,.014,alu)
    for i in range(6):
        closed.append(box(x,-2.38+i*.912,1.6,.135,.9,3.2,pale,.014))
        folded.append(box(x,2.493-i*.105,1.6,.652,.096,3.2,pale,.012))
    closed.append(box(x,-.1,3.203,.142,5.472,.017,coal))
    panels.append((closed,folded))
camera=b.data.cameras.new('Cutaway')
cam=b.data.objects.new('Cutaway',camera)
s.collection.objects.link(cam)
s.camera=cam
camera.type='ORTHO'
camera.ortho_scale=15.65
target=Vector((0,0,1.55))
cam.location=target+Vector((3.3,-18,11))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
b.context.view_layer.update()
def proj(x,y,z):
    p=world_to_camera_view(s,cam,Vector((x,y,z)))
    return [round(p.x*1600,2),round((1-p.y)*800,2)]
print('PROJECTION',[[proj(x+dx,2.37,1.96+dz) for dx,dz in [(-1.37,.77),(1.37,.77),(-1.37,-.77)]] for x in [-4.6,0,4.6]],flush=True)
folder = Path('public/images/learn/matrix')
folder.mkdir(parents=True, exist_ok=True)
for mode,flags in [('pair',[False,True]),('all',[False,False]),('separate',[True,True])]:
    for (closed,folded),flag in zip(panels,flags):
        for o in closed:o.hide_render=not flag
        for o in folded:o.hide_render=flag
    with tempfile.TemporaryDirectory() as tmp:
        s.render.filepath = str(Path(tmp) / (mode + '.png'))
        b.ops.render.render(write_still=True)
        subprocess.run([
            'node', '-e', "require('sharp')(process.argv[1]).webp({quality:89}).toFile(process.argv[2])",
            s.render.filepath, str(folder / (mode + '.webp'))
        ], check=True)
