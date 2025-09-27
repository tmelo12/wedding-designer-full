import React from 'react';
import { exportScenePNG, exportSceneGLTF } from '../services/projectService';

export default function Toolbar(){
  return (
    <div className="toolbar">
      <button onClick={()=>window.dispatchEvent(new CustomEvent('save-local'))}>Salvar (local)</button>
      <button onClick={()=>window.dispatchEvent(new CustomEvent('export-png'))}>Exportar PNG</button>
      <button onClick={()=>exportSceneGLTF()}>Exportar GLB</button>
    </div>
  );
}
