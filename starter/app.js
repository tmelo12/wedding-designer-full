// app.js (module)
import * as THREE from 'https://unpkg.com/three@0.150.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.150.0/examples/jsm/controls/OrbitControls.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(canvas.clientWidth || 800, canvas.clientHeight || 600, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf7fbff);

const camera = new THREE.PerspectiveCamera(60, 2, 0.1, 2000);
camera.position.set(0, 20, 30);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0,0,0);
controls.update();

// luz
const hemi = new THREE.HemisphereLight(0xffffff, 0x8888aa, 0.9);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 0.7);
dir.position.set(10, 30, 10);
scene.add(dir);

// chão
const groundGeo = new THREE.PlaneGeometry(200,200);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2f5592, side: THREE.DoubleSide });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
scene.add(ground);

// grid
const grid = new THREE.GridHelper(100, 20, 0xdddddd, 0xeeeeee);
scene.add(grid);

// raycaster
const ray = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// scene objects container
const objects = []; // store meshes with metadata

// helper to create items
function createItem(type){
  let mesh;
  if(type === 'table'){
    const topGeo = new THREE.CylinderGeometry(3,3,0.4,32);
    const legGeo = new THREE.CylinderGeometry(0.2,0.2,3,12);
    const topMat = new THREE.MeshStandardMaterial({ color:0x8b5cf6 });
    const legMat = new THREE.MeshStandardMaterial({ color:0x6b3ef0 });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = 1.8;
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.y = 0.9;
    mesh = new THREE.Group();
    mesh.add(top, leg);
    mesh.userData.type = 'table';
  } else if(type === 'chair'){
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4,0.3,1.4), new THREE.MeshStandardMaterial({color:0xf97316}));
    seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,0.2), new THREE.MeshStandardMaterial({color:0xfb923c}));
    back.position.set(0,1.2,-0.6);
    const legMat = new THREE.MeshStandardMaterial({color:0x7c2d12});
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.2,1,0.2), legMat);
    legs.position.set(0.6,0,0.6);
    mesh = new THREE.Group();
    mesh.add(seat, back);
    // add four simple legs as small boxes to visually represent
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.2,1,0.2), legMat); l1.position.set(0.6,0,0.6);
    const l2 = l1.clone(); l2.position.set(-0.6,0,0.6);
    const l3 = l1.clone(); l3.position.set(0.6,0,-0.6);
    const l4 = l1.clone(); l4.position.set(-0.6,0,-0.6);
    mesh.add(l1,l2,l3,l4);
    mesh.userData.type = 'chair';
  } else if(type === 'flower'){
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.2,8), new THREE.MeshStandardMaterial({color:0x2a7f4c}));
    stem.position.y = 0.6;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.28,12,12), new THREE.MeshStandardMaterial({color:0xff66aa, emissive:0x330011}));
    bloom.position.y = 1.2;
    mesh = new THREE.Group();
    mesh.add(stem, bloom);
    mesh.userData.type = 'flower';
  } else if(type === 'carpet'){
    const geo = new THREE.BoxGeometry(6, 0.05, 3);
    const mat = new THREE.MeshStandardMaterial({color:0xfff4c1});
    mesh = new THREE.Mesh(geo, mat);
    mesh.userData.type = 'carpet';
  } else if(type === 'altar'){
    const base = new THREE.Mesh(new THREE.BoxGeometry(6,0.4,2), new THREE.MeshStandardMaterial({color:0xffffff}));
    base.position.y = 0.2;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.6,0.2,16,100,Math.PI), new THREE.MeshStandardMaterial({color:0xffe7f0}));
    arch.rotation.x = Math.PI/2;
    arch.position.set(0,2,0);
    mesh = new THREE.Group();
    mesh.add(base, arch);
    mesh.userData.type = 'altar';
  } else {
    mesh = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshStandardMaterial({color:0x999}));
    mesh.userData.type = 'unknown';
  }
  mesh.castShadow = true;
  mesh.position.set(0,0,0);
  return mesh;
}

// dragging from palette -> drop on canvas
const paletteItems = document.querySelectorAll('.palette-item');
paletteItems.forEach(el=>{
  el.addEventListener('dragstart', (ev)=>{
    ev.dataTransfer.setData('text/plain', el.dataset.type);
    // set drag image to a small canvas
    const d = document.createElement('canvas'); d.width=64; d.height=32;
    const ctx=d.getContext('2d'); ctx.fillStyle='#eee'; ctx.fillRect(0,0,64,32);
    ctx.fillStyle='#333'; ctx.fillText(el.textContent,4,18);
    ev.dataTransfer.setDragImage(d, 16, 16);
  });
});

// canvas drop handling
renderer.domElement.addEventListener('dragover', (ev)=>{
  ev.preventDefault();
});
renderer.domElement.addEventListener('drop', (ev)=>{
  ev.preventDefault();
  const type = ev.dataTransfer.getData('text/plain');
  // compute mouse
  const rect = renderer.domElement.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  mouse.set(x,y);
  ray.setFromCamera(mouse, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
  const intersect = new THREE.Vector3();
  ray.ray.intersectPlane(plane, intersect);
  const item = createItem(type);
  item.position.copy(intersect);
  // lift small items a bit
  if(item.userData.type === 'flower' || item.userData.type === 'chair') item.position.y = 0;
  scene.add(item);
  objects.push(item);
  selectObject(item);
});

// selection and dragging existing objects
let selected = null;
let isPointerDown = false;
let dragOffset = new THREE.Vector3();
renderer.domElement.addEventListener('pointerdown', (ev)=>{
  // prevent when starting drag from palette
  if(ev.button !== 0) return;
  isPointerDown = true;
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  ray.setFromCamera(mouse, camera);
  // check intersects
  const intersects = ray.intersectObjects(objects.flatMap(g => (g.isGroup ? g.children : [g])), true);
  if(intersects.length > 0){
    // find top-level parent Group or Mesh
    const picked = intersects[0].object;
    let parent = picked;
    while(parent && !objects.includes(parent)) parent = parent.parent;
    if(parent){
      selectObject(parent);
      // compute offset between click point and object position
      const plane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
      const p = new THREE.Vector3();
      ray.ray.intersectPlane(plane, p);
      dragOffset.copy(selected.position).sub(p);
    }
  } else {
    selectObject(null);
  }
});

renderer.domElement.addEventListener('pointermove', (ev)=>{
  if(!isPointerDown || !selected) return;
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  ray.setFromCamera(mouse, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
  const p = new THREE.Vector3();
  ray.ray.intersectPlane(plane, p);
  selected.position.copy(p.add(dragOffset));
});

window.addEventListener('pointerup', ()=>{ isPointerDown=false; });

// keyboard actions (delete, rotate)
window.addEventListener('keydown', (ev)=>{
  if(ev.key === 'Delete' || ev.key === 'Backspace'){
    if(selected){
      scene.remove(selected);
      const idx = objects.indexOf(selected);
      if(idx >= 0) objects.splice(idx,1);
      selected = null;
    }
  } else if(ev.key === 'r' && selected){
    selected.rotation.y += Math.PI/8;
  }
});

// selection visual helper
const bboxHelper = new THREE.BoxHelper();
bboxHelper.visible = false;
scene.add(bboxHelper);
function selectObject(obj){
  selected = obj;
  if(selected){
    bboxHelper.setFromObject(selected);
    bboxHelper.visible = true;
  } else {
    bboxHelper.visible = false;
  }
}

// saving/loading project (simple JSON)
function serializeScene(){
  return objects.map(o => {
    return {
      type: o.userData.type || 'unknown',
      position: o.position.toArray(),
      rotation: o.rotation.toArray(),
      scale: o.scale.toArray()
    };
  });
}
function clearScene(){
  for(const o of objects) scene.remove(o);
  objects.length = 0;
  selectObject(null);
}
function loadFromJSON(data){
  clearScene();
  for(const it of data){
    const m = createItem(it.type);
    m.position.fromArray(it.position);
    m.rotation.fromArray(it.rotation);
    m.scale.fromArray(it.scale || [1,1,1]);
    scene.add(m);
    objects.push(m);
  }
}

// localStorage keys
const STORAGE_KEY = 'wedding-designer-proto-v1';
document.getElementById('btnSaveLocal').addEventListener('click', ()=>{
  const json = JSON.stringify(serializeScene());
  localStorage.setItem(STORAGE_KEY, json);
  alert('Projeto salvo no navegador (localStorage).');
});
document.getElementById('btnLoadLocal').addEventListener('click', ()=>{
  const s = localStorage.getItem(STORAGE_KEY);
  if(!s){ alert('Nenhum projeto salvo localmente.'); return; }
  try{
    const data = JSON.parse(s);
    loadFromJSON(data);
    alert('Projeto carregado do localStorage.');
  } catch(e){ alert('Erro ao carregar: '+e); }
});
document.getElementById('btnExportJSON').addEventListener('click', ()=>{
  const data = JSON.stringify(serializeScene(), null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='wedding-project.json'; a.click();
  URL.revokeObjectURL(url);
});
document.getElementById('btnImportJSON').addEventListener('click', ()=>{
  document.getElementById('fileLoad').click();
});
document.getElementById('fileLoad').addEventListener('change', (ev)=>{
  const f = ev.target.files[0];
  if(!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const data = JSON.parse(reader.result);
      loadFromJSON(data);
      alert('Projeto importado.');
    } catch(e){ alert('Erro ao importar: '+e); }
  };
  reader.readAsText(f);
});
document.getElementById('btnExportPNG').addEventListener('click', ()=>{
  renderer.render(scene, camera);
  const dataURL = renderer.domElement.toDataURL('image/png');
  const a = document.createElement('a'); a.href = dataURL; a.download = 'wedding-scene.png'; a.click();
});
document.getElementById('btnClear').addEventListener('click', ()=>{
  if(confirm('Apagar todos os objetos da cena?')) clearScene();
});

// resize
function resizeRendererToDisplaySize(renderer) {
  const canvas = renderer.domElement;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const needResize = canvas.width !== width || canvas.height !== height;
  if (needResize) {
    renderer.setSize(width, height, false);
  }
  return needResize;
}

function animate(){
  requestAnimationFrame(animate);
  if (resizeRendererToDisplaySize(renderer)) {
    const canvas = renderer.domElement;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  }
  renderer.render(scene, camera);
}
animate();

// initial scene (example)
(function seed(){
  const t = createItem('table'); t.position.set(0,0,0); scene.add(t); objects.push(t);
  const c1 = createItem('chair'); c1.position.set(3,0,0); c1.rotation.y = -Math.PI/3; scene.add(c1); objects.push(c1);
  const c2 = createItem('chair'); c2.position.set(-3,0,0); c2.rotation.y = Math.PI/3; scene.add(c2); objects.push(c2);
  const carpet = createItem('carpet'); carpet.position.set(0,0.03,4); scene.add(carpet); objects.push(carpet);
})();
