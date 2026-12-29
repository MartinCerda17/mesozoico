"""Escultor de dinosaurios: suma volúmenes anatómicos (músculos, huesos, pliegues) en un campo
de distancias y saca una sola piel continua. Unidades en metros. +X al frente, +Y a la izquierda, +Z arriba."""
import numpy as np, openvdb, time
F=np.float32

def catmull(P,sub):
    P=np.asarray(P,float);n=len(P)
    if n==2: return P[0]+(P[1]-P[0])*np.linspace(0,1,sub+1)[:,None]
    out=[]
    for i in range(n-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,n-1)]
        t=np.linspace(0,1,sub,endpoint=False)[:,None]
        out.append(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))
    out.append(P[-1:]);return np.concatenate(out)

class Cadena:
    """Cuerpo elíptico a lo largo de una curva. Estación: x,y,z, a (arriba o frente), b (abajo o atrás), w (lateral)."""
    def __init__(s,st,k=.06,sub=5,n=2.,cap=.55,op='+',part='torso',lat=(0,1,0),tag=''):
        st=[list(r)+[k]*(7-len(r)) for r in st]
        s.st=np.asarray(st,float);S=catmull(s.st,sub);S[:,3:6]=np.maximum(S[:,3:6],.002)
        s.S=S.astype(F);s.n=n;s.cap=cap;s.op=op;s.part=part;s.tag=tag
        A,B=S[:-1,:3],S[1:,:3];T=B-A;ln=np.linalg.norm(T,axis=1);T=T/np.maximum(ln,1e-9)[:,None]
        # tangentes suavizadas para que la sección gire sin escalones
        nod=np.concatenate([T[:1],(T[:-1]+T[1:])/2,T[-1:]]);nod/=np.linalg.norm(nod,axis=1)[:,None]
        lat=np.asarray(lat,float)
        def marco(T):
            L=lat-(T@lat)[:,None]*T;L/=np.linalg.norm(L,axis=1)[:,None];return L,np.cross(T,L)
        s.T=nod.astype(F);L,U=marco(nod);s.L=L.astype(F);s.U=U.astype(F)
        s.A=A.astype(F);s.AB=(B-A).astype(F);s.l2=np.maximum(ln**2,1e-12).astype(F)
        r=S[:,3:6].max(1);m=r.max()+S[:,6].max()*1.3
        s.lo=(S[:,:3]-(r+S[:,6]*1.3)[:,None]).min(0);s.hi=(S[:,:3]+(r+S[:,6]*1.3)[:,None]).max(0)
        s.arc=np.concatenate([[0],np.cumsum(ln)]).astype(F)
    def eval(s,p,full=False):
        M=len(p);d=np.empty(M,F);K=np.empty(M,F)
        if full: arc=np.empty(M,F);ang=np.empty(M,F)
        ch=max(2000,int(4e6//len(s.A)))
        for i in range(0,M,ch):
            q=p[i:i+ch]
            v=q[:,None]-s.A[None]
            t=np.clip((v*s.AB[None]).sum(2)/s.l2,0,1)
            v-=t[...,None]*s.AB[None]
            j=(v*v).sum(2).argmin(1);r=np.arange(len(q));t=t[r,j];c=v[r,j]
            mix=lambda a:a[j]+(a[j+1]-a[j])*(t[:,None] if a.ndim>1 else t)
            T,L,U=mix(s.T),mix(s.L),mix(s.U);R=mix(s.S)
            u=(c*U).sum(1);l=(c*L).sum(1);x=(c*T).sum(1)
            x=np.where(((j==0)&(t<=0))|((j==len(s.A)-1)&(t>=1)),x,0)
            ru=np.where(u>0,R[:,3],R[:,4]);w=R[:,5]
            m=np.sqrt(u*u+l*l+x*x)+1e-7
            cp=(np.minimum(np.minimum(R[:,3],R[:,4]),w)*s.cap)+1e-4
            n=s.n
            rho=((np.abs(u)/ru)**n+(np.abs(l)/w)**n+(np.abs(x)/cp)**n)**(1/n)+1e-6
            d[i:i+ch]=np.maximum(m-m/rho,-np.minimum(ru,w)*1.0) ;K[i:i+ch]=R[:,6]
            if full: arc[i:i+ch]=mix(s.arc);ang[i:i+ch]=np.arctan2(l,u)
        return (d,K,arc,ang) if full else (d,K)

class Funcion:
    def __init__(s,f,lo,hi,k=.03,op='+',part='torso',tag=''):
        s.f=f;s.lo=np.asarray(lo,float);s.hi=np.asarray(hi,float);s.k=k;s.op=op;s.part=part;s.tag=tag
    def eval(s,p,full=False):
        d=s.f(p).astype(F);K=np.full(len(p),s.k,F)
        return (d,K,np.zeros(len(p),F),np.zeros(len(p),F)) if full else (d,K)

def elipsoide(c,r,k=.03,op='+',part='torso',rot=None,tag=''):
    c=np.asarray(c,float);r=np.asarray(r,float);R=np.eye(3) if rot is None else np.asarray(rot)
    def f(p):
        q=(p-c)@R;m=np.linalg.norm(q,axis=1)+1e-7;rho=np.linalg.norm(q/r,axis=1)+1e-6
        return np.maximum(m-m/rho,-r.min())
    m=r.max()+k*1.3;return Funcion(f,c-m,c+m,k,op,part,tag)

def smin(a,b,k):
    k=np.maximum(k,1e-5);h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*h*k*(1/6.)

def campo(prims,p,base=9.):
    d=np.full(len(p),base,F)
    for s in prims:
        m=np.flatnonzero(((p>=s.lo.astype(F))&(p<=s.hi.astype(F))).all(1))
        if not len(m): continue
        e,k=s.eval(p[m]);c=d[m]
        d[m]=smin(c,e,k) if s.op=='+' else -smin(-c,e,k)
    return d

def malla(prims,vox,ruido=None,espejo=True,verbose=True):
    asim=[s for s in prims if getattr(s,'asim',0)];prims=[s for s in prims if not getattr(s,'asim',0)]
    """Devuelve vértices y caras de la piel. Calcula fino solo cerca de la superficie."""
    t0=time.time()
    pos=[s for s in prims+asim if s.op=='+']
    lo=np.min([s.lo for s in pos],0)-vox*3;hi=np.max([s.hi for s in pos],0)+vox*3
    if espejo: lo[1]=0.
    G=4;n=np.ceil((hi-lo)/vox/G).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*vox*G for i in range(3)]
    cg=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(F)
    c=campo(prims,cg).reshape(n);r=vox*G
    # celdas gruesas que podrían tener superficie
    near=np.abs(c)<r*2.3
    N=(n-1)*G+1
    from numpy.lib.stride_tricks import sliding_window_view as sw
    cel=sw(near,(2,2,2)).any((3,4,5));sg=sw(c<0,(2,2,2));cel|=sg.any((3,4,5))&~sg.all((3,4,5))
    act=np.zeros(N,bool);act[:-1,:-1,:-1]=cel.repeat(G,0).repeat(G,1).repeat(G,2)
    a=act.copy()
    a[1:]|=act[:-1];a[:,1:]|=a[:,:-1].copy();a[:,:,1:]|=a[:,:,:-1].copy();act=a
    sgn=np.zeros(N,F);q=np.minimum(np.arange(N[0])//G,n[0]-1),np.minimum(np.arange(N[1])//G,n[1]-1),np.minimum(np.arange(N[2])//G,n[2]-1)
    fine=np.where(c[np.ix_(*q)]<0,-r,r).astype(F)
    I=np.argwhere(act).astype(np.int32)
    P=(I*vox+lo).astype(F)
    d=np.concatenate([campo(prims,P[i:i+1500000]) for i in range(0,len(P),1500000)])
    if ruido is not None: d+=ruido(P)
    fine[tuple(I.T)]=np.clip(d,-r,r)
    if espejo: fine=np.concatenate([fine[:,:0:-1],fine],1);org=np.array([lo[0],-(N[1]-1)*vox,lo[2]])
    else: org=lo
    for s in asim: # piezas que no se reflejan (placas alternadas)
        a=np.maximum(np.floor((s.lo-org)/vox).astype(int),0);b=np.minimum(np.ceil((s.hi-org)/vox).astype(int)+1,fine.shape)
        ix=np.stack(np.meshgrid(*[np.arange(a[i],b[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
        d,k=s.eval((ix*vox+org).astype(F));sl=tuple(slice(a[i],b[i]) for i in range(3));c=fine[sl]
        fine[sl]=np.clip(smin(c,d.reshape(c.shape),k.reshape(c.shape)),-r,r)
    g=openvdb.FloatGrid(r);g.copyFromArray(fine);g.gridClass=openvdb.GridClass.LEVEL_SET
    v,f=g.convertToQuads(0.)
    v=v*vox+org
    if verbose: print('malla',N,'activos',len(P),'vértices',len(v),round(time.time()-t0,1),'s',flush=True)
    return v.astype(F),f[:,::-1].astype(np.int32)

def ry(a):
    c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
class Marco:
    """Sistema local (cabeza): posición, inclinación y escala."""
    def __init__(s,o,pitch=0,esc=1): s.o=np.asarray(o,float);s.R=ry(-pitch);s.e=esc
    def p(s,x,y,z): return s.R@(np.array([x,y,z],float)*s.e)+s.o
    def st(s,rows):
        return [[*s.p(*r[:3]),*(np.asarray(r[3:6],float)*s.e),*[v*s.e for v in r[6:]]] for r in rows]
