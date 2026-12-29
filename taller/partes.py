"""Piezas anatómicas reutilizables. Todo se construye del lado izquierdo (+Y) y el campo se refleja."""
from escultor import *
class Animal:
    def __init__(s,ident,vox,**k):
        s.id=ident;s.vox=vox;s.P=[];s.guia={};s.hueso={};s.extra=[];s.__dict__.update(k)
    def c(s,st,**k):
        q=Cadena(st,**k);s.P.append(q);return q
    def e(s,*a,**k): s.P.append(elipsoide(*a,**k))
    def eje(s,rows,**k):
        """Estaciones (x, borde dorsal, borde ventral, semiancho) de cola a cuello."""
        k={'k':.1,'part':'eje','cap':.7,'sub':10,**k}
        q=s.c([[x,0,z0+(z1-z0)*.46,(z1-z0)*.54,(z1-z0)*.46,w] for x,z1,z0,w in rows],**k)
        if 'eje' not in s.guia:s.guia['eje']=q
        return q
    def musculo(s,rows,k=.12,part='eje',**kw):
        """Vientre muscular: empieza y termina en punta para que no se vea dónde nace."""
        r=[list(q) for q in rows];a,b=np.array(r[0],float),np.array(r[1],float);y,z=np.array(r[-1],float),np.array(r[-2],float)
        i=a+(a-b)*.32;i[3:6]=a[3:6]*.30;f=y+(y-z)*.32;f[3:6]=y[3:6]*.30
        return s.c([list(i)]+r+[list(f)],k=k,part=part,**kw)
    def dedos(s,base,lista,part='pie',alto=1.,k=.034,garra=(.2,.055),nombre='dedos',color='garra'):
        """lista: (ángulo, largo, radio). Almohadillas en cada falange y garra curva al final."""
        for ang,l,r in lista:
            c,sn=np.cos(ang),np.sin(ang);b=np.array(base,float);row=[]
            for u,h,w,up in ((0,1.18,1.12,1.25),(.2,1.05,.98,1.0),(.33,.9,1.13,.94),(.47,.84,.92,.82),(.62,.77,1.04,.78),(.76,.7,.86,.68),(.9,.67,.92,.64),(1.0,.68,.62,.5)):
                q=b[:2]+np.array([c,sn])*l*u;row.append([q[0],q[1],h*r*alto,r*up,min(r*.9*w,h*r*alto-.002),r*w])
            s.c(row,k=k,part=part,sub=4,n=2.2)
            q=b[:2]+np.array([c,sn])*l
            if garra:
                L,R=garra[0]*l/.6,garra[1]*r/.1
                s.extra.append(dict(t='garra',a=[q[0]-c*R*.7,q[1]-sn*R*.7,r*.86*alto],d=[c,sn,-.12],l=L,r=R,curva=.55,hueso=nombre,color=color,aplana=.8))
    def pierna(s,cadera,rodilla,tobillo,mtp,g=1.,muslo=1.,dedos=(),espolon=True,garra=(.2,.055)):
        """Pata trasera digitígrada. g: grosor general; muslo: volumen del muslo."""
        H,K,T,M=[np.array(q,float) for q in (cadera,rodilla,tobillo,mtp)];m=g*muslo
        up=.52
        if 'eje' in s.guia: # el muslo nace dentro de la cadera, sin asomarse sobre el lomo
            z_,a_,_=s.corte(H[0]);up=min(.52,(z_+a_-H[2])*.60/(H-K)[2])
        def en(A,B,t,dx=0,dy=0,dz=0): q=A+(B-A)*t;return [q[0]+dx*g,q[1]+dy*g,q[2]+dz*g]
        s.c([[*en(H,K,-up,-.08,-.13),.44*m,.42*m,.10*m],[*en(H,K,-up*.4,-.03,-.05),.62*m,.56*m,.22*m],[*en(H,K,.2,.02,.0),.60*m,.55*m,.275*m],[*en(H,K,.55,.03,.02),.45*m,.43*m,.255*m],[*en(H,K,.86,.02,.02),.30*m,.31*m,.21*g],[*en(H,K,1.02,.0,.01),.23*g,.25*g,.18*g]],k=.13*g,part='pierna',sub=8)
        s.musculo([[*en(H,K,-.12,.10,.09),.26*m,.2*m,.10*m],[*en(H,K,.35,.12,.13),.2*m,.2*m,.12*m],[*en(H,K,.8,.08,.10),.13*m,.15*m,.11*m]],k=.1*g,part='pierna')
        s.musculo([[*en(H,K,0,-.38,.03),.2*m,.18*m,.12*m],[*en(H,K,.4,-.28,.07),.2*m,.19*m,.135*m],[*en(H,K,.86,-.17,.05),.17*m,.17*m,.13*m],[*en(K,T,.14,-.16,.02),.1*m,.12*m,.10*m]],k=.09*g,part='pierna')
        s.c([[*en(K,T,-.05,.02,.0),.21*g,.23*g,.18*g],[*en(K,T,.17,.03,.01),.20*g,.33*g,.205*g],[*en(K,T,.42,.03,.02),.175*g,.31*g,.19*g],[*en(K,T,.68,.02,.01),.145*g,.21*g,.145*g],[*en(K,T,.9,0,0),.13*g,.155*g,.12*g],[*en(K,T,1.03,0,0),.135*g,.145*g,.125*g]],k=.08*g,part='pierna',sub=8)
        s.musculo([[*en(K,T,.1,.05,.06),.11*g,.12*g,.10*g],[*en(K,T,.4,.05,.12),.10*g,.13*g,.08*g],[*en(K,T,.75,.03,.08),.07*g,.08*g,.06*g]],k=.06*g,part='pierna')
        s.c([[*en(K,T,-.04,.07,.01),.13*g,.12*g,.13*g],[*en(K,T,.05,.08,.01),.10*g,.11*g,.10*g]],k=.09*g,part='pierna')
        s.c([[*en(T,M,-.06,-.01,0),.12*g,.145*g,.115*g],[*en(T,M,.25,0,0),.125*g,.125*g,.12*g],[*en(T,M,.62,0,0),.125*g,.13*g,.14*g],[*en(T,M,.92,0,0),.145*g,.15*g,.175*g],[M[0]+.05*g,M[1],M[2]-.05*g,.14*g,.14*g,.165*g]],k=.07*g,part='pie',sub=8)
        s.musculo([[*en(K,T,.86,-.09,0),.07*g,.08*g,.06*g],[*en(K,T,1.02,-.12,0),.075*g,.075*g,.062*g],[*en(T,M,.3,-.09,0),.055*g,.06*g,.05*g]],k=.06*g,part='pie')
        s.dedos([M[0]-.03*g,M[1],0],dedos,garra=garra)
        if espolon:
            q=en(T,M,.74,-.02,-.16);s.c([[*q,.045*g,.045*g,.04*g],[q[0]-.04*g,q[1]-.04*g,q[2]-.09*g,.042*g,.042*g,.038*g],[q[0]-.05*g,q[1]-.05*g,q[2]-.15*g,.03*g,.03*g,.03*g]],k=.03*g,part='pie')
            s.extra.append(dict(t='garra',a=[q[0]-.05*g,q[1]-.05*g,q[2]-.14*g],d=[.15,-.1,-1],l=.11*g,r=.03*g,curva=.4,hueso='meta',color='garra',aplana=.8))
        s.guia['pierna']=Cadena([[*(H+(H-K)*.4),1,1,1],[*H,1,1,1],[*K,1,1,1],[*T,1,1,1],[*M,1,1,1],[M[0]+max(l for _,l,_ in dedos),M[1],.02,1,1,1]],sub=1)
        s.hueso.update(cadera=H,rodilla=K,tobillo=T,mtp=M)
    def brazo(s,hombro,codo,muneca,g=1.,dedos=(),garra=(.14,.03)):
        A,B,W=[np.array(q,float) for q in (hombro,codo,muneca)]
        def en(P,Q,t,dx=0,dy=0,dz=0): q=P+(Q-P)*t;return [q[0]+dx*g,q[1]+dy*g,q[2]+dz*g]
        s.c([[*en(A,B,-.25),.17*g,.18*g,.10*g],[*en(A,B,.15),.17*g,.18*g,.125*g],[*en(A,B,.55),.125*g,.14*g,.105*g],[*en(A,B,.9),.09*g,.10*g,.08*g],[*en(A,B,1.03),.08*g,.085*g,.075*g]],k=.08*g,part='brazo')
        s.c([[*en(B,W,-.03),.078*g,.085*g,.075*g],[*en(B,W,.25),.08*g,.085*g,.072*g],[*en(B,W,.7),.056*g,.06*g,.052*g],[*en(B,W,1),.05*g,.052*g,.056*g]],k=.045*g,part='brazo')
        d=(W-B)/np.linalg.norm(W-B)
        for dy,l,caida,r in dedos:
            p=[W+np.array([d[0]*l*u-.0*u,dy*(.35+u*.8),d[2]*l*u-caida*u*u]) for u in (0,.25,.55,.85,1)]
            s.c([[*q,r*a,r*a*1.05,r*a*.92] for q,a in zip(p,(1.25,1.0,1.04,.86,.7))],k=.02*g,part='brazo',sub=4)
            v=p[-1]-p[-2];v/=np.linalg.norm(v)
            s.extra.append(dict(t='garra',a=list(p[-1]-v*r*.6),d=list(v),l=garra[0],r=garra[1],curva=.9,hueso='mano',color='garra',aplana=.62))
        s.guia['brazo']=Cadena([[*(A+(A-B)*.4),1,1,1],[*A,1,1,1],[*B,1,1,1],[*W,1,1,1],[*(W+d*max([q[1] for q in dedos]+[.1])),1,1,1]],sub=1)
        s.hueso.update(hombro=A,codo=B,muneca=W)
    def ojos(s,H,x,y,z,r,bulto=1.5,ceja=True):
        """Globo ocular real en su cuenca. Los párpados son piezas aparte para que pueda parpadear."""
        o=H.p(x,y,z);E=H.e
        s.e(o+np.array([0,r*.42,0]),(r*1.9,r*.95,r*1.5),k=.035*E,op='-',part='cabeza')
        s.e(o+np.array([-r*.05,-r*.42,0]),(r*bulto*1.12,r*1.32,r*bulto),k=.045*E,part='cabeza')
        s.e(o+np.array([0,r*.06,0]),(r*1.05,r*1.05,r*1.03),k=.008*E,op='-',part='cabeza',tag='ojo')
        s.ojo=o;s.r_ojo=r

    # ---- tronco y cabezas genéricos ----
    def corte(s,x):
        """centro z, semialto y semiancho del eje en x"""
        S=s.guia['eje'].S;i=np.argsort(S[:,0]);f=lambda j:float(np.interp(x,S[i,0],S[i,j]))
        zs,a,b=f(2),f(3),f(4);return zs+(a-b)/2,(a+b)/2,f(5)
    def rel(s,rows):
        """músculo en coordenadas relativas: x, lateral(-1..1), altura(-1..1), radio alto, radio lateral (fracciones)"""
        o=[]
        for x,l,h,ra,rw in rows:
            z,A_,w=s.corte(x);o.append([x,l*w,z+h*A_,ra*A_,ra*A_,rw*w])
        return o
    def musculatura(s,cola,cadera,pecho,cuello,g=1.,vientre=1.,cuad=False):
        """caudofemoral, epaxiales, costillar, omóplato y cuello según las proporciones del animal"""
        L=pecho-cadera
        s.musculo(s.rel([(cadera-(cadera-cola)*.52,.62,-.1,.45,.42),(cadera-(cadera-cola)*.3,.68,-.18,.56,.48),(cadera-(cadera-cola)*.12,.74,-.2,.58,.5),(cadera+.02*L,.8,-.25,.42,.42)]),k=.13*g)
        s.musculo(s.rel([(cadera-(cadera-cola)*.5,.33,.62,.36,.42),(cadera-(cadera-cola)*.2,.33,.68,.28,.4),(cadera+L*.2,.28,.76,.2,.36),(cadera+L*.7,.27,.74,.2,.36),(pecho+(cuello-pecho)*.4,.35,.6,.28,.42)]),k=.2*g)
        s.musculo(s.rel([(cadera+L*.22,.38,-.02,.9*vientre,.62),(cadera+L*.5,.42,-.05,.97*vientre,.66),(cadera+L*.8,.36,0,.92,.62)]),k=.2*g)
        s.musculo(s.rel([(pecho-L*.42,.86,.42,.14,.14),(pecho-L*.18,.92,.06,.20,.2),(pecho+L*.02,.92,-.3,.26,.26)]),k=.2*g)
        s.musculo(s.rel([(pecho+(cuello-pecho)*.1,.6,.15,.5,.42),(pecho+(cuello-pecho)*.5,.62,.12,.52,.46),(pecho+(cuello-pecho)*.92,.6,.08,.5,.45)]),k=.12*g)
        s.musculo(s.rel([(pecho+(cuello-pecho)*.15,.35,-.6,.36,.42),(pecho+(cuello-pecho)*.6,.36,-.62,.36,.42),(pecho+(cuello-pecho)*.95,.36,-.6,.34,.4)]),k=.1*g)
    def craneo(s,o,pitch,E,perfil,n=2.4,ab=.25,quijada=None,cav=None,bisagra=(.085,-.015),k=.05,pico=False):
        """perfil: (x, z alto, z bajo, semiancho) en fracciones del largo E. Deja listas la boca y la mandíbula."""
        H=s.cabeza=Marco(o,pitch=pitch,esc=E)
        s.c(H.st([[x,0,z0+(z1-z0)*.42,(z1-z0)*.58,(z1-z0)*.42,w] for x,z1,z0,w in perfil]),k=k,n=n,cap=.5,sub=7,part='cabeza')
        s.abertura=ab;J=s.mandibula=Marco(H.p(bisagra[0],0,bisagra[1]),pitch=pitch-ab,esc=E)
        s._cav=cav;s._qui=quijada;s._n=n;return H,J
    def boca(s,hueco=None,lengua=None,labios=True):
        H,J=s.cabeza,s.mandibula;E=H.e
        s.c(H.st([[x,0,z*.72,.024+abs(z)*.38,.024+abs(z)*.62,w] for x,z,w in s._cav]),k=.014*E,op='-',part='cabeza',tag='boca',n=2.6,sub=8)
        L=s._qui[-1][0]
        s.c(J.st([[x,0,z0+(z1-z0)*.55,(z1-z0)*.45,(z1-z0)*.55,w,(.055 if x<L*.14 else .018 if x<L*.33 else .005)] for x,z1,z0,w in s._qui]),n=2.4,cap=.5,sub=7,part='mandibula')
        if hueco:s.c(J.st([[x,0,z,r,r*1.35,w] for x,z,r,w in hueco]),k=.01*E,op='-',part='mandibula',tag='boca')
        if lengua:s.extra.append(dict(t='lengua',m=J,pts=lengua,hueso='mandibula'))
    def hm(s,rows,k=.035,part='cabeza',marco=None,**kw): return s.musculo((marco or s.cabeza).st(rows),k=k*s.cabeza.e,part=part,**kw)
    def dentadura(s,sup,inf,zsup,r=.012,largo=1.,curva=-.28,dirs=(-.10,-1),var=.14):
        """sup/inf: (x, y, tamaño); zsup: función de la línea de la encía"""
        H,J=s.cabeza,s.mandibula;E=H.e
        for i,(x,y,l) in enumerate(sup):
            s.extra.append(dict(t='diente',a=list(H.p(x,y,zsup(x)+.012)),d=list(H.R@np.array([dirs[0],.02,dirs[1]])),l=l*E*largo*(1+var*np.sin(i*2.3))+.012*E,r=r*E,curva=curva,hueso='cabeza'))
        for i,(x,y,l,z) in enumerate(inf):
            s.extra.append(dict(t='diente',a=list(J.p(x,y,z)),d=list(J.R@np.array([dirs[0]*.6,.04,1])),l=l*E*largo*(1+var*np.sin(i*1.9+1))+.008*E,r=r*.86*E,curva=curva*.9,hueso='mandibula'))
    def narina(s,x,y,z,r=(.034,.030,.020)):
        E=s.cabeza.e;s.e(s.cabeza.p(x,y,z),np.array(r)*E,k=.016*E,op='-',part='cabeza',tag='narina')
    def esqueleto(s,lomo,cuello,cola): s.lomo,s.cuello,s.cola=lomo,cuello,cola

    def columna(s,J4,g=1.,muslo=1.,nom='pierna',unas=(),pie=1.,color='garra'):
        """Pata de peso, casi vertical. J4: articulaciones de arriba abajo."""
        H,K,T,M=[np.array(q,float) for q in J4];m=g*muslo
        en=lambda A_,B_,t,dx=0,dy=0:[*(A_+(B_-A_)*t+np.array([dx,dy,0])*g)]
        up=.42
        if 'eje' in s.guia:
            z_,a_,_=s.corte(H[0]);up=min(.45,(z_+a_-H[2])*.62/(H-K)[2])
        f=1. if nom=='pierna' else .82
        s.c([[*en(H,K,-up,-.02,-.12),.46*m*f,.46*m*f,.12*m],[*en(H,K,-up*.3,0,-.04),.62*m*f,.60*m*f,.24*m],[*en(H,K,.25,.02,0),.56*m*f,.54*m*f,.29*m],[*en(H,K,.62,.02,.02),.40*m,.40*m,.27*m],[*en(H,K,.92),.29*g,.30*g,.245*g],[*en(H,K,1.04),.27*g,.28*g,.235*g]],k=.16*g,part=nom,sub=8)
        s.c([[*en(H,K,.94),.28*g,.28*g,.24*g],[*en(K,T,.16,0,.0),.255*g,.285*g,.235*g],[*en(K,T,.45),.225*g,.26*g,.215*g],[*en(K,T,.78),.195*g,.215*g,.195*g],[*en(K,T,1.0),.20*g,.215*g,.205*g]],k=.09*g,part=nom,sub=8)
        P=pie*g;z=M[2]
        s.c([[*en(K,T,.93),.195*g,.21*g,.2*g],[*en(T,M,.4,.0),.20*P,.215*P,.215*P],[M[0],M[1],z*1.02,.235*P,.225*P,.25*P],[M[0]+.03*P,M[1],z*.55,.27*P,.24*P,.275*P],[M[0]+.035*P,M[1],z*.12,.265*P,.235*P,.27*P]],k=.07*g,part='pie' if nom=='pierna' else nom,sub=6,cap=.16)
        s.musculo([[*en(H,K,.1,.26,.08),.18*m,.16*m,.12*m],[*en(H,K,.55,.20,.10),.16*m,.15*m,.12*m],[*en(H,K,.95,.13,.04),.11*g,.11*g,.12*g]],k=.13*g,part=nom)
        s.musculo([[*en(H,K,.05,-.26,.06),.18*m,.18*m,.13*m],[*en(H,K,.5,-.22,.08),.17*m,.17*m,.13*m],[*en(K,T,.1,-.13,.04),.12*g,.13*g,.12*g]],k=.13*g,part=nom)
        for an,t in unas:
            c,sn=np.cos(an),np.sin(an);b=[M[0]+.03*P+c*.235*P,M[1]+sn*.245*P,.062*P]
            s.c([[b[0]-c*.08*P,b[1]-sn*.08*P,.10*P,.075*P*t,.075*P*t,.078*P*t],[b[0]+c*.02*P,b[1]+sn*.02*P,.065*P,.062*P*t,.058*P*t,.072*P*t]],k=.05*P,part='pie' if nom=='pierna' else nom,sub=3)
            s.extra.append(dict(t='garra',a=[b[0]-c*.03*P,b[1]-sn*.03*P,.068*P],d=[c,sn,-.28],l=.155*P*t,r=.062*P*t,curva=.35,hueso='dedos' if nom=='pierna' else 'dedosm',color=color,aplana=.7,seg=10))
        s.guia[nom]=Cadena([[*(H+(H-K)*.4),1,1,1],[*H,1,1,1],[*K,1,1,1],[*T,1,1,1],[*M,1,1,1],[M[0]+.2*P,M[1],.02,1,1,1]],sub=1)
        s.hueso.update(dict(zip(('cadera','rodilla','tobillo','mtp') if nom=='pierna' else ('hombro','codo','muneca','nudillo'),(H,K,T,M))))
    def eje_libre(s,rows,**k):
        """Eje con radios perpendiculares a la curva: sirve para cuellos muy levantados."""
        q=s.c([[x,0,z,a,b,w] for x,z,a,b,w in rows],**{'k':.12,'part':'eje','cap':.7,'sub':10,**k});s.guia['eje']=q;return q
    def pico(s,arriba,abajo,k=.02):
        """Borde córneo de la boca"""
        s.hm(arriba,k=k,part='cresta',tag='pico');s.hm(abajo,k=k,part='mandibula',marco=s.mandibula,tag='pico')
