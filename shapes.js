import * as T from 'three';
const sphere=new T.SphereGeometry(1,24,18),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16);
const paints=new Map();
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function mesh(parent,geometry,color,x,y,z,w=1,h=1,d=1){
  if(!color.isMaterial&&!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color}));
  const m=new T.Mesh(geometry,color.isMaterial?color:paints.get(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;
  parent.add(m);return m;
}
export const ball=(p,...a)=>mesh(p,sphere,...a);
export const box=(p,...a)=>mesh(p,cube,...a);
export const cylinder=(p,...a)=>mesh(p,tube,...a);
export function shadow(p,w,d){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#160800bb');g.addColorStop(1,'#16080000');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const plane=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}),0,.007,0);
  plane.rotation.x=-Math.PI/2;plane.castShadow=false;return plane;
}
