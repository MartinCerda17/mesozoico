"""Diez cazadores más. El esqueleto y la piel salen de estas recetas, igual que en teropodos.py.
Aquí el cuerpo se da por estaciones (x, z, arriba, abajo, ancho) con radios perpendiculares a la columna,
para que el cuello pueda hacer una S; la pata y el brazo se miden en largos de fémur y de húmero."""
from partes import *
from teropodos import fila,filab

class Cazador(Animal):
    # ---------- tronco ----------
    def tronco(s,eje,cola,pecho,nuca,g,vientre=1.,lomo=1.,paleta=1.,cuello=1.,ancho=0.):
        """cola, pecho y nuca: x donde acaba el músculo de la cola, va el hombro y empieza la cabeza. La cadera es x=0."""
        q=s.eje_libre(eje,k=.05*g);R=lambda r:s.rel(r);L=pecho
        q.lo[2]=min(q.lo[2],0);q.hi[1]=max(q.hi[1],ancho) # la distancia al tronco se conoce hasta los pies: sin esto la piel cambia de golpe en la pantorrilla
        s.musculo(R([(cola,.55,-.12,.42,.40),(cola*.62,.64,-.20,.56,.50),(cola*.30,.70,-.22,.62,.52),(cola*.04,.72,-.20,.52,.46)]),k=.16*g) # caudofemoral
        s.musculo(R([(cola*.9,.34,.58,.34,.40),(cola*.35,.36,.62,.32*lomo,.42),(L*.25,.34,.66,.28*lomo,.42),(L*.75,.33,.64,.27*lomo,.42),(L+(nuca-L)*.35,.36,.56,.30,.42)]),k=.22*g) # lomo
        s.musculo(R([(L*.25,.40,-.10,.86*vientre,.60),(L*.52,.44,-.10,.95*vientre,.64),(L*.82,.40,-.04,.90,.62)]),k=.22*g) # costillar
        s.musculo(R([(L*.62,.78,.42,.20*paleta,.20),(L*.80,.84,.18,.28*paleta,.24),(L*.97,.84,-.14,.34*paleta,.28)]),k=.26*g) # omóplato
        n=lambda t:L+(nuca-L)*t
        s.musculo(R([(n(.12),.50,.30,.48*cuello,.46),(n(.45),.54,.30,.50*cuello,.50),(n(.80),.54,.26,.50*cuello,.50),(n(1.02),.50,.20,.46*cuello,.46)]),k=.12*g) # nuca
        s.musculo(R([(n(.05),.40,-.52,.42*cuello,.44),(n(.40),.38,-.56,.40*cuello,.44),(n(.75),.36,-.54,.38*cuello,.42),(n(1.),.34,-.50,.36*cuello,.40)]),k=.10*g) # garganta
    def huesos(s,lomo,cuello,cola,n=8,nuca=None):
        """Las articulaciones caen solas sobre el centro de la columna"""
        z=lambda x:(float(x),0,float(np.interp(x,s.guia['eje'].S[:,0],s.guia['eje'].S[:,2])))
        q=[z(x) for x in cuello]
        if nuca is not None:q[-1]=tuple(nuca)
        s.esqueleto([z(x) for x in lomo],q,[z(cola[0]+(cola[1]-cola[0])*(i/(n-1))**.95) for i in range(n)])
    # ---------- pata ----------
    def pata(s,cadera,rodilla,tobillo,mtp,dedos,g=1.,muslo=1.,pant=1.,ancho=1.,garra=(.34,.60),hoz=None,espolon=.15):
        """dedos: (ángulo, largo, radio). hoz: (largo del dedo, radio, largo de garra, lado) del segundo dedo levantado."""
        H,K,T,M=[np.array(q,float) for q in (cadera,rodilla,tobillo,mtp)];U=np.linalg.norm(K-H);u=U*g;m=u*muslo;w=ancho;c=u*pant
        def en(A,B,t,f=0,l=0): # f: hacia el frente del hueso, l: hacia afuera
            d=(B-A)/np.linalg.norm(B-A);q=A+(B-A)*t+np.array([-d[2],0,d[0]])*f*u+np.array([0,l*u,0]);return list(q)
        z_,a_,_=s.corte(H[0]);I=np.array([H[0]+.03*U,H[1]*.42,min(z_+a_*.62,H[2]+.62*U)]);J=(I+H)/2+np.array([0,.02*U,0])
        s.c([[*I,.40*m,.40*m,.09*m*w],[*J,.54*m,.52*m,.19*m*w],[*en(H,K,.06),.56*m,.54*m,.250*m*w],[*en(H,K,.36,.01,.01),.46*m,.46*m,.250*m*w],[*en(H,K,.66,.01,.01),.32*m,.35*m,.205*m*w],[*en(H,K,.92,.01),.215*u,.25*u,.165*u*w],[*en(H,K,1.05),.17*u,.20*u,.145*u*w]],k=.16*u,part='pierna',sub=8)
        s.musculo([[*en(H,K,-.05,.30,.05),.20*m,.18*m,.10*m*w],[*en(H,K,.32,.24,.10),.19*m,.19*m,.12*m*w],[*en(H,K,.72,.13,.09),.14*m,.15*m,.11*m*w]],k=.11*u,part='pierna') # cuádriceps
        s.musculo([[*en(H,K,.0,-.34,.04),.20*m,.18*m,.12*m*w],[*en(H,K,.38,-.27,.08),.20*m,.19*m,.135*m*w],[*en(H,K,.80,-.19,.06),.16*m,.16*m,.12*m*w],[*en(K,T,.14,-.17,.02),.10*c,.12*c,.09*c]],k=.10*u,part='pierna') # corvas
        s.c([[*en(K,T,-.05,.01),.180*u,.20*u,.155*u],[*en(K,T,.12,.02,.01),.170*c,.30*c,.185*c],[*en(K,T,.32,.02,.01),.155*c,.315*c,.180*c],[*en(K,T,.54,.01,.01),.130*c,.215*c,.140*c],[*en(K,T,.77),.108*u,.135*u,.102*u],[*en(K,T,.94),.112*u,.120*u,.104*u],[*en(K,T,1.03),.112*u,.115*u,.106*u]],k=.09*u,part='pierna',sub=8)
        s.musculo([[*en(K,T,.10,.05,.07),.10*c,.12*c,.085*c],[*en(K,T,.36,.04,.11),.10*c,.14*c,.075*c],[*en(K,T,.68,.02,.07),.06*c,.08*c,.055*c]],k=.06*u,part='pierna')
        s.c([[*en(K,T,-.05,.07),.115*u,.105*u,.115*u],[*en(K,T,.05,.08),.090*u,.10*u,.088*u]],k=.09*u,part='pierna') # rótula
        s.musculo([[*en(K,T,.70,-.13),.05*u,.06*u,.05*u],[*en(K,T,.97,-.125),.058*u,.060*u,.058*u],[*en(T,M,.35,-.085),.045*u,.05*u,.05*u]],k=.06*u,part='pie') # tendón de Aquiles
        s.c([[*en(T,M,-.06),.108*u,.120*u,.104*u],[*en(T,M,.28),.090*u,.095*u,.094*u],[*en(T,M,.64),.088*u,.092*u,.106*u],[*en(T,M,.92),.098*u,.098*u,.128*u],[*en(T,M,1.0),.080*u,.085*u,.112*u]],k=.05*u,part='pie',sub=8)
        for an,l,r in dedos:s.dedo(M,an,l,r,garra)
        if hoz:s.hoz(M,u,*hoz)
        elif espolon:
            q=en(T,M,.62,-.06,-.10);v=np.array([-.45,-.30,-.80])*espolon*u;r=.040*u
            s.c([[*q,r*1.2,r*1.2,r],[*(q+v*.5),r,r,r*.9],[*(q+v),r*.75,r*.75,r*.7]],k=.035*u,part='pie')
            s.extra.append(dict(t='garra',a=list(q+v*.9),d=[-.10,-.2,-1],l=.095*u,r=r*.72,curva=.5,hueso='meta',color='garra',aplana=.8))
        s.guia['pierna']=Cadena([[*(H+(H-K)*.4),1,1,1],[*H,1,1,1],[*K,1,1,1],[*T,1,1,1],[*M,1,1,1],[M[0]+max(l for _,l,_ in dedos),M[1],.02*U,1,1,1]],sub=1)
        s.hueso.update(cadera=H,rodilla=K,tobillo=T,mtp=M)
    def dedo(s,M,an,l,r,garra):
        """Dedo que baja del metatarso al suelo, con una almohadilla en cada falange"""
        c,sn=np.cos(an),np.sin(an);row=[]
        for t,z,a,b,w in ((0,max(M[2]*.95,1.2*r),1.22,1.18,1.10),(.15,max(M[2]*.62,1.12*r),1.12,1.08,1.02),(.29,.98*r,1.02,.94,1.10),(.41,.92*r,.88,.74,.90),(.53,.86*r,.90,.82,1.04),(.65,.80*r,.78,.66,.84),(.77,.75*r,.78,.71,.94),(.90,.74*r,.62,.58,.74),(1.,.78*r,.50,.46,.50)):
            row.append([M[0]+c*l*t,M[1]+sn*l*t,z,a*r,min(b*r,z-.03*r),w*r])
        s.c(row,k=.38*r,part='pie',sub=5,n=2.2)
        L=garra[0]*l;R=garra[1]*r;z=.86*r
        s.extra.append(dict(t='garra',a=[M[0]+c*l*.93,M[1]+sn*l*.93,z],d=[c,sn,-.04],l=L,r=R,curva=float(min(.85,2*((z-.10*R)/L-.04))),hueso='dedos',color='garra',aplana=.72))
    def hoz(s,M,u,l,r,lg,lado=-1):
        """Segundo dedo recogido: sube, se dobla y deja la garra de hoz en el aire"""
        o=M+np.array([.02*u,lado*.105*u,.02*u]);p=[o,o+np.array([.34*l,lado*.05*l,.10*l]),o+np.array([.62*l,lado*.09*l,.34*l]),o+np.array([.80*l,lado*.10*l,.70*l]),o+np.array([.94*l,lado*.10*l,.86*l])]
        s.c([[*q,r*a,r*b,r*w] for q,a,b,w in zip(p,(1.15,1.0,1.05,1.0,.74),(1.15,1.0,1.1,1.0,.74),(1.05,.92,1.0,.95,.62))],k=.5*r,part='pie',sub=6)
        s.extra.append(dict(t='garra',a=list(p[4]-np.array([.10,0,.05])*l),d=[.80,lado*.04,.42],l=lg,r=r*.84,curva=1.75,hueso='dedos',color='garra',aplana=.52,seg=12))
    # ---------- brazo ----------
    def brazada(s,hombro,codo,muneca,dedos,g=1.,garra=(.42,.95),mano=1.,k=1.):
        """dedos: (largo, giro, lado, radio, caída). giro: ángulo respecto al antebrazo, positivo hacia arriba y adelante."""
        A,B,W=[np.array(q,float) for q in (hombro,codo,muneca)];U=np.linalg.norm(B-A);u=U*g
        def en(P,Q,t,f=0,l=0):
            d=(Q-P)/np.linalg.norm(Q-P);return list(P+(Q-P)*t+np.array([-d[2],0,d[0]])*f*u+np.array([0,l*u,0]))
        s.c([[*en(A,B,-.30,.02,-.12),.22*u,.24*u,.12*u],[*en(A,B,.02),.235*u,.25*u,.170*u],[*en(A,B,.30),.190*u,.205*u,.155*u],[*en(A,B,.62),.145*u,.160*u,.125*u],[*en(A,B,.92),.118*u,.140*u,.110*u],[*en(A,B,1.04),.100*u,.115*u,.098*u]],k=.13*u*k,part='brazo',sub=6)
        s.c([[*en(B,W,-.05),.108*u,.120*u,.100*u],[*en(B,W,.20),.122*u,.128*u,.112*u],[*en(B,W,.55),.094*u,.100*u,.088*u],[*en(B,W,.88),.072*u,.078*u,.074*u],[*en(B,W,1.03),.070*u,.075*u,.078*u]],k=.055*u,part='brazo',sub=6)
        d=(W-B)/np.linalg.norm(W-B);mx=0
        for l,gi,la,r,ca,*sin in dedos:
            c,sn=np.cos(gi),np.sin(gi);v=np.array([d[0]*c-d[2]*sn,0,d[2]*c+d[0]*sn]);n_=np.array([v[2],0,-v[0]]);n_=n_ if n_[2]<0 or abs(n_[2])<.3 else -n_
            P=lambda t:W+np.array([0,la*(.55+.45*t),0])+v*l*t+n_*ca*l*t**2.2
            s.c([[*P(t),r*a,r*a*1.04,r*a*b] for t,a,b in ((0,1.25,1.1),(.20,1.12,1.0),(.40,1.16,1.0),(.52,.94,.94),(.66,1.04,1.),(.80,.84,.92),(.92,.86,.95),(1.,.66,.8))],k=.03*u*mano+.25*r,part='brazo',sub=4)
            mx=max(mx,l)
            if sin:continue
            t_=P(1.)-P(.90);t_/=np.linalg.norm(t_);q=P(.96)
            s.extra.append(dict(t='garra',a=list(q),d=list(t_),l=l*garra[0],r=r*garra[1],curva=.95,hueso='mano',color='garra',aplana=.55))
        s.guia['brazo']=Cadena([[*(A+(A-B)*.4),1,1,1],[*A,1,1,1],[*B,1,1,1],[*W,1,1,1],[*(W+d*mx),1,1,1]],sub=1)
        s.hueso.update(hombro=A,codo=B,muneca=W)
    # ---------- cabeza ----------
    def testa(s,o,pitch,E,perfil,quij,cav,ab=.25,n=2.4,ojo=(.27,.30,.045),fosa=(.50,.10,.075),sien=1.,pomulo=1.,labio=1.,cresta=1.,nariz=(.91,.45,(.030,.022,.016)),oido=True,hueco=None,lengua=None):
        """Cabeza con músculo de mordida, pómulo, hueco delante del ojo, borde del hocico, labio y oído.
        Todo se apoya en el perfil: si el cráneo cambia, los detalles lo siguen. ojo: (x, z, radio)."""
        X=[p[0] for p in perfil];s.W=lambda x:float(np.interp(x,X,[p[3] for p in perfil]));s.Zt=lambda x:float(np.interp(x,X,[p[1] for p in perfil]));s.Zb=lambda x:float(np.interp(x,X,[p[2] for p in perfil]))
        W,T,B=s.W,s.Zt,s.Zb;al=lambda x,f:B(x)+(T(x)-B(x))*f
        H,J=s.craneo(o,pitch,E,perfil,n=n,ab=ab,quijada=quij,cav=cav)
        s.hm([[x,W(x)*.74,al(x,.50),(T(x)-B(x))*.34*q,(T(x)-B(x))*.38*q,W(x)*.42*q*sien] for x,q in ((-.06,.95),(.03,1.),(.11,.90),(.18,.62))],k=.05)
        s.hm([[x,W(x)*.78,al(x,f),r,r*1.25,W(x)*.17*pomulo] for x,f,r in ((.13,.20,.036),(.24,.17,.042),(.36,.17,.040),(.47,.17,.032))],k=.05)
        x0,x1=ojo[0]+.10,nariz[0]
        s.hm([[x,W(x)*.60,T(x)-.030-.02*W(x),.016*cresta,.030,W(x)*.24] for x in np.linspace(x0,x1-.02,5)],k=.035)
        s.hm([[x,W(x)*(.86-.10*(1-t))-.002,B(x)+.016+.012*(1-t),.030*labio*t,.026*labio*t,(W(x)*.16+.006)*t] for x,t in ((.18,.45),(.29,.70),(.40,.92),(.52,1.),(.65,1.),(.78,1.),(.90,1.),(.955,1.))],k=.034)
        fx,fl,fa=fosa;fm=al(fx,.52);s.c(H.st([[fx+fl*a,W(fx+fl*a)*1.12+.012,al(fx+fl*a,.50),fa*r,fa*r*1.10,W(fx+fl*a)*.50*d+.012] for a,r,d in ((-.80,.62,.55),(-.40,1.,.95),(.10,.88,.95),(.60,.62,.85),(1.05,.36,.65))]),k=.052*E,op='-',part='cabeza',n=2.2,sub=6,cap=.5)
        s.e(H.p(ojo[0]-.135,W(ojo[0]-.135)*1.16+.008,al(ojo[0]-.135,.66)),np.array([.040,.030,.060])*E,k=.06*E,op='-',part='cabeza')
        if oido:s.e(H.p(.035,W(.035)*1.10,al(.035,.60)),np.array([.012,.020,.020])*E,k=.016*E,op='-',part='cabeza')
        s.narina(nariz[0],W(nariz[0])*.94,al(nariz[0],nariz[1]+.12),nariz[2])
        s.ojos(H,ojo[0],W(ojo[0])*ojo[3] if len(ojo)>3 else W(ojo[0])*.82,ojo[1],ojo[2]*E)
        q=s._qui;w=lambda x:float(np.interp(x,[r[0] for r in q],[r[3] for r in q]))
        s.boca(hueco=hueco or [(.2,.035,.028,w(.2)*.58),(.4,.02,.028,w(.4)*.62),(.6,.012,.026,w(.6)*.62),(.78,.01,.022,w(.78)*.58),(.84,.015,.016,w(.84)*.34)],
               lengua=lengua or [(.14,-.036,.034,w(.2)*.16),(.3,-.026,.04,w(.3)*.20),(.45,-.02,.038,w(.45)*.21),(.58,-.018,.032,w(.58)*.20),(.68,-.014,.02,w(.68)*.15),(.73,-.011,.008,.005)])
        s.hm([[.10,W(.1)*.74,-.028,.042,.046,.016],[.19,W(.19)*.75,-.038,.036,.040,.015],[.255,W(.255)*.76,-.042,.022,.027,.011]],k=.028)
        s.hm([[.02,w(.02)*.78,-.038,.034,.040,.020],[.13,w(.13)*.84,-.044,.036,.042,.022],[.27,w(.27)*.84,-.042,.026,.034,.016]],k=.05,part='mandibula',marco=J)
        return H,J
    def ceja(s,x0,x1,z0,z1,fuera=.90,r=.020,k=.040,cae=.0):
        """Arco sobre el ojo: nace suave atrás, tapa el borde del ojo y baja hacia el hocico"""
        s.hm([[x0+(x1-x0)*t,s.W(x0+(x1-x0)*t)*(fuera+e),z0+(z1-z0)*t+cae*(t-.5)**2*-4+cae,r*a,r*1.5*a,.024*b] for t,e,a,b in ((0,-.16,.55,.7),(.25,-.05,.85,.95),(.5,0,1.,1.1),(.75,-.02,.90,1.05),(1.,-.20,.5,.8))],k=k)
    def dientes(s,ns,x0,x1,tam,ni,tami,r=.0095,curva=-.28,zi=-.010,var=.18,xi=(.36,.86),mete=.90):
        """Hilera que sigue la orilla del labio. tam: [(x, largo)]"""
        q=s._qui;w=lambda x:float(np.interp(x,[p[0] for p in q],[p[3] for p in q]))
        s.dentadura([(x,s.W(x)*mete-.004,float(np.interp(x,*zip(*tam)))) for x in np.linspace(x1,x0,ns)],[(x,w(x)*.72,float(np.interp(x,*zip(*tami)))+.008,(lambda a,b:a-(a-b)*.115)(*[float(np.interp(x,[p[0] for p in q],[p[j] for p in q])) for j in (1,2)])+zi) for x in np.linspace(xi[1],xi[0],ni)],lambda x:s.Zb(x)-.004,r=r,curva=curva,var=var)
    # ---------- plumas grandes ----------
    def colax(s,x):
        """hueso de la cola que manda en x"""
        return 'cola%d'%max(1,sum(1 for q in s.cola if q[0]>=x-1e-6))
    def ala(s,ns,ls,np_,lp,w,col,cob,abre=1.,sube=0.,dy=.10,curva=.10):
        """Secundarias en el antebrazo y primarias en la mano, traslapadas, con una hilera corta encima.
        ls y lp: largo al inicio y al final."""
        B,W_=s.hueso['codo'],s.hueso['muneca'];d=(W_-B)/np.linalg.norm(W_-B);g=[.10,1.,.22];r=.05*np.linalg.norm(W_-B)
        dirs=lambda a:[np.cos(a),dy,np.sin(a)]
        a0,a1,a2=np.pi*1.02+sube,np.pi*1.22+sube,np.pi*(1.22+.36*abre)+sube
        Pl=s.extra.append
        for capa,(kl,kw,c,off) in enumerate(((1.,1.,col,0.),(.46,1.05,cob,1.),(.24,1.05,cob[::-1] if len(cob)>2 else cob,2.))):
            for i in range(ns):
                t=(i+.5*(capa%2))/max(ns-1,1);p=B+(W_-B)*min(t,1.)+np.array([0,r*(.55+.45*off),-r*.5]);l=(ls[0]+(ls[1]-ls[0])*min(t,1.))*kl
                Pl(dict(t='pluma',a=list(p),d=dirs(a0+(a1-a0)*min(t,1.)),g=g,l=l,w=w*kw,curva=curva,hueso='antebrazo',col=list(c[:2]),lados=2))
            for i in range(np_):
                t=(i+.5*(capa%2))/max(np_-1,1);p=W_+d*lp[2]*min(t,1.)+np.array([0,r*(.55+.45*off),-r*.4]);l=(lp[0]+(lp[1]-lp[0])*min(t,1.)**1.6)*kl
                Pl(dict(t='pluma',a=list(p),d=dirs(a1+(a2-a1)*min(t,1.)),g=g,l=l,w=w*kw*.95,curva=curva,hueso='mano',col=list(c[:2]),lados=2))
    def abanico(s,x0,x1,n,l0,l1,w,col,abre=(.35,.75),final=3,z=0.):
        """Plumas a los lados de la cola y un remate en la punta"""
        S=s.guia['eje'].S;Z=lambda x,j:float(np.interp(x,S[:,0],S[:,j]))
        for i in range(n):
            t=i/(n-1);x=x0+(x1-x0)*t;a=abre[1]+(abre[0]-abre[1])*t
            s.extra.append(dict(t='pluma',a=[x,Z(x,5)*.6,Z(x,2)+Z(x,3)*.35],d=[-np.cos(a),np.sin(a),z],g=[0,.12,1],l=l0+(l1-l0)*t,w=w*(.85+.15*t),curva=.05,hueso=s.colax(x),col=list(col),lados=2))
        for i in range(final):
            s.extra.append(dict(t='pluma',a=[x1-.01*i*l1,0 if i==0 else .002,Z(x1,2)+.002*i],d=[-1,.16*i,z],g=[0,0,1],l=l1*(1.05-.06*i),w=w,curva=.04,hueso=s.colax(x1),col=list(col),lados=1 if i==0 else 2))

def papada(A,pts,k):
    """piel suelta bajo la quijada y el cuello: (x, z, radio, ancho)"""
    A.musculo([[x,0,z,r,r*1.5,w] for x,z,r,w in pts],k=k)
def escudos(A,x0,x1,n,alto,largo,ancho,k):
    """hilera de huesitos de la piel sobre el espinazo"""
    S=A.guia['eje'].S;f=lambda x,j:float(np.interp(x,S[:,0],S[:,j]));A.escudos=[]
    for i,x in enumerate(np.linspace(x0,x1,n)):
        t=.66+.30*np.sin(np.pi*(i+.5)/n)+.20*np.sin(i*2.7);T=np.array([1,0,(f(x+.05,2)+f(x+.05,3)-f(x-.05,2)-f(x-.05,3))/.1]);T/=np.linalg.norm(T);z=f(x,2)+f(x,3)*1.02
        p=np.array([x,0,z]);A.c([[*(p-T*largo*t),alto*.3*t,alto*.8,ancho*.6*t],[*(p-T*largo*.15*t+[0,0,alto*.35*t]),alto*.9*t,alto,ancho*t],[*(p+T*largo*t),alto*.25*t,alto*.8,ancho*.55*t]],k=k,part='eje',sub=4,cap=.5);A.escudos.append([x,z+alto*.6])
def pinta(q,color,m,var=.5):
    return q['lin'](q['C'],q['hexa'](color)*(1-var/2+var*q['n2'][:,None]),np.clip(m,0,1))
def cara(q):
    """coordenadas de la cabeza (x al hocico, z arriba) y máscara de cráneo y de mandíbula"""
    c=q['I']['cab'];return c[:,0],c[:,2],(q['I']['dom']==3)*1.,(q['I']['dom']==4)*1.

def acabado(A,tinte):
    """Une el color del brazo y de la quijada con el del cuerpo, sin corte, y luego pinta lo propio de la especie"""
    def f(q):
        I,ss,lin,C=q['I'],q['ss'],q['lin'],q['C'];D,dom=I['D'],I['dom'];v_=.80+.42*q['n2'][:,None]
        b=dom==2
        if b.any():C=lin(C,C[b].mean(0)*v_,ss(D[:,0]-D[:,2],-.24*q['ESC'],.01*q['ESC'])*(D[:,2]<8)*(dom==0)*.92)
        b=(dom==1)&(q['q'][:,2]>A.hueso['rodilla'][2])&(q['cose']<.35)
        if b.any():C=lin(C,C[b].mean(0)*v_,ss(D[:,0]-D[:,1],-.20*q['ESC'],.0)*(dom==0)*ss(q['cose'],.35,.0)*(q['v'][:,0]>0)*.75)
        b=dom==1;C=lin(C,q['hexa'](A.color['lomo'])*v_*1.25,b*(1-ss(q['q'][:,2],A.hueso['tobillo'][2]*.55,A.hueso['tobillo'][2]*1.5))*A.color.get('pies',.50))
        c=I['cab'];q['C']=C;g=(dom==3)&(c[:,0]<.25)&(c[:,2]>.08)&(c[:,2]<.24)
        if g.any():q['C']=lin(C,C[g].mean(0)*v_,ss(D[:,3]-D[:,4],-.05*A.cabeza.e,.0)*(dom>=3)*(1-ss(c[:,0],.10,.42))*ss(c[:,2],-.17,-.02)*.8)
        return tinte({**q,'A':A})
    return f
def melena(A,x0,x1,n,l0,l1,w,col,alza=.55,lados=((0,1),(.5,2)),dir=-1):
    """filamentos largos sobre el espinazo, del color del lomo: con la punta clara se verían como rayitas blancas desde arriba"""
    S=A.guia['eje'].S;f=lambda x,j:float(np.interp(x,S[:,0],S[:,j]))
    for la,ls in lados:
        for i in range(n):
            t=(i+.5*(la>0))/n;x=x0+(x1-x0)*t;h=.02*abs(x1-x0);T=np.array([2*h,0,f(x+h,2)-f(x-h,2)]);T/=np.linalg.norm(T);U=np.array([-T[2],0,T[0]]);c,s_=np.sqrt(1-la*la),la
            p=np.array([x,0,f(x,2)])+U*f(x,3)*c*.93+np.array([0,f(x,5)*s_*.93,0]);nr=U*c+np.array([0,s_,0]);j=.12*np.sin(i*2.4+la*5)
            d=-T+nr*(alza+j);h_=A.colax(x) if x<A.cola[0][0] else (['pelvis']+['lomo%d'%k for k in range(1,len(A.lomo))]+['cuello%d'%k for k in range(1,len(A.cuello))])[max(0,sum(1 for q in list(A.lomo)+list(A.cuello[:-1]) if q[0]<=x)-1)]
            A.extra.append(dict(t='pluma',a=list(p),d=list(d),g=[0,1,0] if la==0 else list(nr),l=(l0+(l1-l0)*t)*(1+.18*np.sin(i*1.7)),w=w,curva=-.10 if la==0 else .12,hueso=h_,col=list(col),lados=ls))
def _cazador(ident,vox,escala,eje,cuerpo,huesos,pata,brazo,cab,color,datos,tinte,**k):
    A=Cazador(ident,vox,escala=escala,**k);A.tronco(eje,*cuerpo[:4],**(cuerpo[4] if len(cuerpo)>4 else {}));A.pata(**pata);A.brazada(**brazo);A.huesos(**huesos);cab(A);A.color=color;A.datos=datos(A);A.extra_color=acabado(A,tinte);return A

# ====================================================================================================
def velociraptor():
    def cab(A):
        P=[(-.05,.235,-.02,.100),(.02,.272,-.04,.138),(.10,.290,-.040,.155),(.19,.292,-.034,.156),(.28,.278,-.028,.138),(.38,.238,-.026,.106),(.49,.190,-.028,.080),(.60,.158,-.028,.066),(.70,.143,-.024,.059),(.79,.147,-.014,.056),(.87,.150,-.004,.051),(.94,.128,.006,.040),(.995,.070,.024,.020)]
        H,J=A.testa((.512,0,.640),-.13,.226,P,ab=.24,quij=[(-.03,.03,-.085,.100),(.06,.035,-.100,.118),(.16,.03,-.100,.110),(.28,.012,-.088,.090),(.42,-.004,-.074,.068),(.56,-.012,-.064,.055),(.70,-.012,-.060,.047),(.81,-.004,-.058,.041),(.885,.004,-.050,.031),(.92,-.006,-.030,.015)],cav=[(.12,-.03,.062),(.24,-.045,.078),(.4,-.07,.070),(.6,-.09,.058),(.8,-.11,.048),(1.02,-.13,.040)],
            ojo=(.285,.182,.060,.80),fosa=(.52,.110,.044),nariz=(.885,.50,(.034,.018,.018)),cresta=.9)
        A.ceja(.12,.44,.256,.216,fuera=1.0,r=.022,cae=.012)
        A.dientes(18,.36,.975,[(.36,.024),(.55,.040),(.75,.042),(.9,.034),(.975,.024)],14,[(.36,.014),(.6,.021),(.86,.018)],r=.0080)
        A.ala(9,(.115,.165),9,(.175,.120,.085),.0155,('#3a2416','#efe2c4'),('#7a4a22','#2c1c12'))
        A.abanico(-.60,-.985,13,.055,.115,.013,('#4d3018','#7d5228'),abre=(.30,.85),z=-.12)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];q['C']=pinta(q,'#2b1f1b',c*ss(x,.36,.56)*ss(z,.045,.10)*.88)
        q['C']=pinta(q,'#24160f',c*np.exp(-((z-.175-.10*(x-.28))/.048)**2)*ss(x,-.10,.08)*(1-ss(x,.40,.52))*.85)
        return pinta(q,'#efe0bd',np.maximum(c*(1-ss(z,.0,.05)),m)*ss(x,.1,.4)*.6)
    return _cazador('velociraptor',.0019,.12,[(-1.0,.476,.004,.004,.004),(-.86,.469,.0075,.0075,.007),(-.67,.462,.0115,.0125,.010),(-.48,.457,.017,.019,.014),(-.32,.455,.024,.029,.020),(-.19,.454,.033,.044,.028),(-.09,.453,.043,.061,.038),(0,.451,.050,.073,.046),(.08,.449,.053,.080,.051),(.16,.449,.055,.084,.054),(.235,.453,.055,.082,.051),(.295,.467,.049,.069,.042),(.342,.494,.040,.050,.032),(.382,.535,.0325,.037,.0255),(.414,.582,.0285,.031,.023),(.447,.628,.0275,.029,.0225),(.492,.664,.029,.029,.024),(.525,.674,.027,.028,.024)],
      (-.34,.275,.50,.165,dict(ancho=.12)),dict(lomo=(0,.10,.20),cuello=(.285,.345,.405,.495),cola=(-.10,-.95),nuca=(.500,0,.662)),
      dict(cadera=(0,.036,.425),rodilla=(.118,.050,.297),tobillo=(-.040,.046,.137),mtp=(.012,.044,.033),g=1.0,muslo=.98,dedos=((.05,.098,.0118),(.42,.086,.0108)),hoz=(.052,.0115,.050)),
      dict(hombro=(.268,.050,.432),codo=(.196,.066,.362),muneca=(.292,.066,.330),g=.86,dedos=((.072,.42,-.010,.0056,.10),(.130,.10,.0,.0060,.16),(.104,-.20,.009,.0050,.20)),garra=(.30,.95)),cab,
      dict(base='#b07a3e',lomo='#4d3018',vientre='#d9c69c',acento='#c4482a',patron='bandas',fuerza=.6,paso=.62,cara=.25,iris='#e8b13a',motas=.2),
      lambda A:dict(puntos=dict(Garra=['dedosI',[.085,.03,.075]],Plumas=['antebrazoI',[.22,.09,.30]]),plumas=dict(largo=.030,base='#b07a3e',punta='#5a3a1e',pelonas=['metaI','metaD','dedosI','dedosD','manoI','manoD'])),tinte)

def carcharodontosaurus():
    def cab(A):
        P=[(-.06,.27,-.03,.105),(.02,.335,-.05,.145),(.11,.378,-.048,.158),(.21,.405,-.032,.152),(.31,.408,-.014,.132),(.42,.382,-.016,.108),(.54,.345,-.022,.092),(.66,.300,-.026,.083),(.78,.248,-.022,.075),(.88,.196,-.008,.065),(.95,.148,.006,.051),(.995,.088,.028,.028)]
        H,J=A.testa((3.93,0,3.74),-.10,1.62,P,ab=.26,quij=[(-.03,.03,-.115,.12),(.06,.035,-.150,.136),(.16,.03,-.158,.128),(.28,.012,-.144,.110),(.42,-.003,-.120,.092),(.56,-.008,-.108,.080),(.70,-.008,-.108,.072),(.81,-.002,-.116,.063),(.875,.002,-.108,.049),(.905,-.012,-.070,.027)],cav=[(.12,-.03,.062),(.24,-.045,.082),(.4,-.075,.078),(.6,-.10,.070),(.8,-.12,.060),(1.02,-.14,.052)],
            ojo=(.262,.268,.036,.90),fosa=(.50,.150,.092),nariz=(.895,.42,(.036,.020,.020)),cresta=1.3,pomulo=1.2)
        A.ceja(.13,.39,.330,.352,fuera=.98,r=.026,k=.035,cae=.012)
        # techo del hocico rugoso, de la nariz al ojo
        for x,y,b in zip((.35,.41,.455,.52,.565,.63,.70,.76,.82),(.54,.46,.58,.48,.58,.46,.56,.46,.50),(1.,.7,1.1,.75,1.05,.65,.95,.6,.55)):A.e(H.p(x,A.W(x)*y,A.Zt(x)-.012),np.array([.036,.022,.017*b])*1.62,k=.034*1.62,part='cabeza')
        A.dientes(16,.34,.985,[(.34,.030),(.5,.050),(.68,.060),(.86,.056),(.985,.036)],15,[(.36,.020),(.6,.034),(.86,.034)],r=.0092,curva=-.22)
        papada(A,[(4.50,3.44,.05,.12),(4.16,3.47,.13,.17),(3.74,3.46,.17,.19),(3.25,3.16,.10,.18)],.22)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I']
        q['C']=pinta(q,'#2a2422',c*np.exp(-((z-.25)/.055)**2)*ss(x,-.08,.10)*(1-ss(x,.30,.46))*.75)
        q['C']=pinta(q,'#74381a',c*ss(z-np.interp(x,[.2,.42,.66,.88],[.34,.32,.24,.14])+.07*(q['n2']-.5),0,.06)*ss(x,.18,.36)*.85)
        return pinta(q,'#d8c49a',np.maximum(c*(1-ss(z,.01,.09)),m)*ss(x,.20,.50)*.5)
    return _cazador('carcharodontosaurus',.0108,1.,[(-6.95,3.40,.012,.012,.010),(-6.3,3.47,.045,.048,.036),(-5.4,3.52,.09,.10,.07),(-4.4,3.53,.15,.18,.115),(-3.4,3.51,.225,.28,.18),(-2.4,3.47,.32,.41,.25),(-1.5,3.41,.43,.55,.33),(-.75,3.33,.55,.68,.40),(0,3.25,.67,.84,.46),(.6,3.18,.74,.97,.55),(1.2,3.10,.80,1.04,.62),(1.8,3.08,.79,.98,.60),(2.35,3.18,.68,.80,.50),(2.75,3.38,.54,.60,.39),(3.08,3.65,.45,.47,.32),(3.38,3.87,.385,.42,.295),(3.70,3.99,.345,.41,.285),(3.98,4.02,.300,.38,.275)],
      (-3.2,2.25,3.75,1.,dict(ancho=1.0)),dict(lomo=(0,.85,1.65),cuello=(2.30,2.75,3.15,3.72),cola=(-.75,-6.6),nuca=(3.80,0,4.0)),
      dict(cadera=(.02,.40,3.0),rodilla=(.66,.46,1.93),tobillo=(-.10,.42,.93),mtp=(.20,.38,.22),g=.96,muslo=1.04,ancho=1.04,dedos=((.03,.88,.108),(-.50,.70,.100),(.52,.68,.098)),garra=(.27,.62)),
      dict(hombro=(2.28,.47,2.62),codo=(2.06,.60,2.24),muneca=(2.34,.58,2.02),g=1.42,dedos=((.22,.36,-.050,.036,.10),(.30,.05,.0,.040,.16),(.22,-.24,.048,.030,.20)),garra=(.44,.95)),cab,
      dict(base='#b8935c',lomo='#3f3026',vientre='#cdb387',acento='#8a4a26',patron='tigre',fuerza=.85,paso=.95,cara=.1,iris='#e0a02c',motas=.0,garganta=.5,viveza=.85),
      lambda A:dict(puntos=dict(Dientes=['cabeza',list(A.cabeza.p(.72,.08,-.05))],Cráneo=['cabeza',list(A.cabeza.p(.50,.08,.34))])),tinte)

def ceratosaurus():
    def cab(A):
        P=[(-.06,.30,-.03,.120),(.02,.36,-.055,.165),(.11,.39,-.05,.180),(.21,.395,-.032,.174),(.31,.382,-.014,.150),(.42,.350,-.018,.122),(.54,.328,-.026,.104),(.66,.318,-.032,.096),(.78,.300,-.030,.089),(.87,.250,-.018,.079),(.945,.182,.0,.061),(.995,.110,.026,.035)]
        H,J=A.testa((2.50,0,1.925),-.07,.80,P,ab=.27,quij=[(-.03,.03,-.115,.13),(.06,.035,-.145,.150),(.16,.03,-.150,.142),(.28,.012,-.135,.122),(.42,-.003,-.118,.102),(.56,-.008,-.110,.090),(.70,-.008,-.108,.082),(.81,-.002,-.110,.071),(.875,.002,-.098,.054),(.905,-.012,-.062,.029)],cav=[(.12,-.03,.075),(.24,-.045,.098),(.4,-.075,.096),(.6,-.10,.086),(.8,-.12,.074),(1.02,-.14,.064)],
            ojo=(.268,.268,.044,.86),fosa=(.49,.125,.085),nariz=(.905,.42,(.034,.022,.020)),cresta=1.1)
        A.ceja(.12,.40,.335,.330,fuera=.92,r=.024,cae=.010)
        # cuerno de hoja sobre la nariz y dos cuernitos ante los ojos
        A.c(H.st([[.725,0,.235,.150,.150,.050],[.728,0,.300,.135,.125,.036],[.722,0,.375,.112,.098,.026],[.708,0,.450,.080,.070,.018],[.690,0,.515,.044,.042,.011],[.674,0,.552,.014,.016,.006]]),k=.035*.8,part='cresta',cap=.6,sub=8)
        A.c(H.st([[.345,.100,.335,.075,.080,.040],[.342,.110,.383,.060,.066,.027],[.336,.118,.418,.036,.044,.017],[.330,.122,.440,.012,.016,.008]]),k=.035*.8,part='cresta',cap=.6)
        A.dientes(14,.35,.985,[(.35,.036),(.5,.070),(.66,.100),(.80,.096),(.92,.070),(.985,.045)],13,[(.36,.026),(.6,.050),(.86,.048)],r=.0125,curva=-.26,var=.22)
        papada(A,[(2.78,1.78,.03,.07),(2.58,1.76,.055,.09),(2.36,1.74,.055,.09),(2.12,1.62,.04,.08)],.10)
        escudos(A,-2.55,2.30,41,.026,.040,.017,.016)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];cr=(I['kcr']*(I['dom']==3))
        q['C']=pinta(q,'#8f3a1e',np.maximum(cr*.92,c*ss(z-np.interp(x,[.2,.42,.66,.88],[.33,.29,.25,.17]),0,.06)*ss(x,.2,.4)*.7))
        e=np.array(q['A'].escudos);d=np.min(np.hypot(q['v'][:,None,0]-e[None,:,0],(q['v'][:,None,2]-e[None,:,1])*1.3),1) if len(q['v'])<2.5e6 else np.full(len(z),9.)
        q['C']=pinta(q,'#b7a57a',(I['dom']==0)*(1-ss(d,.014,.040))*(np.abs(q['v'][:,1])<.04)*.85)
        return pinta(q,'#cfc3a2',np.maximum(c*(1-ss(z,.0,.07)),m)*ss(x,.2,.5)*.5)
    return _cazador('ceratosaurus',.0064,.52,[(-3.70,1.70,.010,.012,.008),(-3.3,1.725,.046,.060,.024),(-2.7,1.735,.115,.150,.047),(-2.1,1.735,.176,.228,.076),(-1.5,1.725,.232,.302,.112),(-.95,1.710,.268,.355,.152),(-.45,1.690,.292,.388,.196),(0,1.665,.306,.42,.236),(.4,1.625,.330,.52,.290),(.8,1.585,.350,.57,.330),(1.2,1.580,.350,.54,.318),(1.52,1.640,.310,.43,.262),(1.77,1.760,.262,.32,.205),(1.98,1.905,.230,.262,.172),(2.18,2.025,.214,.236,.157),(2.40,2.085,.200,.224,.150),(2.56,2.085,.184,.206,.144)],
      (-2.1,1.46,2.42,.52,dict(ancho=.62)),dict(lomo=(0,.55,1.05),cuello=(1.48,1.78,2.04,2.40),cola=(-.42,-3.52),nuca=(2.46,0,2.075)),
      dict(cadera=(0,.215,1.50),rodilla=(.37,.26,.87),tobillo=(-.05,.235,.42),mtp=(.105,.215,.125),g=1.0,muslo=1.06,ancho=1.06,dedos=((.03,.46,.062),(-.50,.37,.056),(.52,.36,.055)),garra=(.28,.62)),
      dict(hombro=(1.44,.255,1.38),codo=(1.28,.335,1.14),muneca=(1.45,.325,1.00),g=1.12,dedos=((.105,.42,-.030,.0175,.12),(.150,.12,-.004,.0195,.18),(.130,-.14,.022,.0175,.20),(.070,-.40,.042,.0130,.10)),garra=(.42,.92)),cab,
      dict(base='#4a5046',lomo='#14181a',vientre='#cfc3a2',acento='#a8452a',patron='bandas',fuerza=.9,paso=.95,cara=.10,iris='#f0c23a',pupila='ranura',motas=.0,garganta=.6),
      lambda A:dict(puntos=dict(Cuerno=['cabeza',list(A.cabeza.p(.70,.02,.50))],Lomo=['lomo1',[.6,0,1.98]])),tinte)

def yutyrannus():
    def cab(A):
        P=[(-.06,.30,-.03,.125),(.02,.365,-.055,.172),(.11,.400,-.05,.186),(.21,.408,-.032,.178),(.31,.396,-.014,.152),(.42,.362,-.018,.124),(.54,.332,-.026,.107),(.66,.308,-.030,.098),(.78,.278,-.026,.090),(.88,.225,-.012,.078),(.95,.162,.004,.060),(.995,.095,.028,.032)]
        H,J=A.testa((2.52,0,2.33),-.08,.86,P,ab=.26,quij=[(-.03,.03,-.115,.13),(.06,.035,-.145,.152),(.16,.03,-.150,.144),(.28,.012,-.135,.124),(.42,-.003,-.118,.104),(.56,-.008,-.110,.092),(.70,-.008,-.108,.084),(.81,-.002,-.112,.073),(.875,.002,-.100,.056),(.905,-.012,-.062,.030)],cav=[(.12,-.03,.076),(.24,-.045,.100),(.4,-.075,.098),(.6,-.10,.088),(.8,-.12,.076),(1.02,-.14,.066)],
            ojo=(.262,.272,.043,.86),fosa=(.50,.120,.078),nariz=(.875,.52,(.040,.024,.020)),cresta=1.0)
        A.ceja(.10,.40,.345,.345,fuera=.95,r=.026,cae=.012)
        # cresta baja y arrugada a lo largo del hocico, con un filo ondulado a cada lado
        X=np.linspace(.36,.885,12);A.c(H.st([[x,0,A.Zt(x)-.012,.010+(.052+.012*np.sin(i*2.2))*np.sin(np.pi*min(1,(i+.6)/11.6))**.6,.05,.026-.004*np.cos(i*1.9)] for i,x in enumerate(X)]),k=.030*.86,part='cresta',sub=5,n=2.2)
        for x,b in zip(np.linspace(.40,.80,7),(1.,.8,1.1,.75,1.,.8,.7)):A.e(H.p(x,A.W(x)*.56,A.Zt(x)-.014),np.array([.034,.016,.020*b])*.86,k=.022*.86,part='cabeza')
        A.hm([[.19,.140,.385,.014,.024,.020],[.215,.138,.408,.016,.024,.018],[.235,.130,.396,.010,.020,.014]],k=.04)
        A.dientes(15,.35,.985,[(.35,.028),(.52,.052),(.70,.064),(.86,.056),(.985,.034)],14,[(.36,.020),(.6,.036),(.86,.034)],r=.0108)
        papada(A,[(2.80,2.17,.03,.08),(2.62,2.17,.06,.10),(2.38,2.14,.07,.10),(2.10,1.99,.05,.09)],.11)
        melena(A,2.44,1.45,26,.20,.24,.0055,('#24272d','#343840'),alza=.42);melena(A,-.6,-3.75,34,.15,.22,.0055,('#24272d','#343840'),alza=.32)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];cr=I['kcr']*(I['dom']==3)*ss(x,.36,.46)
        q['C']=pinta(q,'#2a2c32',c*ss(x,.20,.42)*ss(z,.06,.16)*.55)
        q['C']=pinta(q,'#d08a2a',np.maximum(cr*.95,c*ss(z-np.interp(x,[.2,.42,.66,.88],[.36,.31,.27,.19]),0,.05)*ss(x,.36,.46)*.8))
        return pinta(q,'#3f4a58',c*np.exp(-((z-.24)/.06)**2)*ss(x,-.05,.12)*(1-ss(x,.30,.42))*.7)
    return _cazador('yutyrannus',.0069,.58,[(-3.95,1.96,.010,.010,.010),(-3.45,2.00,.042,.046,.032),(-2.85,2.02,.076,.090,.057),(-2.25,2.01,.115,.145,.088),(-1.65,1.99,.165,.210,.127),(-1.05,1.96,.218,.285,.172),(-.50,1.93,.262,.350,.210),(0,1.90,.300,.420,.245),(.40,1.87,.330,.490,.295),(.80,1.845,.345,.520,.330),(1.18,1.855,.335,.480,.315),(1.50,1.93,.300,.390,.258),(1.76,2.065,.255,.305,.205),(1.99,2.235,.228,.255,.177),(2.20,2.385,.215,.232,.165),(2.42,2.475,.203,.220,.160),(2.60,2.485,.186,.204,.152)],
      (-2.0,1.44,2.42,.58,dict(ancho=.62)),dict(lomo=(0,.55,1.08),cuello=(1.46,1.76,2.04,2.42),cola=(-.45,-3.7),nuca=(2.48,0,2.47)),
      dict(cadera=(0,.24,1.76),rodilla=(.41,.29,1.07),tobillo=(-.05,.265,.52),mtp=(.12,.245,.145),g=1.0,muslo=1.0,ancho=1.02,dedos=((.03,.52,.070),(-.50,.42,.064),(.52,.41,.063)),garra=(.28,.62)),
      dict(hombro=(1.40,.27,1.64),codo=(1.17,.36,1.29),muneca=(1.48,.35,1.09),g=.98,dedos=((.22,.38,-.036,.026,.14),(.34,.08,.0,.028,.20),(.27,-.20,.032,.022,.22)),garra=(.40,1.0)),cab,
      dict(base='#6d727b',lomo='#24272d',vientre='#d9d5c8',acento='#d08a2a',patron='bandas',fuerza=.75,paso=1.15,cara=.1,iris='#e0a23a',motas=.0,garganta=.1),
      lambda A:dict(puntos=dict(Plumas=['cuello2',[1.9,.12,2.44]],Cresta=['cabeza',list(A.cabeza.p(.62,.02,.35))]),plumas=dict(largo=.13,base='#6d727b',punta='#a9acb0',pelonas=['metaI','metaD','dedosI','dedosD','manoI','manoD'])),tinte)

def megalosaurus():
    def cab(A):
        P=[(-.06,.30,-.03,.125),(.02,.37,-.055,.172),(.11,.408,-.05,.188),(.21,.415,-.032,.182),(.31,.405,-.014,.158),(.42,.378,-.018,.130),(.54,.352,-.026,.114),(.66,.328,-.030,.105),(.78,.296,-.026,.096),(.88,.244,-.012,.083),(.95,.180,.004,.064),(.995,.108,.028,.035)]
        H,J=A.testa((2.10,0,1.985),-.09,.82,P,ab=.26,quij=[(-.03,.03,-.115,.13),(.06,.035,-.150,.154),(.16,.03,-.158,.147),(.28,.012,-.146,.128),(.42,-.003,-.130,.110),(.56,-.008,-.124,.099),(.70,-.008,-.124,.091),(.81,-.002,-.126,.079),(.875,.002,-.112,.060),(.905,-.012,-.072,.032)],cav=[(.12,-.03,.078),(.24,-.045,.102),(.4,-.075,.102),(.6,-.10,.093),(.8,-.12,.080),(1.02,-.14,.070)],
            ojo=(.262,.285,.042,.87),fosa=(.50,.125,.086),nariz=(.905,.42,(.036,.022,.020)),cresta=1.35,pomulo=1.15)
        A.ceja(.11,.42,.358,.352,fuera=.98,r=.030,cae=.010)
        A.dientes(14,.35,.985,[(.35,.032),(.52,.062),(.68,.080),(.84,.070),(.985,.042)],12,[(.36,.026),(.6,.048),(.86,.044)],r=.0132,curva=-.30,var=.22)
        papada(A,[(2.38,1.82,.03,.08),(2.18,1.815,.06,.10),(1.95,1.78,.065,.10),(1.70,1.64,.045,.09)],.11)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I']
        V=q['v'];u=V[:,0]/.27+2.2*(q['n1']-.5)+.5*(q['n2']-.5);w=V[:,2]/.25+2.0*(q['n2']-.5);f=np.cos(2*np.pi*u)+np.cos(2*np.pi*(.5*u+.866*w))+np.cos(2*np.pi*(.5*u-.866*w));o=(I['dom']<=1)*ss(np.where(I['dom']==1,V[:,2]-.95,q['cose']+.12),-.02,.22)
        q['C']=pinta(q,'#262c1a',o*(1-ss(f+1.1*(q['n2']-.5),-.6,.5))*.55);q['C']=pinta(q,'#b3a565',o*ss(f+1.8*(q['n3']-.5),1.0,2.0)*.60)
        q['C']=pinta(q,'#1e2417',c*np.exp(-((z-.26+.25*(x-.27)**2)/.055)**2)*ss(x,-.10,.08)*(1-ss(x,.52,.70))*.65)
        q['C']=pinta(q,'#c08a2c',c*np.exp(-((z-.155)/.040)**2)*ss(x,.0,.14)*(1-ss(x,.55,.80))*.55)
        return pinta(q,'#b9a86c',np.maximum(c*(1-ss(z,.0,.07)),m)*ss(x,.2,.5)*.45)
    return _cazador('megalosaurus',.0060,.50,[(-3.02,1.70,.011,.011,.010),(-2.62,1.735,.046,.052,.034),(-2.14,1.765,.092,.112,.065),(-1.64,1.775,.143,.182,.102),(-1.14,1.765,.196,.258,.146),(-.68,1.745,.240,.328,.186),(-.28,1.720,.274,.386,.220),(0,1.700,.292,.42,.248),(.32,1.668,.322,.485,.300),(.64,1.640,.342,.515,.334),(.96,1.640,.342,.490,.328),(1.24,1.695,.312,.415,.280),(1.46,1.805,.274,.330,.232),(1.65,1.925,.240,.284,.204),(1.82,2.040,.222,.258,.188),(2.01,2.112,.200,.240,.178),(2.17,2.128,.176,.218,.166)],
      (-1.6,1.18,2.02,.50,dict(ancho=.60,paleta=1.15)),dict(lomo=(0,.45,.88),cuello=(1.20,1.47,1.70,2.02),cola=(-.36,-2.86),nuca=(2.06,0,2.115)),
      dict(cadera=(0,.215,1.54),rodilla=(.39,.265,.86),tobillo=(-.05,.24,.41),mtp=(.105,.22,.125),g=1.0,muslo=1.08,pant=1.05,ancho=1.08,dedos=((.03,.46,.066),(-.50,.37,.060),(.52,.36,.059)),garra=(.28,.62)),
      dict(hombro=(1.18,.265,1.42),codo=(1.00,.355,1.14),muneca=(1.21,.345,.98),g=1.38,dedos=((.17,.42,-.044,.030,.12),(.21,.08,-.002,.030,.18),(.15,-.22,.036,.023,.20)),garra=(.46,.98)),cab,
      dict(base='#5d6340',lomo='#23291a',vientre='#b5a878',acento='#b9822e',patron='liso',fuerza=.2,cara=.1,iris='#e2b23a',motas=.0,garganta=.6,viveza=.75),
      lambda A:dict(puntos=dict(Quijada=['mandibula',list(A.mandibula.p(.55,.09,-.06))],Brazos=['antebrazoI',[1.12,.38,1.06]])),tinte)

def gorgosaurus():
    def cab(A):
        P=[(-.06,.33,-.035,.150),(.02,.39,-.062,.206),(.11,.415,-.055,.226),(.21,.415,-.032,.216),(.31,.392,-.014,.176),(.42,.352,-.020,.134),(.54,.322,-.028,.113),(.66,.298,-.032,.104),(.78,.268,-.028,.097),(.88,.228,-.012,.086),(.95,.175,.004,.068),(.995,.108,.028,.038)]
        H,J=A.testa((2.75,0,3.015),-.08,1.05,P,ab=.26,quij=[(-.03,.03,-.125,.155),(.06,.035,-.155,.178),(.16,.03,-.162,.170),(.28,.012,-.150,.144),(.42,-.004,-.134,.114),(.56,-.010,-.126,.099),(.70,-.010,-.124,.091),(.81,-.003,-.126,.080),(.875,.002,-.112,.060),(.905,-.012,-.070,.031)],cav=[(.12,-.03,.088),(.24,-.045,.116),(.4,-.075,.110),(.6,-.10,.094),(.8,-.12,.080),(1.02,-.14,.070)],
            ojo=(.275,.292,.042,.86),fosa=(.505,.120,.074),nariz=(.905,.45,(.034,.024,.020)),cresta=1.2,pomulo=1.25)
        A.ceja(.12,.40,.372,.352,fuera=.92,r=.028,cae=.012)
        A.c(H.st([[.360,.106,.330,.066,.080,.046],[.368,.112,.372,.054,.064,.034],[.378,.116,.402,.034,.042,.022],[.388,.118,.424,.013,.017,.010]]),k=.040*1.05,part='cresta',cap=.6)
        for x,b in zip(np.linspace(.46,.84,8),(.8,1.1,.8,1.05,.8,1.,.75,.6)):A.e(H.p(x,.022*np.cos(x*40),A.Zt(x)-.006),np.array([.034,.042,.017*b])*1.05,k=.026*1.05,part='cabeza')
        A.dientes(15,.36,.985,[(.36,.028),(.52,.050),(.68,.066),(.82,.060),(.93,.040),(.985,.030)],14,[(.36,.022),(.6,.042),(.86,.034)],r=.0120,curva=-.26)
        papada(A,[(3.10,2.79,.04,.12),(2.86,2.83,.10,.185),(2.58,2.80,.12,.185),(2.24,2.58,.07,.14)],.17)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];cr=(I['kcr']*(I['dom']==3))
        q['C']=pinta(q,'#141b22',c*np.exp(-((z-.275)/.055)**2)*ss(x,-.10,.08)*(1-ss(x,.42,.58))*.7)
        q['C']=pinta(q,'#a5642f',np.maximum(cr*.80,c*ss(z-np.interp(x,[.2,.42,.66,.88],[.36,.31,.255,.185]),0,.05)*ss(x,.28,.42)*.75))
        return pinta(q,'#b7b4a4',np.maximum(c*(1-ss(z,.0,.08)),m)*ss(x,.2,.5)*.45)
    return _cazador('gorgosaurus',.0078,.70,[(-4.42,2.47,.012,.012,.011),(-3.92,2.545,.052,.058,.038),(-3.28,2.610,.100,.118,.073),(-2.60,2.640,.156,.192,.116),(-1.90,2.632,.222,.282,.172),(-1.20,2.600,.286,.375,.226),(-.55,2.560,.338,.455,.270),(0,2.520,.372,.525,.304),(.45,2.480,.398,.590,.360),(.90,2.445,.412,.615,.404),(1.32,2.450,.402,.570,.390),(1.66,2.545,.362,.465,.330),(1.93,2.710,.318,.380,.270),(2.15,2.910,.290,.330,.236),(2.36,3.085,.275,.305,.222),(2.60,3.190,.260,.285,.215),(2.80,3.205,.240,.262,.205)],
      (-2.3,1.60,2.62,.70,dict(ancho=.78)),dict(lomo=(0,.62,1.22),cuello=(1.62,1.94,2.22,2.62),cola=(-.52,-4.2),nuca=(2.69,0,3.19)),
      dict(cadera=(0,.285,2.28),rodilla=(.52,.345,1.42),tobillo=(-.12,.315,.73),mtp=(.13,.285,.17),g=.94,muslo=1.06,pant=1.08,ancho=1.02,dedos=((.03,.68,.080),(-.48,.55,.073),(.50,.53,.072)),garra=(.26,.62)),
      dict(hombro=(1.60,.335,2.13),codo=(1.48,.415,1.88),muneca=(1.63,.405,1.74),g=1.10,dedos=((.115,.26,-.022,.0215,.10),(.150,-.06,.022,.0235,.16)),garra=(.44,.95)),cab,
      dict(base='#667681',lomo='#1c2730',vientre='#b9b6a6',acento='#a5642f',patron='tigre',fuerza=.85,paso=.55,cara=.1,iris='#e8a63a',motas=.0,garganta=.9),
      lambda A:dict(puntos=dict(Cuernito=['cabeza',list(A.cabeza.p(.385,.12,.45))],Patas=['tibiaI',[.22,.36,1.05]])),tinte)

def deinonychus():
    def cab(A):
        P=[(-.05,.265,-.02,.112),(.02,.315,-.045,.155),(.10,.340,-.042,.172),(.19,.342,-.034,.170),(.28,.330,-.022,.148),(.38,.300,-.022,.116),(.49,.264,-.028,.092),(.60,.232,-.030,.077),(.70,.206,-.024,.069),(.79,.190,-.014,.063),(.87,.172,-.004,.056),(.94,.136,.006,.044),(.995,.074,.024,.022)]
        H,J=A.testa((.945,0,1.125),-.13,.43,P,ab=.25,quij=[(-.03,.03,-.095,.112),(.06,.035,-.115,.132),(.16,.03,-.115,.124),(.28,.012,-.104,.102),(.42,-.004,-.088,.079),(.56,-.012,-.078,.065),(.70,-.012,-.074,.056),(.81,-.004,-.072,.049),(.885,.004,-.060,.036),(.92,-.006,-.036,.018)],cav=[(.12,-.03,.070),(.24,-.045,.088),(.4,-.07,.082),(.6,-.09,.068),(.8,-.11,.056),(1.02,-.13,.048)],
            ojo=(.285,.222,.054,.82),fosa=(.52,.115,.058),nariz=(.895,.50,(.034,.020,.018)),cresta=1.1)
        A.ceja(.11,.44,.300,.262,fuera=1.0,r=.024,cae=.014)
        A.dientes(17,.36,.975,[(.36,.026),(.55,.046),(.75,.048),(.9,.038),(.975,.028)],15,[(.36,.018),(.6,.030),(.86,.026)],r=.0090)
        A.ala(10,(.21,.31),10,(.33,.235,.165),.028,('#14161c','#e9e6dc'),('#232833','#0d0f14'))
        A.abanico(-1.20,-1.90,13,.09,.20,.023,('#0c0e13','#2c313c'),abre=(.30,.80),z=-.12)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];sx=q['v'][:,0]
        q['C']=pinta(q,'#8f4426',np.maximum(c*(1-ss(x,.36,.50))*ss(z,.02,.12),(I['dom']==0)*ss(sx,.66,.86)*ss(q['cose'],-.3,.3))*.85)
        q['C']=pinta(q,'#1b1a1f',c*ss(x,.38,.55)*.80)
        return pinta(q,'#0f1014',c*np.exp(-((z-.215-.10*(x-.28))/.045)**2)*ss(x,-.10,.08)*(1-ss(x,.44,.56))*.8)
    return _cazador('deinonychus',.0034,.23,[(-1.93,.862,.007,.007,.007),(-1.64,.852,.0145,.0145,.0135),(-1.28,.841,.023,.025,.020),(-.92,.832,.033,.037,.028),(-.62,.824,.047,.058,.040),(-.37,.818,.064,.088,.056),(-.17,.813,.082,.120,.075),(0,.808,.096,.144,.091),(.15,.802,.104,.161,.103),(.30,.802,.108,.168,.110),(.44,.810,.107,.160,.103),(.55,.838,.096,.134,.086),(.635,.888,.080,.100,.067),(.705,.957,.067,.077,.055),(.765,1.040,.059,.066,.0495),(.83,1.120,.056,.060,.0475),(.915,1.173,.057,.059,.049),(.975,1.188,.053,.056,.048)],
      (-.64,.52,.93,.31,dict(ancho=.24)),dict(lomo=(0,.19,.38),cuello=(.535,.645,.755,.92),cola=(-.19,-1.84),nuca=(.93,0,1.172)),
      dict(cadera=(0,.072,.762),rodilla=(.218,.098,.518),tobillo=(-.045,.090,.240),mtp=(.030,.086,.064),g=1.04,muslo=1.02,dedos=((.05,.185,.0225),(.42,.165,.0205)),hoz=(.100,.0225,.112)),
      dict(hombro=(.505,.096,.768),codo=(.365,.128,.632),muneca=(.550,.128,.570),g=.88,dedos=((.135,.42,-.019,.0108,.10),(.250,.10,.0,.0116,.16),(.200,-.20,.017,.0096,.20)),garra=(.30,.95)),cab,
      dict(base='#2c313c',lomo='#0c0e13',vientre='#77746f',acento='#b85a2c',patron='liso',fuerza=.3,cara=.1,iris='#f0902e',motas=.0,garganta=.6),
      lambda A:dict(puntos=dict(Garra=['dedosI',[.15,.06,.14]],Cola=['cola3',[-.6,0,.86]]),plumas=dict(largo=.055,base='#2c313c',punta='#10131a',pelonas=['metaI','metaD','dedosI','dedosD','manoI','manoD'])),tinte)

def liliensternus():
    def cab(A):
        P=[(-.06,.235,-.03,.090),(.02,.280,-.048,.126),(.11,.305,-.042,.141),(.21,.310,-.028,.138),(.31,.296,-.012,.118),(.42,.260,-.014,.093),(.54,.230,-.016,.078),(.66,.205,-.010,.068),(.75,.188,.003,.061),(.81,.176,.015,.056),(.87,.164,.003,.056),(.94,.130,.004,.047),(.99,.076,.024,.024)]
        H,J=A.testa((1.735,0,1.430),-.10,.45,P,ab=.25,quij=[(-.03,.03,-.092,.10),(.06,.035,-.108,.115),(.16,.03,-.108,.109),(.28,.012,-.096,.092),(.42,-.003,-.082,.074),(.56,-.008,-.075,.063),(.70,-.008,-.072,.056),(.81,-.002,-.074,.049),(.875,.002,-.064,.037),(.905,-.012,-.042,.018)],cav=[(.12,-.03,.058),(.24,-.045,.074),(.4,-.075,.072),(.6,-.10,.064),(.8,-.12,.054),(1.02,-.14,.046)],
            ojo=(.262,.205,.050,.84),fosa=(.49,.115,.050),nariz=(.905,.48,(.030,.018,.015)),cresta=.6)
        A.ceja(.12,.38,.268,.262,fuera=.95,r=.018,cae=.010)
        # dos crestas bajas, una a cada lado del hocico, del ojo casi a la nariz
        X=np.linspace(.27,.83,10);A.c(H.st([[x,A.W(x)*.55+.004,A.Zt(x)-.020,.016+.070*np.sin(np.pi*min(1,(i+.5)/10.2)**.75)**.8,.04,.021] for i,x in enumerate(X)]),k=.030*.45,part='cresta',sub=14)
        A.dientes(18,.34,.98,[(.34,.024),(.52,.044),(.70,.046),(.80,.026),(.90,.046),(.98,.032)],15,[(.36,.018),(.6,.030),(.86,.030)],r=.0084)
        papada(A,[(1.86,1.360,.010,.035),(1.78,1.372,.020,.042),(1.69,1.392,.020,.042),(1.60,1.390,.014,.036)],.05)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];cr=(I['kcr']*(I['dom']==3))
        q['C']=pinta(q,'#241310',c*np.exp(-((z-.20-.05*(x-.26))/.042)**2)*ss(x,-.12,.05)*(1-ss(x,.62,.84))*.75)
        q['C']=pinta(q,'#e2ae3a',np.maximum(cr*.95,c*ss(z-np.interp(x,[.2,.42,.66,.88],[.28,.235,.18,.14]),0,.04)*ss(x,.22,.34)*.6))
        q['C']=pinta(q,'#1d2f36',cr*ss(np.sin(x*44),.2,.7)*.55)
        return pinta(q,'#cbb58a',np.maximum(c*(1-ss(z,.0,.06)),m)*ss(x,.1,.4)*.5)
    return _cazador('liliensternus',.0046,.31,[(-2.68,1.050,.006,.006,.006),(-2.32,1.066,.0185,.0195,.015),(-1.88,1.070,.034,.039,.026),(-1.44,1.065,.052,.063,.040),(-1.00,1.055,.074,.095,.058),(-.60,1.045,.095,.130,.077),(-.25,1.034,.112,.164,.097),(0,1.024,.122,.188,.112),(.25,1.012,.129,.212,.127),(.50,1.000,.131,.221,.135),(.74,1.002,.125,.200,.127),(.93,1.030,.108,.160,.106),(1.08,1.082,.090,.118,.082),(1.21,1.162,.075,.088,.064),(1.33,1.265,.065,.072,.055),(1.44,1.370,.060,.064,.051),(1.56,1.450,.057,.060,.050),(1.68,1.486,.056,.058,.051),(1.77,1.492,.051,.054,.049)],
      (-1.25,.89,1.70,.31,dict(ancho=.30)),dict(lomo=(0,.35,.68),cuello=(.92,1.16,1.40,1.68),cola=(-.27,-2.55),nuca=(1.705,0,1.485)),
      dict(cadera=(0,.108,.950),rodilla=(.238,.134,.582),tobillo=(-.045,.124,.290),mtp=(.035,.114,.078),g=.95,muslo=1.0,dedos=((.03,.265,.0325),(-.46,.21,.0295),(.48,.205,.029)),garra=(.28,.62)),
      dict(hombro=(.895,.122,.895),codo=(.765,.165,.735),muneca=(.910,.160,.620),g=.92,dedos=((.085,.42,-.022,.0110,.12),(.125,.12,-.004,.0122,.18),(.105,-.12,.014,.0104,.20),(.045,-.36,.026,.0072,.10,1)),garra=(.36,.95)),cab,
      dict(base='#96583f',lomo='#371f1a',vientre='#c4ab84',acento='#d6a03c',patron='bandas',fuerza=.8,paso=.62,cara=.1,iris='#e9c44a',pupila='ranura',motas=.0,garganta=.5,viveza=.55),
      lambda A:dict(puntos=dict(Crestas=['cabeza',list(A.cabeza.p(.55,.05,.30))],Cuello=['cuello2',[1.25,0,1.27]])),tinte)

def sinosauropteryx():
    def cab(A):
        P=[(-.05,.245,-.02,.110),(.02,.290,-.042,.148),(.10,.312,-.040,.164),(.19,.315,-.032,.164),(.28,.302,-.024,.144),(.38,.264,-.022,.112),(.49,.220,-.022,.087),(.60,.186,-.018,.072),(.70,.162,-.012,.062),(.79,.146,-.004,.055),(.87,.130,.002,.048),(.94,.104,.010,.038),(.995,.060,.024,.019)]
        H,J=A.testa((.254,0,.2465),-.10,.108,P,ab=.24,quij=[(-.03,.03,-.085,.106),(.06,.035,-.098,.124),(.16,.03,-.098,.117),(.28,.012,-.086,.096),(.42,-.004,-.072,.073),(.56,-.012,-.062,.059),(.70,-.012,-.058,.050),(.81,-.004,-.056,.043),(.885,.004,-.046,.032),(.92,-.006,-.028,.016)],cav=[(.12,-.03,.066),(.24,-.045,.082),(.4,-.07,.075),(.6,-.09,.061),(.8,-.11,.050),(1.02,-.13,.042)],
            ojo=(.292,.198,.074,.80),fosa=(.54,.090,.044),nariz=(.885,.50,(.030,.018,.015)),cresta=.6)
        A.ceja(.14,.44,.276,.244,fuera=.95,r=.018,cae=.012)
        A.dientes(16,.38,.975,[(.38,.018),(.55,.030),(.75,.032),(.9,.026),(.975,.020)],13,[(.36,.012),(.6,.018),(.86,.016)],r=.0078)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];X=q['v'][:,0];t=(I['dom']==0)*(1-ss(X,-.115,-.075))
        an=np.sin(2*np.pi*(X+.012*(q['n2']-.5))/.060);cl=ss(an,-.22,.22)
        q['C']=pinta(q,'#eadcc0',t*cl*.95,.25);q['C']=pinta(q,'#6a3216',t*(1-cl)*.90,.3)
        # antifaz oscuro sobre los ojos, con mejilla clara debajo
        q['C']=pinta(q,'#eadcc0',np.maximum(c*(1-ss(z,.09,.15)),m)*.85,.25)
        return pinta(q,'#331509',c*np.exp(-((z-.192+.17*np.maximum(x-.29,0)-.05*np.minimum(x-.29,0))/.046)**2)*ss(x,.04,.16)*(1-ss(x,.62,.80))*.95,.3)
    return _cazador('sinosauropteryx',.00115,.075,[(-.715,.224,.0020,.0020,.0020),(-.60,.221,.0042,.0042,.0040),(-.47,.217,.0064,.0068,.0057),(-.37,.213,.0087,.0097,.0077),(-.27,.209,.0116,.0137,.0103),(-.18,.206,.0150,.0190,.0137),(-.10,.203,.0184,.0256,.0176),(-.04,.201,.0207,.0305,.0209),(0,.200,.0220,.0334,.0230),(.045,.1985,.0231,.0364,.0256),(.09,.198,.0234,.0370,.0266),(.13,.2005,.0224,.0340,.0245),(.160,.207,.0196,.0274,.0203),(.183,.218,.0168,.0212,.0163),(.203,.233,.0147,.0170,.0139),(.222,.2485,.0136,.0150,.0130),(.245,.2585,.0133,.0143,.0129),(.262,.2605,.0126,.0134,.0125)],
      (-.20,.150,.248,.075,dict(ancho=.05)),dict(lomo=(0,.058,.112),cuello=(.153,.186,.212,.246),cola=(-.05,-.685),nuca=(.248,0,.259)),
      dict(cadera=(0,.0180,.1810),rodilla=(.0525,.0245,.1175),tobillo=(-.0160,.0220,.0605),mtp=(.0110,.0205,.0120),g=1.0,muslo=.98,dedos=((.03,.0480,.0052),(-.42,.0390,.0046),(.44,.0385,.0046)),garra=(.24,.60)),
      dict(hombro=(.150,.0225,.1840),codo=(.1310,.0295,.1610),muneca=(.1515,.0290,.1500),g=1.0,dedos=((.0310,.34,-.0040,.0036,.10),(.0370,.02,.0,.0032,.16),(.0210,-.26,.0040,.0025,.16)),garra=(.42,1.0)),cab,
      dict(base='#8b4c2a',lomo='#5e2c16',vientre='#ddc9a4',acento='#331509',patron='liso',fuerza=.0,cara=.0,iris='#8a4a1c',motas=.0,garganta=.0,viveza=.45),
      lambda A:dict(puntos=dict(Cola=['cola4',[-.33,0,.224]],Antifaz=['cabeza',list(A.cabeza.p(.36,.11,.20))]),plumas=dict(largo=.017,base='#91491f',punta='#b9713c',pelonas=['metaI','metaD','dedosI','dedosD','manoI','manoD'])),tinte)

def eoraptor():
    def cab(A):
        P=[(-.05,.285,-.03,.120),(.03,.345,-.050,.164),(.12,.375,-.045,.184),(.22,.378,-.030,.184),(.32,.362,-.016,.166),(.43,.318,-.014,.136),(.54,.270,-.018,.110),(.66,.224,-.016,.090),(.77,.196,-.004,.076),(.84,.184,.006,.069),(.90,.162,.0,.062),(.955,.120,.006,.047),(.995,.068,.024,.024)]
        H,J=A.testa((.535,0,.560),-.10,.150,P,ab=.24,quij=[(-.03,.03,-.092,.115),(.06,.035,-.108,.138),(.16,.03,-.108,.132),(.28,.012,-.096,.114),(.42,-.004,-.082,.091),(.56,-.012,-.073,.075),(.70,-.012,-.070,.064),(.81,-.004,-.068,.055),(.885,.004,-.056,.040),(.92,-.006,-.034,.019)],cav=[(.12,-.03,.074),(.24,-.045,.094),(.4,-.07,.092),(.6,-.09,.077),(.8,-.11,.064),(1.02,-.13,.054)],
            ojo=(.315,.232,.074,.755),fosa=(.57,.082,.052),nariz=(.900,.50,(.034,.022,.018)),cresta=.5)
        A.ceja(.17,.47,.322,.282,fuera=.93,r=.018,cae=.012)
        A.dientes(17,.38,.975,[(.38,.020),(.55,.034),(.75,.036),(.9,.030),(.975,.022)],14,[(.36,.014),(.6,.020),(.86,.018)],r=.0090)
    def tinte(q):
        x,z,c,m=cara(q);ss=q['ss'];I=q['I'];X=q['v'][:,0];e=(I['dom']==0)*1.
        fr=lambda a,w:np.exp(-((q['cose']-a-.10*(q['n1']-.5))/w)**2)
        q['C']=pinta(q,'#e6d27a',e*fr(.62,.085)*.75,.3);q['C']=pinta(q,'#20301f',e*fr(.36,.14)*.80,.3)
        q['C']=pinta(q,'#20301f',c*np.exp(-((z-.225-.02*(x-.3))/.050)**2)*ss(x,-.10,.05)*(1-ss(x,.62,.86))*.80)
        q['C']=pinta(q,'#e6d27a',c*np.exp(-((z-.125)/.030)**2)*ss(x,-.05,.10)*(1-ss(x,.5,.75))*.6)
        return pinta(q,'#2f8c86',(I['dom']==0)*ss(-q['cose'],.30,.85)*ss(X,.36,.46)*.45)
    return _cazador('eoraptor',.00185,.135,[(-.955,.466,.0033,.0033,.0032),(-.82,.466,.0092,.0097,.0074),(-.67,.462,.0157,.0178,.0124),(-.52,.457,.0231,.0280,.0185),(-.36,.451,.0310,.0410,.0258),(-.22,.446,.0375,.0535,.0335),(-.10,.441,.0425,.0660,.0405),(0,.437,.0455,.0755,.0452),(.09,.431,.0470,.0830,.0502),(.18,.427,.0470,.0860,.0525),(.26,.429,.0445,.0780,.0485),(.325,.442,.0385,.0610,.0405),(.372,.465,.0325,.0450,.0315),(.410,.496,.0280,.0345,.0258),(.446,.533,.0255,.0290,.0235),(.484,.564,.0245,.0265,.0226),(.525,.579,.0238,.0250,.0222),(.552,.581,.0215,.0230,.0210)],
      (-.42,.305,.520,.125,dict(ancho=.11)),dict(lomo=(0,.12,.235),cuello=(.315,.388,.450,.522),cola=(-.10,-.90),nuca=(.525,0,.579)),
      dict(cadera=(0,.042,.412),rodilla=(.106,.054,.242),tobillo=(-.040,.050,.108),mtp=(.006,.046,.032),g=.94,muslo=.88,pant=.94,dedos=((.03,.105,.0128),(-.44,.086,.0116),(.46,.082,.0114)),garra=(.24,.60)),
      dict(hombro=(.305,.046,.396),codo=(.252,.062,.326),muneca=(.314,.060,.284),g=.95,dedos=((.044,.44,-.0100,.0050,.12),(.060,.14,-.0035,.0053,.18),(.056,-.08,.0035,.0048,.20),(.036,-.36,.0095,.0042,.12,1),(.026,-.74,.0140,.0037,.08,1)),garra=(.34,.95)),cab,
      dict(base='#867d50',lomo='#34371f',vientre='#c9bf97',acento='#2f8c86',patron='tigre',paso=.45,fuerza=.35,cara=.1,iris='#c9782e',motas=.0,garganta=.0,viveza=.7),
      lambda A:dict(puntos=dict(Manos=['manoI',[.35,.065,.265]],Dientes=['cabeza',list(A.cabeza.p(.72,.075,-.01))])),tinte)
