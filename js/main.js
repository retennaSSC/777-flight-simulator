import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {CFG} from './config.js';
import {FlightPhysics} from './physics.js';
import {createAircraft,updateAircraftVisuals} from './aircraft.js';
import {createAirport} from './airport.js';
import {setupControls} from './controls.js';
import {updateInstruments} from './instruments.js';

const canvas=document.getElementById('view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb8c9);scene.fog=new THREE.Fog(0x9bb8c9,3500,11000);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,18000);camera.position.set(90,65,125);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enabled=false;
scene.add(new THREE.HemisphereLight(0xd8efff,0x344333,2.0));
const sun=new THREE.DirectionalLight(0xfff2d8,2.4);sun.position.set(-500,900,-700);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
createAirport(scene);
const aircraft=createAircraft();scene.add(aircraft);
const physics=new FlightPhysics();
let controlsState={throttle:0,pitch:0,roll:0,yaw:0,flaps:0,gear:true,spoilers:false,brakes:false,reverse:false,engines:false};
let cameraMode=0;
setupControls(s=>{if(s.camera){cameraMode=(cameraMode+1)%3;return;}controlsState=s;});
document.getElementById('cameraBtn').addEventListener('click',()=>{cameraMode=(cameraMode+1)%3;});
const menu=document.getElementById('menu');
document.getElementById('menuButton').onclick=()=>menu.classList.remove('hidden');
document.getElementById('closeMenu').onclick=()=>menu.classList.add('hidden');
document.getElementById('resume').onclick=()=>menu.classList.add('hidden');
document.getElementById('reset').onclick=()=>{physics.reset();menu.classList.add('hidden');toast('Самолёт возвращён на стартовую позицию');};
document.getElementById('help').onclick=()=>document.getElementById('helpText').classList.toggle('hidden');
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.style.opacity=1;setTimeout(()=>t.style.opacity=0,1900);}
document.getElementById('cameraBtn').addEventListener('click',()=>toast(['Камера преследования','Вид сбоку','Вид из кабины'][cameraMode]));
let previous=performance.now(),acc=0;
function animate(now){
  requestAnimationFrame(animate);
  const frame=Math.min((now-previous)/1000,.05);previous=now;acc+=frame;
  // Fixed-step integration improves stability across mobile frame-rate changes.
  while(acc>=1/120){physics.step(1/120,controlsState);acc-=1/120;}
  const p=physics.p;
  aircraft.position.set(p.x,p.y,p.z);
  aircraft.rotation.order='YXZ';aircraft.rotation.y=physics.yaw;aircraft.rotation.x=physics.pitch;aircraft.rotation.z=physics.roll;
  updateAircraftVisuals(aircraft,controlsState,frame);
  if(cameraMode===0){const offset=new THREE.Vector3(65,30,85).applyAxisAngle(new THREE.Vector3(0,1,0),physics.yaw);camera.position.lerp(new THREE.Vector3(p.x,p.y,p.z).add(offset),.045);camera.lookAt(p.x,p.y,p.z);}
  else if(cameraMode===1){const offset=new THREE.Vector3(0,20,115).applyAxisAngle(new THREE.Vector3(0,1,0),physics.yaw);camera.position.lerp(new THREE.Vector3(p.x,p.y,p.z).add(offset),.04);camera.lookAt(p.x,p.y,p.z);}
  else{const cockpit=new THREE.Vector3(0,2, -22).applyEuler(aircraft.rotation).add(aircraft.position);camera.position.lerp(cockpit,.12);camera.lookAt(cockpit.clone().add(new THREE.Vector3(0,0,-100).applyEuler(aircraft.rotation)));}
  orbit.update();updateInstruments(physics,controlsState);
  document.getElementById('flapValue').textContent=controlsState.flaps;
  document.getElementById('gearValue').textContent=controlsState.gear?'DOWN':'UP';
  document.getElementById('spoilerValue').textContent=controlsState.spoilers?'DEPLOY':'0%';
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
document.getElementById('loading').style.display='none';
toast('Добро пожаловать на борт 777');
