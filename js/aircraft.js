import * as THREE from 'three';
export function createAircraft(){
  const root=new THREE.Group(), white=new THREE.MeshStandardMaterial({color:0xe8edf2,roughness:.48,metalness:.18});
  const dark=new THREE.MeshStandardMaterial({color:0x182634,roughness:.65});
  const glass=new THREE.MeshStandardMaterial({color:0x102c42,metalness:.35,roughness:.18});
  const blue=new THREE.MeshStandardMaterial({color:0x1875a8,roughness:.4,metalness:.25});
  const rubber=new THREE.MeshStandardMaterial({color:0x101419,roughness:.9});
  function mesh(geo,mat,parent=root){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  // Fuselage assembled from tapered sections along local Z (nose is -Z).
  const fuselage=mesh(new THREE.CylinderGeometry(2.35,2.7,46,16,1,true),white);
  fuselage.rotation.x=Math.PI/2; fuselage.position.z=0;
  const nose=mesh(new THREE.ConeGeometry(2.35,9,16),white);nose.rotation.x=-Math.PI/2;nose.position.z=-27;
  const tail=mesh(new THREE.ConeGeometry(2.45,8,16),white);tail.rotation.x=Math.PI/2;tail.position.z=27;
  const wingShape=new THREE.Shape(); wingShape.moveTo(-5,-4);wingShape.lineTo(5,-4);wingShape.lineTo(32,9);wingShape.lineTo(31,12);wingShape.lineTo(8,5);wingShape.lineTo(-8,5);wingShape.lineTo(-31,12);wingShape.lineTo(-32,9);wingShape.closePath();
  const wing=mesh(new THREE.ExtrudeGeometry(wingShape,{depth:.38,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.12,bevelThickness:.1}),white);
  wing.rotation.x=Math.PI/2;wing.position.y=-.3;wing.position.z=0;
  // Tailplane and vertical fin.
  const tailplane=mesh(new THREE.BoxGeometry(27,.28,5),white);tailplane.position.set(0,2.4,22);
  const fin=mesh(new THREE.BoxGeometry(.35,8,5.5),blue);fin.position.set(0,6,23);
  const finTip=mesh(new THREE.BoxGeometry(.38,2.1,3.8),white);finTip.position.set(0,10.8,23);
  // Engine nacelles, pylons and fan discs.
  const engines=[];
  for(const x of [-10.5,10.5]){
    const pod=new THREE.Group();pod.position.set(x,-2.1,1);
    const nac=mesh(new THREE.CylinderGeometry(1.65,1.8,8,20),dark,pod);nac.rotation.x=Math.PI/2;
    const intake=mesh(new THREE.TorusGeometry(1.65,.18,8,24),white,pod);intake.position.z=-4;
    const fan=mesh(new THREE.CircleGeometry(1.42,16),new THREE.MeshStandardMaterial({color:0x526777,metalness:.7,roughness:.35}),pod);fan.position.z=-4.05;
    root.add(pod);engines.push(pod);
  }
  // Cockpit windows.
  for(let i=0;i<5;i++){const w=mesh(new THREE.BoxGeometry(.72,.12,.65),glass);w.position.set((i-2)*.82,1.55,-28.5);}
  // Main landing gear: two six-wheel bogies, three wheels per side of each bogie.
  const gearParts=[];
  for(const side of [-1,1]){
    const strut=mesh(new THREE.CylinderGeometry(.13,.18,3.3,8),dark);strut.position.set(side*7,-2.1,8);
    const bogie=new THREE.Group();bogie.position.set(side*7,-3.65,8.7);root.add(bogie);
    for(let i=0;i<3;i++){
      for(const pair of [-1,1]){
        const wheel=mesh(new THREE.CylinderGeometry(.62,.62,.32,12),rubber,bogie);
        wheel.rotation.z=Math.PI/2;
        wheel.position.set(pair*.48,0,(i-1)*1.25);
      }
    }
    gearParts.push(strut,bogie);
  }
  const noseStrut=mesh(new THREE.CylinderGeometry(.11,.14,2.3,8),dark);noseStrut.position.set(0,-1.8,-20);
  const noseGear=new THREE.Group();noseGear.position.set(0,-2.9,-20.4);root.add(noseGear);
  for(const s of [-1,1]){const w=mesh(new THREE.CylinderGeometry(.42,.42,.24,12),rubber,noseGear);w.rotation.z=Math.PI/2;w.position.x=s*.2;}
  gearParts.push(noseStrut,noseGear);
  // Flap panels and spoilers are visible moving surfaces.
  const flaps=[], spoilers=[];
  for(const side of [-1,1]){
    const f=mesh(new THREE.BoxGeometry(11,.12,2.5),blue);f.position.set(side*20,-.18,5);flaps.push(f);
    for(let j=0;j<3;j++){const s=mesh(new THREE.BoxGeometry(5,.12,1.3),dark);s.position.set(side*(10+j*5),.05,-1+j*2);spoilers.push(s);}
  }
  root.scale.setScalar(.78);
  root.userData={gearParts,flaps,spoilers,engines,gearDown:true};
  return root;
}
export function updateAircraftVisuals(aircraft,state,dt){
  const u=aircraft.userData;
  u.gearParts.forEach(p=>{p.visible=state.gear;});
  u.flaps.forEach(f=>{f.rotation.x=-state.flaps*.12;});
  u.spoilers.forEach(s=>{s.rotation.x=state.spoilers?-.42:0;});
  u.engines.forEach(e=>{e.rotation.y+=dt*(state.engines?state.throttle*18:0);});
}
