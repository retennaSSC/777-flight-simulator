import {CFG, clamp} from './config.js';

// Упрощённая 6-DOF-подобная модель: поступательное движение в локальных осях,
// моменты по крену/тангажу/рысканию и интегрирование угловых скоростей.
// Это не сертифицированная таблица аэродинамики 777 и не полноценный CFD/FBW.
export class FlightPhysics {
  constructor(){this.reset();}
  reset(){
    this.p={x:0,y:CFG.start.y,z:CFG.start.z}; this.v={x:0,y:0,z:0};
    this.pitch=0; this.roll=0; this.yaw=0; this.rates={p:0,q:0,r:0};
    this.mass=CFG.mass; this.onGround=true; this.verticalSpeed=0;
    this.ias=0; this.aoa=0; this.loadFactor=1; this.lastForces={lift:0,drag:0,thrust:0};
  }
  step(dt,c){
    const V=Math.max(0.1,Math.hypot(this.v.x,this.v.y,this.v.z));
    const rho=CFG.rho0*Math.exp(-Math.max(0,this.p.y)/8500);
    const flapCL=[0,0.25,0.52,0.78,1.02][c.flaps]||0;
    const flapCD=[0,0.012,0.035,0.075,0.13][c.flaps]||0;
    const aoa=this.pitch-Math.atan2(this.v.y,Math.max(0.1,this.v.z));
    this.aoa=aoa;
    const cl=clamp(0.22+5.1*aoa+flapCL,-0.8,CFG.maxLiftCL);
    const cd=CFG.baseCD+flapCD+CFG.inducedK*cl*cl+(c.spoilers?0.12:0);
    const q=.5*rho*V*V, lift=q*CFG.wingArea*cl, drag=q*CFG.wingArea*cd;
    const thrust=c.engines?CFG.maxThrust*c.throttle*(c.reverse&&this.onGround?-0.35:1):0;
    const brake=c.brakes&&this.onGround?Math.min(0.42*this.mass*CFG.g, V*V*800):0;
    const forward=thrust-drag-brake;
    const ca=Math.cos(this.pitch), sa=Math.sin(this.pitch);
    const liftY=lift*ca, liftZ=-lift*sa;
    const gravityY=-this.mass*CFG.g;
    const ay=(liftY+gravityY)/this.mass;
    const az=(forward+liftZ)/this.mass;
    // Ground reaction and rolling resistance.
    if(this.p.y<=0.8 && this.v.y<=0 && lift<this.mass*CFG.g*1.03){
      this.p.y=.8; this.v.y=0; this.onGround=true;
      const rolling=this.v.z>0?Math.min(this.v.z*0.035,1.2):0;
      this.v.z=Math.max(0,this.v.z-rolling*dt);
    } else this.onGround=false;
    // Pitch/roll/yaw control moments; control authority increases with dynamic pressure.
    const authority=clamp(q/3500,0.08,1.5);
    const targetQ=c.pitch*0.42*authority, targetP=-c.roll*0.55*authority;
    this.rates.q+=(targetQ-this.rates.q)*Math.min(1,dt*1.8);
    this.rates.p+=(targetP-this.rates.p)*Math.min(1,dt*2.0);
    this.rates.r+=(c.yaw*0.25*authority-this.rates.r)*Math.min(1,dt*1.2);
    this.pitch=clamp(this.pitch+this.rates.q*dt,-0.45,0.55);
    this.roll=clamp(this.roll+this.rates.p*dt,-1.05,1.05);
    this.yaw+=this.rates.r*dt+Math.sin(this.roll)*Math.min(V/180,1.2)*dt;
    // Banked lift is resolved into vertical/lateral components.
    const bankLift=lift*Math.cos(this.roll);
    const lat=lift*Math.sin(this.roll)/this.mass + Math.sin(this.yaw)*0.02;
    this.v.x+=lat*dt; this.v.y+=ay*dt; this.v.z+=az*dt;
    // Drag damps lateral velocity; no artificial speed clamp.
    this.v.x*=Math.max(0,1-dt*(.08+drag/this.mass/Math.max(V,1)));
    this.p.x+=this.v.x*dt; this.p.y+=this.v.y*dt; this.p.z+=this.v.z*dt;
    if(this.p.y<.8 && this.v.y<0){this.p.y=.8;this.v.y=0;this.onGround=true;}
    this.verticalSpeed=this.v.y;
    this.ias=V*Math.sqrt(rho/CFG.rho0);
    this.loadFactor=lift*Math.cos(this.roll)/(this.mass*CFG.g);
    this.lastForces={lift,drag,thrust,weight:this.mass*CFG.g,cl,cd,q,bankLift};
  }
}
