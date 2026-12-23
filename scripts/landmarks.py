"""Run from the project root with Blender 5.3 in background mode. Units are approximate."""
import bpy, math, random
from pathlib import Path
from math import pi, sin, cos, sqrt
from mathutils import Vector, Euler
from collections import defaultdict
base=Path.cwd()
target=base/'public'/'models'
target.mkdir(exist_ok=True)
random.seed(317)
R=random.uniform
tau=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
colors=dict(stone='c2b19b',trim='dbc7a6',shadow='241f1e',slate='554e47',wood='785339',oak='a67646',bronze='967344',
           silver='d5dedc',steel='586775',glazing='56a4b0',gold='e8bf6d',letters='f8f4df',copper='903f21',clay='b85932',rim='d88452',
           leaf='58701c',leaf2='868c26',leaf3='466623',grape='37223f',grape2='553758',concrete='a69f91',black='13272a',glass='447c91')
mats={}
for key,h in colors.items():
 m=bpy.data.materials.new(key);m.use_nodes=True
 col=tuple((n/255)**2.2 for n in bytes.fromhex(h))+(1,)
 m.diffuse_color=col
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=col
 bs.inputs['Roughness'].default_value=.23 if key in ['glass','glazing','silver'] else .85
 if key in ['steel','silver','bronze','gold','glass']:bs.inputs['Metallic'].default_value=.48
 if key=='glazing':bs.inputs['Alpha'].default_value=.48
 mats[key]=m
def start():
 global parts
 parts=defaultdict(lambda:([],[],[]))
def add(k,vertices,faces,smooth=False):
 v,f,s=parts[k];i=len(v);v.extend(vertices)
 f.extend([tuple(j+i for j in face) for face in faces]);s.extend([smooth]*len(faces))
def box(k,x,y,z,a,b,c,rx=0,ry=0,rz=0):
 mat=Euler((rx,ry,rz)).to_matrix()
 pts=[Vector((x,y,z))+mat@Vector((i*a/2,j*b/2,l*c/2)) for l in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 add(k,pts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def rod(k,p,q,r,n=7,r2=None):
 a,b=Vector(p),Vector(q)
 d=(b-a).normalized();u=d.orthogonal().normalized();v=d.cross(u)
 pts=[o+(u*cos(tau*i/n)+v*sin(tau*i/n))*rad for o,rad in [(a,r),(b,r if r2 is None else r2)] for i in range(n)]
 add(k,pts,[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]+[tuple(reversed(range(n))),tuple(range(n,n*2))],n>7)
def profile(k,x,y,rz,n=36,offset=0,smooth=True):
 pts=[(x+r*cos(tau*i/n+offset),y+r*sin(tau*i/n+offset),z) for r,z in rz for i in range(n)]
 add(k,pts,[(i+n*j,(i+1)%n+n*j,(i+1)%n+n*(j+1),i+n*(j+1)) for j in range(len(rz)-1) for i in range(n)],smooth)
def ball(k,x,y,z,a,b,c,n=12,steps=8):
 pts=[(x+a*cos(tau*i/n)*cos(pi*j/steps-pi/2),y+b*sin(tau*i/n)*cos(pi*j/steps-pi/2),z+c*sin(pi*j/steps-pi/2)) for j in range(steps+1) for i in range(n)]
 add(k,pts,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(steps) for i in range(n)],True)
def beam(k,path,r,n=6):
 for a,b in zip(path,path[1:]):rod(k,a,b,r,n)
def cross(x,y,z,h):
 rod('bronze',(x,y,z),(x,y,z+h),h*.031)
 rod('bronze',(x-h*.31,y,z+h*.67),(x+h*.31,y,z+h*.67),h*.029)
def finish(name):
 for k,(v,f,s) in parts.items():
  mesh=bpy.data.meshes.new(k)
  mesh.from_pydata(v,[],f);mesh.update()
  mesh.materials.append(mats[k])
  mesh.polygons.foreach_set('use_smooth',s)
  o=bpy.data.objects.new(k,mesh)
  bpy.context.collection.objects.link(o)
 bpy.ops.wm.save_as_mainfile(filepath=str(base.parent/(name+'.blend')),compress=True)
 bpy.ops.export_scene.gltf(filepath=str(target/(name+'.glb')),export_format='GLB',export_yup=True,export_draco_mesh_compression_enable=False)
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 start()
start()

# Gergeti church and separate belfry
def gable(x,y,z,w,l,rise,a=0):
 mat=Euler((0,0,a)).to_matrix()
 pts=[Vector((x,y,z))+mat@Vector((i,j,k)) for j in (-l/2,l/2) for i,k in [(-w/2,0),(w/2,0),(0,rise)]]
 add('stone',pts,[(0,1,2),(5,4,3),(0,2,5,3),(2,1,4,5),(1,0,3,4)])
 for side in [-1,1]:
  angle=-side*math.atan2(rise,w/2)
  box('slate',x+side*w/4*cos(a),y+side*w/4*sin(a),z+rise/2,w/2/math.cos(angle)+.35,l+.5,.26,ry=angle,rz=a)
  for i in range(1,7):
   dx=side*w/2*i/7
   box('slate',x+dx*cos(a),y+dx*sin(a),z+rise*(1-i/7)+.145,.1,l+.52,.075,ry=angle,rz=a)
def arch(x,y,z,w,h,ang=0):
 def point(u,v):return (x+cos(ang)*u,y+sin(ang)*u,z+v)
 box('shadow',x,y,z+h/2,w,.08,h,rz=ang)
 for i in [-1,1]:
  box('trim',*point(i*(w/2+.09),h/2),.13,.20,h,rz=ang)
 pts=[point(cos(i*pi/16)*w*.5,h+sin(i*pi/16)*w*.5) for i in range(17)]
 add('shadow',pts,[tuple(range(17))])
 beam('trim',pts,.095)
def dome(x,y,z,r,h,n,openings):
 def ring(k,a,b,rad):
  profile(k,x,y,[(rad,a),(rad,b)],n,pi/n,False)
 if not openings:ring('stone',z,z+h,r)
 for v in [0,h-.33,h-.11]:ring('trim',z+v,z+v+.13,r+.12)
 for i in range(n):
  a=i*tau/n
  if openings:
   u,v=x+r*cos(a+pi/n),y+r*sin(a+pi/n)
   rod('stone',(u,v,z),(u,v,z+h),r*.112,8)
   rod('trim',(u,v,z+h-.44),(u,v,z+h),r*.15,8)
  else:
   arch(x+(r*cos(pi/n)+.04)*cos(a),y+(r*cos(pi/n)+.04)*sin(a),z+.97,.34,h-1.94,a+pi/2)
 profile('slate',x,y,[(r+.28,z+h),(r+.28,z+h+.16),(.02,z+h+r*1.24)],n,pi/n,False)
 for i in range(n):
  a=tau*i/n+pi/n
  rod('slate',(x+(r+.28)*cos(a),y+(r+.28)*sin(a),z+h+.15),(x,y,z+h+r*1.24),.055)
 cross(x,y,z+h+r*1.23,1.45)
for i in range(3):box('stone',0,0,.13+i*.23,13-i*.44,17-i*.44,.26)
box('stone',0,0,3.48,11.7,15.6,5.7)
box('stone',0,0,7.35,6.1,15.6,2.65)
box('stone',0,0,7.35,11.7,6.05,2.65)
for i in [-1,1]:
 for j in [-1,1]:
  box('slate',4.47*i,5.4*j,6.57,3.28,5.27,.3,ry=i*.23)
  arch(i*4.39,j*7.84,2.48,.39,1.89)
  arch(i*5.89,j*5.3,2.5,.41,1.79,pi/2)
 arch(i*5.91,0,4.1,.57,3.26,pi/2)
 arch(0,i*7.87,5.8,.52,2.1)
 box('trim',i*5.84,0,3.2,.19,15.8,.22)
for z in [.85,1.1,5.93,6.12]:box('trim',0,0,z,11.99,15.78,.135)
gable(0,0,8.55,6.14,15.6,2.15)
gable(0,0,8.55,6.1,11.7,2.15,pi/2)
dome(0,0,10,3.09,5.33,12,False)
box('stone',0,-8.6,2.34,4.52,2.16,3.45)
gable(0,-8.6,4.02,4.6,2.25,1.2)
arch(0,-9.71,.62,1.6,2.28)
for i in range(4):box('stone',0,-10.2-.38*i,.55-i*.15,4,.47,.17)
bx,by=10,-9
box('stone',bx,by,2.48,5.1,5.1,5.18)
for i in [-1,1]:
 arch(bx,by+i*2.58,0,2.48,2.45)
 arch(bx+i*2.58,by,0,2.48,2.45,pi/2)
for z in [.2,4.84,5.15]:box('trim',bx,by,z,5.48,5.48,.27)
dome(bx,by,5.29,2.45,3.48,8,True)
profile('bronze',bx,by,[(.63,6.23),(.4,6.48),(.29,7.2),(.04,7.4)])
for i in range(26):
 a=i*tau/26;b=(i+1)*tau/26
 if i not in [18,19,20]:
  box('stone',17.8*cos((a+b)/2),17.8*sin((a+b)/2),.4,4.42,.75,1.4,rz=(a+b)/2+pi/2)
finish('Gergeti')

# Kakheti. Coil-built vessels, terracotta rims, grape clusters and trained vines
for x,y,s in [(0,0,1),(-1.53,.55,.68),(1.73,.92,.82)]:
 profile('clay',x,y,[(a*s,b*s) for a,b in [(.22,-.04),(.38,.21),(.66,.71),(.81,1.1),(.86,1.44),(.82,1.68),(.71,1.87),(.53,2.01),(.37,2.08),(.35,2.19),(.39,2.24),(.29,2.24),(.28,2.08),(.42,1.98),(.66,1.77),(.73,1.3),(.01,.58)]],64)
 for z,r in [(2.22,.39),(2.16,.36),(1.91,.67),(1.87,.715),(.73,.674),(1.18,.83),(1.36,.86)]:
  profile('rim',x,y,[((r+.018*cos(tau*i/9))*s,(z+.017*sin(tau*i/9))*s) for i in range(10)],56)
for row in range(-5,6):
 x=row*2.85
 for j in range(-4,9):
  y=j*2.32
  if abs(row)<2 and y<2:continue
  rod('wood',(x,y,-.1),(x+.06,y,2.2),.053,7)
  for h in [.72,1.32,1.85]:rod('steel',(x,y,h),(x,y+2.32,h),.009,4)
  beam('wood',[(x,y+1,-.04),(x-.1,y+1,.5),(x+.05,y+1.24,.9),(x,y+2.25,1.03)],.049)
  for _ in range(42):
   xx=x+R(-.32,.32);yy=y+R(0,2.32);zz=R(1.04,2.09)
   # irregular broad leaves
   u=R(.11,.27);v=R(.1,.24)
   add(random.choice(['leaf','leaf2','leaf3']),[(xx,yy,zz),(xx+u,yy,zz+.09),(xx+.1,yy+v,zz+.04),(xx-u,yy+.06,zz+.02),(xx-.05,yy-v,zz-.13),(xx+u,yy-.13,zz-.05)],[(0,i,i%5+1) for i in range(1,6)])
  if abs(row)<3 and y<6:
   for i in range(16):
    ball(random.choice(['grape','grape2']),x+R(-.18,.18),y+1.5+R(-.12,.12),1.28-i*.019,.055,.055,.065,6,4)
finish('Kakheti')

# Batumi. The two outer spiral ribbons hold the 33 Georgian letters.
profile('concrete',0,0,[(17,0),(17,1),(14,1.1),(14,1.8),(11,2),(0,2)],64)
profile('glass',0,0,[(3.5,2),(3.5,104)],32)
def helix(t,r=10,phase=0):
 a=t*2.4*pi+phase
 return (r*cos(a),r*sin(a),3+95*t)
for j in range(12):
 a=j*tau/12
 x,y=8.9*cos(a),8.9*sin(a)
 rod('steel',(x,y,1),(x,y,101),.34,9)
 rod('silver',(x*.42,y*.42,1),(x*.42,y*.42,102),.13,7)
 for z in range(3,95,8):
  rod('silver',(x,y,z),(8.9*cos(a+tau/12),8.9*sin(a+tau/12),z+8),.16)
  rod('silver',(x,y,z+8),(8.9*cos(a+tau/12),8.9*sin(a+tau/12),z),.16)
for z in range(3,101,8):profile('steel',0,0,[(9,z),(9,z+.38)],24)
for phase in [0,pi]:
 for delta in [-.023,.023]:
  beam('silver',[helix(i/120+delta,10,phase) for i in range(121)],.34)
 for j in range(40):
  rod('steel',helix(j/40-.023,10,phase),helix((j+1)/40+.023,10,phase),.16)
font=bpy.data.fonts.load('C:/Windows/Fonts/sylfaen.ttf')
for i,letter in enumerate('აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'):
 phase=pi*(i%2);t=.032+.943*(i//2)/16
 a=t*2.4*pi+phase
 curve=bpy.data.curves.new(letter,'FONT')
 curve.font=font;curve.body=letter;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=7.4
 curve.extrude=.19;curve.bevel_depth=.035;curve.resolution_u=4;curve.bevel_resolution=1
 obj=bpy.data.objects.new(letter,curve);bpy.context.collection.objects.link(obj)
 obj.location=helix(t,10.65,phase);obj.rotation_euler=(pi/2,0,a+pi/2)
 curve.materials.append(mats['letters'])
profile('silver',0,0,[(9,97),(12,101),(12,102),(8,104)],48)
ball('glass',0,0,114,15,15,15,64,32)
for j in range(24):
 a=tau*j/24
 beam('silver',[(15.08*cos(b)*cos(a),15.08*cos(b)*sin(a),114+15.08*sin(b)) for b in [i*pi/36 for i in range(-16,18)]],.114,5)
for z in range(-12,14,3):
 r=sqrt(225-z*z)
 profile('silver',0,0,[(r+.12,114+z-.14),(r+.12,114+z+.14)],64)
profile('steel',0,0,[(1,128.85),(.29,133)],12)
finish('Batumi')

# Tbilisi. Deck, rails, triangulated canopy and four flared supports.
def bridge(t,u):
 x=t*68
 w=6.1+3.4*cos(t*pi)**2+1.7*cos(t*pi)
 z=11.7+3.3*cos(t*pi*1.53)-u*u*(3.65+2.5*cos(t*pi))
 return (x,w*u,z)
for i in range(60):
 t=i/30-1
 for j in range(12):
  u=j/6-1
  a,b,c,d=bridge(t,u),bridge(t+1/30,u),bridge(t+1/30,u+1/6),bridge(t,u+1/6)
  add('glazing',[a,b,c,d],[(0,1,2),(0,2,3)])
  rod('silver',a,b,.087,5);rod('silver',a,d,.099,5)
  rod('silver',a if (i+j)%2 else b,c if (i+j)%2 else d,.045,4)
  if j==11:rod('silver',d,c,.25)
  if j==0:rod('silver',a,b,.25)
  if i==59:rod('silver',b,c,.19)
for i in range(120):
 t=i/60-1;x=t*72;h=4.75-1.55*t*t
 box('wood',x,0,h,1.215,7.8,.28)
 for side in [-1,1]:
  y=side*3.76
  rod('silver',(x,y,h),(x,y,h+1.36),.054,5)
  box('glazing',x,y,h+.75,1.2,.05,1.1)
  box('silver',x,y,h+1.39,1.24,.18,.135)
  box('steel',x,y,h-.36,1.25,.51,.63)
for s in [-1,1]:
 box('concrete',s*83,0,.4,28,120,5.6)
 box('concrete',s*68,0,.86,4,18,4.3)
 for side in [-1,1]:
  for j in range(6):
   t=.49+.056*j
   rod('silver',(s*55,side*3.65,.35),bridge(s*t,side),.40,9,.22)
  beam('silver',[(s*70*i/40,side*3.48,4-3.43*(i/40)**2) for i in range(41)],.58)
  for i in range(20):
   x=i/20
   rod('steel',(s*70*x,side*3.48,4-3.43*x*x),(s*70*x,side*3.48,4.62-1.55*x*x),.11)
 box('concrete',s*53,0,-.2,4.8,12,2.1)
finish('Tbilisi')
