#!/usr/bin/env python3
"""build.py <studio> [slug]: for each film folder, plan.json (picture) + mix.wav (sound) from the same times, then the registry."""
import json, os, random, sys, wave, re
import numpy as np
ST=sys.argv[1]; ONLY=sys.argv[2] if len(sys.argv)>2 else None
FILMS=os.path.join(ST,'src/films')
AG=[('Title agent','#F6B23E'),('Caption agent','#8B5CF6'),('3D agent','#3D74F0'),('Logo agent','#EC5AA0'),('Light agent','#FFD84D'),
    ('Cut agent','#D97757'),('Hook agent','#D2402C'),('Scene agent','#22A7C9'),('Motion agent','#5B7BE8'),('Sound agent','#1F9F4A'),
    ('SFX agent','#35C27A'),('Beat agent','#14B8A6'),('Colour agent','#F2703D'),('Mix agent','#7BC043')]
LAB={'Titles':['Hook','Title','Line 1','Line 2','Name','CTA','Text','End'],'Graphics':['3D card','Logo','Pill','Grid','Zoom','Stamp','Wall'],
     'Light':['Glow','Night sky','Spark','Rim','Flash'],'Motion':['Push in','Orbit','Spin','Settle','Hold']}
TR=[('Titles',668,34,'#6C4FD0',[0,1],8,'fx'),('Graphics',706,34,'#2C62D6',[2,3],7,'fx'),('Light',744,34,'#C98A12',[4],5,'fx'),
    ('Video',782,64,'#3358B4',[5,6,7],12,'bin'),('Motion',850,34,'#4660B8',[8],5,'fx'),('SFX',888,34,'#1F8F40',[9,10],13,'snd'),('Music',926,56,'#0F7F73',[11],3,'snd')]
PLAY,FILM,SR=5.3,5.5,48000

def plan(cfg):
    rd=random.Random(11); X0,X1=172,1896; clips=[]; labels={**LAB,**cfg.get('labels',{})}; names=cfg.get('agents',[])
    for ti,(n,y,h,c,ags,k,src) in enumerate(TR):
        gap=4 if n in('Video','Music') else 22; w=[rd.uniform(.7,1.4) for _ in range(k)]; tot=sum(w); x=X0; L=labels.get(n)
        for i in range(k):
            cw=(X1-X0)*w[i]/tot
            clips.append(dict(tr=ti,x=round(x,1),w=round(cw-gap,1),y=y,h=h,c=c,src=src,s=i%12 if src=='bin' else rd.randrange(8 if src=='fx' else 4),label=L[i%len(L)] if L else '',ags=ags,o=i/k+rd.uniform(-.12,.12))); x+=cw
    clips.sort(key=lambda c:c['o']); N=len(clips); last={}
    for i,c in enumerate(clips):
        t=1+4.05*(i/(N-1))**.62; a=min(c['ags'],key=lambda a:last.get(a,0)); t=max(t,last.get(a,0)+.2); last[a]=t
        c.update(a=a,t=round(min(t,5.1),3),bend=round(rd.uniform(-1,1),2),rot=round(rd.uniform(-16,16),1),big=round(rd.uniform(1.5,3.1),2)); del c['ags'],c['o']
    return dict(len=FILM+cfg['filmLen'],play=PLAY,film=FILM,agents=[dict(name=names[i] if i<len(names) else a,c=c) for i,(a,c) in enumerate(AG)],tracks=[dict(name=t[0],y=t[1],h=t[2]) for t in TR],clips=clips)

# ---------- sound: everything is synthesized, nothing to license ----------
rng=np.random.default_rng(3)
def T(d): return np.arange(int(d*SR))/SR
def noise(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(rng.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); F[(f<lo)|(f>hi)]=0; s=np.fft.irfft(F,n); return s/np.abs(s).max()
def kick(): t=T(.35); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*11)
def tick(f=1500): t=T(.06); return (np.sin(2*np.pi*f*t)+.4*np.sin(4.02*np.pi*f*t))*np.exp(-t*75)
def hat(): s=noise(.05,6000,16000); return s*np.exp(-T(.05)*90)
def clap(): s=noise(.18,900,6000); return s*np.exp(-T(.18)*28)
def whoosh(d=.5,lo=200,hi=4500): s=noise(d,lo,hi); return s*np.sin(np.pi*np.linspace(0,1,len(s)))**2
def boom(): t=T(1.8); return np.sin(2*np.pi*(38*t+14*(1-np.exp(-t*16))))*np.exp(-t*2.4)
def riser(d=1.2): t=T(d); r=np.linspace(0,1,len(t)); return .6*np.sin(2*np.pi*np.cumsum(160+800*r**2)/SR)*r**2+.7*noise(d,1200,9000)*r**2.5
def ping(f=1320): t=T(.9); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*6)
def coin(): t=T(.4); f=rng.uniform(2600,4200); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.47*t)+.3*np.sin(2*np.pi*f*2.1*t))*np.exp(-t*rng.uniform(12,22))
def thud(): t=T(.4); return np.sin(2*np.pi*(62*t))*np.exp(-t*13)+.25*noise(.4,80,900)*np.exp(-t*24)
KIT=dict(kick=kick,tick=tick,hat=hat,clap=clap,whoosh=whoosh,boom=boom,riser=riser,ping=ping,coin=coin,thud=thud)
def mix(cfg,P,path):
    out=np.zeros((int(P['len']*SR),2))
    def put(s,t,g=1,pan=0):
        i=int(max(0,t)*SR); s=s[:max(0,len(out)-i)]; out[i:i+len(s),0]+=s*g*(1-max(0,pan)); out[i:i+len(s),1]+=s*g*(1+min(0,pan))
    for k in range(18):
        t=.5+k*.25
        if k%2==0: put(kick(),t,.5)
        if t>1.5: put(hat(),t+.125,.10)
        if t>3: put(hat(),t+.0625,.07); put(hat(),t+.1875,.07)
    SC=[0,3,5,7,10,12,15,17,19,22,24]; N=len(P['clips'])
    for i,c in enumerate(P['clips']):
        put(tick(440*2**(SC[min(10,i*11//N)]/12)),c['t'],.16,((c['x']+c['w']/2)/1920-.5)*1.2)
        if i%4==0: put(whoosh(.32,300,5000),c['t']-.28,.12)
    put(riser(2.1),3.2,.16); put(tick(1500),PLAY,.4); put(whoosh(.55,120,3500),PLAY,.5)
    m=cfg.get('music',{}); L=cfg['filmLen']; bpm=m.get('bpm',100); b=60/bpm; root=m.get('root',110); start,stop=m.get('from',0),m.get('to',L)
    CH=[[0,3,7,10],[-4,0,3,7],[-7,-4,0,5],[-5,-1,2,7]] if m.get('mood','dark')=='dark' else [[0,4,7,11],[-3,0,4,7],[-7,-3,0,4],[-5,-1,2,7]]
    bar=4*b; n=int(np.ceil(L/bar))
    for k in range(n):
        d=min(bar*1.12,L-k*bar); t=T(max(.05,d)); env=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.35).clip(0); ch=CH[k%4]
        for j,s in enumerate(ch):
            f=root*2**(s/12); put(sum(np.sin(2*np.pi*f*(1+x)*t+j) for x in(-.003,0,.003))/3*env,FILM+k*bar,.055*m.get('pad',1),(j-1.5)*.3)
        f=root/2*2**(ch[0]/12); put(np.tanh(1.6*np.sin(2*np.pi*f*t))*env,FILM+k*bar,.10*m.get('pad',1))
    q=start
    while q<stop:
        i=round((q-start)/b); put(kick(),FILM+q,.42)
        if i%2: put(clap(),FILM+q,.13)
        put(hat(),FILM+q+b/2,.09); put(hat(),FILM+q+b*.75,.04); q+=b
    for c in cfg.get('cues',[]):
        a={k:v for k,v in c.items() if k in('d','lo','hi','f')}; r=c.get('n',1)
        for j in range(r): put(KIT[c['s']](**a),FILM+c['t']+j*c.get('gap',.05)-(c.get('d',.5)/2 if c['s']=='whoosh' else 0),c.get('g',.4),rng.uniform(-.5,.5) if r>1 else 0)
    out=np.tanh(out*1.1); fade=int(.5*SR); out[-fade:]*=np.linspace(1,0,fade)[:,None]; out*=.89/np.abs(out).max()
    w=wave.open(path,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()

imp,arr=[],[]
for s in sorted(os.listdir(FILMS)):
    d=os.path.join(FILMS,s)
    if not os.path.exists(d+'/project.json'): continue
    if not re.fullmatch(r'[a-z0-9-]+',s): sys.exit(f'folder name must be kebab-case: {s}')
    cfg=json.load(open(d+'/project.json')); cfg['slug']=s; P=plan(cfg)
    if ONLY in(None,s):
        os.makedirs(f'{ST}/public/{s}',exist_ok=True); json.dump(P,open(d+'/plan.json','w')); mix(cfg,P,f'{ST}/public/{s}/mix.wav'); print(f'{s}: {P["len"]:.1f}s, {len(P["clips"])} clips')
    v='p'+str(len(imp)); imp.append(f'import {v}f from "./{s}/Film";\nimport {v}c from "./{s}/project.json";\nimport {v}p from "./{s}/plan.json";'); arr.append(f'  {{ cfg: {{ ...{v}c, slug: "{s}" }} as unknown as Project["cfg"], plan: {v}p as Project["plan"], Film: {v}f }},')
    if not os.path.exists(d+'/plan.json'): json.dump(P,open(d+'/plan.json','w'))
open(FILMS+'/registry.ts','w').write('// written by scripts/build.py, do not edit\nimport type { Project } from "../types";\n'+'\n'.join(imp)+'\nexport const PROJECTS: Project[] = [\n'+'\n'.join(arr)+'\n];\n')
