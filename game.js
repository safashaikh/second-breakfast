import * as T from 'three';
import newDay from './rules.js';
import {ball,group,shadow} from './shapes';
import {makeCat} from './cat';
import {buildWorld,human} from './world';
import {sound,soundOn} from './audio';

const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas');
if(!canvas.getContext('webgl2')){
  $('error').textContent='This game needs WebGL 2. Enable graphics acceleration in your browser.';
  throw Error('WebGL 2 unavailable');
}
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.025,60);
const world=buildWorld(scene),cats=[],shade=shadow(scene,.55,1.09);
const names=['Ben','Maya','Sam'];
const routes=[[[.8,-.46],[1.12,-1.97],[3.05,-1.97],[1.12,-1.97],[.6,2.7],[.8,-.46]],
  [[-2.7,-2.05],[-2.6,1.6],[-.48,2.5],[-.48,6],[-2.73,5.55],[-.48,6],[-.48,2.5],[-2.6,1.6]],
  [[1.1,-7],[-1.68,-8.26],[0,-5.55],[0,-2.3],[-1.47,-.91],[0,-2.3],[0,-5.55]]];
const tasks=['Cook breakfast','Relax by the sofa','Play outside'];
let residents=[];
Promise.all(names.map((_,id)=>human(scene,id))).then(models=>{
  residents=models;$('start').disabled=false;
}).catch(()=>{$('error').textContent='The household models could not load. Reload the game.'});
const food=group(scene);
for(let i=0;i<17;i++)ball(food,i%2?0x9f522f:0x6d3518,.068*Math.sin(i),.02+i%4*.014,.057*Math.cos(i),.028,.02,.023);
let cat,home,players=[],day,playing=false,near=-1,action=null;
let overlay=null,muted=false,stalking=false,ground=0,pose='idle',poseUntil=0,interactWith=null;
let lastStep=0,chirp=0,doorUntil=0,flight=0,noticeUntil=0,cupFall=0;
const completed=new Set();
let yaw=0,pitch=.27,vy=0,time=0,speed=0;
const keys=new Set(),stick=new T.Vector2(),target=new T.Vector3();
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
}
resize();addEventListener('resize',resize);
function choose(id,select){
  const buttons=[...$(id).children];
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',item===b));select(i);
  });buttons[0].click();
}
function preview(){
  players=[];residents.forEach(r=>r.person.visible=false);food.visible=false;
  cat.root.position.set(0,0,1.9);cat.root.rotation.y=-.87;
  $('end').hidden=true;$('menu').hidden=false;
  world.light(700);
}
choose('coat',i=>{
  if(cat)cat.root.visible=false;
  cat=cats[i]??=makeCat(scene,i);
  cat.root.visible=true;canvas.dataset.cat=cat.root.name;preview();
});
choose('home',i=>home=i);
function score(){
  const h=Math.floor(day.minute/60),m=String(Math.floor(day.minute%60)).padStart(2,'0');
  const text=`${(h-1)%12+1}:${m} ${h<12?'AM':'PM'} · ${day.Meal} meal${day.Meal===1?'':'s'} · ${day.Treat} treat${day.Treat===1?'':'s'}`;
  if($('score').textContent!==text){$('score').textContent=text;world.light(day.minute)}
}
function notice(text){$('message').textContent=text;noticeUntil=time+3.8}
function achieve(goal){if(!completed.has(goal)){completed.add(goal);notice('✓ '+goal)}}
function setPose(value,seconds=Infinity){pose=value;poseUntil=time+seconds;canvas.dataset.pose=value}
function paused(panel){
  overlay=panel;keys.clear();resetStick();
  $('pausePanel').hidden=panel!=='pause';$('statsPanel').hidden=panel!=='stats';
  if(panel==='stats'){
    $('catName').textContent=cat.root.name+' · '+day.points+' points';
    $('meters').textContent=`Hunger ${Math.round(day.hunger)}% · Energy ${Math.round(day.energy)}%\nMeals at 7 AM, noon and 6 PM. The day ends at 10 PM.`;
    $('family').textContent=players.map(i=>`${names[i]} · ${residents[i].task} · Bond ${day.memory[i].bond}`).join('\n');
    $('objectives').textContent=['Second breakfast','Catch the bird','Climb the cat tree','Bat the toy','Nap on the bed','Knock over the cup','Hide in the box'].map(x=>(completed.has(x)?'✓ ':'○ ')+x).join('\n');
  }
}
$('pause').onclick=()=>paused('pause');$('stats').onclick=()=>paused('stats');
$('resume').onclick=$('back').onclick=()=>paused(null);
$('mute').onclick=()=>{muted=!muted;soundOn(!muted,!!homeCoat());$('mute').textContent=muted?'Sound off':'Sound on'};
function homeCoat(){return cat===cats[1]}
$('start').onclick=()=>{
  day=newDay();playing=true;action=null;near=-1;yaw=vy=speed=0;pitch=.17;
  paused(null);completed.clear();setPose('idle');ground=flight=cupFall=doorUntil=0;stalking=false;
  world.cup.position.set(2.57,1.14,.51);world.cup.rotation.z=0;world.toy.position.set(-1.58,.1,.58);
  world.bird.position.set(0,.21,-8.4);food.visible=false;interactWith=null;
  soundOn(!muted,homeCoat());
  cat.root.position.set(0,0,2);cat.root.rotation.y=Math.PI;
  players=home===2?[0,1,2]:[home];
  players.forEach((id,i)=>{
    const r=residents[id],route=routes[i];r.person.visible=true;r.person.position.set(route[0][0],0,route[0][1]);
    Object.assign(r,{route,next:1,until:time+12+i*3,task:tasks[i],step:0});
  });
  $('menu').hidden=true;$('hud').hidden=false;notice('Follow a human’s cue for breakfast.');score();
};
function finish(){
  playing=false;action=null;paused(null);setPose('idle');
  $('hud').hidden=true;$('end').hidden=false;
  $('points').textContent=`${day.points} points`;
  $('summary').textContent=`Meals: ${day.Meal} × 3 · Treats: ${day.Treat} · Goals: ${completed.size}/7`;
}
$('finish').onclick=finish;$('again').onclick=preview;
function interact(move){
  if(!playing||overlay||action||vy)return;
  if(near<0){sound(move===0?'meow':'purr');setPose(move===0?'meow':'purr',1);return}
  const p=cat.root.position,person=residents[near].person.position;
  cat.root.rotation.y=Math.atan2(person.x-p.x,person.z-p.z);
  action={id:near,move,start:time,from:p.clone(),cue:day.cue(near)};setPose(['meow','blink','rub','purr'][move]);
  if(move!==1)sound(move===0?'meow':'purr');
  $('actions').hidden=true;$('message').textContent='';
}
Array.from($('actions').children).forEach((b,i)=>b.onclick=()=>interact(i));
function jump(){if(playing&&!overlay&&!action&&!vy){setPose('jump');vy=5.25}}
$('jump').onclick=jump;
function rest(key){
  if(action||vy)return;
  paused(null);
  if(key==='stalk'){stalking=!stalking;notice(stalking?'Stalking · move quietly':'Walking');return}
  if(key==='sleep'&&pose==='sleep'){setPose('idle');return}
  if(key==='sleep'&&ground>.6&&cat.root.position.z>5)achieve('Nap on the bed');
  setPose(key,key==='sleep'?6:2.4);sound('purr');
}
$('groom').onclick=()=>rest('groom');$('nap').onclick=()=>rest('sleep');$('stalk').onclick=()=>rest('stalk');
$('use').onclick=()=>interactWith?.run();
addEventListener('keydown',e=>{
  if(!playing)return;
  if(e.code==='Escape'||e.code==='Tab'){
    e.preventDefault();if(!e.repeat)paused(overlay?null:e.code==='Escape'?'pause':'stats');return;
  }
  if(overlay||e.repeat)return;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}
  if(['1','2','3','4'].includes(e.key))interact(Number(e.key)-1);
  if(e.code==='KeyM')interact(0);
  if(e.code==='KeyR')interact(2);
  if(e.code==='KeyP')interact(3);
  if(e.code==='KeyZ')rest('sleep');
  if(e.code==='KeyG')rest('groom');
  if(e.code==='KeyE'||e.code==='KeyF')interactWith?.run();
  keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();resetStick()});
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove=e=>{
  if(playing&&!overlay&&canvas.hasPointerCapture(e.pointerId)){
    yaw+=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.005,-.05,1.08);
  }
};
const joystick=$('stick');
function resetStick(){stick.set(0,0);joystick.firstChild.style.transform=''}
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)};
joystick.onpointermove=e=>{
  if(!joystick.hasPointerCapture(e.pointerId))return;
  const rect=joystick.getBoundingClientRect();
  stick.set((e.clientX-rect.left-54)/38,(e.clientY-rect.top-54)/38).clampLength(0,1);
  joystick.firstChild.style.transform=`translate(${stick.x*35}px,${stick.y*35}px)`;
};
joystick.onlostpointercapture=resetStick;
function available(x,z){
  const h=world.height(x,z);
  return h<1.4&&h<=cat.root.position.y+.02&&players.every(id=>{
    const p=residents[id].person.position;return Math.hypot(x-p.x,z-p.z)>.5;
  });
}
function moveCat(dt){
  const p=cat.root.position;
  const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x;
  const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))-stick.y;
  const dx=side*Math.cos(yaw)+forward*Math.sin(yaw),dz=side*Math.sin(yaw)-forward*Math.cos(yaw);
  const length=Math.hypot(dx,dz),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||stick.length()>.9;
  const quiet=stalking||keys.has('ControlLeft')||keys.has('ControlRight');
  const rate=(quiet?.76:run&&day.energy>0?3.5:1.48)/Math.max(1,length);
  speed=0;
  if(action?.move===2&&!ground&&time-action.start<.65){
    const q=residents[action.id].person.position;
    const dest=action.from.clone().lerp(q,Math.min(1,(time-action.start)/.54)*(1-.46/q.distanceTo(action.from)));
    if(available(dest.x,dest.z)){speed=Math.min(2,p.distanceTo(dest)/dt);p.copy(dest)}
  }
  if(!action&&length>.08){
    const delta=Math.atan2(dx,dz)-cat.root.rotation.y;
    cat.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*13);
    const oldX=p.x,oldZ=p.z,x=p.x+dx*dt*rate,z=p.z+dz*dt*rate;
    if(available(x,p.z))p.x=x;
    if(available(p.x,z))p.z=z;
    speed=Math.hypot(p.x-oldX,p.z-oldZ)/Math.max(.001,dt);
    if(!vy)setPose(quiet?'stalk':speed>2?'run':'walk');
    if(!vy&&speed>.1&&time>lastStep){sound(p.z<-4||p.z>9?'grass':'step');lastStep=time+(run?.15:.29)}
  }else if(!action&&['walk','stalk','run'].includes(pose))setPose('idle');
  ground=world.height(p.x,p.z);
  if(vy||p.y>ground){
    vy-=9.8*dt;p.y+=vy*dt;
    if(p.y<=ground){vy=0;p.y=ground;setPose('idle');sound('land');if(ground===1.23&&p.z<-2)achieve('Climb the cat tree')}
  }
  canvas.dataset.air=String(!!vy);
}
function updatePeople(dt){
  const p=cat.root.position;
  let distance=Infinity,closest=-1;
  for(const id of players){
    const r=residents[id],{person,react}=r,q=person.position;
    const [x,z]=r.route[r.next],remaining=Math.hypot(x-q.x,z-q.z);
    const moving=time>=r.until&&action?.id!==id&&remaining>.045&&p.distanceTo(q)>1.62;
    if(time>=r.until&&remaining<=.045){
      r.next=(r.next+1)%r.route.length;r.until=time+6+id*2;
      r.task=q.z<-4?'Watch birds':q.z>5?'Make the bed':q.x>1.7?'Prepare food':q.x<-1?'Relax':'Walk around';
      if(q.x>1.7){doorUntil=time+2;sound('door')}
    }
    if(moving){
      const step=Math.min(remaining,dt*.88);q.x+=(x-q.x)*step/remaining;q.z+=(z-q.z)*step/remaining;
      r.step+=step*6.4;r.task='Walk around';
    }
    const d=p.distanceTo(q);
    if(d<distance){distance=d;closest=id}
    const angle=Math.atan2((moving?x:p.x)-q.x,(moving?z:p.z)-q.z)-person.rotation.y;
    if(moving||d<2.4)person.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,8*dt);
    const age=action?.id===id?time-action.start:0;
    react(time,Math.sin(Math.min(Math.PI,Math.max(0,age-.42)*2.62)),moving?Math.sin(r.step):0);
  }
  near=distance<1.58&&world.clear(p,residents[closest].person.position)?closest:-1;
  $('place').textContent=p.z<-4?'Yard':p.z>9?'Front yard':p.z>4?p.x<-1?'Bedroom':p.x>1?'Bathroom':'Hall':p.x>1.6?'Kitchen':p.x<-1.2?'Living room':'House';
  $('actions').hidden=near===-1||!!action||!!vy||pose==='sleep';
  if(action){
    const age=time-action.start;
    if(age>.74&&!action.result){
      const q=residents[action.id].person.position;
      const witnesses=players.filter(i=>i!==action.id&&residents[i].person.position.distanceTo(q)<3.1&&world.clear(q,residents[i].person.position));
      const result=action.result=day.request(action.id,action.move,witnesses);
      const replies={Miss:'Try something else.',Repeat:'I know that trick!',Full:'I just fed you!',Witness:'I saw you get fed!'};
      action.won=result==='Meal'||result==='Treat';
      if(action.won){
        sound('food');notice(`${names[action.id]} gave you a ${result.toLowerCase()}!`);
        if(day.doubleBreakfast)achieve('Second breakfast');
      }else notice(`${names[action.id]}: “${replies[result]}”`);
      score();
    }
    if(action.won){
      food.visible=true;food.scale.setScalar(action.result==='Meal'?1:.53);
      const progress=Math.min(1,(age-.74)/.51);
      target.set(Math.sin(cat.root.rotation.y)*.33,0,Math.cos(cat.root.rotation.y)*.33).add(p);
      food.position.copy(residents[action.id].person.position).lerp(target,progress);
      food.position.y=.85*(1-progress*progress)+ground*progress;
      if(progress===1&&pose!=='eat'){setPose('eat');sound('eat');day.eat(action.result)}
    }
    if(age>(action.won?2.32:1.31)){action=null;food.visible=false;setPose('idle')}
    return;
  }
  const q=residents[closest].person.position;
  const bearing=Math.atan2(q.x-p.x,p.z-q.z)-yaw;
  const arrow='↑↗→↘↓↙←↖'[(Math.round(bearing*4/Math.PI)%8+8)%8];
  const cue=['cups an ear to listen','looks into your eyes','offers a leg to rub','wants to hear you purr'][day.cue(closest)];
  const wait=Math.ceil(32+Math.max(day.memory[closest].fed,day.memory[closest].seen)-day.minute);
  $('hint').textContent=pose==='sleep'?'Napping · Move to wake up':near<0?`${arrow}  ${names[closest]} · ${distance.toFixed(1)} m`:wait>0?`${names[near]} remembers · ${wait} min`:`${day.mealtime?'Mealtime! ':''}${names[near]} ${cue}.`;
}
function objects(dt){
  const p=cat.root.position,{door,toy,cup,bird,wings,carton,water,bowl}=world;
  if(time>noticeUntil)$('message').textContent='';
  if(time>poseUntil)setPose('idle');
  if(time>chirp){if(p.z<-3||p.z>8){sound('bird');sound('wind')}chirp=time+4+Math.random()*5}
  door.rotation.y=T.MathUtils.damp(door.rotation.y,time<doorUntil?1.32:0,6,dt);
  if(cupFall){
    const t=Math.min(time-cupFall,.68);cup.position.x=2.57-.91*t;cup.position.y=Math.max(.09,1.14-4.9*Math.max(0,t-.2)**2);cup.rotation.z=2.31*t;
  }
  if(flight){
    const t=Math.min((time-flight)/3,1);bird.position.set(2.35*Math.sin(t*Math.PI*2),.21+2*Math.sin(t*Math.PI),-8.4+Math.sin(t*Math.PI)*1.6);
    if(t===1)flight=0;
  }else if(p.distanceTo(bird.position)<1.86&&speed>.85){flight=time;sound('bird')}
  wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(flight?Math.sin(time*24):0)});
  interactWith=null;
  const offer=(object,range,label,run)=>{
    if(!interactWith&&p.distanceTo(object.position)<range&&world.clear(p,object.position))interactWith={label,run};
  };
  if(!action&&!vy){
    offer(water,.66,'Drink',()=>{day.energy=Math.min(100,day.energy+8);setPose('eat',1.2);sound('water');notice('A cool drink · +8 energy')});
    offer(bowl,.78,'Check bowl',()=>{if(day.hunger<80)notice('Empty bowl. Ask a human.');else{day.eat('Treat');setPose('eat',1.2);sound('eat');notice('A few crumbs were left.')}});
    offer(carton,1.02,'Hide in box',()=>{p.copy(carton.position);setPose('sleep',4);achieve('Hide in the box')});
    offer(toy,.94,'Bat the toy',()=>{toy.position.x=toy.position.x<-1.8?-.92:-2.46;toy.position.z=1.1-toy.position.z;setPose('groom',.45);sound('land');achieve('Bat the toy')});
    if(!cupFall&&p.y>.6)offer(cup,.8,'Knock over cup',()=>{cupFall=time;sound('food');achieve('Knock over the cup')});
    if(!flight)offer(bird,1.04,'Pounce',()=>{flight=time;jump();sound('bird');achieve('Catch the bird')});
    offer(door,1.92,'Open fridge',()=>{doorUntil=time+3;sound('door');notice('The humans keep treats on the top shelf.')});
    if(p.x<-2.85&&p.z>-1.2&&p.z<2)interactWith={label:'Scratch sofa',run:()=>{setPose('groom',1.6);sound('grass');notice('The sofa has a new scratch.')}};
  }
  $('use').hidden=!interactWith;
  if(interactWith)$('use').textContent='E · '+interactWith.label;
}
function follow(){
  const p=cat.root.position;
  target.copy(p);target.y+=.39;
  const dx=-Math.sin(yaw)*Math.cos(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
  let r=.12;
  while(r<(camera.aspect<.85?2.22:1.72)&&world.height(p.x+dx*r,p.z+dz*r,.09)<=target.y+r*Math.sin(pitch))r+=.04;
  canvas.dataset.camera=r<1.1?'close':'chase';
  camera.position.set(p.x+dx*r,Math.min(3.08,target.y+r*Math.sin(pitch)+Math.max(0,1.17-r)*.96),p.z+dz*r);
  camera.lookAt(target);
}
let previous=performance.now();
function frame(now){
  const dt=Math.min(.08,(now-previous)/1000);previous=now;
  if(overlay||document.hidden||!cat){requestAnimationFrame(frame);return}
  time+=dt;
  if(playing){
    day.advance(dt,pose==='sleep',speed>2);
    if(day.over){finish();requestAnimationFrame(frame);return}
    moveCat(dt);objects(dt);updatePeople(dt);follow();score();
  }
  else if(!$('menu').hidden){
    const portrait=camera.aspect<.8;
    camera.position.set(0,.43,1.9+(portrait?.79/camera.aspect:Math.max(.94,1.04/camera.aspect)));
    camera.lookAt(portrait?target.set(-.012,-.085,1.9):target.set(-.208*camera.aspect,.308,1.9));
  }
  const progress=action?Math.min(1,(time-action.start)/.88):0;
  cat.animate(time,dt,playing?speed:0,playing&&!!vy,action?.move,progress,!$('menu').hidden,pose);
  shade.position.set(cat.root.position.x,(playing?ground:0)+.012,cat.root.position.z);shade.rotation.y=cat.root.rotation.y;
  shade.material.opacity=Math.max(.1,1-cat.root.position.y+(playing?ground:0));
  renderer.render(scene,camera);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
