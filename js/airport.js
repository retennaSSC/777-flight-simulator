import * as THREE from 'three';
export function createAirport(scene){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),new THREE.MeshStandardMaterial({color:0x314b3e,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.2;ground.receiveShadow=true;scene.add(ground);
  function runway(x,z,angle=0,len=4200,width=65){
    const group=new THREE.Group();group.position.set(x,.02,z);group.rotation.y=angle;scene.add(group);
    const asphalt=new THREE.Mesh(new THREE.PlaneGeometry(width,len),new THREE.MeshStandardMaterial({color:0x343b42,roughness:.95}));
    asphalt.rotation.x=-Math.PI/2;asphalt.receiveShadow=true;group.add(asphalt);
    const paint=new THREE.MeshStandardMaterial({color:0xf1f0df});
    for(let i=0;i<18;i++){const mark=new THREE.Mesh(new THREE.PlaneGeometry(1.1,24),paint);mark.rotation.x=-Math.PI/2;mark.position.set(0,.035,-len/2+160+i*220);group.add(mark);}
    for(const side of [-1,1]){const edge=new THREE.Mesh(new THREE.PlaneGeometry(1.2,len),paint);edge.rotation.x=-Math.PI/2;edge.position.set(side*(width/2-3),.035,0);group.add(edge);}
    return group;
  }
  runway(-250,-900,0);runway(250,-900,0);runway(1250,-500,-.48,3600,58);
  const taxiMat=new THREE.MeshStandardMaterial({color:0x555d5d});
  const taxi=new THREE.Mesh(new THREE.PlaneGeometry(900,18),taxiMat);taxi.rotation.x=-Math.PI/2;taxi.position.set(0,.01,1400);scene.add(taxi);
  const grid=new THREE.GridHelper(10000,100,0x557064,0x40584c);grid.position.y=-.19;scene.add(grid);
}
