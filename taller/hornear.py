"""Del campo escultórico al modelo para el navegador:
piel de alta resolución -> malla ligera con UV -> texturas horneadas en Cycles -> esqueleto y pesos."""
import sys,os,json,math,time,importlib,struct,numpy as np,bpy
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[AQUI,AQUI+'/especies']
from escultor import *
a=sys.argv[sys.argv.index('--')+1:];ident=a[0];SAL=a[1];TEX=int(a[2]) if len(a)>2 else 2048;CARAS=int(a[3]) if len(a)>3 else 44000;GRUESO=float(a[4]) if len(a)>4 else 1.
os.makedirs(SAL,exist_ok=True);T0=time.time()
def reloj(m):print(f'[{time.time()-T0:6.1f}s] {ident} {m}',flush=True)
A=importlib.import_module(ident).crear();E=A.cabeza.e;ESC=getattr(A,'escala',1.) # escala: tamaño del animal relativo al T. rex
# ---------- ruido ----------
rng=np.random.default_rng(7);TB=rng.random((64,64,64)).astype(F)
def ruido(p):
    i=np.floor(p).astype(np.int32);f=(p-i).astype(F);f=f*f*(3-2*f);i&=63;j=(i+1)&63
    g=lambda x,y,z:TB[x,y,z];X,Y,Z=i.T;U,V,W=j.T;a,b,c=f.T
    l=lambda p,q,t:p+(q-p)*t
    return l(l(l(g(X,Y,Z),g(U,Y,Z),a),l(g(X,V,Z),g(U,V,Z),a),b),l(l(g(X,Y,W),g(U,Y,W),a),l(g(X,V,W),g(U,V,W),a),b),c)
def fbm(p,o=4):
    s=0;k=.5;t=0
    for i in range(o): s=s+k*ruido(p*(2**i)+i*17.3);t+=k;k*=.5
    return s/t
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hexa=lambda h:np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (1,3,5)],F)
# ---------- información anatómica por punto ----------
GR=['eje','pierna','brazo','cabeza','mandibula'];MAPA={'pie':'pierna','placa':'eje','cresta':'cabeza'}
def info(p):
    q=p.copy();q[:,1]=np.abs(q[:,1]);n=len(q)
    D={g:np.full(n,9.,F) for g in GR};pie=np.full(n,9.,F);pl=np.full(n,9.,F);cr=np.full(n,9.,F);sinp=np.full(n,9.,F);sinc=np.full(n,9.,F);cran=np.full(n,9.,F);boca=np.zeros(n,bool);placa=np.full(n,-1,np.int32)
    for i,s in enumerate(A.P):
        mg=0 if s.op=='-' else .34*ESC;qq=p if getattr(s,'asim',0) else q
        m=np.flatnonzero(((qq>=(s.lo-mg).astype(F))&(qq<=(s.hi+mg).astype(F))).all(1))
        if not len(m):continue
        d,_=s.eval(qq[m])
        if s.op=='-':
            if s.tag=='boca':boca[m[np.abs(d)<A.vox*GRUESO*2.2]]=True
            continue
        if s.tag=='lengua':boca[m[d<A.vox]]=True
        g=MAPA.get(s.part,s.part);D[g][m]=np.minimum(D[g][m],d)
        if s.part!='placa':sinp[m]=np.minimum(sinp[m],d)
        if s.part!='cresta':sinc[m]=np.minimum(sinc[m],d)
        if s.part in('cabeza','mandibula','cresta') and s.tag!='lengua':cran[m]=np.minimum(cran[m],d)
        if s.part=='pie':pie[m]=np.minimum(pie[m],d)
        if s.part=='placa':
            k=d<pl[m];placa[m[k]]=i;pl[m]=np.minimum(pl[m],d)
        if s.part=='cresta':cr[m]=np.minimum(cr[m],d)
    M=np.stack([D[g] for g in GR],1);dom=M.argmin(1)
    k=boca&(dom<3);M[k,3]=M[k].min(1)-.25*ESC;dom[k]=3 # la garganta es de la cabeza, no del cuello
    arc=np.zeros(n,F);ang=np.zeros(n,F);G=[]
    for gi,g in enumerate(('eje','pierna','brazo')):
        if g not in A.guia:G.append((arc,ang));continue
        _,_,s,t=A.guia[g].eval(q,True);G.append((s,t));m=dom==gi;arc[m]=s[m];ang[m]=t[m]
    H=A.cabeza;l=(q-H.o)@H.R/H.e;m=dom>=3;arc[m]=l[m,0]*H.e;ang[m]=np.arctan2(l[m,1],l[m,2]-.12)
    return dict(D=M,dom=dom,arc=arc,ang=ang,guia=G,pie=pie,placa=placa,dpl=pl,dcr=cr,pla=(pl<sinp)&(pl<8),cre=(cr<sinc)&(cr<8),kpl=ss(sinp-pl,-.015*ESC,.03*ESC)*(pl<8),kcr=ss(sinc-cr,-.012*ESC,.02*ESC)*(cr<8),dentro=ss(-cran,.004*A.cabeza.e,.017*A.cabeza.e),boca=boca&(dom>=3),cab=l,q=q)
def gauss(q,c,r): return np.exp(-(((q-np.asarray(c,F))/np.asarray(r,F))**2).sum(1))
# ---------- alta resolución ----------
v,f=malla(A.P,A.vox*GRUESO);reloj('piel esculpida')
def mallab(n,v,f):
    m=bpy.data.meshes.new(n);m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());k=f.shape[1]
    m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(len(f))*k)
    m.update(calc_edges=True);m.shade_smooth();return m
def normales(m):
    x=np.empty(len(m.vertices)*3,F);m.vertex_normals.foreach_get('vector',x);return x.reshape(-1,3)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
me=mallab('alta',v,f);N=normales(me);I=info(v);reloj('anatomía')
q=I['q'];dom=I['dom'];hu=A.hueso;esq=dom==0;pier=dom==1;braz=dom==2;cab=dom==3;man=dom==4
cosa=np.cos(I['ang']);x=v[:,0];ap=max(A.cuello[0][0],.1)
cuello=ss(I['guia'][0][0],*[float(A.guia['eje'].eval(np.array([c],F),True)[2][0]) for c in (A.lomo[-1],A.cuello[min(2,len(A.cuello)-1)])])*esq
axila=gauss(q,hu['hombro'],np.array([.42,.5,.45])*ESC) if 'hombro' in hu else 0
ingle=gauss(q,np.asarray(hu['rodilla'])*[1,1,0]+[0,0,(hu['cadera'][2]+hu['rodilla'][2])/2],np.array([.7,.5,.55])*ESC)
rod=gauss(q,hu['rodilla'],np.array([.34]*3)*ESC);tob=gauss(q,hu['tobillo'],np.array([.24]*3)*ESC)
CU=bool(A.__dict__.get('cuad'))
if CU:
    rod=rod+gauss(q,hu['codo'],np.array([.34]*3)*ESC);tob=tob+gauss(q,hu['muneca'],np.array([.24]*3)*ESC)
base_cola=np.exp(-((x-A.cola[0][0])/(.9*ESC))**2)*esq
piel=~I['boca']&~I['pla']&~I['cre']
sinb=piel&~cab&~man
arr=np.clip(.38+.75*cuello*ss(-cosa,-.75,.35)+.6*axila+.55*ingle+.8*rod+.8*tob+.35*base_cola,0,1.2)
sh=ss(I['D'][:,0]-np.minimum(I['D'][:,3],I['D'][:,4]),-.16*ESC,.16*ESC)
arr*=np.where(cab|man,0,1-ss(sh,.05,.5))
P1=np.stack([I['arc']*5.2/ESC+fbm(v*1.7/ESC,2)*3.4,I['ang']*1.15,v[:,2]*.35/ESC],1).astype(F)
cr=1-np.abs(2*ruido(P1)-1);cr=cr**3*1.0
P2=np.stack([I['arc']*12/ESC+fbm(v*2.6/ESC,2)*5.5,I['ang']*2.6,v[:,2]*1.1/ESC],1).astype(F)
cf=(1-np.abs(2*ruido(P2)-1))**4
blando=fbm(v*1.6/ESC,3)-.5;medio=fbm(v*5.2/ESC,3)-.5
des=(-.018*cr*arr-.010*cf*np.clip(arr+.15,0,1)+.03*blando*np.where(sinb,1,.1)+.014*medio*np.where(sinb,1,.55))*ESC*piel
if 'costillas' in A.__dict__ or A.id: # costillas apenas insinuadas
    r0,r1=A.lomo[0][0]+.35*(A.lomo[-1][0]-A.lomo[0][0]),A.cuello[0][0]
    zona=ss(x,r0,r0+.4*ESC)*(1-ss(x,r1-.35*ESC,r1))*esq*ss(cosa,-.75,-.2)*(1-ss(cosa,.5,.85))
    des+=.0055*ESC*np.sin((x+v[:,2]*.32)*2*np.pi/(.215*ESC))*zona*(.5+fbm(v*1.1/ESC,2))*piel
v=v+N*des[:,None];me.vertices.foreach_set('co',v.ravel());me.update();N=normales(me);reloj('pliegues')
# ---------- color base por vértice ----------
if CU:pier=pier|braz;braz=braz&False
K=A.color;viv=K.get('viveza',1.)
def vivo(c,l,s_): # l: claridad, s_: saturación
    m_=c@np.array([.25,.6,.15],F);return np.clip(m_+(c-m_)*(1+(s_-1)*viv),.004,.95)*(1+(l-1)*viv)
c0,c1,c2,c3=[vivo(hexa(K[k]),*z)for k,z in(('base',(1.04,1.28)),('lomo',(.62,1.25)),('vientre',(1.30,1.12)),('acento',(1.12,1.22)))]
n1=fbm(v*.9/ESC+3,4);n2=fbm(v*3.4/ESC+9,4);n3=fbm(v*11/ESC+5,3)
alto=np.where(pier,np.clip((q[:,2]-hu['tobillo'][2])/(hu['cadera'][2]-hu['tobillo'][2]),0,1)*1.1-.35,np.where(braz,.25,cosa))
suave=ss(I['D'][:,0]-(np.minimum(I['D'][:,1],I['D'][:,2]) if CU else I['D'][:,1]),-.26*ESC,.26*ESC)
alto=np.where(esq|pier,cosa*np.where(pier,.0,1)+np.where(pier,alto,0),alto)
# transición continua entre muslo y tronco
cose=np.cos(I['guia'][0][1]);altp=np.clip((q[:,2]-hu['tobillo'][2])/(hu['cadera'][2]-hu['tobillo'][2]),0,1.)*.72-.30
alto=np.where(esq|pier,cose*(1-suave)+altp*suave,alto)
lin=lambda a,b,t:a+(b-a)*t[:,None]
sh=ss(I['D'][:,0]-np.minimum(I['D'][:,3],I['D'][:,4]),-.16*ESC,.16*ESC) # cabeza y cuello se funden sin línea
alto=np.where(esq|cab|man,cose*(1-sh)+np.clip((I['cab'][:,2]-.12)*3.4,-1,1)*sh,alto)
C=np.repeat(c0[None],len(v),0)*(0.80+.42*n2)[:,None]
C=lin(C,c1,ss(alto+.75*(n1-.5)+.3*(n2-.5),.05,.86)*.92)
C=lin(C,c2,ss(-(alto+.62*(n1-.5)+.18*(n3-.5)),-.02,.62)*.92*(1-.70*np.where(braz,1,suave*(esq|pier))))
ae=I['guia'][0][0];pat=K.get('patron','tigre');fz=K.get('fuerza',.6)
if pat=='tigre':
    s=np.sin(ae*2*np.pi/(K.get('paso',.62)*ESC)+n1*7+np.abs(I['guia'][0][1])*K.get('sesgo',.9))+1.1*(n2-.5)+1.0*(n3-.5)
    m=ss(s,.38,.72)*ss(np.where(pier,altp-.05,cose),-.28,.35)*np.where(braz,0,1)*(1-sh)
elif pat=='manchas':
    s=fbm(v*2.1/ESC+31,3);m=ss(s,.54,.60)*ss(np.where(pier,altp,cose),-.35,.15)*np.where(cab|man,.25,1)
elif pat=='bandas':
    s=np.sin(ae*2*np.pi/(K.get('paso',1.1)*ESC)+n1*3.4)+.7*(n2-.5);m=ss(s,.0,.5)*ss(np.where(pier,altp,cose),-.6,.1)*np.where(cab|man|braz,0,1)
else: m=ss(n1,.5,.75)*.6
C=lin(C,c1*.55,m*fz);C=lin(C,c0*1.18+c3*.05,np.clip(4*m*(1-m),0,1)*(1-m)*fz*.55)
# motas claras sueltas en hombros y flancos, y un tinte del acento en garganta y cola
mo=ss(fbm(v*9.5/ESC+53,2),.63,.70)*np.where(esq|pier,ss(cose,-.25,.25)*(1-ss(cose,.72,.95)),0)*(1-sh);C=lin(C,c2*.92,mo*K.get('motas',.34))
C=lin(C,c3*.72,cuello*ss(-cosa,.35,.95)*.42*K.get('garganta',.8)*(.5+n2))
if 'luz' in K: # franja clara lateral
    C=lin(C,hexa(K['luz']),np.exp(-((cose-.05-(n1-.5)*.5)/.16)**2)*esq*.55)
H=A.cabeza;co=I['cab'];ojo=np.asarray(A.ojo)
do=np.linalg.norm((q-ojo)/np.array([1.5,1,1.05]),axis=1)
C=lin(C,c3,(ss(co[:,2],.26,.44)*ss(co[:,0],.12,.4)*.8+np.exp(-(do/(A.r_ojo*2.6))**2)*.6)*cab*K.get('cara',.5)*(.55+.9*n2))
C=lin(C,c1*.35,np.exp(-(do/(A.r_ojo*1.32))**6)*cab*.9)
C=lin(C,c1*.8,np.where(pier,ss(-I['q'][:,2],-hu['tobillo'][2]*.95,-hu['mtp'][2]*.8),0)*.72)
if 'extra_color' in A.__dict__: C=A.extra_color(dict(C=C,v=v,q=q,I=I,n1=n1,n2=n2,n3=n3,N=N,ss=ss,hexa=hexa,lin=lin,cose=cose,ESC=ESC,sal=K))
labio=np.zeros(len(v),F)
bc=I['boca'];rosa=np.array([.20,.045,.04],F);osc=np.array([.085,.022,.020],F)
fondo=ss(co[:,0],.75,.15)[:,None]
kb=(bc*I['dentro']).astype(F);C=lin(C,(rosa*(1-fondo)+osc*fondo)*(.7+.6*n2[:,None]),kb)
C*=(.84+.32*n3)[:,None];C=np.clip(C,.004,.9)
PARP=C[cab&(do<A.r_ojo*2.6)&(do>A.r_ojo*1.5)].mean(0)*.95
def attr(m,n,d,t='FLOAT'):
    at=m.attributes.new(n,t,'POINT');at.data.foreach_set('color' if t=='FLOAT_COLOR' else 'value',d.astype(F).ravel())
attr(me,'col',np.concatenate([C,np.ones((len(v),1),F)],1),'FLOAT_COLOR')
attr(me,'arc',I['arc']);attr(me,'ang',I['ang']);attr(me,'arr',arr);attr(me,'boca',kb);attr(me,'cara',ss(I['D'][:,0]-np.minimum(I['D'][:,3],I['D'][:,4]),-.05*ESC,.1*ESC));attr(me,'liso',np.clip(I['kpl']+I['kcr']+bc*.6,0,1).astype(F));attr(me,'pie',ss(I['D'][:,0]-I['pie'],0,.1*ESC))
alta=bpy.data.objects.new('alta',me);S.collection.objects.link(alta);reloj(f'color, {len(v)} vértices')
# ---------- malla ligera ----------
lm=me.copy();baja=bpy.data.objects.new('baja',lm);S.collection.objects.link(baja)
for at in list(lm.attributes):
    if at.name in('col','arc','ang','arr','boca','cara','liso','pie'):lm.attributes.remove(at)
# más detalle en la cabeza
vg=baja.vertex_groups.new(name='d');w=np.clip(1-ss(I['D'][:,0]-np.minimum(I['D'][:,3],I['D'][:,4]),-.1*ESC,.1*ESC)*.80,0,1)
for k in range(5): 
    m=np.flatnonzero((w>=k/5)&(w<(k+1)/5+1e-3));vg.add(m.tolist(),(k+.5)/5,'REPLACE')
bpy.context.view_layer.objects.active=baja;baja.select_set(True)
md=baja.modifiers.new('d','DECIMATE');md.ratio=min(1,CARAS/(len(f)*2));md.vertex_group='d';md.vertex_group_factor=1.;md.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='d');lm=baja.data;reloj(f'malla ligera {len(lm.polygons)} caras')
nv=len(lm.vertices);lv=np.empty(nv*3,F);lm.vertices.foreach_get('co',lv);lv=lv.reshape(-1,3)
lm.calc_loop_triangles();lf=np.empty(len(lm.polygons)*3,np.int32);lm.polygons.foreach_get('vertices',lf);lf=lf.reshape(-1,3)
# ---------- costuras y UV ----------
cen=lv[lf].mean(1);J=info(cen);fn=np.empty(len(lf)*3,F);lm.polygons.foreach_get('normal',fn);fn=fn.reshape(-1,3)
et=J['dom'].copy();lado=(cen[:,1]<0)
xe=J['guia'][0][0];sc=float(A.guia['eje'].eval(np.array([A.cola[0]],F),True)[2][0]);sn=float(A.guia['eje'].eval(np.array([A.cuello[0]],F),True)[2][0])
et[(et==0)&(xe<sc)]=10;et[(et==0)&(xe>sn)]=11
sc2=sc*.42;et[(et==10)&(xe<sc2)]=12
et=np.where((et==1)|(et==2),et+np.where(lado,20,0),et)
pie=(J['dom']==1)&(J['pie']<=J['D'][:,1]+1e-6);tob_a=pie&(cen[:,2]<hu['mtp'][2]*1.02);et[pie]=np.where(tob_a,np.where(fn[:,2]<-.35,34,33),32)[pie]+np.where(lado,10,0)[pie]
et[J['boca']]=np.where(J['dom']==4,50,51)[J['boca']]
pp=J['pla'];et[pp]=100+J['placa'][pp]*4+(fn[pp,1]<0)*1+lado[pp]*2
cc=J['cre']&(J['dom']==3);et[cc]=60+(fn[cc,1]<0)
# suaviza etiquetas sueltas por mayoría de vecinos
ed={}
for i,t in enumerate(lf):
    for a_,b_ in ((0,1),(1,2),(2,0)):
        k=(min(t[a_],t[b_]),max(t[a_],t[b_]));ed.setdefault(k,[]).append(i)
pares=np.array([p for p in ed.values() if len(p)==2]);ar=[k for k,p in ed.items() if len(p)==2]
vec=np.full((len(lf),3),-1);cnt=np.zeros(len(lf),int)
for p,q_ in pares:
    if cnt[p]<3:vec[p,cnt[p]]=q_;cnt[p]+=1
    if cnt[q_]<3:vec[q_,cnt[q_]]=p;cnt[q_]+=1
for _ in range(6):
    n_=np.where(vec>=0,et[vec],-9);same=(n_==et[:,None]).sum(1);u=n_[:,0]
    maj=np.where(n_[:,0]==n_[:,1],n_[:,0],np.where(n_[:,1]==n_[:,2],n_[:,1],np.where(n_[:,0]==n_[:,2],n_[:,0],-9)))
    et=np.where((same<=1)&(maj>=0),maj,et)
ang=J['ang'].copy();ang[(J['dom']==1)|(J['dom']==2)]-=np.pi/2
ang=np.where(J['dom']==4,ang+np.pi,ang);ang=np.where(J['dom']==0,ang*np.where(lado,-1,1),ang);ang=np.where(J['dom']>=3,ang*np.where(lado,-1,1),ang)
ang=(ang+np.pi)%(2*np.pi)-np.pi
p,q_=pares.T;corte=(et[p]!=et[q_])|((np.sign(ang[p])!=np.sign(ang[q_]))&(np.abs(ang[p])>1.9)&(np.abs(ang[q_])>1.9))
ei={tuple(sorted(e.vertices)):e.index for e in lm.edges};se=np.zeros(len(lm.edges),bool)
for k,c_ in zip(ar,corte):
    if c_:se[ei[k]]=True
lm.uv_layers.new(name='uv');lm.attributes.new('seam_','BOOLEAN','EDGE')
for i in np.flatnonzero(se):lm.edges[int(i)].use_seam=True
ar3=np.linalg.norm(np.cross(lv[lf[:,1]]-lv[lf[:,0]],lv[lf[:,2]]-lv[lf[:,0]]),axis=1)/2
def lee_uv():
    u=np.empty(len(lm.loops)*2,F);lm.uv_layers[0].data.foreach_get('uv',u);return u.reshape(-1,3,2)
def areauv(uv):
    d1,d2=uv[:,1]-uv[:,0],uv[:,2]-uv[:,0];return (d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0])/2
def despliega(met):
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method=met,**(dict(iterations=30) if met=='MINIMUM_STRETCH' else {}),margin=.002)
    bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    uv=lee_uv();r=np.abs(areauv(uv))/np.maximum(ar3,1e-12);med=np.median(r);return uv,float((ar3*((r<med*.22)|(r>med*4.5))).sum()/ar3.sum())
res=[despliega(m_) for m_ in('ANGLE_BASED','MINIMUM_STRETCH')]
print('estirado',[round(r[1],3) for r in res]);uv=min(res,key=lambda r:r[1])[0].copy()
gr=np.ones(len(lf),F);gr[(et==3)|(et==4)]=A.__dict__.get('zoom_cara',1.85);gr[(et>=33)&(et<45)]=1.1;gr[(et==50)|(et==51)]=.8;gr[et==12]=.9
uv*=gr[:,None,None]
# cada etiqueta se separa para que no se toquen antes de empacar
lm.uv_layers[0].data.foreach_set('uv',uv.ravel())
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,rotate_method='ANY',scale=True,margin_method='FRACTION',margin=.0035,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
uv=lee_uv();au=np.abs(areauv(uv))
reloj(f'UV: ocupa {au.sum()*100:.0f}%, {np.sqrt(au.sum()/ar3.sum())*TEX:.0f} px/m')
# ---------- horneado ----------
S.render.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=d.type=='METAL'
S.cycles.device='GPU';S.cycles.samples=6;S.cycles.use_denoising=False
mt=bpy.data.materials.new('alta');mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();nn=nt.nodes;lk=nt.links.new
def nodo(t,**k):
    n=nn.new(t)
    for a_,b_ in k.items():setattr(n,a_,b_)
    return n
def mat(op,a_,b_=None,c_=None,cl=False):
    n=nodo('ShaderNodeMath',operation=op,use_clamp=cl)
    for i,z in enumerate((a_,b_,c_)):
        if z is None:continue
        if isinstance(z,(int,float)):n.inputs[i].default_value=z
        else:lk(z,n.inputs[i])
    return n.outputs[0]
at=lambda n_:nodo('ShaderNodeAttribute',attribute_name=n_).outputs['Fac']
def rampa(x_,a_,b_,c_=0.,d_=1.):
    n=nodo('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP')
    lk(x_,n.inputs[0]);[setattr(n.inputs[i],'default_value',z) for i,z in((1,a_),(2,b_),(3,c_),(4,d_))];return n.outputs[0]
pos=nodo('ShaderNodeNewGeometry').outputs['Position']
def ruidon(vec,sc,det=3,rough=.55):
    n=nodo('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;lk(vec,n.inputs['Vector']);return n
wn=ruidon(pos,7/ESC,2);wv=nodo('ShaderNodeVectorMath',operation='SCALE');lk(wn.outputs['Color'],wv.inputs[0]);wv.inputs['Scale'].default_value=.035*ESC
pw=nodo('ShaderNodeVectorMath',operation='ADD');lk(pos,pw.inputs[0]);lk(wv.outputs[0],pw.inputs[1]);pw=pw.outputs[0]
EM=A.__dict__.get('escama',.040)*ESC
def vor(sc,feat):
    n=nodo('ShaderNodeTexVoronoi',feature=feat);n.inputs['Scale'].default_value=sc;lk(pw,n.inputs['Vector']);return n
cara=at('cara');pief=at('pie');liso=at('liso');boca=at('boca');arrf=at('arr')
def escamas(t):
    a_=vor(1/t,'DISTANCE_TO_EDGE').outputs['Distance'];return rampa(a_,.0,.17),vor(1/t,'F1').outputs
g1,o1=escamas(EM);g2,o2=escamas(EM*.52)
gm=rampa(ruidon(pos,1.3/ESC,3).outputs[0],.42,.6)
mezcla=mat('MAXIMUM',cara,mat('MULTIPLY',gm,.75))
esc_=mat('ADD',mat('MULTIPLY',g1,mat('SUBTRACT',1,mezcla)),mat('MULTIPLY',g2,mezcla))
domo=mat('SUBTRACT',1,mat('ADD',mat('MULTIPLY',o1['Distance'],mat('SUBTRACT',1,mezcla)),mat('MULTIPLY',o2['Distance'],mezcla)))
# tubérculos grandes dispersos
big=nodo('ShaderNodeTexVoronoi',feature='F1');big.inputs['Scale'].default_value=1/(EM*5.2);lk(pos,big.inputs['Vector'])
rnd=nodo('ShaderNodeSeparateColor');lk(big.outputs['Color'],rnd.inputs[0])
tub=mat('MULTIPLY',rampa(big.outputs['Distance'],.17,.30,1,0),mat('GREATER_THAN',rnd.outputs[0],.55))
tub=mat('MULTIPLY',tub,mat('SUBTRACT',1,cara))
com=nodo('ShaderNodeCombineXYZ');lk(mat('ADD',mat('MULTIPLY',at('arc'),30/ESC),mat('MULTIPLY',ruidon(pos,4/ESC,2).outputs[0],7)),com.inputs[0]);lk(mat('MULTIPLY',at('ang'),4.2),com.inputs[1])
fr=ruidon(com.outputs[0],1,2).outputs[0];fino=mat('POWER',mat('SUBTRACT',1,mat('ABSOLUTE',mat('MULTIPLY',mat('SUBTRACT',fr,.5),4.5)),None,True),3)
com2=nodo('ShaderNodeCombineXYZ');lk(mat('MULTIPLY',at('arc'),9/ESC),com2.inputs[0]);lk(mat('ADD',mat('MULTIPLY',at('ang'),11),mat('MULTIPLY',ruidon(pos,5/ESC,2).outputs[0],6)),com2.inputs[1])
fr2=ruidon(com2.outputs[0],1,2).outputs[0];fino2=mat('POWER',mat('SUBTRACT',1,mat('ABSOLUTE',mat('MULTIPLY',mat('SUBTRACT',fr2,.5),4.5)),None,True),4)
grano=ruidon(pos,95/ESC,4,.65).outputs[0]
sup=mat('SUBTRACT',1,mat('MAXIMUM',liso,boca))
alt=mat('ADD',mat('MULTIPLY',mat('ADD',mat('MULTIPLY',esc_,.0046),mat('MULTIPLY',domo,.0030)),sup),mat('MULTIPLY',mat('MULTIPLY',tub,sup),.0075))
alt=mat('SUBTRACT',alt,mat('MULTIPLY',mat('MULTIPLY',fino,mat('ADD',arrf,.15)),mat('MULTIPLY',sup,.0095)))
alt=mat('SUBTRACT',alt,mat('MULTIPLY',mat('MULTIPLY',fino2,sup),.0028))
estr=ruidon(com2.outputs[0],.8,4,.7).outputs[0]
alt=mat('ADD',alt,mat('ADD',mat('MULTIPLY',grano,.0030),mat('MULTIPLY',mat('MULTIPLY',estr,mat('SUBTRACT',liso,boca,None,True)),.010)))
alt=mat('MULTIPLY',alt,ESC*A.__dict__.get('relieve',1.))
bp=nodo('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=1;lk(alt,bp.inputs['Height'])
# color final
cav=mat('MULTIPLY',mat('SUBTRACT',1,esc_),sup)
rn1=nodo('ShaderNodeSeparateColor');lk(o1['Color'],rn1.inputs[0])
punta=nodo('ShaderNodeNewGeometry').outputs['Pointiness'];filo=rampa(punta,.500,.560);hondo=rampa(punta,.500,.435)
br=mat('MULTIPLY',mat('SUBTRACT',1.0,mat('MULTIPLY',cav,.50)),mat('ADD',.74,mat('MULTIPLY',rn1.outputs[1],.52)))
br=mat('MULTIPLY',br,mat('SUBTRACT',1,mat('MULTIPLY',mat('MULTIPLY',fino,arrf),.42)))
br=mat('MULTIPLY',br,mat('ADD',.72,mat('MULTIPLY',grano,.56)));br=mat('ADD',br,mat('MULTIPLY',tub,.26));br=mat('MULTIPLY',br,mat('ADD',1,mat('SUBTRACT',mat('MULTIPLY',filo,.42),mat('MULTIPLY',hondo,.55))))
cl=nodo('ShaderNodeVectorMath',operation='SCALE');lk(nodo('ShaderNodeAttribute',attribute_name='col').outputs['Color'],cl.inputs[0]);lk(br,cl.inputs['Scale'])
tn_=nodo('ShaderNodeCombineColor');d_=mat('MULTIPLY',mat('SUBTRACT',rn1.outputs[0],.5),sup);lk(mat('ADD',1,mat('MULTIPLY',d_,.24)),tn_.inputs[0]);tn_.inputs[1].default_value=1;lk(mat('SUBTRACT',1,mat('MULTIPLY',d_,.30)),tn_.inputs[2])
tm_=nodo('ShaderNodeVectorMath',operation='MULTIPLY');lk(cl.outputs[0],tm_.inputs[0]);lk(tn_.outputs[0],tm_.inputs[1]);cl=tm_
rug=mat('ADD',mat('MULTIPLY',cav,.20),mat('ADD',.50,mat('MULTIPLY',grano,.26)));rug=mat('SUBTRACT',rug,mat('MULTIPLY',boca,.24))
em=nodo('ShaderNodeEmission');dif=nodo('ShaderNodeBsdfDiffuse');lk(bp.outputs[0],dif.inputs['Normal']);sal=nodo('ShaderNodeOutputMaterial')
me.materials.append(mt)
mb=bpy.data.materials.new('baja');mb.use_nodes=True;tn=mb.node_tree.nodes.new('ShaderNodeTexImage');mb.node_tree.nodes.active=tn;lm.materials.clear();lm.materials.append(mb)
lm.polygons.foreach_set('material_index',np.zeros(len(lm.polygons),np.int32))
w=bpy.data.worlds.new('w');S.world=w
bpy.ops.object.select_all(action='DESELECT');alta.select_set(True);baja.select_set(True);bpy.context.view_layer.objects.active=baja
def hornea(n,tipo,datos,mu=6,tam=TEX,**k):
    im=bpy.data.images.new(n,tam,tam,float_buffer=False,is_data=datos);im.colorspace_settings.name='Non-Color' if datos else 'sRGB';tn.image=im;S.cycles.samples=mu
    bpy.ops.object.bake(type=tipo,use_selected_to_active=True,cage_extrusion=.03*ESC,max_ray_distance=.09*ESC,margin=26,**k)
    px=np.empty(tam*tam*4,F);im.pixels.foreach_get(px);reloj('horneado '+n);return im,px.reshape(tam,tam,4)
lk(dif.outputs[0],sal.inputs[0]);inor,_=hornea('normal','NORMAL',True,8,normal_space='TANGENT')
w.light_settings.distance=.9*ESC
for l_ in list(dif.inputs['Normal'].links):nt.links.remove(l_)
_,ao=hornea('ao','AO',True,48,TEX//2)
lk(em.outputs[0],sal.inputs[0]);lk(cl.outputs[0],em.inputs[0]);icol,_=hornea('color','EMIT',False,6)
lk(rug,em.inputs[0]);_,ru=hornea('rug','EMIT',True,4,TEX//2)
lk(boca,em.inputs[0]);_,bo=hornea('mboca','EMIT',True,2,TEX//2)
# huecos que el rayo no alcanzó (fondo de la garganta)
cp=np.empty(TEX*TEX*4,F);icol.pixels.foreach_get(cp);cp=cp.reshape(TEX,TEX,4);hu_=cp[...,:3].sum(2)<.004;cp[hu_,:3]=(.36,.13,.115);icol.pixels.foreach_set(cp.ravel())
h2=ru[...,0]<.02;ru[h2]=.62;ao[h2]=.30;bo[h2]=1.
np_x=np.empty(TEX*TEX*4,F);inor.pixels.foreach_get(np_x);np_x=np_x.reshape(TEX,TEX,4);np_x[np_x[...,:3].sum(2)<.3,:3]=(.5,.5,1.);inor.pixels.foreach_set(np_x.ravel())
orm=bpy.data.images.new('orm',TEX//2,TEX//2,is_data=True);orm.colorspace_settings.name='Non-Color';o_=np.ones_like(ao);o_[...,0]=ao[...,0];o_[...,1]=ru[...,0];o_[...,2]=bo[...,0];orm.pixels.foreach_set(o_.ravel())
s_=S.render.image_settings;s_.file_format='WEBP';s_.color_mode='RGB';S.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
for im,n,qz in((icol,'color',84),(inor,'normal',70),(orm,'orm',80)):
    im.file_format='WEBP';im.filepath_raw=f'{SAL}/{ident}-{n}.webp';im.save(filepath=f'{SAL}/{ident}-{n}.webp',quality=qz) if 'quality' in im.bl_rna.functions['save'].parameters else im.save()
# ---------- esqueleto y pesos ----------
B=[];ix={}
def hueso(n,p,pos_):ix[n]=len(B);B.append([n,ix.get(p,-1),[round(float(t),4) for t in pos_]])
hueso('pelvis','',A.lomo[0]);ant='pelvis'
for i,p_ in enumerate(A.lomo[1:]):hueso(f'lomo{i+1}',ant,p_);ant=f'lomo{i+1}'
tor=ant
for i,p_ in enumerate(A.cuello[:-1]):hueso(f'cuello{i+1}',ant,p_);ant=f'cuello{i+1}'
hueso('cabeza',ant,A.cuello[-1]);hueso('mandibula','cabeza',A.mandibula.o)
ant='pelvis'
for i,p_ in enumerate(A.cola):hueso(f'cola{i+1}',ant,p_);ant=f'cola{i+1}'
for sg,L in((1,'I'),(-1,'D')):
    z=lambda k:np.asarray(hu[k])*[1,sg,1]
    hueso('muslo'+L,'pelvis',z('cadera'));hueso('tibia'+L,'muslo'+L,z('rodilla'));hueso('meta'+L,'tibia'+L,z('tobillo'));hueso('dedos'+L,'meta'+L,z('mtp'))
    if 'hombro' in hu:hueso('humero'+L,tor,z('hombro'));hueso('antebrazo'+L,'humero'+L,z('codo'));hueso('mano'+L,'antebrazo'+L,z('muneca'))
    if 'nudillo' in hu:hueso('dedosm'+L,'mano'+L,z('nudillo'))
V=info(lv);W=np.zeros((nv,len(B)),F);izq=lv[:,1]>=0
def cadena(g,s,juntas,nombres,anc=.5):
    """pesos suaves a lo largo de una guía; juntas = arco donde empieza cada hueso siguiente"""
    R=np.zeros((nv,len(nombres)),F);j=np.asarray(juntas);largo=np.diff(np.concatenate([[j[0]-(j[1]-j[0] if len(j)>1 else 1)],j,[j[-1]+(j[-1]-j[-2] if len(j)>1 else 1)]]))
    ac=np.ones(nv,F)
    for i,b_ in enumerate(j):
        h=anc*min(largo[i],largo[i+1]);t=ss(s,b_-h,b_+h);R[:,i]=ac*(1-t);ac=ac*t
    R[:,len(j)]=ac;return R
def arcos(g,pts):return [float(A.guia[g].eval(np.array([p_],F),True)[2][0]) for p_ in pts]
ne=[f'cola{i+1}' for i in range(len(A.cola))][::-1]+['pelvis']+[f'lomo{i+1}' for i in range(len(A.lomo)-1)]+[f'cuello{i+1}' for i in range(len(A.cuello)-1)]+['cabeza']
je=arcos('eje',A.cola[::-1]+A.lomo[1:]+A.cuello)
Re=cadena('eje',V['guia'][0][0],je,ne)
tau=.045*ESC;Dg=V['D'];sm=np.exp(-(Dg-Dg.min(1,keepdims=True))/tau)
zc=hu['cadera'][2];alt_=ss(lv[:,2],zc+.42*ESC,zc-.42*ESC);sm[:,0]+=sm[:,1]*(1-alt_);sm[:,1]*=alt_
if len(A.P)and 'hombro' in hu:
    zh=hu['hombro'][2];r_=A.__dict__.get('hombro_r',.22)*ESC;ah=ss(lv[:,2],zh+r_,zh-r_) if A.__dict__.get('cuad') else ss(V['guia'][2][0],arcos('brazo',[hu['hombro']])[0]-.16*ESC,arcos('brazo',[hu['hombro']])[0]+.12*ESC)
    sm[:,0]+=sm[:,2]*(1-ah);sm[:,2]*=ah
sm/=sm.sum(1,keepdims=True)
for i,n in enumerate(ne):W[:,ix[n]]+=Re[:,i]*sm[:,0]
np_=['muslo','tibia','meta','dedos'];Rp=cadena('pierna',V['guia'][1][0],arcos('pierna',[hu['rodilla'],hu['tobillo'],hu['mtp']]),np_,.38)
for i,n in enumerate(np_):
    for L,mk in(('I',izq),('D',~izq)):W[mk,ix[n+L]]+=(Rp[:,i]*sm[:,1])[mk]
if 'hombro' in hu:
    nb=['humero','antebrazo','mano']+(['dedosm'] if 'nudillo' in hu else []);Rb=cadena('brazo',V['guia'][2][0],arcos('brazo',[hu['codo'],hu['muneca']]+([hu['nudillo']] if 'nudillo' in hu else [])),nb,.38)
    for i,n in enumerate(nb):
        for L,mk in(('I',izq),('D',~izq)):W[mk,ix[n+L]]+=(Rb[:,i]*sm[:,2])[mk]
W[:,ix['cabeza']]+=sm[:,3];W[:,ix['mandibula']]+=sm[:,4]
ed_=np.array(ar);g_=np.zeros(nv);np.add.at(g_,ed_[:,0],1);np.add.at(g_,ed_[:,1],1)
for _ in range(4):
    T_=np.zeros_like(W);np.add.at(T_,ed_[:,0],W[ed_[:,1]]);np.add.at(T_,ed_[:,1],W[ed_[:,0]]);W=W*.5+.5*T_/np.maximum(g_,1)[:,None]
o4=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o4,1);w4/=w4.sum(1,keepdims=True)
# ---------- dientes, garras, lengua ----------
XV,XN,XC,XB,XF=[],[],[],[],[];nx=0
def tubo(pts,radios,col,hues,seg=10,apl=1.,lat=None):
    global nx
    pts=np.asarray(pts,float);T_=np.gradient(pts,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None]
    l0=np.array([0,1,0.]) if lat is None else lat;R_=[];Nn=[]
    for p_,t_,r_ in zip(pts,T_,radios):
        L_=np.cross(t_,l0);L_=np.cross(t_,[1,0,0]) if np.linalg.norm(L_)<.2 else L_;L_/=np.linalg.norm(L_);M_=np.cross(L_,t_)
        for k in range(seg):
            h=2*np.pi*k/seg;d_=L_*np.cos(h)+M_*np.sin(h)*apl;R_.append(p_+d_*r_);Nn.append(d_/np.linalg.norm(d_))
    m=len(pts);F_=[]
    for i in range(m-1):
        for k in range(seg):
            a_,b_=i*seg+k,i*seg+(k+1)%seg;F_+=[[a_,b_,a_+seg],[b_,b_+seg,a_+seg]]
    R_=np.array(R_);F_=np.array(F_);c_=R_.mean(0)
    e1=np.cross(R_[F_[:,1]]-R_[F_[:,0]],R_[F_[:,2]]-R_[F_[:,0]]);md=np.array(Nn)[F_[:,0]]
    if (e1*md).sum()<0:F_=F_[:,::-1]
    XV.append(R_);XN.append(np.array(Nn));XC.append(np.repeat(np.asarray(col,float),seg,0));XB.append(np.full(len(R_),ix[hues]));XF.append(F_+nx);nx+=len(R_)
marf,marb,ner=hexa('#d9c9a0'),hexa('#8a6a3c'),hexa(K.get('garra','#2a221c'))
def pluma(a0,d0,g0,l_,w_,cur,cb_,cp_,hues):
    global nx
    d0=d0/np.linalg.norm(d0);g0=g0-d0*(g0@d0);g0=g0/max(np.linalg.norm(g0),1e-6);lt=np.cross(d0,g0);m_=7;R_=[];N_=[];C_=[];F_=[]
    for i_ in range(m_):
        u=i_/(m_-1);c_=a0+d0*l_*u-g0*cur*l_*u*u;an=w_*(np.sin(np.pi*min(1,.16+u*.92))**.55 if u<1 else 0.02);co_=(cb_*(1-ss(u,.45,.95))+cp_*ss(u,.45,.95))
        for j_,(q_,h_) in enumerate(((-1,-.10),(0,.07),(1,-.10))):
            R_.append(c_+lt*an*q_+g0*w_*h_);n_=g0+lt*q_*.35;N_.append(n_/np.linalg.norm(n_));C_.append(co_*(.62 if j_==1 else 1.)*(1.+.10*(i_%2)))
    for i_ in range(m_-1):
        for j_ in (0,1):
            a_=i_*3+j_;F_+=[[a_,a_+1,a_+3],[a_+1,a_+4,a_+3]]
    R_,N_,C_,F_=np.array(R_),np.array(N_),np.clip(np.array(C_),0,1),np.array(F_);k_=len(R_)
    e_=np.cross(R_[F_[0,1]]-R_[F_[0,0]],R_[F_[0,2]]-R_[F_[0,0]])@N_[0]
    if e_<0:F_=F_[:,::-1]
    XV.append(np.concatenate([R_,R_-g0*w_*.03]));XN.append(np.concatenate([N_,-N_]));XC.append(np.concatenate([C_,C_*.8]));XB.append(np.full(k_*2,ix[hues]));XF.append(np.concatenate([F_+nx,F_[:,::-1]+nx+k_]));nx+=k_*2
for X in A.extra:
    if X['t']=='pluma':
        for sg,L in(((1,'I'),(-1,'D')) if X.get('lados',2)==2 else ((1,''),)):
            e_=np.array([1,sg,1.]);h_=X['hueso'];cs=[vivo(hexa(z_),1.,1.15) for z_ in X['col']]
            pluma(np.array(X['a'],float)*e_,np.array(X['d'],float)*e_,np.array(X.get('g',[0,0,1]),float)*e_,X['l'],X['w'],X.get('curva',.1),cs[0],cs[-1],h_ if h_ in ix else h_+L)
        continue
    if X['t']=='lengua':
        m=X['m'];P_=[m.p(p_[0],0,p_[1]) for p_ in X['pts']];
        for i_ in (0,):
            pts=catmull(np.array(P_),3);ra=catmull(np.array([[q_[2]*E,q_[3]*E] for q_ in X['pts']]),3)
            tubo(pts,ra[:,0],np.repeat([[.33,.085,.08]],len(pts),0),X['hueso'],12,.42,np.array([0,0,1.]))
        continue
    for sg,L in((1,'I'),(-1,'D')):
        a_=np.array(X['a'])*[1,sg,1];d_=np.array(X['d'],float)*[1,sg,1];d_/=np.linalg.norm(d_);n=6;t=np.linspace(0,1,n)
        g_=np.array([0,0,-1.]) if X['t']=='garra' else np.array(X.get('g',[1,0,0.]));g_=g_-d_*(g_@d_);g_/=max(np.linalg.norm(g_),1e-6)
        cu=X.get('curva',.3);pts=a_+X['l']*(t[:,None]*d_+cu*.5*(t**2)[:,None]*g_);ra=X['r']*np.array([1,.97,.86,.66,.38,.03])
        if X['t']=='diente':co_=[marb*.8,marb*1.0,marf*.8,marf*.95,marf,marf*1.02]
        elif X.get('color')=='marfil':co_=[marb*.55,marb*.8,marf*.62,marf*.72,marf*.8,marf*.7]
        else:co_=[ner*.8,ner,ner*1.1,ner*1.25,ner*1.5,ner*1.7]
        h_=X['hueso'];tubo(pts,ra,co_,h_ if h_ in ix else h_+L,X.get('seg',9),X.get('aplana',.78))
XV,XN,XC,XB,XF=[np.concatenate(z).astype(F if i<3 else np.int32) for i,z in enumerate((XV,XN,XC,XB,XF))]
# ---------- exporta ----------
ln=normales(lm);cl_=lf.ravel();uvf=uv.reshape(-1,2)
key=np.concatenate([cl_[:,None],np.round(uvf*65535).astype(np.int64)],1);un,inv=np.unique(key,axis=0,return_inverse=True);vi=un[:,0];inv=inv.ravel()
lo=np.minimum(lv.min(0),XV.min(0));sp=float((np.maximum(lv.max(0),XV.max(0))-lo).max())
Q=lambda p_:np.round((p_-lo)/sp*65535).astype(np.uint16);Qn=lambda n_:np.round(np.clip(n_,-1,1)*127).astype(np.int8)
pad4=lambda a_:np.concatenate([a_,np.zeros((len(a_),4-a_.shape[1]),a_.dtype)],1)
w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
buf=[];hd={}
def mete(n,a_):
    b=a_.tobytes();o_=sum(map(len,buf));hd[n]=[o_,a_.size,str(a_.dtype)];buf.append(b+b'\0'*(-len(b)%4))
mete('pos',pad4(Q(lv)[vi]));mete('nor',pad4(Qn(ln)[vi]));mete('uv',un[:,1:].astype(np.uint16));mete('hue',o4[vi].astype(np.uint8));mete('pes',w8[vi].astype(np.uint8));mete('idx',inv.astype(np.uint32 if len(un)>65535 else np.uint16))
mete('xpos',pad4(Q(XV)));mete('xnor',pad4(Qn(XN)));mete('xcol',pad4(np.round(np.clip(XC,0,1)**(1/2.2)*255).astype(np.uint8)));mete('xhue',pad4(XB[:,None].astype(np.uint8)));mete('xidx',XF.astype(np.uint32 if len(XV)>65535 else np.uint16).ravel())
cab_=dict(id=ident,min=lo.tolist(),esc=sp,huesos=B,buf=hd,ojo=dict(p=np.asarray(A.ojo).tolist(),r=float(A.r_ojo),mira=getattr(A,'mira',[.5,.85,.06]),iris=K.get('iris','#c98a2b'),pupila=K.get('pupila','redonda'),parpado=PARP.tolist()),abertura=A.abertura,cabeza=dict(o=H.o.tolist(),R=H.R.tolist(),e=H.e),alto=float(lv[:,2].max()),talla=ESC,cuad=bool(A.__dict__.get('cuad')),extra=getattr(A,'datos',{}))
j_=json.dumps(cab_,separators=(',',':')).encode();j_+=b' '*(-len(j_)%4)
open(f'{SAL}/{ident}.bin','wb').write(struct.pack('<I',len(j_))+j_+b''.join(buf))
reloj(f'listo: {len(un)} vértices, {len(lf)} caras, {len(XF)} de dientes y garras')
