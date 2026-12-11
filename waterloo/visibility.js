// Static spatial batches. Terrain tiles share their position, normal, UV and
// colour buffers, including all edge vertices. Only the indices are split.
window.WaterlooVisibility = (() => {
  // General campus surfaces share packed colour/normal attributes. Append a
  // window or sill directly without allocating a temporary THREE geometry.
  function batch(T,material,name) {
    const positions=[],normals=[],colours=[],indices=[];
    const colour=new T.Color(),u=new T.Vector3(),v=new T.Vector3();
    let previous=-1,r,g,b;
    function paint(input){
      if(input===previous)return;
      previous=input;colour.set(input);
      r=Math.round(colour.r*255);g=Math.round(colour.g*255);b=Math.round(colour.b*255);
    }
    function add(geometry,input){
      const start=positions.length/3;
      const {position:pts,normal:ns}=geometry.attributes;
      paint(input);
      for(let i=0;i<pts.count;i++){
        positions.push(pts.getX(i),pts.getY(i),pts.getZ(i));
        normals.push(Math.round(ns.getX(i)*127),Math.round(ns.getY(i)*127),Math.round(ns.getZ(i)*127));
        colours.push(r,g,b);
      }
      if(geometry.index){
        const idx=geometry.index.array;
        for(let i=0;i<idx.length;i++)indices.push(start+idx[i]);
      }else for(let i=0;i<pts.count;i++)indices.push(start+i);
      geometry.dispose();
    }
    function quad(a,c,d,e,input){
      const k=positions.length/3;
      paint(input);
      u.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
      v.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
      u.cross(v).normalize();
      const x=Math.round(u.x*127),y=Math.round(u.y*127),z=Math.round(u.z*127);
      positions.push(a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2],e[0],e[1],e[2]);
      for(let i=0;i<4;i++){normals.push(x,y,z);colours.push(r,g,b);}
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    function finish(parent){
      if(!positions.length)return null;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      geometry.setAttribute("normal",new T.Int8BufferAttribute(normals,3,true));
      geometry.setAttribute("color",new T.Uint8BufferAttribute(colours,3,true));
      geometry.setIndex(indices);geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,material);
      mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=/building|prop/.test(name);
      parent.add(mesh);return mesh;
    }
    return {add,quad,finish};
  }

  function railSegments(T,parent){
    const geometry=new T.BoxGeometry(),material=new T.MeshLambertMaterial();
    const zAxis=new T.Vector3(0,0,1),a=new T.Vector3(),dir=new T.Vector3();
    const object=new T.Object3D(),cells=new Map();
    function box(bed,start,end,width,depth,paint) {
      a.fromArray(start);dir.fromArray(end).sub(a);
      const length=dir.length();
      if(length<.001)return;
      object.position.copy(a).addScaledVector(dir,.5);
      object.scale.set(width,depth,length);
      object.quaternion.setFromUnitVectors(zAxis,dir.normalize());
      object.updateMatrix();
      const key=bed?"bed":Math.floor((object.position.z+100)/244);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push([object.matrix.clone(),paint]);
    }
    function finish(){
      const color=new T.Color();
      for(const [key,parts] of cells){
        const mesh=new T.InstancedMesh(geometry,material,parts.length);
        for(let i=0;i<parts.length;i++){
          mesh.setMatrixAt(i,parts[i][0]);mesh.setColorAt(i,color.set(parts[i][1]));
        }
        mesh.name=key==="bed"?"ION ballast":"ION rails";
        mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
      }
    }
    return {box,finish};
  }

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
      const cutoff=mesh.userData.plazaRange ?? (mesh.name==="ION sleepers"?240:mesh.name==="Mapped campus furniture"?247:
        mesh.name==="Creek banks"?165:mesh.name==="ION rails"?354:
        mesh.name.startsWith("buildings-windows-")?520:0);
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
  return {batch,railSegments,terrain,splitSleepers,distances};
})();
