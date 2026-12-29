"""Plantas, árboles y suelo del Mesozoico: geometría real renderizada a texturas (color, normales, silueta).
blender -b --factory-startup -P taller/entorno.py -- <salida> hojas|arboles|suelo|corteza"""
import sys,os,math,numpy as np,bpy
a=sys.argv[sys.argv.index('--')+1:];SAL=a[0];QUE=a[1];os.makedirs(SAL,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=np.random.default_rng(11);PI=math.pi
hexa=lambda h:np.array([(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)])
S.render.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=d.type=='METAL'
S.cycles.device='GPU';S.cycles.use_denoising=False;S.render.film_transparent=True;S.cycles.max_bounces=0;S.cycles.transparent_max_bounces=2
S.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
S.world=bpy.data.worlds.new('w');S.world.light_settings.distance=.12
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.type='ORTHO'
mt=bpy.data.materials.new('m');mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();lk=nt.links.new
em=nt.nodes.new('ShaderNodeEmission');out=nt.nodes.new('ShaderNodeOutputMaterial');lk(em.outputs[0],out.inputs[0])
col=nt.nodes.new('ShaderNodeAttribute');col.attribute_name='col'
ao=nt.nodes.new('ShaderNodeAmbientOcclusion');ao.samples=4;ao.inputs['Distance'].default_value=.10
mx=nt.nodes.new('ShaderNodeVectorMath');mx.operation='SCALE';rm=nt.nodes.new('ShaderNodeMapRange');rm.inputs[1].default_value=0;rm.inputs[2].default_value=1;rm.inputs[3].default_value=.38;rm.inputs[4].default_value=1
lk(ao.outputs['AO'],rm.inputs[0]);lk(col.outputs['Color'],mx.inputs[0]);lk(rm.outputs[0],mx.inputs['Scale'])
geo=nt.nodes.new('ShaderNodeNewGeometry');sx=nt.nodes.new('ShaderNodeSeparateXYZ');lk(geo.outputs['Normal'],sx.inputs[0]);vt=nt.nodes.new('ShaderNodeCombineXYZ');sg=nt.nodes.new('ShaderNodeMath');sg.operation='MULTIPLY';sg.inputs[1].default_value=-1;lk(sx.outputs[1],sg.inputs[0]);lk(sx.outputs[0],vt.inputs[0])
def ejes(frente):lk(sx.outputs[2 if frente else 1],vt.inputs[1]);lk(sg.outputs[0] if frente else sx.outputs[2],vt.inputs[2])
ma=nt.nodes.new('ShaderNodeVectorMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=(.5,.5,.5);ma.inputs[2].default_value=(.5,.5,.5);lk(vt.outputs[0],ma.inputs[0])
gam=nt.nodes.new('ShaderNodeGamma');gam.inputs[1].default_value=1/2.2;lk(mx.outputs[0],gam.inputs[0])
class Malla:
    def __init__(s):s.v=[];s.f=[];s.c=[];s.n=0
    def mete(s,v,f,c):
        v=np.asarray(v,float);s.v.append(v);s.f.append(np.asarray(f)+s.n);s.c.append(np.broadcast_to(np.asarray(c,float),(len(v),3)).copy());s.n+=len(v)
    def obj(s,nom='p'):
        v,c=np.concatenate(s.v),np.concatenate(s.c);m=bpy.data.meshes.new(nom);f=[g for g in s.f];tri=np.concatenate([np.concatenate([g[:,[0,1,2]],g[:,[0,2,3]]]) if g.shape[1]==4 else g for g in f])
        m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(tri.size);m.loops.foreach_set('vertex_index',tri.ravel());m.polygons.add(len(tri));m.polygons.foreach_set('loop_start',np.arange(len(tri))*3)
        m.update(calc_edges=True);m.shade_smooth();at=m.attributes.new('col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.concatenate([np.clip(c,0,1),np.ones((len(c),1))],1).ravel());m.materials.append(mt);return m
def norm(x):return x/max(np.linalg.norm(x),1e-9)
def hoja(M,p,d,l,w,c,z=np.array([0,0,1.]),perfil=None,seg=6,cae=.15,pliegue=.25,curva=0,borde=None,seco=0):
    """limbo con nervadura: 5 columnas por seg filas"""
    d=norm(np.asarray(d,float));lat=norm(np.cross(z,d));up=np.cross(d,lat);t=np.linspace(0,1,seg+1)
    pf=(np.sin(PI*np.clip(t*.93+.05,0,1)**.8) if perfil is None else perfil(t));V=[];Cc=[]
    for ti,wi in zip(t,pf):
        q=np.asarray(p)+d*l*ti+lat*curva*l*ti*ti-up*cae*l*ti*ti
        for u in(-1,-.5,0,.5,1):
            V.append(q+lat*u*w*wi+up*(pliegue*abs(u)-.10*(abs(u)==.5))*w*wi);k=(.80 if u==0 else 1.06 if abs(u)==.5 else .92)*(.82+.25*ti);k*=1+.10*np.sin(ti*seg*PI)
            cc=c*k
            if borde is not None:cc=cc+(borde-cc)*(.35*(abs(u)==1)+.55*max(0,ti-.72)/.28*seco)
            Cc.append(cc)
    F=[[i*5+j,i*5+j+1,i*5+j+6,i*5+j+5] for i in range(seg) for j in range(4)];M.mete(V,F,Cc)
def tallo(M,pts,r,c,seg=6):
    pts=np.asarray(pts,float);T=np.gradient(pts,axis=0);V=[];C_=[]
    for i,(p,t) in enumerate(zip(pts,T)):
        t=norm(t);a_=norm(np.cross(t,[.13,.21,1]));b_=np.cross(t,a_);ri=r[i] if hasattr(r,'__len__') else r
        for k in range(seg):h=2*PI*k/seg;V.append(p+(a_*np.cos(h)+b_*np.sin(h))*ri);C_.append(np.asarray(c[i] if np.ndim(c)>1 else c)*(.8+.3*R.random()))
    n=len(pts);M.mete(V,[[i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k] for i in range(n-1) for k in range(seg)],C_)
def verde(b,v=.18,h=.05):c=hexa(b)*(1+v*2*(R.random()-.5));c[0]*=1+h*4*(R.random()-.5);return c
def raquis(l=1.,curva=.03,n=40):t=np.linspace(0,l,n);return np.stack([curva*np.sin(t*2.4),t,.02*np.sin(t*3)],1)
def en(pts,t):i=t*(len(pts)-1);j=min(int(i),len(pts)-2);return pts[j]+(pts[j+1]-pts[j])*(i-j)
# ---------- hojas: cada una ocupa x∈[-.25,.25], y∈[0,1] ----------
def helecho_a(M,base='#4f7a2c',n=18,pn=17,ancho=.235,s=0):
    ra=raquis(.985,.02);tallo(M,ra,np.linspace(.0062,.0012,40),hexa('#7a7440'))
    for i in range(n):
        t=.13+.85*(i/(n-1))**.93;L=ancho*np.sin(PI*np.clip(.12+.88*(t-.10)/.92,0,1)**1.25)**.75*(1+.06*R.normal());p0=en(ra,t)
        for sg in(-1,1):
            an=math.radians(76-26*t+3*R.normal());d=np.array([sg*math.sin(an),math.cos(an),.05*R.normal()]);d=norm(d)
            m=max(4,int(pn*(L/ancho)**.7));q=[p0+d*L*u+np.array([0,.10*L*u*u,-.12*L*u*u]) for u in np.linspace(0,1,8)];tallo(M,q,np.linspace(.0022,.0006,8),hexa('#728035'),4)
            cb=verde(base,.22);
            for j in range(m):
                u=.04+.95*j/m;pq=en(np.array(q),u);lp=(.092*L+.0022)*(1-u)**.62*(1-.35*t)+.0028
                for s2 in(-1,1):
                    an2=an*sg+s2*math.radians(64-22*u);dd=np.array([math.sin(an2),math.cos(an2),.12*R.normal()-.05]);hoja(M,pq,dd,lp,lp*.24+.0016,cb*(1+.25*R.normal()*.6),seg=3,cae=.18,pliegue=-.25,perfil=lambda t_:np.array([.7,1,.8,.12]),borde=hexa('#8f8a35'),seco=.6)
def helecho_b(M,base='#3f6e31',n=33,ancho=.135):
    ra=raquis(.985,.035);tallo(M,ra,np.linspace(.0065,.0012,40),hexa('#6b5a34'))
    for i in range(n):
        t=.05+.93*i/(n-1);L=ancho*(np.sin(PI*np.clip(.16+.84*t,0,1))**.55)*(1+.05*R.normal());p0=en(ra,t)
        for sg in(-1,1):
            an=math.radians(80-38*t+3*R.normal());hoja(M,p0,[sg*math.sin(an),math.cos(an),.10*R.normal()],L,.0088*(L/ancho)**.5+.001,verde(base,.25),seg=8,cae=.22,pliegue=.35,curva=-sg*.10,perfil=lambda t_:np.array([.75,1.05,.95,.98,.86,.8,.6,.36,.05]),borde=hexa('#97903c'),seco=.8)
def cicada(M,base='#46683a',n=56,ancho=.205):
    ra=raquis(.98,.012);tallo(M,ra,np.linspace(.011,.0022,40),hexa('#7d8246'))
    for i in range(n):
        t=.08+.91*i/(n-1);L=ancho*np.sin(PI*np.clip(.20+.80*t,0,1))**.5*(1+.04*R.normal())*(1 if t<.95 else .7);p0=en(ra,t)
        for sg in(-1,1):
            an=math.radians(70-34*t+2.5*R.normal());hoja(M,p0,[sg*math.sin(an),math.cos(an),.22+.06*R.normal()],L,.0072,verde(base,.2),seg=6,cae=.30,pliegue=.5,curva=-sg*.06,perfil=lambda t_:np.array([.7,1,1,.95,.8,.5,.04]),borde=hexa('#a79a4e'),seco=1)
def equiseto(M,base='#5b7f3c'):
    ra=raquis(.985,.01,60);n=19;cs=np.array([verde(base,.1) if (i%3) else hexa('#8c8a4e') for i in range(60)]);tallo(M,ra,np.linspace(.013,.0035,60),cs,8)
    for i in range(n):
        t=.10+.87*(i/(n-1))**.95;p0=en(ra,t);L=min(.19*np.sin(PI*np.clip(.15+.85*t,0,1))**.6+.02,(1-t)*.95+.012)
        tallo(M,[p0-[0,.006,0],p0+[0,.008,0]],.0145*(1-.65*t),hexa('#3a3826'),8)
        for k in range(20):
            h=2*PI*k/20+R.random()*.2;d=np.array([math.cos(h),.62+.25*t,math.sin(h)]);d=norm(d);q=[p0+d*L*u+np.array([0,.32*L*u*u,0]) for u in np.linspace(0,1,7)];tallo(M,q,np.linspace(.0030,.0010,7),verde(base,.3),4)
def ramita(M,p,d,l,c,ancho,paso=.012,r=.0035,z=1.):
    """ramita cubierta de escamas/agujas"""
    d=norm(np.asarray(d,float));n=max(3,int(l/paso));a_=norm(np.cross(d,[0,0,1]));b_=np.cross(a_,d);q=[np.asarray(p)+d*l*u+np.array([0,.0,-.10*l*u*u]) for u in np.linspace(0,1,8)];tallo(M,q,np.linspace(r,r*.35,8),hexa('#5a4a30'),4)
    for j in range(n):
        u=j/n;pp=en(np.array(q),u)
        for k in range(3):
            h=2*PI*(k/3+j*.38);dd=norm(d*.95+(a_*np.cos(h)+b_*np.sin(h)*z)*1.0);hoja(M,pp,dd,ancho*(1-.45*u)*(.9+.25*R.random()),ancho*.12,c*(1+.30*(R.random()-.5))*(.75+.5*u),seg=2,cae=.05,pliegue=.1,perfil=lambda t_:np.array([.8,1,.05]))
def conifera(M,base='#3c5f36',n=24,ancho=.21,ag=.026):
    ra=raquis(.96,.03);tallo(M,ra,np.linspace(.010,.002,40),hexa('#5d4630'))
    for i in range(n):
        t=.05+.93*i/(n-1);L=ancho*np.clip(1.12-t*.98,.06,1)**.8*np.clip(.45+t*3,0,1)*(1+.12*R.normal());p0=en(ra,t)
        for sg in(-1,1):
            an=math.radians(56-14*t+6*R.normal());d=np.array([sg*math.sin(an),math.cos(an),.14*R.normal()]);c=verde(base,.3);ramita(M,p0,d,L,c,ag)
            for j in range(int(L/.040)):
                u=.22+.72*j/max(1,int(L/.040));pp=p0+norm(d)*L*u
                for s2 in(-1,1):
                    an2=sg*an+s2*math.radians(44);ramita(M,pp,[math.sin(an2),math.cos(an2),.12*R.normal()],L*.36*(1.1-u)+.012,c,ag*.85,r=.002)
    ramita(M,ra[-4],[0,1,0],.05,verde(base,.2),ag)
def araucaria(M,base='#33553a',n=13):
    ra=raquis(.95,.04);tallo(M,ra,np.linspace(.013,.005,40),hexa('#4e4030'));ramita(M,ra[2],[0,1,0],.93,verde(base,.1),.034,paso=.008)
    for i in range(n):
        t=.10+.82*i/(n-1);p0=en(ra,t);L=.225*np.clip(1.15-t*.85,.2,1)
        for sg in(-1,1):
            an=math.radians(60-10*t+6*R.normal());ramita(M,p0,[sg*math.sin(an),math.cos(an),.10*R.normal()],L*(1+.12*R.normal()),verde(base,.25),.030,paso=.0075,r=.005)
def ginkgo(M,base='#7a9a35',n=17):
    ra=raquis(.95,.05);tallo(M,ra,np.linspace(.009,.002,40),hexa('#6b5a44'))
    for i in range(n):
        t=.10+.88*i/(n-1);p0=en(ra,t)
        for k in range(4):
            h=R.random()*2*PI;lp=.045+.05*R.random();d=norm(np.array([math.cos(h),.55+.4*R.random(),.35*R.normal()]));q=p0+d*lp;tallo(M,[p0,p0+d*lp*.5+[0,.004,0],q],.0014,hexa('#8f9a45'),4)
            l=.062+.03*R.random();c=verde(base,.25);W=8;V=[q];C_=[c*.7];lat=norm(np.cross([0,0,1.],d));lat=norm(lat+np.array([0,0,.5*R.normal()]))
            for rr in(.45,.8,1.):
                for j in range(W*2+1):
                    f=(j/(W*2)-.5)*2.35;e=1-.05*abs(math.sin(j*1.9))-(.30 if abs(f)<.09 and rr==1. else 0);V.append(q+(d*math.cos(f)+lat*math.sin(f))*l*rr*e+np.array([0,0,.10*l*math.sin(f*5)*rr]));C_.append(c*(.80+.28*rr)*(1+.10*(j%2)))
            m=W*2+1;F=[[0,1+j,2+j,2+j] for j in range(m-1)]+[[1+r_*m+j,1+(r_+1)*m+j,2+(r_+1)*m+j,2+r_*m+j] for r_ in range(2) for j in range(m-1)];M.mete(V,F,C_)
def magnolia(M,base='#2f5c33',n=15):
    ra=raquis(.80,.05);tallo(M,ra,np.linspace(.010,.004,40),hexa('#54442f'))
    pf=lambda t_:np.sin(PI*np.clip(t_*.95+.04,0,1)**.85)**.8
    for i in range(n):
        t=.10+.88*i/(n-1);p0=en(ra,t);h=i*2.4;an=h
        for k in range(2):
            h=i*2.4+k*PI+R.normal()*.3;d=np.array([math.cos(h)*.9,.55+.45*t,.45*math.sin(h)]);hoja(M,p0,d,.17+.05*R.random(),.042+.010*R.random(),verde(base,.22),z=norm(np.array([.3*R.normal(),-.2,1])),seg=9,cae=.22,pliegue=.28,perfil=pf,borde=hexa('#6d8d43'),seco=.3)
    p=ra[-1]+[0,.02,.03]
    for an,l,w in[(k*PI/4.5,.135,.036) for k in range(9)]+[(k*PI/3+.3,.095,.030) for k in range(6)]:
        hoja(M,p,[math.cos(an),math.sin(an),.55 if l<.1 else .15],l,w,hexa('#f3d9d2')*(1+.12*R.normal()*.4),seg=7,cae=-.30,pliegue=.45,perfil=pf,borde=hexa('#e3879a'),seco=.7)
    for k in range(40):h=R.random()*2*PI;d=np.array([math.cos(h)*.5,math.sin(h)*.5,1]);tallo(M,[p+[0,0,.004],p+d*.026],.0022,hexa('#e2b23a'),4)
HOJAS=[helecho_a,helecho_b,cicada,equiseto,conifera,araucaria,ginkgo,magnolia]
def foto(nom,w,h,cx,cy,an,alto=5.,mira=None,mu=40):
    S.render.resolution_x,S.render.resolution_y=w,h;cam.data.ortho_scale=an if w>=h else an*h/w
    if mira is None:cam.location=(cx,cy,alto);cam.rotation_euler=(0,0,0)
    else:cam.location=(cx,-alto,cy);cam.rotation_euler=(PI/2,0,0)
    cam.data.clip_end=200;r={};ejes(mira is not None)
    for k,s_ in(('color',gam.outputs[0]),('normal',ma.outputs[0])):
        lk(s_,em.inputs[0]);S.cycles.samples=mu if k=='color' else 24;S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_mode='RGBA';S.render.image_settings.color_depth='16'
        S.render.filepath=f'{SAL}/_t.exr';bpy.ops.render.render(write_still=True);im=bpy.data.images.load(S.render.filepath,check_existing=False);x=np.empty(w*h*4,np.float32);im.pixels.foreach_get(x);bpy.data.images.remove(im);r[k]=x.reshape(h,w,4)
    print('foto',nom,flush=True);return r
def dilata(c,al):
    """extiende el color fuera de la silueta para que no salgan orillas negras"""
    pir=[(c*al[...,None],al)]
    while min(pir[-1][1].shape)>2:
        p,a_=pir[-1];h,w=a_.shape;h-=h%2;w-=w%2;f=lambda q:(q[0:h:2,0:w:2]+q[1:h:2,0:w:2]+q[0:h:2,1:w:2]+q[1:h:2,1:w:2])/4;pir.append((f(p),f(a_)))
    r=pir[-1][0]/np.maximum(pir[-1][1],1e-4)[...,None]
    for p,a_ in pir[-2::-1]:
        h,w=a_.shape;u=np.repeat(np.repeat(r,2,0),2,1);u=np.pad(u,((0,max(0,h-u.shape[0])),(0,max(0,w-u.shape[1])),(0,0)),'edge')[:h,:w];k=np.clip(a_*1.0,0,1)[...,None];r=np.where(k>.01,p/np.maximum(a_,1e-4)[...,None]*k+u*(1-k),u)
    return r
def guarda(nom,x,q=84):
    h,w=x.shape[:2];x=np.repeat(x[...,None],3,2) if x.ndim==2 else x;im=bpy.data.images.new(nom,w,h,is_data=True);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([np.clip(x[...,:3],0,1),np.ones((h,w,1))],2).astype(np.float32).ravel())
    s_=S.render.image_settings;s_.file_format='WEBP';s_.color_mode='RGB';s_.quality=q;im.file_format='WEBP';im.save(filepath=f'{SAL}/{nom}.webp',quality=q);print(nom,os.path.getsize(f'{SAL}/{nom}.webp')//1024,'KB',flush=True)
def atlas(nom,cuadros,cols,q=84):
    w,h=cuadros[0]['color'].shape[1],cuadros[0]['color'].shape[0];f=math.ceil(len(cuadros)/cols);C=np.zeros((f*h,cols*w,3));N=np.zeros_like(C);A_=np.zeros((f*h,cols*w))
    for i,r in enumerate(cuadros):
        y,x=(f-1-i//cols)*h,(i%cols)*w;al=np.clip(r['color'][...,3],0,1);un=lambda z:z[...,:3]/np.maximum(z[...,3:],1e-3)
        C[y:y+h,x:x+w]=dilata(un(r['color']),al);n_=un(r['normal'])*2-1;ne=n_[...,2]<0;n_[ne]*=-1;n_=dilata(n_*.5+.5,al);N[y:y+h,x:x+w]=n_;A_[y:y+h,x:x+w]=al
    guarda(nom+'-color',C,q);guarda(nom+'-normal',N,78);guarda(nom+'-alfa',A_,80)
if QUE=='hojas':
    F=[]
    for i,g in enumerate(HOJAS):
        M=Malla();g(M);o=bpy.data.objects.new(g.__name__,M.obj());S.collection.objects.link(o);F.append(foto(g.__name__,512,1024,0,.5,.5));o.hide_render=True
    atlas('hojas',F,4)
if QUE=='arboles':
    ao.inputs['Distance'].default_value=1.6;rm.inputs[3].default_value=.16;mall={}
    for g in(conifera,araucaria,helecho_a,ginkgo):
        M=Malla();g(M,**(dict(n=15,ancho=.24,ag=.036) if g is conifera else dict(n=18,pn=9) if g is helecho_a else {}));mall[g.__name__]=M.obj()
    from mathutils import Matrix,Vector
    def pon(nom,p,d,esc,arriba=(0,0,1),anc=1.):
        d=Vector(d).normalized();lat=d.cross(Vector(arriba));lat=lat.normalized() if lat.length>1e-3 else Vector((1,0,0));n=lat.cross(d);o=bpy.data.objects.new('r',mall[nom]);S.collection.objects.link(o)
        o.matrix_world=Matrix(((lat.x*esc*anc,d.x*esc,n.x*esc,p[0]),(lat.y*esc*anc,d.y*esc,n.y*esc,p[1]),(lat.z*esc*anc,d.z*esc,n.z*esc,p[2]),(0,0,0,1)));T.append(o)
    def tronco(M,h,r0,r1,cur=.02,c='#5a4a3a'):
        t=np.linspace(0,1,70);p=np.stack([cur*h*np.sin(t*2.6),cur*.5*h*np.sin(t*3.7),t*h],1);tallo(M,p,r1+(r0-r1)*(1-t)**1.15+r0*.75*np.exp(-t*34),[hexa(c)*(.75+.5*R.random()) for _ in t],14);return p
    F=[]
    # 0 conífera cónica alta, 1 araucaria de copa plana, 2 helecho arborescente, 3 ginkgo, 4 conífera seca del Triásico
    for tipo in range(5):
        T=[];M=Malla()
        if tipo in(0,4):
            h=1.;p=tronco(M,.97,.020 if tipo==0 else .017,.002,.012);n=150 if tipo==0 else 74
            for i in range(n):
                t=(.14 if tipo==0 else .30)+(.85 if tipo==0 else .69)*(i/n)**.92;L=(.215*(1-t)**.72+.018)*(1+.22*R.normal())*(1 if tipo==0 else .95);h_=i*2.399+R.random()*.4;q=en(p,t);el=-.22+.75*t+.12*R.normal();d=np.array([math.cos(h_),math.sin(h_),el])
                pon('conifera',q,d,L,anc=1.15)
                if L>.10:
                    for k in range(3):hh=h_+R.normal()*.5;pon('conifera',q+norm(d)*L*(.25+.2*k),[math.cos(hh),math.sin(hh),el-.25],L*.55,anc=1.2)
        elif tipo==1:
            p=tronco(M,.80,.021,.006,.015,'#63503f')
            for i in range(58):
                t=.60+.39*(i/58)**.8;h_=i*2.399;q=en(p,t);L=.255*(1-(t-.62)*1.5)+.02;el=.10+.85*(t-.6)/.4*1.0+.1*R.normal();d=norm(np.array([math.cos(h_),math.sin(h_),el]));br=[q+d*L*u+np.array([0,0,.28*L*u*u]) for u in np.linspace(0,1,6)];tallo(M,br,np.linspace(.0050,.0018,6),hexa('#5a4836'))
                for k in range(9):hh=h_+R.normal()*1.0;u=.45+.55*R.random();pon('araucaria',en(np.array(br),u),[math.cos(hh),math.sin(hh),.55+.5*R.random()],.075+.03*R.random(),anc=1.3)
        elif tipo==2:
            p=tronco(M,.66,.030,.022,.03,'#4a3a2b')
            for i in range(34):
                h_=i*2.399;el=1.05-1.45*(i/34);d=np.array([math.cos(h_),math.sin(h_),el+.25]);q=p[-1];L=.34*(1+.08*R.normal())
                # fronda arqueada: tres tramos cortos sobre una parábola
                ps=[q+norm(d)*L*u+np.array([0,0,-.62*L*u*u*(1.15-.4*el)]) for u in np.linspace(0,1,4)]
                pon('helecho_a',ps[0],ps[2]-ps[0]+(ps[3]-ps[0])*.4,L,anc=.95)
            for i in range(26):h_=R.random()*2*PI;pon('helecho_a',p[-1]-[0,0,.02+.04*R.random()],[math.cos(h_)*.35,math.sin(h_)*.35,-1],.12+.10*R.random(),arriba=(math.cos(h_),math.sin(h_),0),anc=.5)
        else:
            p=tronco(M,.72,.020,.006,.03,'#77695a')
            for i in range(64):
                t=.30+.70*(i/64);h_=i*2.399;q=en(p,t);L=.27*math.sin(PI*min(1,.30+.62*t))**.8*(1+.15*R.normal());el=.50+.5*t;d=norm(np.array([math.cos(h_),math.sin(h_),el]));br=[q+d*L*u for u in np.linspace(0,1,5)];tallo(M,br,np.linspace(.0045,.0012,5),hexa('#6f6253'))
                for k in range(8):hh=h_+R.normal()*1.1;pon('ginkgo',en(np.array(br),.25+.75*R.random()),[math.cos(hh),math.sin(hh),.4+R.normal()*.5],.10+.05*R.random(),arriba=(R.normal(),R.normal(),1),anc=1.5)
        o=bpy.data.objects.new('t',M.obj());S.collection.objects.link(o);T.append(o)
        ao.inputs['Distance'].default_value=.10;F.append(foto(f'arbol{tipo}',768,1024,0,.5,.75,mira=1,mu=48))
        for o in T:bpy.data.objects.remove(o)
    atlas('arboles',F,5)
# ---------- ruido periódico para suelos ----------
def pnoise(n,f,sem):
    r=np.random.default_rng(sem);g=r.random((f,f));x=np.arange(n)/n*f;i=x.astype(int);u=x-i;u=u*u*(3-2*u);j=(i+1)%f
    a_=g[np.ix_(i,i)]*(1-u)+g[np.ix_(i,j)]*u;b_=g[np.ix_(j,i)]*(1-u)+g[np.ix_(j,j)]*u;return a_*(1-u[:,None])+b_*u[:,None]
def pf(n,f,o,sem):return sum(pnoise(n,f*2**k,sem+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def terreno(n,H,C_,L):
    x=np.linspace(0,L,n);X,Y=np.meshgrid(x,x);v=np.stack([X,Y,H],2).reshape(-1,3);i=np.arange((n-1)*n).reshape(n-1,n)[:,:-1].ravel();M=Malla();M.mete(v,np.stack([i,i+1,i+n+1,i+n],1),C_.reshape(-1,3));return M
def per(H):return np.pad(H,((0,1),(0,1)) if H.ndim==2 else ((0,1),(0,1),(0,0)),'wrap')
if QUE=='suelo':
    L=1.;n=900;F=[]
    for tipo in range(3): # 0 barro y grava, 1 hojarasca y musgo, 2 roca
        b=pf(n,4,6,3+tipo*20);m=pf(n,9,5,40+tipo*20);g=pf(n,60,4,70+tipo);cr=np.abs(pf(n,7,5,90+tipo)*2-1)
        if tipo==2:
            e=np.floor(pf(n,3,4,131)*9)/9;H=.10*e+.05*b+.02*np.minimum(cr*4,1)+.012*g;c=hexa('#77706a')*(.55+.7*b)[...,None]*(.75+.5*g)[...,None]*(.45+.55*np.minimum(cr*7,1))[...,None];li=np.clip((m-.56)*7,0,1)[...,None];c=c*(1-li*.6)+hexa('#8a8f63')*li*.6
        else:
            H=.055*b+.022*m+.010*g-.020*np.clip(1-cr*9,0,1)*(tipo==0);c=hexa('#6b543c' if tipo==0 else '#40331f')*(.55+.75*m)[...,None]*(.72+.55*g)[...,None]
            if tipo==1:mu=np.clip((b-.47)*8,0,1);mu=mu*(.6+.4*g);H+=.020*mu*(.6+pf(n,120,2,17));c=c*(1-mu[...,None]*.85)+hexa('#4f5f22')*(.55+.9*pf(n,130,2,18))[...,None]*mu[...,None]*.85
        M=terreno(n+1,per(H),per(c),L);alt=lambda x,y:H[int(y%1*n)%n,int(x%1*n)%n]
        def rep(f,x,y,r=.12):
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    if -r<x+dx<1+r and -r<y+dy<1+r:f(x+dx,y+dy)
        ico=np.array([[0,0,1]]+[[math.cos(k*PI/4)*math.sin(q_),math.sin(k*PI/4)*math.sin(q_),math.cos(q_)] for q_ in(.55,1.1,1.65,2.3) for k in range(8)]+[[0,0,-1]]);fi=[[0,1+k,1+(k+1)%8,1+(k+1)%8] for k in range(8)]+[[1+r_*8+k,9+r_*8+k,9+r_*8+(k+1)%8,1+r_*8+(k+1)%8] for r_ in range(3) for k in range(8)]
        for i in range({0:950,1:90,2:120}[tipo]):
            x,y=R.random(2);r=.0035+.017*R.random()**5+.003*R.random();e=np.array([1,.6+.4*R.random(),.45+.3*R.random()])*r;h=R.random()*6.3;Q=np.array([[math.cos(h),-math.sin(h),0],[math.sin(h),math.cos(h),0],[0,0,1]]);v=(ico*(1+.16*R.normal(size=(len(ico),1)))*e)@Q.T;cc=hexa(['#8b7f70','#6d6156','#a08c72','#5c5750'][i%4])*(.7+.5*R.random())*(1+.16*R.normal(size=(len(ico),1)))
            rep(lambda X,Y:M.mete(v+[X,Y,alt(x,y)+e[2]*.35],fi,cc),x,y)
        if tipo<2:
            for i in range(230 if tipo==0 else 2600): # agujas
                x,y=R.random(2);h=R.random()*6.3;l=.014+.028*R.random();z=alt(x,y)+.002+.010*R.random()*(tipo==1);c_=hexa(['#8a5c30','#a87840','#6b4322','#4a3018'][i%4])*(.7+.6*R.random());d=np.array([math.cos(h),math.sin(h),.12*R.normal()]);k=.2*R.normal();rep(lambda X,Y:tallo(M,[[X,Y,z],[X+d[0]*l*.5-d[1]*k*l*.3,Y+d[1]*l*.5+d[0]*k*l*.3,z+.003+d[2]*l*.5],[X+d[0]*l,Y+d[1]*l,z+d[2]*l]],.0009,c_,3),x,y)
            for i in range(36 if tipo==0 else 420): # hojas caídas
                x,y=R.random(2);h=R.random()*6.3;l=.022+.034*R.random();c_=hexa(['#8d5a26','#6e3f1c','#a2732f','#55391f','#7a6a2c'][i%5])*(.6+.6*R.random());z=alt(x,y)+.004+.012*R.random();rep(lambda X,Y:hoja(M,[X,Y,z],[math.cos(h),math.sin(h),.25*R.normal()],l,l*.24,c_,z=norm(np.array([.35*R.normal(),.35*R.normal(),1])),seg=6,cae=.35*R.normal(),pliegue=.5*R.random()),x,y)
            for i in range(16 if tipo==0 else 34): # ramitas
                x,y=R.random(2);h=R.random()*6.3;l=.06+.10*R.random();z=alt(x,y)+.004;q=[[l*u*math.cos(h)+.010*math.sin(u*9+i),l*u*math.sin(h)+.010*math.cos(u*7+i),z+.004*math.sin(u*5)] for u in np.linspace(0,1,9)];rep(lambda X,Y:tallo(M,[[X+w_[0],Y+w_[1],w_[2]] for w_ in q],np.linspace(.0030,.0012,9),hexa('#5a4430'),6),x,y,.2)
        o=bpy.data.objects.new('s',M.obj());S.collection.objects.link(o);ao.inputs['Distance'].default_value=.05;rm.inputs[3].default_value=.25;F.append(foto(f'suelo{tipo}',1024,1024,.5,.5,1.,mu=40));bpy.data.objects.remove(o)
    for i,r in enumerate(F):
        nm=['barro','hojarasca','roca'][i];guarda(nm+'-color',r['color'],82);guarda(nm+'-normal',r['normal'],78)
if QUE=='corteza':
    n=900;H0=pf(n,5,5,5);F=[]
    y,x=np.meshgrid(np.arange(n)/n,np.arange(n)/n,indexing='ij');w1=pf(n,4,4,21)-.5;w2=pf(n,6,4,31)-.5
    def cel(x,y,nx,ny,sem):
        r=np.random.default_rng(sem);J=r.random((ny,nx,2))*.8+.1;X=x*nx;Y=y*ny;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);d1=np.full(x.shape,9.);d2=d1.copy();idc=np.zeros(x.shape)
        for a_ in(-1,0,1):
            for b_ in(-1,0,1):
                q=J[(j+b_)%ny,(i+a_)%nx];d=(i+a_+q[...,0]-X)**2+(j+b_+q[...,1]-Y)**2;m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idc=np.where(m,((i+a_)%nx*13+(j+b_)%ny*7)%17/17,idc);d1=np.where(m,d,d1)
        return np.sqrt(d2)-np.sqrt(d1),idc
    e,idc=cel(x+w1*.16,y+w2*.05,11,4,3);e2,_=cel(x+w2*.05,y+w1*.03,34,9,4);g=pf(n,70,4,9)
    H=.055*np.clip(e*2.6,0,1)**.55+.012*np.clip(e2*3,0,1)+.012*g+.02*H0+.012*idc;c=hexa('#77604a')*(.30+.85*np.clip(e*2.6,0,1)**.6)[...,None]*(.75+.4*idc)[...,None]*(.7+.6*g)[...,None];mu=np.clip((pf(n,3,5,77)-.52)*7,0,1)[...,None]*.55;c=c*(1-mu)+hexa('#5d6a38')*mu*(.6+.8*g)[...,None]
    M=terreno(n+1,per(H),per(c),1.);o=bpy.data.objects.new('s',M.obj());S.collection.objects.link(o);ao.inputs['Distance'].default_value=.06;rm.inputs[3].default_value=.2;r=foto('corteza',768,768,.5,.5,1.,mu=40);guarda('corteza-color',r['color'],82);guarda('corteza-normal',r['normal'],78)
if os.path.exists(f'{SAL}/_t.exr'):os.remove(f'{SAL}/_t.exr')
