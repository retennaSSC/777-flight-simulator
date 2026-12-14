import {K} from './config.js';
const fmt=(n,d=0)=>Number.isFinite(n)?n.toFixed(d):'—';
export function updateInstruments(f,c){
  document.getElementById('ias').textContent=fmt(f.ias*K.msToKt,0);
  document.getElementById('altitude').textContent=fmt(f.p.y*K.mToFt,0);
  document.getElementById('vspeed').textContent=fmt(f.verticalSpeed*K.mToFt*60,0);
  document.getElementById('heading').textContent=String(Math.round((f.yaw*180/Math.PI+360)%360)).padStart(3,'0');
  document.getElementById('aoa').textContent=fmt(f.aoa*180/Math.PI,1);
  document.getElementById('thrustValue').textContent=Math.round(c.throttle*100)+'%';
  document.getElementById('phase').textContent=f.onGround?'GROUND':'AIRBORNE';
}
