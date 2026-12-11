// Static spatial batches. Terrain tiles share their position, normal, UV and
// colour buffers, including all edge vertices. Only the indices are split.
window.WaterlooVisibility = (() => {
  function terrain(T, parent, source, material) {
    const tiles=new Map(), pos=source.attributes.position, indices=source.index.array;
    const half=230;
    for(let i=0;i<indices.length;i+=3){
      const v=indices[i];
      const key=Math.floor((pos.getX(v)+half)/(2*half))*100+
                Math.floor((pos.getZ(v)+half)/(2*half));
      if(!tiles.has(key))tiles.set(key,[]);
      tiles.get(key).push(v,indices[i+1],indices[i+2]);
    }
    source.computeBoundingSphere();
    for(const [cell,ix] of tiles){
      const g=new T.BufferGeometry();
      for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,attr);
      g.setIndex(ix);
      // BufferGeometry.computeBoundingSphere inspects the whole shared array.
      // Restrict the culling bound to the actual indexed tile.
      g.boundingSphere=source.boundingSphere.clone();
      const point=new T.Vector3(),bounds=new T.Box3();
      for(const index of ix)bounds.expandByPoint(point.fromBufferAttribute(pos,index));
      bounds.getBoundingSphere(g.boundingSphere);
      g.boundingBox=bounds;
      const mesh=new T.Mesh(g,material);
      mesh.name="Terrain "+cell;mesh.receiveShadow=true;parent.add(mesh);
    }
  }
  function splitSleepers(T,parent,mesh) {
    const matrix=new T.Matrix4(), span=238;
    for(let i=0;i<mesh.count;i+=span){
      const n=Math.min(span,mesh.count-i);
      const tile=new T.InstancedMesh(mesh.geometry,mesh.material,n);
      for(let j=0;j<n;j++){mesh.getMatrixAt(i+j,matrix);tile.setMatrixAt(j,matrix);}
      tile.receiveShadow=true;
      tile.name=mesh.name;tile.computeBoundingSphere();parent.add(tile);
    }
  }
  // Keep complete massing at all ranges, but skip distant sub-pixel details.
  function distances(root,initial) {
    let low=initial==="low";
    const list=[];
    root.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const cutoff=mesh.name==="ION sleepers"?240:mesh.name==="Mapped campus furniture"?247:
        mesh.name==="Creek banks"?165:
        mesh.name.startsWith("buildings-windows-")?520:0;
      if(!cutoff)return;
      if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
      const sphere=mesh.isInstancedMesh?mesh.boundingSphere:mesh.geometry.boundingSphere;
      list.push({mesh,cutoff,center:sphere.center,r:sphere.radius});
    });
    function update(x,z){
      for(const {mesh,cutoff,center,r} of list){
        const range=cutoff*(low?.68:1)+r;
        mesh.visible=(x-center.x)**2+(z-center.z)**2 < range*range;
      }
    }
    return {update, setQuality(value){low=value==="low";}};
  }
  return {terrain,splitSleepers,distances};
})();
