import sys,os,importlib,math,numpy as np,bpy
sys.path[:0]=[os.path.dirname(__file__),os.path.dirname(__file__)+'/especies']
from escultor import *
a=sys.argv[sys.argv.index('--')+1:];ident,out=a[0],a[1];esc=float(a[2]) if len(a)>2 else 1.6
vistas=a[3].split(',') if len(a)>3 else ['lado','tres','frente','cara']
E=importlib.import_module(ident).crear()
v,f=malla(E.P,E.vox*esc)
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],f.tolist());me.shade_smooth()
o=bpy.data.objects.new('m',me);S=bpy.context.scene;S.collection.objects.link(o)
m=bpy.data.materials.new('c');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.36,.30,.25,1);b.inputs['Roughness'].default_value=.55;me.materials.append(m)
def luz(e,rot,ang=.1,col=(1,1,1)):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=ang;l.color=col;q=bpy.data.objects.new('s',l);q.rotation_euler=rot;S.collection.objects.link(q)
luz(4,(math.radians(48),0,math.radians(28)),.05,(1,.94,.86));luz(2.2,(math.radians(62),0,math.radians(200)),.3,(.7,.85,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.55,.6,1);w.node_tree.nodes['Background'].inputs[1].default_value=.45
S.render.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=True
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
for d in p.devices:d.use=d.type=='METAL'
S.cycles.device='GPU';S.view_settings.view_transform='AgX'
c=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',c);S.collection.objects.link(cam);S.camera=cam
from mathutils import Vector
lo,hi=v.min(0),v.max(0);cen=(lo+hi)/2;L=hi[0]-lo[0]
def mira(pos,t,lens):
    cam.location=pos;c.lens=lens;cam.rotation_euler=(Vector(t)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
oj=np.asarray(E.ojo);he=E.cabeza.e
V={'lado':((cen[0],-L*2.6,cen[2]+.03*L),cen,88,(1500,720)),'tres':((hi[0]+L*.55,-L*.85,cen[2]+.08*L),(cen[0]+.12*L,0,cen[2]*.98),62,(1500,900)),
'frente':((hi[0]+L*.9,-L*.12,cen[2]+.05*L),(cen[0]+L*.2,0,cen[2]),85,(900,1000)),
'cara':((oj[0]+he*1.75,-he*2.5,oj[2]+he*.12),(oj[0]+he*.12,0,oj[2]-he*.2),62,(1300,950)),
'perfil':((oj[0]+he*.2,-he*3.4,oj[2]-he*.1),(oj[0]+he*.12,0,oj[2]-he*.2),75,(1300,950)),
'atras':((lo[0]-L*.1,-L*.8,cen[2]+L*.25),(cen[0],0,cen[2]),62,(1400,900)),
'pie':((L*.2,-L*.28,L*.09),(.1,-.3,.5),60,(1000,1000))}
for k in vistas:
    pos,t,lens,(W,Hh)=V[k];mira(pos,t,lens);S.render.resolution_x=W;S.render.resolution_y=Hh;S.render.filepath=f'{out}/{ident}-{k}.png';bpy.ops.render.render(write_still=True)
