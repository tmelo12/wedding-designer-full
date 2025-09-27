import * as THREE from 'three';

export function createMesh(type){
  if(type === 'table'){
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(3,3,0.4,32), new THREE.MeshStandardMaterial({color:0x8b5cf6}));
    top.position.y = 1.8;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,2,12), new THREE.MeshStandardMaterial({color:0x6b3ef0}));
    leg.position.y = 0.9;
    g.add(top, leg);
    g.userData = { type: 'table' };
    return g;
  } else if(type === 'chair'){
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4,0.3,1.4), new THREE.MeshStandardMaterial({color:0xf97316}));
    seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,0.2), new THREE.MeshStandardMaterial({color:0xfb923c}));
    back.position.set(0,1.2,-0.6);
    g.add(seat, back);
    g.userData = { type: 'chair' };
    return g;
  } else if(type === 'flower'){
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.2,8), new THREE.MeshStandardMaterial({color:0x2a7f4c}));
    stem.position.y = 0.6;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.28,12,12), new THREE.MeshStandardMaterial({color:0xff66aa}));
    bloom.position.y = 1.2;
    g.add(stem, bloom);
    g.userData = { type: 'flower' };
    return g;
  } else if(type === 'carpet'){
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(6,0.05,3), new THREE.MeshStandardMaterial({color:0xfff4c1}));
    mesh.userData = { type: 'carpet' };
    return mesh;
  } else if(type === 'altar'){
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(6,0.4,2), new THREE.MeshStandardMaterial({color:0xffffff}));
    base.position.y = 0.2;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.6,0.2,16,100,Math.PI), new THREE.MeshStandardMaterial({color:0xffe7f0}));
    arch.rotation.x = Math.PI/2;
    arch.position.set(0,2,0);
    g.add(base, arch);
    g.userData = { type: 'altar' };
    return g;
  }
  return new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshStandardMaterial({color:0x999}));
}
