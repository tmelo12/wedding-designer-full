import React from 'react';

const ITEMS = [
  { id: 'table', label: 'Mesa' },
  { id: 'chair', label: 'Cadeira' },
  { id: 'flower', label: 'Flor' },
  { id: 'carpet', label: 'Tapete' },
  { id: 'altar', label: 'Altar' }
];

export default function Palette(){
  function onDragStart(e, id){
    e.dataTransfer.setData('application/item', id);
  }
  return (
    <div>
      <h3>Paleta</h3>
      {ITEMS.map(it => (
        <div
          key={it.id}
          draggable
          onDragStart={(e)=>onDragStart(e,it.id)}
          style={{padding:8,marginBottom:6,border:'1px dashed #ddd',borderRadius:6,background:'#fff',cursor:'grab'}}
        >
          {it.label}
        </div>
      ))}
      <p style={{fontSize:12,marginTop:8}}>Arraste um item e solte na cena 3D para adicionar.</p>
    </div>
  );
}
