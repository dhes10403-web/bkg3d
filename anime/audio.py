# 原創配樂與音效，全部以程式合成。用法：python3 audio.py out.wav
import numpy as np,sys,wave
SR=44100;DUR=217.5;N=2**17*75;rg=np.random.default_rng(7)
dry=np.zeros((N,2));wet=np.zeros((N,2));sfx=np.zeros((N,2))
S=dict(sky=0,bank=12,letter=24,mio=30,ren=35.5,dusk=40.5,raid=49.5,cls=61.5,march=73.5,field=83.5,renwar=92,scope=99,iris=107,fold=113.5,flight=121,catch=136,graves=145,bridge=158,planes=167,iam=176.5,meet=184.5,faces=193.5,end=201.5)
hz=lambda m:440*2**((m-69)/12)
def put(bus,t,x,g=1,pan=0):
    i=int(t*SR)
    if i>=N:return
    x=x[:N-i];a=(pan+1)*np.pi/4;bus[i:i+len(x),0]+=x*g*np.cos(a)*1.41;bus[i:i+len(x),1]+=x*g*np.sin(a)*1.41
def T(d):return np.arange(int(d*SR))/SR
def piano(t,m,d,v=.5):
    f=hz(m);x=T(min(d+1.6,5));y=np.zeros_like(x)
    for k in range(1,11):
        fk=f*k*np.sqrt(1+.0004*k*k)
        if fk>9000:break
        y+=np.sin(2*np.pi*fk*x+k)*(1/k**(1.5-.35*v))*np.exp(-x*(.75+.42*k)*(f/300)**.45)
    y*=np.minimum(1,x/.004)*np.where(x>d,np.exp(-(x-d)*4),1);h=rg.normal(size=len(x))*np.exp(-x*160)*.02
    p=np.clip((m-66)/40,-.5,.5);put(dry,t,y+h,.16*v,p);put(wet,t,y,.10*v,p)
def box(t,m,v=.5):
    f=hz(m);x=T(3);y=np.sin(2*np.pi*f*x)*np.exp(-x*2)+.35*np.sin(2*np.pi*f*3.01*x)*np.exp(-x*5)+.2*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*9);put(dry,t,y,.10*v,.15);put(wet,t,y,.13*v,-.1)
def strings(t,m,d,v=.4,att=.7,br=1.):
    f=hz(m);x=T(d+1.2);y=np.zeros((2,len(x)))
    for q in range(4):
        det=1+(q-1.5)*.0028;ph=2*np.pi*f*det*x+.10*f/200*np.sin(2*np.pi*(4.9+.3*q)*x+q)*np.minimum(1,x)
        for k in range(1,10):
            if f*k>7000:break
            y[q%2]+=np.sin(k*ph+q*k)/k**(1.35/br)*(.9 if k<4 else .6)
    e=np.minimum(1,x/att)*np.clip((d+1.2-x)/1.2,0,1);y*=e*e*(3-2*e)
    for c in(0,1):put(dry,t,y[c],.022*v,-.7+1.4*c);put(wet,t,y[c],.040*v,-.7+1.4*c)
A=[(69,1.5),(72,.5),(77,2),(76,1),(72,1),(67,2),(69,1),(74,1),(77,1),(76,1),(74,3),(72,1),(72,1.5),(69,.5),(72,2),(74,1),(77,1),(79,2),(76,1.5),(74,.5),(72,1),(74,1),(77,4)]
CH=[(41,[60,65,69]),(40,[60,64,67]),(38,[57,62,65]),(34,[58,62,65]),(45,[60,65,69]),(46,[58,62,67]),(36,[58,64,67]),(41,[57,60,65])]
MN={69:68,76:75,64:63,57:56,45:44,81:80,62:61,74:73}
def theme(t0,b,b0=0,b1=8,lead=piano,v=.5,arp=1,st=0,oct_=0,minor=0,tr=0,melst=0):
    q=lambda m:(MN.get(m,m) if minor else m)+tr
    p=0
    for m,d in A:
        if b0*4<=p<b1*4:
            t=t0+(p-b0*4)*b
            if lead is box:box(t,q(m)+oct_,v)
            elif lead:lead(t,q(m)+oct_,d*b,v)
            if melst:strings(t,q(m)+oct_,d*b*.95,melst,.18,1.1)
        p+=d
    for i in range(b0,b1):
        t=t0+(i-b0)*4*b;bs,c=CH[i];c=[q(x) for x in c];bs=q(bs)
        if arp:
            for j,m in enumerate([bs,c[0]-12,c[1]-12,c[2]-12,c[1]-12,c[2]-12,c[0],c[2]-12]):piano(t+j*b/2+rg.normal()*.006,m,b*1.6,v*arp*(.62 if j else .85))
        if st:
            for m in[bs+12]+c:strings(t,m,4*b,st)
            strings(t,bs,4*b,st*1.1)
def lp(x,fc):
    n=len(x);m=n if n==N else 2**int(np.ceil(np.log2(n)))
    X=np.fft.rfft(x,m);f=np.fft.rfftfreq(m,1/SR);return np.fft.irfft(X/(1+(f/fc)**4)**.5,m)[:n]
def bp(x,a,b):return lp(x,b)-lp(x,a)
def env(t,pts):return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
tt=np.arange(N)/SR
def amb(sig,pts,g):
    e=env(tt,pts)[:,None];sfx[:]+=sig*e*g
wn=lambda:np.stack([rg.normal(size=N),rg.normal(size=N)],1)
F=lambda x,f:np.stack([f(x[:,0]),f(x[:,1])],1)
# 環境聲
wind=F(wn(),lambda x:bp(x,180,700))*(1+.6*np.sin(2*np.pi*.11*tt+np.sin(tt*.37)*2))[:,None]
amb(wind,[(0,.9),(12,.8),(30,.9),(49,.7),(50,0),(72,0),(74,1.6),(83,1.6),(84,.8),(107,.6),(108,0),(121,0),(130,1),(145,1.1),(158,1),(176,.7),(214,.8),(217.5,0)],.09)
rn=F(wn(),lambda x:bp(x,1200,9000))+.6*F(wn(),lambda x:bp(x,250,900))
amb(rn,[(83,0),(84.2,1),(98.8,1),(99.2,.55),(106.8,.55),(107.4,0),(113.4,0),(113.8,.8),(125,.8),(130,0)],.05)
wt=F(wn(),lambda x:bp(x,300,1400))*(1+.7*np.sin(2*np.pi*.31*tt)*np.sin(2*np.pi*.17*tt+1))[:,None]
amb(wt,[(11.5,0),(13,1),(24,.6),(30,.2),(40,.8),(49,.8),(49.6,0),(157,0),(159,1),(176,.5),(186,.9),(193,.4),(202,0)],.045)
# 蟬鳴與鳥
c=np.sin(2*np.pi*4150*tt)*(.5+.5*np.sign(np.sin(2*np.pi*46*tt)))*(.6+.4*np.sin(2*np.pi*.4*tt));c=lp(c,6000);amb(np.stack([c,c*.6],1),[(11,0),(13,1),(29,.7),(39,.35),(41,0)],.007)
def bird(t,f,p):
    for k in range(rg.integers(2,5)):
        x=T(.09);put(sfx,t+k*.13,np.sin(2*np.pi*(f*x+1800*(1-2*(k%2))*x*x*3))*np.sin(np.pi*x/.09)**2,.035,p);put(wet,t+k*.13,np.sin(2*np.pi*f*x)*np.sin(np.pi*x/.09)**2,.02,p)
for t in[2,5.5,13,16.2,19.8,26,32,37.5,159,161.5,164,168.4,171,174,178,185.5,188,191,203,207,211]:bird(t,rg.uniform(2600,3900),rg.uniform(-.8,.8))
def whoosh(t,d,g=.2,p0=-.6,p1=.6):
    x=T(d);y=bp(rg.normal(size=len(x)),400,2600)*np.sin(np.pi*x/d)**2;a=(np.linspace(p0,p1,len(x))+1)*np.pi/4;i=int(t*SR);sfx[i:i+len(x),0]+=y*g*np.cos(a);sfx[i:i+len(x),1]+=y*g*np.sin(a)
def rustle(t,g=.25):
    for k in range(5):
        d=rg.uniform(.03,.10);x=T(d);put(sfx,t+k*.055+rg.uniform(0,.03),bp(rg.normal(size=len(x)),1500,8000)*np.sin(np.pi*x/d),g*rg.uniform(.5,1),rg.uniform(-.3,.3))
def explode(t,g=1,far=0,p=0):
    x=T(3.2);n=rg.normal(size=len(x));y=lp(n,180 if far else 900)*np.exp(-x*(1.5 if far else 2.2))*(5 if far else 3)+1.3*np.sin(2*np.pi*(34*x+22*(1-np.exp(-x*7))/7*2.4))*np.exp(-x*2.3)
    if not far:y+=n*np.exp(-x*26)*.9
    y=np.tanh(y*np.minimum(1,x/.003)*1.2);put(sfx,t,y,.55*g,p);put(wet,t,y,.22*g,p)
whoosh(5,3.5,.18);whoosh(13.4,2.2,.3);whoosh(21,2.6,.3,.6,-.6);rustle(24.1);rustle(24.6);whoosh(36.6,3,.2)
# 童年主題
for m in(53,60,65,69):strings(.3,m,4.2,.42,2)
for i,m in enumerate((65,72,77,81)):piano(1.2+i*.7,m,3,.4)
theme(4.4,.75,0,8,piano,.72,.85,.34)
theme(28.4,.75,4,8,piano,.7,.8,.42,0,0,0,.45)
for m in(38,45,53,57):strings(40.4,m,4.4,.55,1.2)
for m in(37,44,52,56):strings(44.8,m,5,.75,2)
for t,m in[(40.6,69),(41.8,72),(43,77),(44.8,76),(46.2,73),(47.6,68)]:piano(t,m,2.6,.55)
# 轟炸
x=T(17);en=sum(np.sin(2*np.pi*f*x+3*np.sin(2*np.pi*.23*k*x))for k,f in enumerate([55,57.5,83,110,113.5],1))*(1+.5*np.sin(2*np.pi*11*x));en=en*env(x,[(0,0),(5,.35),(9,1),(14,.5),(17,0)]);put(sfx,44.5,lp(en,420),.075)
x=T(9.5);f=430+230*np.sin(2*np.pi*x/4.2-1.57);si=np.sin(2*np.pi*np.cumsum(f)/SR);si=si+.4*np.sign(si)*.6;si*=env(x,[(0,0),(.8,1),(6,.8),(9.5,0)]);put(sfx,49.6,lp(si,2500),.05,-.3);put(wet,49.6,lp(si,2500),.09,.3)
xs=[300,1560,560,1330,960,1720,180,700,1450]
for i,q in enumerate([2.2,3.1,3.9,4.6,5.5,6.3,7.2,8.4,9.5]):
    w=T(.9);put(sfx,49.5+q-.9,np.sin(2*np.pi*(1500*w-500*w*w))*w,.035,xs[i]/960-1);explode(49.5+q,1.35 if i==4 else .75-.05*max(0,i-5),0,(xs[i]/960-1)*.7)
fr=F(wn(),lambda x:bp(x,200,1500))*.3+F(wn(),lambda x:bp(x,90,500));amb(fr,[(52,0),(55,1),(60.5,.8),(61.6,0)],.16)
for m in(29,36,41,42):strings(50,m,10.4,1.0,2.5,1.15)
# 教室
for i in range(12):
    x=T(.05);put(sfx,61.8+i,bp(rg.normal(size=len(x)),1500,5000)*np.exp(-x*120),.30 if i%2 else .22,.4);put(wet,61.8+i,bp(rg.normal(size=len(x)),1500,5000)*np.exp(-x*120),.2,.4)
theme(62.2,.72,0,4,box,.62,0,0,0,1)
for m in(41,53,56,60):strings(64,m,9,.35,3)
# 行軍：腳步、小鼓，用同一首童年的旋律
for i in range(19):
    t=73.7+i/1.9;x=T(.16)
    for k in range(5):put(sfx,t+rg.uniform(0,.035),bp(rg.normal(size=len(x)),150,2600)*np.exp(-x*38),.26,rg.uniform(-.9,.9))
    for j,g in[(0,1),(.25,.4),(.375,.4),(.5,.7),(.75,.5)]:
        x=T(.13);put(dry,t+j/1.9,bp(rg.normal(size=len(x)),900,7000)*np.exp(-x*34)+np.sin(2*np.pi*190*x)*np.exp(-x*40)*.5,.11*g,.1);put(wet,t+j/1.9,bp(rg.normal(size=len(x)),900,7000)*np.exp(-x*34),.08*g)
    if i%2==0:
        x=T(.6);put(dry,t,np.sin(2*np.pi*(52*x+20*(1-np.exp(-x*20))/20))*np.exp(-x*7),.28)
theme(74.75,1/1.9,0,4,None,.5,0,.55,-12,1,0,1.5)
# 前線
for t,p in[(84.6,-.5),(86.2,.5),(87.6,0),(89.1,-.6),(90.4,.3)]:explode(t+.25,.5,1,p)
for t in[93.2,95.4,97.3,100.6,103.1,115.2,118.6,122.4]:explode(t+.3,.38,1,rg.uniform(-.8,.8))
for i in range(26):
    t=84+rg.uniform(0,7);x=T(.12);put(sfx,t,bp(rg.normal(size=len(x)),500,3500)*np.exp(-x*45),.16,rg.uniform(-.9,.9));put(wet,t,bp(rg.normal(size=len(x)),500,3500)*np.exp(-x*45),.12,rg.uniform(-.9,.9))
for m in(29,41,44):strings(84,m,15.5,.75,3)
for m in(28,40,47):strings(99.5,m,7.2,.7,2)
def heart(t,g):
    for d,k in[(0,1),(.24,.7)]:
        x=T(.3);put(sfx,t+d,np.sin(2*np.pi*(46*x+14*(1-np.exp(-x*30))/30))*np.exp(-x*14)*np.minimum(1,x/.005),g*k)
t=100.0
while t<113:
    heart(t,.55 if t<107 else .42);t+=.95 if t<104 else .72 if t<107 else 1.05
for i,(m,d)in enumerate(A[:7]):box(108+[0,1.05,1.4,2.8,3.5,4.2,5.0][i],m,.6)
for m in(53,60,65):strings(108.2,m,5,.3,2)
# 摺紙
for q in(2.1,4.6,5.2,5.8):rustle(113.5+q,.5)
for t,m in[(114.2,50),(115.8,57),(117.3,62),(118.6,65),(119.6,69)]:piano(t,m,2,.42)
whoosh(120.4,2.4,.5)
# 飛越前線：漸強
b=15/16
theme(121.2,b,4,8,piano,.5,.55,.6);theme(121.2,b,4,8,None,0,0,0,0,0,0,.9)
for i in range(4):
    for m in(CH[4+i][1]):strings(128.7+i*1.85,m+12,1.9,.22*(1+i*.4),.8)
rustle(136.2,.35);rustle(136.7,.25)
theme(136.8,.98,0,2,piano,.42,.45,.22)
# 墓
for t0,ms in[(145,(34,46,53,58,62)),(149.4,(31,43,50,58,62)),(153.6,(36,43,52,55,60))]:
    for m in ms:strings(t0,m,4.4,.62,1.3)
for t,m in[(146,74),(147.5,72),(149.6,70),(151.2,69),(153.8,67),(155.6,64)]:piano(t,m,2.6,.46)
# 春天
theme(158.4,.755,0,6,piano,.55,.75,.38)
rustle(176.7);rustle(177.2,.3)
for t,m in[(177.4,60),(178.4,65),(179.3,69),(180.0,72),(180.9,77)]:piano(t,m,3,.45)
for m in(41,53,60,65):strings(177,m,7,.35,2)
theme(184.6,.5562,4,8,piano,.55,.7,.6)
theme(193.6,.68,0,8,piano,.72,.85,.75,0,0,0,.9)
for i in range(8):
    box(193.6+i*2.72,CH[i][1][2]+12,.5);strings(193.6+i*2.72,CH[i][1][1]+12,2.7,.4)
for m in(41,53,57,60,65,69):strings(212.6,m,2.6,.4,.6)
for i,m in enumerate((53,60,65,69,77)):piano(213.6+i*.13,m,4,.4)
whoosh(202,4,.2);whoosh(204,4,.15)
# 殘響
L=int(3.0*SR);x=np.arange(L)/SR
out=dry+sfx
for ch in(0,1):
    ir=lp(rg.normal(size=L),5200)*np.exp(-x*2.1)*np.minimum(1,x/.02);ir/=np.sqrt((ir**2).sum());n=2**20*10;r=np.fft.irfft(np.fft.rfft(wet[:,ch],n)*np.fft.rfft(ir,n),n)[:N];out[:,ch]+=r*.9
out=out[:int(DUR*SR)];e=env(np.arange(len(out))/SR,[(0,0),(.4,1),(215.2,1),(217.5,0)]);out*=e[:,None]
for k,v in S.items():
    i=int(v*SR);print(k,round(20*np.log10(np.sqrt((out[i:i+4*SR]**2).mean())+1e-9),1),end=' | ')
print('peak',abs(out).max())
out=np.tanh(out/ (np.percentile(abs(out),99.9)*1.15))*.93
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes())
