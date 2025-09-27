import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function ProjectList(){
  const [projects, setProjects] = useState([]);
  useEffect(()=>{ fetchList(); }, []);
  async function fetchList(){
    try{
      const res = await api.get('/projects');
      setProjects(res.data);
    }catch(e){ console.error(e); }
  }
  async function loadProject(id){
    const res = await api.get(`/projects/${id}`);
    window.dispatchEvent(new CustomEvent('load-project', {detail: res.data}));
  }
  return (
    <div>
      <h4>Projetos</h4>
      {projects.length === 0 && <div style={{fontSize:12}}>Nenhum projeto salvo no servidor (login necessário).</div>}
      <ul style={{paddingLeft:12}}>
        {projects.map(p => (
          <li key={p.id} style={{marginBottom:6}}>
            <strong>{p.title}</strong><br/>
            <button onClick={()=>loadProject(p.id)}>Carregar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
