import React from 'react';
import SceneEditor from './components/SceneEditor';
import Palette from './components/Palette';
import Toolbar from './components/Toolbar';
import ProjectList from './components/ProjectList';

export default function App(){
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Wedding Designer</h2>
        <ProjectList />
        <hr/>
        <Palette />
      </aside>
      <div className="editor">
        <div className="header">
          <div>Editor 3D — Arraste e solte itens</div>
          <Toolbar />
        </div>
        <div className="canvasWrap">
          <SceneEditor />
        </div>
      </div>
    </div>
  );
}
