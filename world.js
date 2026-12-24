import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import ben from './people/Ben.glb?url';
import maya from './people/Maya.glb?url';
import sam from './people/Sam.glb?url';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,box,ball,cylinder,mesh,shadow} from './shapes';
import wood from './floor.jpg';
import grass from './grass.jpg';

function texture(url,w,h){
  const tex=new T.TextureLoader().load(url);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w,h);tex.anisotropy=8;
  return new T.MeshStandardMaterial({map:tex});
}
export function buildWorld(scene){
  scene.background=new T.Color(0xb1d9f2);
  scene.fog=new T.FogExp2(0xc1dcef,.026);
  const sky=new T.HemisphereLight(0xfff6ed,0xc9b7ae,1.9);scene.add(sky);
  const fill=new T.DirectionalLight(0xfff5e6,1.32);
  fill.position.set(-2,3,4);scene.add(fill);
  const sun=new T.DirectionalLight(0xffe1a9,2.68);
  sun.position.set(5,8,-7);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:32});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.00018;
  scene.add(sun);
  const room=group(scene),bounds=[];
  function barrier(x,z,w,d,h){bounds.push({x,z,w:w/2,d:d/2,h})}
  function solid(color,x,z,w,h,d){
    barrier(x,z,w,d,h);return box(room,color,x,h/2,z,w,h,d);
  }
  const cream=0xffedd3,walnut=0x734326,green=0x405e56,oak=texture(wood,1,1);
  const floor=box(room,texture(wood,3,2.4),0,-.065,0,10,.13,8);floor.castShadow=false;
  const turf=texture(grass,5,3);turf.color.set(0xb8ed9c);
  box(room,turf,0,-.09,-10,28,.17,12);
  box(room,cream,0,3.35,0,10,.14,8).castShadow=false;
  for(const side of [-1,1]){
    const x=side*3;
    solid(cream,x,-4,4,.62,.18);box(room,cream,x,2.98,-4,4,.72,.18);
    barrier(x,-4,4,.2,3.4);
    for(const dx of [-1.94,0,1.94])box(room,walnut,x+dx,1.61,-4,.095,2.14,.14);
    box(room,walnut,x,1.99,-4,4,.057,.14);
    box(room,walnut,x,.64,-4,4,.075,.33);
    box(room,cream,side*5,1.65,0,.18,3.3,8);barrier(side*5,0,.18,8,3.3);
    box(room,walnut,side*4.88,.069,0,.045,.138,8);
    solid(0x855236,side*5,-8,.16,1.8,8);
    for(let j=0;j<9;j++)box(room,0x563424,side*4.89,.93,-4-j,.14,1.86,.14);
    for(const height of [.3,1.46])box(room,walnut,side*4.87,height,-8,.09,.12,8);
  }
  box(room,cream,0,3,-4,2,.7,.18);
  for(const s of [-1,1]){
    solid(cream,s*3,4,4,3.3,.18);box(room,walnut,s*3,.065,3.88,4,.13,.05);
    solid(cream,s*5,6.55,.18,3.3,5.1);
    solid(cream,s*3,9,4,3.3,.18);
    for(const z of [4.65,8.1])solid(cream,s*1.08,z,.16,3.3,z<5?1.3:1.8);
    box(room,walnut,s*1.08,2.9,6.25,.18,.76,2);
    solid(walnut,s*5,11.55,.17,1.85,5.15);
  }
  box(room,cream,0,2.94,4,2,.72,.18);box(room,cream,0,2.94,9,2,.72,.18);
  box(room,texture(wood,3,1.6),0,-.065,6.5,10,.13,5);
  box(room,cream,0,3.35,6.5,10,.14,5).castShadow=false;
  box(room,turf,0,-.09,11.5,22,.17,5);
  solid(walnut,0,14,10,1.85,.18);
  for(let i=0;i<5;i++)box(room,0xb8b6ac,0,.008,9.6+i*.88,1.46,.025,.77);
  solid(walnut,0,-12,10,1.85,.15);
  for(let i=0;i<42;i++)box(room,i%2?0x8e5c38:0x976343,-4.88+i*.238,.93,-11.91,.229,1.86,.06);
  // Living room
  const teal=0x426c66;
  function cushion(c,x,y,z,w,h,d){return mesh(room,new RoundedBoxGeometry(w,h,d,3,.085),c,x,y,z)}
  barrier(-4.13,.44,1.32,3.25,.615);barrier(-4.4,.44,.43,3.25,1.23);
  for(const z of [-.96,1.84])barrier(-4.12,z,1.42,.37,.845);
  cushion(teal,-4.15,.29,.44,1.37,.39,3.25);
  for(const z of [-.96,1.84])cushion(teal,-4.12,.5,z,1.42,.69,.37);
  for(const z of [-.46,.44,1.34]){
    cushion(0x56837a,-4.32,.74,z,.37,.98,.89).rotation.z=.13;
    cushion(0x608980,-3.95,.52,z,1,.19,.887);
  }
  cushion(0xd4894d,-3.94,.91,-.58,.26,.59,.61).rotation.x=.39;
  cushion(cream,-3.94,.92,1.45,.25,.61,.62).rotation.x=-.3;
  for(let i=0;i<6;i++)box(room,[0x893d29,0xe7b987,0x832e21,0xede0b9,0x88402c,0xb45d3f][i],-2,.001+i*.0005,.38,2.88-i*.12,.003,3.9-i*.12);
  for(let j=0;j<7;j++)for(let i=0;i<5;i++)box(room,0xd38c61,-2.92+i*.46,.006,-1+j*.46,.16,.003,.16).rotation.y=.785;
  // Kitchen cabinets, stove and breakfast counter
  solid(green,4.48,.18,.88,.93,6.26);box(room,cream,4.46,.96,.18,1,.1,6.34);
  for(let i=0;i<8;i++){
    const z=-2.53+i*.77;
    box(room,0x678074,4.026,.49,z,.07,.81,.747);
    box(room,green,3.986,.49,z,.02,.69,.62);
    box(room,0xd7ac59,3.943,.742,z,.07,.034,.21);
    box(room,oak,4.64,2.24,z,.52,.96,.76);
  }
  for(const z of [-1.75,-1.33])for(const x of [4.32,4.68])cylinder(room,0x242222,x,1.013,z,.16,.025,.16);
  ball(room,0xc38853,4.4,1.055,.4,.26,.12,.26);
  for(let i=0;i<6;i++)ball(room,i%2?0xac2f15:0xe48b21,4.4+.136*Math.sin(i),1.17,.4+.136*Math.cos(i),.084,.083,.084);
  solid(oak,2.96,.54,.91,.94,2.53);box(room,cream,2.96,.97,.54,1.06,.092,2.67);
  for(const z of [-.16,1.16]){
    cylinder(room,walnut,2.024,.66,z,.28,.1,.28);barrier(2.024,z,.49,.49,.71);
    for(const dx of [-.15,.15])for(const dz of [-.15,.15])box(room,walnut,2.024+dx,.31,z+dz,.055,.62,.055);
  }
  for(const x of [-2.6,2.6]){
    box(room,walnut,x,1.86,3.86,1.36,1.67,.08);
    box(room,cream,x,1.86,3.81,1.23,1.53,.04);
    ball(room,x===0?green:0xc97746,x,1.98,3.78,.43,.46,.014);
    box(room,0x9e6839,x,1.52,3.76,.91,.19,.02);
  }
  function plant(x,z,size){
    const pot=group(room,x,0,z);pot.scale.setScalar(size);
    cylinder(pot,0xb65a34,0,.22,0,.229,.44,.229);
    cylinder(pot,0xe69867,0,.404,0,.25,.07,.25);
    cylinder(pot,0x483024,0,.443,0,.211,.01,.211);
    for(let i=0;i<19;i++){
      const stem=group(pot,0,.426,0);stem.rotation.y=i*2.4;
      const leaf=ball(stem,i%2?0x50743a:0x325e39,0,.29+i%4*.09,.18,.099,.41,.04);
      leaf.rotation.x=.31+i%4*.17;
    }
    barrier(x,z,.45*size,.45*size,.7*size);
  }
  plant(-4.13,-3.14,1.5);plant(3.12,-3,.92);plant(-4.28,3.11,1.25);plant(1.56,-4.64,1.04);
  // Bedroom, bathroom, front garden and terrace. Keep a clear central path.
  solid(oak,-3.32,7.45,2.44,.38,2.64);
  barrier(-3.32,7.45,2.44,2.64,.67);
  cushion(0xe5d7bc,-3.32,.5,7.45,2.47,.23,2.64);
  cushion(0x728e92,-3.32,.601,7.1,2.49,.14,1.94);
  for(const x of [-3.96,-2.73])cushion(0xfff3d9,x,.72,8.37,1.06,.2,.56);
  solid(oak,-3.47,4.58,2.1,2.36,.8);
  for(const x of [-3.63,-3.31])box(room,0xddbd75,x,1.24,5,.045,.25,.06);
  solid(0xe2dfcb,4.19,7.47,1.25,.58,2.42);
  box(room,0x92c7c4,4.19,.59,7.47,1.04,.04,2.18);
  solid(green,3.34,4.62,2.17,.84,.81);box(room,cream,3.34,.9,4.62,2.31,.13,.91);
  ball(room,0xf9fbf0,3.34,1,4.63,.52,.127,.33);box(room,0xacc7c6,3.34,1.79,4.13,1.93,1.24,.04);
  for(const x of [-3.9,3.9]){
    plant(x,10.2,1.14);plant(x,12.76,1.3);
    for(let i=0;i<10;i++)ball(room,i%2?0x8d9e59:0x4d763e,x+i*.06,.34,10+i*.32,.43,.43,.44);
    barrier(x+.25,11.45,1.2,3.65,1);
  }
  box(room,oak,-2.5,.007,-5.5,4.7,.028,2.76);
  solid(walnut,-3.27,-5.67,1.93,.57,.94);
  cushion(0xa15437,-3.27,.63,-5.67,2,.14,1);
  solid(0xb9ccc9,4.27,3.21,1.16,2.15,1.13);
  const door=group(room,3.68,1.06,3.77);
  box(door,0xdae4da,0,0,-.55,.08,2.1,1.1);box(door,walnut,-.07,.16,-.96,.05,.65,.055);
  const bowl=group(room,1.58,0,2.85);
  cylinder(bowl,0xc95c40,0,.065,0,.245,.13,.245);cylinder(bowl,0xf7dfa4,0,.13,0,.214,.018,.214);
  const water=group(room,2.23,0,2.85);
  cylinder(water,0x357e8c,0,.065,0,.23,.13,.23);cylinder(water,0xa5d4df,0,.13,0,.204,.015,.204);
  const carton=group(room,-2.5,0,3.1);
  for(const side of [-1,1]){
    box(carton,0xbb834b,side*.44,.205,0,.024,.41,.8);
    box(carton,0xd29b61,0,.205,side*.39,.86,.41,.024);
  }
  solid(0x855d3a,-2.08,-2.73,.7,.12,.72);
  cylinder(room,0xd8ae76,-2.08,.65,-2.73,.12,1.08,.12);
  cylinder(room,0xb48c62,-2.08,1.16,-2.73,.5,.14,.5);barrier(-2.08,-2.73,.86,.86,1.23);
  const tv=box(room,0x202225,-2.69,1.76,3.74,2.23,1.26,.11);
  const screen=new T.MeshStandardMaterial({color:0x142134,emissive:0x4171ab});
  box(room,screen,tv.position.x,1.76,3.673,2.11,1.14,.03);
  const toy=ball(room,0xe84c35,-1.58,.1,.58,.1,.1,.1);
  const cup=cylinder(room,0xc17756,2.57,1.14,.51,.088,.25,.088);
  const bird=group(room,0,.21,-8.4);
  ball(bird,0x475459,0,0,0,.115,.113,.19);ball(bird,0x894c31,0,.105,.119,.087,.085,.085);
  ball(bird,0xf6bf4b,0,.091,.201,.032,.023,.061);
  const wings=[-1,1].map(s=>ball(bird,0x293941,s*.103,.014,-.03,.049,.075,.167));
  const dayColor=new T.Color(0xb1d9f2),nightColor=new T.Color(0x182440);
  const lamp=new T.PointLight(0xffce94,0,8);lamp.position.set(0,2.72,1.7);scene.add(lamp);
  const foliage=[];
  function leaves(x,y,z,w,h,d,count){
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,v=Math.random()*2-1,r=Math.sqrt(1-v*v);
      foliage.push([x+w*r*Math.cos(a),y+h*v,z+d*r*Math.sin(a),a,v]);
    }
  }
  for(let i=0;i<14;i++){
    const x=i<2?(i?3.46:-3.46):Math.sin(i*2.4)*10,z=i<2?-9:-13-Math.cos(i)*2;
    cylinder(room,0x603c2b,x,1.6,z,.22,3.2,.22);if(i<2)barrier(x,z,.42,.42,3);
    for(let j=0;j<7;j++){
      const cx=x+Math.sin(j*4),cy=3.6+Math.sin(3*j),cz=z+Math.cos(j*4);
      ball(room,[0x395422,0x527326,0x475f28][j%3],cx,cy,cz,1.29,1.33,1.4);
      leaves(cx,cy,cz,1.31,1.35,1.42,i<2?950:170);
    }
  }
  for(let i=0;i<11;i++){
    ball(room,i%2?0x375325:0x375924,i-5,.36,-11.3,.79,.79,.71);
    leaves(i-5,.36,-11.3,.8,.8,.72,760);
  }
  const canopy=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial(),foliage.length);
  const leaf=new T.Object3D();
  foliage.forEach(([x,y,z,a,v],i)=>{
    leaf.position.set(x,y,z);leaf.rotation.set(v*2,-a,Math.random()*3);
    leaf.scale.set(.016,.045+Math.random()*.071,.037);leaf.updateMatrix();
    canopy.setMatrixAt(i,leaf.matrix);canopy.setColorAt(i,new T.Color().setHSL(.21+Math.random()*.06,.47,.23+Math.random()*.19));
  });
  canopy.receiveShadow=true;room.add(canopy);
  barrier(0,-11.39,10,1.13,1.2);
  function height(x,z,r=.14){
    let top=0;
    for(const b of bounds)if(Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r)top=Math.max(top,b.h);
    return top;
  }
  function clear(a,b){
    const steps=Math.ceil(a.distanceTo(b)*6);
    for(let i=1;i<steps;i++)if(height(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,.03)>1.3)return false;
    return true;
  }
  function light(minute){
    const daylight=Math.max(0,Math.sin((minute-360)/810*Math.PI));
    scene.background.copy(nightColor).lerp(dayColor,daylight);
    scene.fog.color.copy(scene.background);sky.intensity=.5+daylight*1.4;
    fill.intensity=.53+daylight*.74;sun.intensity=2.9*daylight;lamp.intensity=15*(1-daylight);
    sun.position.set(8*Math.cos(minute/810*Math.PI),4+daylight*6,-7);
    screen.emissiveIntensity=minute>=1080?.86:.05;
  }
  return {room,bounds,height,clear,light,bowl,water,carton,door,toy,cup,bird,wings};
}

export async function human(scene,id){
  const {scene:person}=await new GLTFLoader().loadAsync([ben,maya,sam][id]);
  const height=new T.Box3().setFromObject(person).max.y;
  const parts=[];
  person.traverse(part=>{
    if(!part.isMesh)return;
    part.castShadow=part.receiveShadow=true;
    if(part.material.transparent){
      part.material.transparent=false;part.material.alphaTest=.36;part.material.depthWrite=true;
    }
    // Give all clothing and skin the same bend, with the feet fixed to the floor.
    const g=part.geometry,pose=g.attributes.position.clone();
    for(let i=0;i<pose.count;i++){
      const x=pose.getX(i),y=pose.getY(i),z=pose.getZ(i),pivot=.54*height;
      const sleeve=T.MathUtils.smoothstep(-x/height,.095,.137)*(1-T.MathUtils.smoothstep(y/height,.69,.85));
      const reach=sleeve*T.MathUtils.smoothstep(y/height,.375,.45);
      const angle=.51*T.MathUtils.smoothstep(y/height,.46,.66);
      pose.setY(i,pivot+(y-pivot)*Math.cos(angle)-z*Math.sin(angle));
      pose.setZ(i,z*Math.cos(angle)+(y-pivot)*Math.sin(angle)+reach*height*.18);
    }
    const stride=g.attributes.position.clone(),step=g.attributes.position.clone();
    for(let i=0;i<stride.count;i++){
      const x=stride.getX(i),y=stride.getY(i),z=stride.getZ(i);
      const leg=Math.max(0,.51*height-y),arm=T.MathUtils.smoothstep(Math.abs(x)/height,.099,.14)*Math.max(0,.76*height-y);
      stride.setZ(i,z+Math.sign(x)*(.29*leg-.34*arm));
      step.setY(i,y+leg*.056);
    }
    g.morphAttributes.position=[pose,stride,step];part.updateMorphTargets();parts.push(part);
  });
  shadow(person,.91,.54);person.visible=false;scene.add(person);
  return {person,react(t,give,walk=0){
    for(const part of parts){
      const m=part.morphTargetInfluences;
      m[0]=.065+.018*Math.sin(2*t)+.91*give;m[1]=walk;m[2]=Math.abs(walk);
    }
  }};
}
