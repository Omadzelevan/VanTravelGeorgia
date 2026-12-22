"""Blender 5.3, from project root. Local metres, +Y north. Footprints © OpenStreetMap contributors."""
import bpy, math, json, random, array
from pathlib import Path
from math import sin,cos,pi,hypot
from mathutils import Vector
root=Path.cwd()
files=root/'public/models'
data=json.loads((files/'chazhashi.json').read_text())
grid=array.array('h',(files/'chazhashi.bin').read_bytes())
def ground(x,z):
    i=max(0,min(359,int(180+x/2))); j=max(0,min(359,int(180+z/2)))
    a=x/2+180-i; b=z/2+180-j
    k=i+361*j
    return ((grid[k]*(1-a)+grid[k+1]*a)*(1-b)+(grid[k+361]*(1-a)+grid[k+362]*a)*b)/100
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
random.seed(39)
R=random.uniform
scene=bpy.context.scene
mats={}
def material(key,color):
    m=bpy.data.materials.new(key)
    m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    m.roughness=.89
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=.89
    mats[key]=m
for k,c in dict(lime='e0cba6',masonry='baaa90',granite='898071',sand='c2ab88',slate='5d5853',rust='945e44',tin='8d9291',timber='6d4930',recess='211c19',pane='293437',frame='c0a788',ridge='443d35').items():material(k,c)
def begin():
    global verts,faces,slots
    verts=[];faces=[];slots=[]
def face(m,*points):
    n=len(verts)
    verts.extend(points);faces.append(tuple(range(n,n+len(points))));slots.append(m)
def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    keys=list(dict.fromkeys(slots))
    for k in keys:mesh.materials.append(mats[k])
    mesh.polygons.foreach_set('material_index',[keys.index(k) for k in slots])
    mesh.update()
    ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob)
    return ob
def frustum(m,x,y,z,w,d,h,a=0,shrink=0,tilt=0):
    co=cos(a);si=sin(a)
    p=[(x+co*i*(w/2-t*shrink)-si*j*(d/2-t*shrink),y+si*i*(w/2-t*shrink)+co*j*(d/2-t*shrink),z+t*h+tilt*j*d/2) for t in (0,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    face(m,*p[:4][::-1]);face(m,*p[4:])
    for i in range(4):
        j=(i+1)%4;face(m,p[i],p[j],p[j+4],p[i+4])
def facade(x,y,a):
    def box(m,u,v,h,w,d,b):
        frustum(m,x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,h,w,d,b,a)
    return box
def tower(id,x,y,w,d,a,g):
    hero=id==799162975
    h=18 if id==598745283 else 17.8 if hero else min(21,max(11,w*R(2.45,3.18)))
    s=min(.52,w*.085)
    frustum('masonry',x,y,g-2,w,d,h+2,a,s)
    frustum('lime',x,y,g+h-1.68,w-2*s+.48,d-2*s+.48,1.73,a)
    for side in range(4):
        ang=a+side*pi/2; W,D=(w,d) if side%2==0 else (d,w)
        box=facade(x,y,ang)
        v=-D/2+s-.27; n=max(3,round(W/1.46)); pitch=(W-2*s+.38)/n
        for j in range(n):
            u=(j-(n-1)/2)*pitch
            box('recess',u,v,g+h-1.64,pitch*.56,.07,.91)
            for q in range(4):
                box('recess',u,v,g+h-.73+q*.066,pitch*.56*math.sqrt(1-((q+.5)/4)**2),.07,.07)
            box('masonry',u+pitch*.45,v+.04,g+h-1.9,pitch*.24,.32,1.58)
            box('granite',u+pitch*.45,v+.1,g+h-2.09,pitch*.22,.21,.23)
        for j in range(1,5):
            u=R(-.24,.24)*W;H=h*j/5
            vv=-D/2+s*(H+2)/(h+2)
            box('recess',u,vv-.018,g+H,.19,.083,.49)
            box('granite',u,vv-.06,g+H+.49,.41,.13,.115)
        if hero:
            # Irregular projecting stone courses around the nearest tower.
            for j in range(68):
                H=j*.23;span=W/2-s*(H+2)/(h+2)
                u=-span
                while u<span-.13:
                    b=min(span-u,R(.31,1.08))
                    if random.random()<.29 and all(abs(H-h*q/5)>.53 for q in range(1,5)):
                        box(random.choice(['sand','granite','masonry']),u+b/2,-D/2+s*(H+2)/(h+2),g+H,b-.035,R(.06,.18),R(.1,.21))
                    u+=b
    for side in [-1,1]:
        t=(d-2*s+1)/4
        frustum('slate',x-sin(a)*side*t,y+cos(a)*side*t,g+h+.19,w-2*s+1,2*t+.04,.23,a,tilt=-side*.16)
    if hero:
        state=random.getstate()
        for side in (-1,1):
            for row in range(8):
                for j in range(11):
                    u=(j-5)*.52+R(-.06,.06)
                    v=side*(row+.45)*.36
                    frustum('slate' if j%3 else 'ridge',x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,g+h+.69-.16*abs(v)+R(-.03,.03),R(.5,.67),.51,.092,a+R(-.042,.042),.026,-side*.21)
        random.setstate(state)
    return h
def house(id,p,g,church):
    # Trace the footprint, retaining angled walls, setbacks and orientation.
    area=sum(x*v-y*u for (x,y),(u,v) in zip(p,p[1:]+p[:1]))
    if area<0:p=p[::-1]
    H=g+(4.4 if church else R(4.1,7.9))
    mat=random.choice(['granite','masonry','masonry','sand'])
    for (x,y),(u,v) in zip(p,p[1:]+p[:1]):
        w=hypot(u-x,v-y)
        if w<.08:continue
        a=math.atan2(v-y,u-x)
        box=facade((x+u)/2,(y+v)/2,a)
        face(mat,(x,y,g-4),(u,v,g-4),(u,v,H),(x,y,H))
        box('timber',0,0,H-.23,w,.34,.22)
        if w>3:
            n=max(1,int(w/2.95))
            for j in range(n):
                b=w*((j+.5)/n-.5)
                box('frame',b,-.045,H-2.15,.97,.14,1.31)
                box('pane',b,-.124,H-2.07,.81,.07,1.14)
                box('timber',b,-.18,H-2.07,.057,.06,1.14)
            if w>6:
                box('timber',-.18*w,-.08,g-.45,1.31,.23,2.66)
                if random.random()<.27:
                    box('timber',0,-.62,H-2.46,.81*w,1.28,.18)
                    box('timber',0,-1.2,H-1.47,.81*w,.12,.11)
                    for j in range(int(w*3)):box('timber',-.4*w+j*.26,-1.2,H-2.4,.069,.09,1)
    (x,y),(u,v)=max(zip(p,p[1:]+p[:1]),key=lambda e:math.dist(*e))
    a=math.atan2(v-y,u-x)
    def xy(i,j):return (cos(a)*i-sin(a)*j,sin(a)*i+cos(a)*j)
    X,Y=zip(*(xy(i,-j) for i,j in p))
    # X and Y above are local east and inverted local north.
    cx,cy=xy((min(X)+max(X))/2,-(min(Y)+max(Y))/2)
    w=max(X)-min(X)+.7;d=max(Y)-min(Y)+.7
    tilt=R(.18,.32)
    m='slate' if church else random.choice(['slate','slate','tin','rust','slate'])
    for sign in [-1,1]:
        t=sign*d/4
        frustum(m,cx-sin(a)*t,cy+cos(a)*t,H-.16+d*.25*tilt,w,d/2,.19,a,tilt=-sign*tilt)
    b=facade(cx,cy,a)
    for i in range(1,5):
        b(mat,0,0,H+(i-1)*d*tilt/8,w-.67,(d-.6)*(1-(i-.5)/4),d*tilt/8+.01)
    frustum('ridge',cx,cy,H+d*.5*tilt-.06,w,.23,.18,a)
for id,kind,points,height in data['buildings']:
    p=[(x,-z) for x,z in points]
    x=sum(i for i,j in p)/len(p);y=sum(j for i,j in p)/len(p)
    if hypot(x,y)>340:continue
    g=ground(x,-y);begin()
    if kind=='tower':
        a=math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])
        X,Y=zip(*[(i*cos(a)+j*sin(a),j*cos(a)-i*sin(a)) for i,j in p])
        tower(id,x,y,max(X)-min(X),max(Y)-min(Y),a,g)
    else:house(id,p,g,kind=='church')
    ob=finish(f'{kind}_{id}')
    ob['osm_way']=str(id)

material('gravel','b5a38b')
material('water','78acaf')
begin()
normals={}
for kind,a,b,_ in data['lines']:
    dx,dz=b[0]-a[0],b[1]-a[1]
    l=max(.01,hypot(dx,dz))
    for pt in (a,b):
        key=(kind,*pt)
        nx,nz=normals.get(key,(0,0))
        normals[key]=(nx+dz/l,nz-dx/l)
for kind,a,b,bridge in data['lines']:
    dx,dz=b[0]-a[0],b[1]-a[1]
    L=hypot(dx,dz)
    if L<.05:continue
    N=math.ceil(L/1.6)
    W={'Enguri':4.6,'tributary':2.85,'secondary':3.1,'path':.72,'track':1.3}.get(kind,1.61)
    river=kind in ['Enguri','tributary']
    for i in range(N+1):
        pts=[]
        for j in range(-3,4):
            f=i/N;u=j*W/3
            nx,nz=normals[(kind,*a)] if i==0 else normals[(kind,*b)] if i==N else (dz/L,-dx/L)
            length=hypot(nx,nz)
            if length<.5 or not river:nx,nz,length=dz/L,-dx/L,1
            x=a[0]+dx*f+nx/length*u;z=a[1]+dz*f+nz/length*u
            if max(abs(x),abs(z))>353:break
            h=ground(x,z)+(.56 if river else .135)+bridge*1.4
            pts.append((x,-z,h))
        if i and len(pts)==len(last)==7:
            for j in range(6):face('water' if river else 'timber' if bridge else 'gravel',last[j],pts[j],pts[j+1],last[j+1])
        last=pts
finish('Roads_and_rivers')

# Foreground details are illustrative and follow the web terrain and footpath.
def log(a,b,r):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.cross(Vector((0,1,0))).normalized()
    v=d.cross(u)
    rings=[]
    for p,s in [(a,r),(b,r*.86)]:
        rings.append([p+s*(u*cos(i*pi/3)+v*sin(i*pi/3)) for i in range(6)])
    face('timber',*rings[0][::-1])
    face('timber',*rings[1])
    for i in range(6):
        j=(i+1)%6
        face('timber',rings[0][i],rings[0][j],rings[1][j],rings[1][i])
def post_line(points):
    last=None
    for x,z in points:
        y=ground(x,z)
        base=Vector((x,-z,y-.28))
        top=Vector((x+R(-.15,.15),-z+R(-.12,.12),y+R(.91,1.32)))
        log(base,top,R(.074,.115))
        rails=[base.lerp(top,t) for t in (.49,.81)]
        if last:
            for a,b in zip(last,rails):log(a,b,R(.048,.077))
        last=rails
begin()
post_line([(x,-6.83+sin(.22*x+.6)*1.3+.08*x) for x in range(-10,12,2)])
post_line([(x,6.55+sin(.5*x)) for x in range(2,25,2)])
post_line([(x,11.6+.4*sin(x)) for x in range(27,54,3)])
finish('Hillside_rails')
begin()
for cx,cz,angle,length in [(-7,3,.33,8),(12,-9,-.35,13),(19,8,.63,11),(28,-6,-.17,13)]:
    for course in range(4):
        u=0
        while u<length:
            w=R(.38,1.05)
            x=cx+(u+w/2)*cos(angle)
            z=cz+(u+w/2)*sin(angle)+R(-.04,.04)
            h=ground(x,z)+course*.22-.16
            frustum(random.choice(['granite','sand','masonry']),x,-z,h,w+.08,R(.48,.76),R(.23,.36),-angle+R(-.09,.09),.047,R(-.18,.18))
            u+=w
finish('Dry_stone_walls')


bpy.ops.export_scene.gltf(filepath=str(files/'Chazhashi.glb'),export_format='GLB',export_yup=True)
material('meadow','92ab5c')
m=bpy.data.meshes.new('Ground')
m.from_pydata([(2*i-360,360-2*j,grid[j*361+i]/100) for j in range(361) for i in range(361)],[],[(k,k+361,k+362,k+1) for k in range(361*360) if k%361!=360])
m.materials.append(mats['meadow'])
scene.collection.objects.link(bpy.data.objects.new('Chazhashi_DEM',m))
for key in mats:
    mat=mats[key];col=tuple(mat.diffuse_color)
    mat.use_nodes=True;nodes=mat.node_tree.nodes;links=mat.node_tree.links
    bs=nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=col
    bs.inputs['Roughness'].default_value=.83
    tex={'meadow':'chazhashi/leafy_grass','timber':'brown_planks_03','slate':'roof_07','gravel':'rocky_terrain_02','masonry':'rock_wall_08','granite':'rock_wall_08','lime':'rock_wall_08','sand':'rock_wall_08'}.get(key)
    if not tex:continue
    uv=nodes.new('ShaderNodeTexCoord');scale=nodes.new('ShaderNodeVectorMath');scale.operation='SCALE'
    scale.inputs['Scale'].default_value=1/(5 if key=='meadow' else 3.6)
    links.new(uv.outputs['Object'],scale.inputs[0])
    im=nodes.new('ShaderNodeTexImage');im.projection='BOX';im.projection_blend=.12
    im.image=bpy.data.images.load(str(root/'public/images'/(tex+'.jpg')),check_existing=True)
    links.new(scale.outputs[0],im.inputs[0])
    mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
    mix.inputs[2].default_value=tuple(v*2 for v in col[:3])+(1,)
    links.new(im.outputs[0],mix.inputs[1]);links.new(mix.outputs[0],bs.inputs[0])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.45;bump.inputs['Distance'].default_value=.12
    links.new(im.outputs[0],bump.inputs['Height']);links.new(bump.outputs[0],bs.inputs['Normal'])
# Distant relief follows the georeferenced 30 km Sentinel crop.
dem=bpy.data.images.load(str(root/'public/images/ushguli-height.png'))
dem.colorspace_settings.name='Non-Color'
pixels=list(dem.pixels)
vs=[];uv=[]
for j in range(301):
    for i in range(301):
        x=i*100-11369.9;y=j*100-14400.6
        h=round(pixels[8*(j*601+i)]*255)*21-2075
        vs.append((x,y,h-120*max(0,min(1,(420-max(abs(x),abs(y)))/160))))
        uv.append((i/300,j/300))
m=bpy.data.meshes.new('Caucasus')
m.from_pydata(vs,[],[(k,k+1,k+302,k+301) for k in range(301*300) if k%301!=300])
layer=m.uv_layers.new()
for l in m.loops:layer.data[l.index].uv=uv[l.vertex_index]
mat=bpy.data.materials.new('Satellite');mat.use_nodes=True
im=mat.node_tree.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(str(root/'public/images/ushguli-valley.webp'))
bs=mat.node_tree.nodes.get('Principled BSDF')
mat.node_tree.links.new(im.outputs[0],bs.inputs[0])
mat.node_tree.links.new(im.outputs[0],bs.inputs['Emission Color'])
bs.inputs['Emission Strength'].default_value=.4
m.materials.append(mat)
scene.collection.objects.link(bpy.data.objects.new('Upper Svaneti',m))


scene.world=bpy.data.worlds.new('Morning');scene.world.color=(.42,.59,.8)
bpy.ops.object.light_add(type='SUN',location=(-12,-34,24))
sun=bpy.context.object;sun.rotation_euler=Vector((12,34,-24)).to_track_quat('-Z','Y').to_euler();sun.data.energy=4;sun.data.angle=.06
bpy.ops.object.camera_add()
cam=scene.camera=bpy.context.object;cam.data.lens=35;cam.data.clip_end=30000
for frame,loc,look in [(1,(-30,-9,9),(1,4,9)),(85,(-26,-12,9),(1,4,9)),(180,(-21,-26,22),(9,5,10)),(280,(-12,-52,36),(33,11,9))]:
    cam.location=loc;cam.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    cam.keyframe_insert(data_path='location',frame=frame);cam.keyframe_insert(data_path='rotation_euler',frame=frame)
scene.frame_end=280;scene.frame_set(85);scene.render.fps=25
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/'Chazhashi.blend'),compress=True)
