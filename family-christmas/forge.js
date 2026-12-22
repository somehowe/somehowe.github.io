import {makePortrait} from './portraits.js?v=7';

// Run each build in a short-lived worker. Flatten the rigid outfit and head
// transforms, keeping the group's pivot intact for the interactive turntable.
self.onmessage=({data:kind})=>{
  const group=makePortrait(kind);
  group.updateMatrixWorld(true);
  const parts=[],transfer=new Set();
  group.traverse(obj=>{
    if(!obj.isMesh)return;
    const g=obj.geometry,m=obj.material,a=g.attributes;
    const position=a.position.array,uv=a.uv?.array,index=g.index?.array;
    const normal=Int16Array.from(a.normal.array,c=>Math.round(32767*Math.max(-1,Math.min(1,c))));
    const color=m.vertexColors&&a.color?Uint8Array.from(a.color.array,c=>Math.round(255*Math.min(1,Math.max(0,c)))):null;
    for(const attr of [position,normal,uv,color,index])if(attr)transfer.add(attr.buffer);
    parts.push({position,normal,uv,color,index,matrix:obj.matrixWorld.toArray(),
      basic:!!m.isMeshBasicMaterial,finish:m.name,tone:m.color.toArray(),
      specular:m.specular?.toArray(),shininess:m.shininess,side:m.side});
  });
  self.postMessage(parts,[...transfer]);
};
