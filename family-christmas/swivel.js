import * as T from './three.module.min.js';

// The four packets contain only the finished, textured turntable sculpture.
// Store each surface as a grid, so UVs, indices and normals can be regenerated.
const packetURL=i=>new URL('./braid-spin-'+i+'.bin?v=9',import.meta.url);
const linear=Float32Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(new T.Color(i/255,0,0),T.SRGBColorSpace).r);
const shaded=new Set([0,1,6,10,11,12]);
export async function decode(packet) {
  const length=new DataView(packet).getUint32(0,true);
  const stream=new Blob([new Uint8Array(packet,4,length)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data=await new Response(stream).arrayBuffer(),view=new DataView(data);
  const size=view.getUint32(0,true),count=view.getUint32(4,true);
  if(data.byteLength!==size+8+count*9||count>500000)throw Error('Invalid sculpture');
  const info=JSON.parse(new TextDecoder().decode(new Uint8Array(data,8,size)));
  const planes=new Uint8Array(data,8+size);
  const batches=new Map();
  let offset=0;
  for(const [cols,rows,style,flags,tx,ty,tw,th] of info){
    if(!batches.has(style))batches.set(style,{style,patches:[],points:0,indices:0});
    const part=batches.get(style),length=(cols+1)*(rows+1);
    part.patches.push({cols,rows,flags,tx,ty,tw,th,offset});
    part.points+=length;part.indices+=cols*rows*6;offset+=length;
  }
  if(offset!==count)throw Error('Incomplete sculpture');
  const meshes=[];
  for(const {style,patches,points,indices} of batches.values()){
    const position=new Float32Array(3*points);
    const color=new Float32Array(3*points);
    const uv=shaded.has(style)?new Float32Array(2*points):null;
    const index=points>=65535?new Uint32Array(indices):new Uint16Array(indices);
    const seams=[];
    let base=0,cursor=0;
    const atlas=style===1?1024:2048;
    for(const {cols,rows,flags,tx,ty,tw,th,offset} of patches){
      const stride=cols+1;
      for(let v=0;v<=rows;v++)for(let u=0;u<=cols;u++){
        const local=v*stride+u,j=base+local,i=offset+local;
        for(let c=0;c<3;c++){
          const at=i+c*2*count;
          const a=planes[at]|planes[at+count]<<8;
          const k=j*3+c,k0=k-3*stride;
          const predictor=(u?position[k-3]:0)+(v?position[k0]:0)-(v&&u?position[k0-3]:0);
          position[k]=((predictor+((a>>>1)^-(a&1)))<<16)>>16;
          color[k]=linear[planes[i+(6+c)*count]];
        }
        if(uv){
          uv[2*j]=(tx+tw*u/cols)/atlas;
          uv[2*j+1]=1-(ty+th*(1-v/rows))/atlas;
        }
        if(u<cols&&v<rows){
          const b=j+stride,rev=flags&4;
          index[cursor++]=j;index[cursor++]=rev?b:j+1;index[cursor++]=rev?j+1:b;
          index[cursor++]=b;index[cursor++]=rev?b+1:j+1;index[cursor++]=rev?j+1:b+1;
        }
      }
      if(flags&1)for(let j=base;j<=base+rows*stride;j+=stride)seams.push(j,j+cols);
      if(flags&2)for(let j=base;j<base+stride;j++)seams.push(j,j+stride*rows);
      base+=stride*(rows+1);
    }
    for(let j=0;j<position.length;j++)position[j]/=j%3===1?32765:65530;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(position,3));
    geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();
    const normal=geo.attributes.normal.array;
    for(let j=0;j<seams.length;j+=2){
      const a=seams[j]*3,b=seams[j+1]*3;
      const x=normal[a]+normal[b],y=normal[a+1]+normal[b+1],z=normal[a+2]+normal[b+2];
      const r=1/(Math.hypot(x,y,z)||1);
      normal[a]=normal[b]=x*r;normal[a+1]=normal[b+1]=y*r;normal[a+2]=normal[b+2]=z*r;
    }
    meshes.push({style,position,index,normal,color,uv});
  }
  return {meshes,image:packet.slice(4+length)};
}

async function download(i,signal){
  const response=await fetch(packetURL(i),{signal});
  if(!response.ok)throw Error('Sculpture is unavailable');
  return decode(await response.arrayBuffer());
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  self.onmessage=async()=>{
    try{
      const parts=await Promise.all([0,1,2,3].map(i=>download(i)));
      const transfer=[];
      for(const part of parts){
        transfer.push(part.image);
        for(const mesh of part.meshes)
          for(const buffer of [mesh.index,mesh.position,mesh.normal,mesh.color,mesh.uv])if(buffer)transfer.push(buffer.buffer);
      }
      self.postMessage(parts,transfer);
    }catch{self.postMessage(null)}
  };
}
async function readModel(signal){
  if(typeof Worker!=='undefined')try{
    return await new Promise((resolve,reject)=>{
      const worker=new Worker(import.meta.url,{type:'module'});
      function done(value){
        signal.removeEventListener('abort',cancel);
        worker.terminate();clearTimeout(timer);
        if(value)resolve(value);else reject(new Error('Worker unavailable'));
      }
      const cancel=()=>done(null),timer=setTimeout(cancel,15000);
      worker.onmessage=e=>done(e.data);
      worker.onerror=e=>{e.preventDefault();cancel()};
      signal.addEventListener('abort',cancel,{once:true});
      worker.postMessage(1);
    });
  }catch{if(signal.aborted)throw signal.reason}
  return Promise.all([0,1,2,3].map(i=>download(i,signal)));
}

function finish(style,map){
  const skin=style===0||style===9,hair=style===1||style===4||style===12,metal=style===8;
  if(style===3)return new T.MeshPhongMaterial({
    name:'Cornea',color:0x000000,specular:0xffffff,shininess:104,transparent:true,
    opacity:.11,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
  });
  const spec=metal?.34:skin?.012:hair?.017:.003;
  return new T.MeshPhongMaterial({
    name:['Porcelain','Braids','Lashes','','Silk','Elastic','Cotton','Stitches','Brass','Hands','Indigo','Wool','Crown'][style],
    color:0xffffff,specular:new T.Color(spec,spec,spec),shininess:metal?58:hair?48:skin?24:12,
    map:shaded.has(style)?map:null,side:T.DoubleSide,vertexColors:true
  });
}

function plinth(root){
  function turn(section,color,shine){
    const line=section.map(([r,y])=>new T.Vector2(r,-.88+y));
    root.add(new T.Mesh(new T.LatheGeometry(line,96),new T.MeshPhongMaterial({color,shininess:shine})));
  }
  turn([[0,-.074],[.335,-.074],[.350,-.064],[.349,-.039],[.344,-.022],[0,-.021]],0x164c45,33);
  turn([[.34,-.069],[.352,-.064],[.352,-.059],[.35,-.058]],0xf7c460,80);
  turn([[.342,-.035],[.357,-.03],[.357,-.021],[.35,-.016],[.34,-.016]],0xf3bc57,73);
  turn([[.349,-.019],[.35,-.011],[.339,-.004],[.30,0],[0,0]],0xf3f7fa,12);
  for(const d of [-1,1]){
    const shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x344254,opacity:.16,transparent:true,depthWrite:false}));
    shadow.rotation.order='YXZ';shadow.rotation.x=-Math.PI/2;shadow.rotation.y=d<0?-.46:.17;
    shadow.scale.set(.074,.146,1);shadow.position.set(d<0?-.151:.087,-.8795,d<0?-.036:.014);
    root.add(shadow);
  }
}
export async function sculpture(signal){
  const parts=await readModel(signal);
  if(signal.aborted)throw signal.reason;
  const root=new T.Group(),loader=new T.TextureLoader(),maps=new Set();
  root.userData.fitted=true;
  root.userData.disposeMaps=()=>{for(const m of maps)m.dispose();maps.clear()};
  try{
    for(const part of parts){
      const url=URL.createObjectURL(new Blob([part.image],{type:'image/webp'}));
      let map;
      try{map=await loader.loadAsync(url)}finally{URL.revokeObjectURL(url)}
      maps.add(map);
      if(signal.aborted)throw signal.reason;
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      for(const {style,position,index,normal,color,uv} of part.meshes){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(position,3));
        g.setAttribute('normal',new T.BufferAttribute(normal,3));
        g.setAttribute('color',new T.BufferAttribute(color,3));
        if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
        g.setIndex(new T.BufferAttribute(index,1));
        const mat=finish(style,map);
        const mesh=new T.Mesh(g,mat);mesh.name=mat.name;
        root.add(mesh);
      }
    }
    plinth(root);
    root.add(new T.AmbientLight(0xffffff,.96));
    return root;
  }catch(error){
    root.userData.disposeMaps();
    root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    throw error;
  }
}
