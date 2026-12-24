import * as T from 'three';
import {ball,group,mesh} from './shapes.js';
const {sin,cos,PI,abs}=Math;
let seed;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const white=0xffefdc;
const strands=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.94});
// Tapered hairs follow the surface normal at the root, then fall toward the paws.
function fur(parent,color,x,y,z,w,h,d,length,count,pattern,flow=0){
  const base=ball(parent,color,x,y,z,w,h,d);
  const vertices=[],colors=[],shade=new T.Color(),normal=new T.Vector3();
  for(let i=0;i<count;i++){
    const a=random()*PI*2,v=random()*2-1,r=Math.sqrt(1-v*v),u=r*cos(a),s=r*sin(a);
    const X=u*w,Y=v*h,Z=s*d,L=length*(.45+random()*.65)*(1+.22*sin(24*a+v*9));
    if(parent.name==='Head' && s>0 && ((abs(X+x)-.038)/.021)**2+((Y+y)/.014)**2<1)continue;
    normal.set(u/w,v/h,s/d).normalize();
    const width=.00035+random()*.0013;
    const dx=width*sin(a),dz=width*cos(a);
    vertices.push(X+dx,Y,Z-dz,X-dx,Y,Z+dz,
      X+L*(normal.x*.69+random()*.22-.11),Y+L*(normal.y*.52-.62+.12*sin(a*15)),Z+L*(normal.z*.44+random()*.18-.09-flow));
    shade.set(pattern?pattern(u,v,s):color).multiplyScalar(.74+random()*.45);
    for(const k of [.85,.9,1.18]) colors.push(shade.r*k,shade.g*k,shade.b*k);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  mesh(parent,geo,strands,x,y,z);
  return base;
}
// Horizontal sections define the rounded ear tips, nose leather and nasal bridge.
function profile(parent,color,rows){
  const pos=[],idx=[];
  rows.forEach(([x,y,z,w,d],j)=>{
    for(let i=0;i<24;i++){
      const a=i*PI/12,k=j*24+i,n=j*24+(i+1)%24;
      pos.push(x+cos(a)*w,y,z+sin(a)*d);
      if(j)idx.push(k-24,k,n,n,n-24,k-24);
    }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return mesh(parent,g,color,0,0,0);
}
function line(parent,color,r,...points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  mesh(parent,new T.TubeGeometry(path,14,r,5,false),color,0,0,0);
}
export function makeCat(scene,seal){
  seed=431;
  const root=group(scene),body=group(root,0,.25,0),head=group(body,0,.117,.298);
  root.name=seal?'Asia':'Simba';
  if(seal){head.scale.set(.98,1.035,.97);root.scale.setScalar(.94)}
  body.name='Torso';head.name='Head';
  const coat=seal?0xe8dfd4:0xe7a668,dark=seal?0x625853:0xa45427;
  const peach=seal?0xe5ded4:0xf4c992,paws=seal?0xa69d97:0xf5ce98;
  const stripe=(u,v,s)=>v<-.58?white:!seal&&sin(s*20+v*3+u*2)>.75?0xc17b40:coat;
  fur(body,coat,0,.001,-.018,.119,.121,.281,.041,22000,stripe,.74);
  fur(body,coat,0,.01,-.182,.127,.135,.141,.032,6300,stripe,.61);
  const ruff=group(body,0,.015,.172);ruff.name='Ruff';
  fur(ruff,coat,0,.018,0,.129,.135,.125,.041,12000,stripe,.42);
  fur(ruff,peach,0,-.017,.061,.118,.135,.09,.067,9600,(u,v,s)=>s>.6?white:peach,.05);
  fur(ruff,white,0,-.012,.092,.077,.093,.059,.06,5000);
  const mask=(u,v,s)=>{
    const a=abs(u);
    if(v<-.49)return white;
    if(v>.21&&s>0&&cos(23*a-2*v+.5*sin(v*9))>.38)return dark;
    if(a>.54&&v<.17&&sin(32*v-6*a)>.38)return dark;
    if(s>.5&&v<.16&&a<.24)return peach;
    if(v>.14&&v<.27&&s>.62)return white;
    return seal&&s>.66?0xa19486:coat;
  };
  fur(head,seal?0xe0d6cb:coat,0,.002,0,.103,.088,.081,.011,22000,mask,.24).name='Skull';
  const cheeks=group(head);cheeks.name='Cheeks';
  const bridge=group(head,0,-.013,.083);bridge.rotation.x=-.6;
  fur(bridge,peach,0,0,0,.018,.037,.013,.004,1550,(u)=>abs(u)>.73?dark:peach);
  const eyes=[],ears=[],legs=[];
  const iris=new T.MeshStandardMaterial({color:seal?0x8cc8df:0xc2cd59,roughness:.22});
  const pupil=new T.MeshStandardMaterial({color:0x090709,roughness:.17});
  for(const side of [-1,1]){
    fur(cheeks,peach,side*.068,-.024,.016,.046,.061,.055,.037,6500,
      (u,v)=>v<-.35?white:sin(v*13-u*side*1.8)>.66?dark:peach,.42);
    const ear=group(head,side*.067,.05,-.009);ears.push(ear);
    ear.rotation.y=side*.47;ear.rotation.z=-side*.36;
    profile(ear,seal?dark:coat,[[0,-.019,0,.046,.026],[0,.017,0,.042,.022],[0,.048,0,.028,.014],[0,.071,0,.011,.007],[0,.077,0,0,0]]);
    profile(ear,0xd39586,[[0,.004,.018,.03,.009],[0,.022,.017,.032,.008],[0,.05,.012,.018,.005],[0,.069,.007,0,0]]);
    fur(ear,white,0,.014,.021,.03,.009,.006,.018,650);
    for(let i=0;i<9;i++)line(ear,white,.00044,[-side*.026,.007+i*.001,.029],[0,.018+i*.002,.029],[side*.031,.015+i*.002,.019]);
    // Fit the eyelids to the tangent of the skull. Keep the cornea under the brow.
    const socket=group(head,side*.038,.001,.0746);
    socket.rotation.y=side*.30;socket.rotation.z=side*.19;
    const eye=group(socket);eye.name='Eye';eyes.push(eye);
    ball(eye,0x321e1b,0,0,0,.018,.0105,.0024);
    ball(eye,iris,0,0,.0006,.015,.0095,.0026).name='Iris';
    ball(eye,pupil,-side*.001,0,.0021,.0067,.009,.00145);
    ball(eye,new T.MeshBasicMaterial({color:0xffffff}),-.004,.003,.00345,.00155,.00135,.00034);
    for(const sign of [-1,1]){
      const lid=sign>0?.0098:-.009;
      line(eye,0x38271f,sign>0?.0014:.0008,[-.018,0,-.0006],[-.01,lid*.79,.001],[.002,lid,.001],[.012,lid*.68,.0005],[.018,0,-.0006]);
      fur(socket,sign>0?coat:peach,0,sign*.015,-.004,.022,.006,.006,.003,550);
    }
    fur(head,white,side*.021,-.051,.082,.03,.022,.025,.005,1700,(u,v)=>v>.12?peach:white);
    fur(head,peach,side*.04,-.024,.064,.023,.014,.013,.005,1200,(u,v)=>v>.6?dark:peach);
    for(let i=0;i<10;i++){
      const y=-.04-i*.0024;
      ball(head,0x90614b,side*(.028+.005*(i%3)),y,.105-i*.0003,.0011,.001,.001);
      line(head,white,.00029,[side*.028,y,.105],[side*.09,-.026-i*.005,.134],[side*(.133+random()*.042),-.025-i*.009,.093+random()*.037]);
    }
    for(const front of [true,false]){
      const hip=group(root,side*.066,.25,front?.165:-.178);
      const knee=group(hip,0,-.116,0);legs.push({hip,knee,front,side});
      fur(hip,coat,0,-.038,0,.051,.103,front?.059:.085,.026,3100,stripe,.25);
      fur(knee,seal?0xb6a99e:coat,0,-.047,0,.033,.083,.036,.012,1400);
      fur(knee,paws,0,-.108,.017,.04,.027,.05,.006,920);
      for(let toe=-1;toe<=1;toe++)ball(knee,paws,toe*.018,-.112,.05,.015,.019,.021);
    }
  }
  const chin=group(head,0,-.068,.078);
  ball(chin,0x482322,0,.003,.009,.02,.013,.014);
  fur(chin,white,0,-.006,0,.03,.017,.023,.005,750);
  profile(head,0xd57773,[[0,-.05,.109,.002,.002],[0,-.04,.11,.013,.005],[0,-.036,.109,.015,.005],[0,-.034,.106,.009,.003]]).name='Nose';
  for(const side of [-1,1]){
    ball(head,0x662e30,side*.009,-.041,.113,.003,.0016,.001).rotation.z=side*.5;
    line(head,0x643732,.00092,[0,-.049,.11],[0,-.061,.105],[side*.012,-.067,.1],[side*.024,-.065,.099]);
  }
  const tail=group(body,0,.038,-.259),links=[];tail.name='Tail';
  for(let i=0;i<12;i++){
    const link=group(links.at(-1)||tail,0,0,i?-.041:0);links.push(link);
    const size=.038+.023*sin(i*.29);
    fur(link,seal?dark:i%3===1?0xca8343:coat,0,0,-.02,size,size,.05,.035,1570,null,.8);
  }
  let phase=0;
  function animate(t,dt,speed,air,move,progress,preview,pose='idle'){
    const stride=Math.min(1,speed*2),pounce=air?1:0;
    const run=speed>2,nap=pose==='sleep',eat=pose==='eat',wash=pose==='groom';
    const low=nap||pose==='stalk'||eat;
    phase+=dt*(run?19:10.2)*stride;
    const gesture=sin(progress*PI);
    const blink=nap?1:Math.pow(Math.max(0,cos(t*1.58+PI)),145);
    for(const eye of eyes)eye.scale.y=(seal?1.05:1)*(1-.96*Math.max(blink,move===1?gesture:0));
    ears[0].rotation.x=.07+.24*Math.pow(Math.max(0,sin(t*2)),65);
    chin.position.y=-.068-(move===0?.022*gesture:eat||wash?.009*(1+sin(t*18)):0);
    body.position.y=.25+.004*sin(t*3)+stride*.009*sin(phase*2)-(low?.081:0);
    body.rotation.x=eat?.32:air?-.22:run?.105*sin(phase):0;
    body.rotation.z=(move===2?.25*gesture:0)+stride*.035*sin(phase);
    head.position.x=preview?-.028:0;
    head.position.z=preview?.283:.298;
    head.rotation.y=(preview?.99:0)+.085*sin(t*.79)+(move===2?.55*gesture:0);
    head.rotation.x=(preview?.08:-.06)+.035*sin(t*1.25)-(move===0?.36*gesture:0);
    head.position.y=eat?.01:wash?.054:nap?.018:.117;
    if(eat||wash)head.rotation.x=.73+.13*sin(t*11);
    if(wash)head.rotation.y=-.39;
    if(nap)head.rotation.y=-.71;
    if(move===3)head.rotation.x+=.09*sin(t*14)*gesture;
    for(const {hip,knee,front,side} of legs){
      const a=phase+(side===1?(run?.64:PI):0)+(front?0:run?PI:PI*.52);
      const bend=front?1:-1;
      const lift=Math.max(0,sin(a))*stride;
      hip.rotation.x=(front?.16:-.27)+cos(a)*stride*.57+bend*lift*.38-bend*pounce*.54;
      knee.rotation.x=(front?-.32:.54)-bend*(lift*.92+pounce*.62);
      hip.position.y=.25+lift*.017;
      if(low){hip.position.y-=.08;hip.rotation.x+=bend*.73;knee.rotation.x-=bend*1.31}
      if(wash&&front&&side<0){hip.rotation.x=-1.1;knee.rotation.x=-.62+.11*sin(t*11)}
    }
    links.forEach((link,i)=>{
      link.rotation.x=i===0?(nap?-.12:run?.18:.46+stride*.14):nap?0:i<6?.094:-.17;
      link.rotation.y=.09*sin(t*1.65-i*.28)+.044;
    });
  }
  return {root,animate};
}
