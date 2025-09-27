import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';
import { createMesh } from '../three/items';
import api from '../services/api';
import { saveLocalProject, exportGLB } from '../services/projectService';
import { io } from 'socket.io-client';

function SceneContent({items, setItems, selectedId, setSelectedId}){
  const { gl, camera } = useThree();
  const groupRef = useRef();

  // raycast pointer to place dragged items
  useEffect(()=>{
    const el = gl.domElement;
    function onDrop(ev){
      ev.preventDefault();
      const type = ev.dataTransfer.getData('application/item');
      if(!type) return;
      // compute intersection with ground plane
      const rect = el.getBoundingClientRect();
      const x = ((ev.clientX - rect.left)/rect.width)*2-1;
      const y = -((ev.clientY - rect.top)/rect.height)*2+1;
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(x,y), camera);
      const plane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
      const p = new THREE.Vector3();
      ray.ray.intersectPlane(plane, p);
      const mesh = createMesh(type);
      mesh.position.copy(p);
      const id = Math.random().toString(36).slice(2,9);
      mesh.userData.id = id;
      setItems(prev => [...prev, mesh]);
    }
    function onDragOver(e){ e.preventDefault(); }
    el.addEventListener('drop', onDrop);
    el.addEventListener('dragover', onDragOver);
    return ()=>{ el.removeEventListener('drop',onDrop); el.removeEventListener('dragover',onDragOver); };
  }, [gl, camera, setItems]);

  // render objects as react nodes
  return (
    <group ref={groupRef}>
      <mesh rotation-x={-Math.PI/2} receiveShadow>
        <planeGeometry args={[200,200]} />
        <meshStandardMaterial color={'#f2f2f6'} />
      </mesh>
      <Grid position={[0,0.001,0]} args={[100,100]} sectionColor="#e6e6f0" />
      {items.map(it => {
        // convert three.Object3D to primitive using <primitive />
        return <primitive
          key={it.userData.id}
          object={it}
          onClick={(e)=>{ e.stopPropagation(); setSelectedId(it.userData.id); }}
          onPointerDown={(e)=>{ e.stopPropagation(); }}
          onPointerUp={(e)=>{ e.stopPropagation(); }}
        />;
      })}
    </group>
  );
}

export default function SceneEditor(){
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const socketRef = useRef(null);

  useEffect(()=>{
    // seed a default scene
    const table = createMesh('table'); table.position.set(0,0,0); table.userData.id = 'seed-table';
    const chair = createMesh('chair'); chair.position.set(3,0,0); chair.userData.id = 'seed-chair';
    setItems([table, chair]);

    // setup realtime socket (optional)
    socketRef.current = io(import.meta.env.VITE_API_BASE.replace('/api',''));
    socketRef.current.on('connect', ()=>console.log('socket connected'));
    socketRef.current.on('project-update', (payload)=>{
      // payload contains project id and new layout — handle merge / sync
      console.log('project update', payload);
    });

    // global events
    function onSaveLocal(){ saveLocalProject(items); alert('Salvo localmente'); }
    function onExportPNG(){ const canvas = document.querySelector('canvas'); if(!canvas) return; const url = canvas.toDataURL('image/png'); const a=document.createElement('a'); a.href=url; a.download='scene.png'; a.click(); }
    function onLoadProject(e){
      const data = e.detail;
      // data.layout is array of objects — recreate scene
      const newItems = (data.layout||[]).map(obj=>{
        const mesh = createMesh(obj.type);
        mesh.position.fromArray(obj.position);
        mesh.rotation.fromArray(obj.rotation || [0,0,0]);
        mesh.scale.fromArray(obj.scale || [1,1,1]);
        mesh.userData.id = obj.id || Math.random().toString(36).slice(2,9);
        return mesh;
      });
      setItems(newItems);
    }
    window.addEventListener('save-local', onSaveLocal);
    window.addEventListener('export-png', onExportPNG);
    window.addEventListener('load-project', onLoadProject);
    return ()=>{ window.removeEventListener('save-local', onSaveLocal); window.removeEventListener('export-png', onExportPNG); socketRef.current?.disconnect(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // delete selected with keyboard
  useEffect(()=>{
    function onKey(e){
      if(e.key === 'Delete' && selectedId){
        setItems(it => it.filter(i => i.userData.id !== selectedId));
        setSelectedId(null);
      }
    }
    window.addEventListener('keydown', onKey);
    return ()=>window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  return (
    <Canvas shadows camera={{position:[0,12,25], fov:60}}>
      <ambientLight intensity={0.5} />
      <directionalLight castShadow position={[10,20,10]} intensity={0.8} />
      <OrbitControls />
      <SceneContent items={items} setItems={setItems} selectedId={selectedId} setSelectedId={setSelectedId} />
      <Html position={[0,5,0]}>
        <div style={{position:'absolute',right:12,top:12,background:'rgba(255,255,255,0.9)',padding:6,borderRadius:6}}>
          Clique em um item para selecionar. Delete para remover.
        </div>
      </Html>
    </Canvas>
  );
}
