import bpy, math, random
from pathlib import Path
from math import sin,cos,pi
random.seed(54)
rand=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[];F=[];M=[]
colors=['53483d','958273','ae9885','baa895','81776c','9d9187','c4b7a3','62584e','302925','453c37','282423','171312','66653c','85834c','544e3c']
materials=[]
for col in colors:
 m=bpy.data.materials.new(col)
 m.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(col))+(1,)
 m.roughness=.96
 m.use_nodes=True
 shader=m.node_tree.nodes.get('Principled BSDF')
 shader.inputs['Base Color'].default_value=m.diffuse_color
 shader.inputs['Roughness'].default_value=.96
 materials.append(m)
def solid(a,b,k):
 i=len(V); n=len(a); V.extend(a+b)
 F.extend([tuple(range(i+n-1,i-1,-1)),tuple(range(i+n,i+2*n))])
 for j in range(n):
  l=(j+1)%n;F.append((i+j,i+l,i+n+l,i+n+j))
 M.extend([k]*(n+2))
def finish(name):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(V,[],F);mesh.update()
 for m in materials:mesh.materials.append(m)
 for p,k in zip(mesh.polygons,M):p.material_index=k
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 V.clear();F.clear();M.clear()
def width(z):return 2.55-.044*min(z,13.8)
def ring(r,z):return [(a*r,b*r,z) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
def block(x,y,z,w,d,h,k,angle=0,rough=0):
 def layer(t):
  pts=[]
  for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   u=x+w*a/2+rand(-rough,rough);v=y+d*b/2+rand(-rough,rough)
   pts.append((u*cos(angle)-v*sin(angle),u*sin(angle)+v*cos(angle),z+h*t+rand(-rough,rough)))
  return pts
 solid(layer(0),layer(1),k)
solid(ring(width(0),0),ring(width(14),14),0)
solid(ring(2,13.9),ring(2.14,15.9),8)
for side in range(4):
 a=side*pi/2
 z=0
 while z<15.89:
  h=min(rand(.17,.36),15.9-z)
  w=width(z) if z<14 else 2.15
  x=-w
  while x<w-.001:
   l=min(rand(.34,1.06),w-x)
   if w-x-l<.22:l=w-x
   block(x+l/2,-w,z,l-.013,rand(.13,.27),h-.015,random.randint(1,7),a,.024)
   x+=l
  z+=h
 for height in [4,7.5,11.1]:
  x=0 if height!=7.5 else .59
  w=width(height)
  block(x,-w-.133,height,.21,.055,.63,11,a)
  for dz in [-.1,.63]:block(x,-w-.16,height+dz,.53,.23,.105,4,a,.014)
 for x in [-1.62,-.54,.54,1.62]:
  for j in range(4):block(x,-1.98-.065*j,13.27+j*.19,.36+.05*j,.32+.084*j,.2,random.randint(2,6),a,.014)
 for x in [-1.08,0,1.08]:
  block(x,-2.27,14.15,.59,.095,.96,11,a)
  for j in range(9):
   t=j*pi/8
   block(x+.37*cos(t),-2.32,15.08+.34*sin(t),.19,.22,.17,random.randint(1,6),a,.014)
  for dx in [-.37,.37]:
   for j in range(4):block(x+dx,-2.33,14.1+j*.24,.17,.2,.235,3,a,.012)
 block(0,-2.22,15.83,4.65,.32,.18,7,a)
finish('Svan tower | masonry')
for s in [-1,1]:
 for row in range(9):
  for j in range(14):
   x=(j-7)*.37
   def slate(h):
    return [(x+u,s*(row+v)*.285,16.72-(row+v)*.085+h) for u,v in [(0,0),(.37,0),(.37,1.13),(0,1.13)][::s]]
   solid(slate(0),slate(.09),random.choice([8,9,10]))
finish('Slate roof')
for j in range(95):
 a=rand(0,2*pi);r=rand(2.7,4.65);x=cos(a)*r;y=sin(a)*r
 block(x,y,-1.01,rand(.5,1.4),rand(.6,1.4),rand(.73,1.16),random.choice([4,7,12,13,14]),0,.18)
def base(z,r):return [(r*cos(i*pi/20),r*sin(i*pi/20),z) for i in range(40)]
solid(base(-1.37,3.9),base(-.04,4.4),12)
finish('Rocky ground')
root=Path.cwd()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/'SvanTower.blend'))
bpy.ops.export_scene.gltf(filepath=str(root/'public/tower.glb'),export_format='GLB',export_yup=True)

