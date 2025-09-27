import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import api from './api';

export function saveLocalProject(items){
  const layout = items.map(it => ({
    id: it.userData.id,
    type: it.userData.type,
    position: it.position.toArray(),
    rotation: it.rotation.toArray(),
    scale: it.scale.toArray()
  }));
  localStorage.setItem('wedding:project', JSON.stringify({layout, savedAt: new Date().toISOString()}));
}

export async function exportSceneGLTF(){
  const canvas = document.querySelector('canvas');
  if(!canvas) return alert('Canvas not found');
  // we will capture scene using window.__R3F?.root? For simplicity, fetch renderer's scene via global
  // This placeholder will call backend to request server-side export or prompt client-side export if we had scene reference.
  alert('Export GLB: para exportar GLB você precisa ativar o botão de export no editor com referência à cena. Esta função é placeholder.');
}

// Utility to export using GLTFExporter if you have scene reference
export function exportGLBFromScene(scene){
  const exporter = new GLTFExporter();
  exporter.parse(scene, function(result){
    const output = result instanceof ArrayBuffer ? result : JSON.stringify(result);
    if(result instanceof ArrayBuffer){
      const blob = new Blob([result], {type: 'application/octet-stream'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'scene.glb'; a.click();
    } else {
      const str = JSON.stringify(result, null, 2);
      const blob = new Blob([str], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'scene.gltf'; a.click();
    }
  }, { binary: true });
}
