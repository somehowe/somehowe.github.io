import * as T from './three.module.min.js';
import {createFigure,setSkinMap} from './figures.js?v=7';
import {createDog,setCoatMap} from './dogs.js?v=7';

// Match the six existing lists without copying names or contents into the source.
const styles=new Map([[1709618922,"pine"],[3289445171,"berry"],[3679585744,"blonde"],[769886431,"braid"],[173842116,"blue"],[3603569176,"curls"]]);
export function styleFor(id){
  if(!id)return '';
  const key=Array.from(id).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  return styles.get(key)||'';
}
const painted=new Map(), preload=new Map(),finishMaps=new Map();
export function loadPortrait(kind){
  const keys=kind==='family'?[...styles.values(),'sunny','honey']:[kind];
  return Promise.all(keys.map(k=>{
    const dog=k==='honey'||k==='sunny';
    if(!preload.has(k)){
      const url=new URL('./'+k+(dog?'':'-uv')+'.webp?v=7',import.meta.url).href;
      const job=new T.TextureLoader().loadAsync(url).then(map=>{
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;finishMaps.set((dog?'coat-':'complexion-')+k,map);
        (dog?setCoatMap:setSkinMap)(k,map);
      }).catch(e=>{preload.delete(k);throw e});
      preload.set(k,job);
    }
    return preload.get(k);
  }));
}
function model(key,build){
  if(!painted.has(key))painted.set(key,build());
  return painted.get(key).clone();
}
function place(root,obj,size,x,y,z,rotation=0){
  const box=new T.Box3().setFromObject(obj);
  const middle=box.getCenter(new T.Vector3()),dimensions=box.getSize(new T.Vector3());
  const holder=new T.Group();
  obj.position.sub(new T.Vector3(middle.x,box.min.y,middle.z));
  holder.add(obj);holder.scale.setScalar(size/Math.max(dimensions.x,dimensions.y,dimensions.z));
  holder.rotation.y=rotation;holder.position.set(x,y,z);root.add(holder);
  return holder;
}
function disc(parent,w,h,d,x,y,z,color){
  const solid=new T.Mesh(new T.CylinderGeometry(1,1.02,1,54),new T.MeshPhongMaterial({color,shininess:15}));
  solid.position.set(x,y,z);solid.scale.set(w,h,d);parent.add(solid);
}
function keepsakeBase(root,radius,dog){
  // A turned wooden base with a curved snowcap and inset brass edging.
  function turn(profile,color,shine,specular){
    const path=profile.map(([x,y])=>new T.Vector2(radius*x,-.88+y));
    const skin=new T.MeshPhongMaterial({color,specular,shininess:shine});
    root.add(new T.Mesh(new T.LatheGeometry(path,96),skin));
  }
  turn([[0,-.081],[.934,-.081],[.973,-.074],[.983,-.068],[.976,-.057],[.948,-.036],[.952,-.021],[0,-.021]],dog?0x772539:0x0b5149,40,0x4f3730);
  turn([[.963,-.077],[.989,-.072],[.991,-.067],[.974,-.061],[.963,-.06]],0xf6b855,65,0xffdb84);
  turn([[.948,-.045],[.992,-.044],[1.004,-.039],[1.008,-.031],[1.005,-.027],[.98,-.02],[.95,-.021]],0xf1b455,65,0xffdd96);
  turn([[.97,-.026],[.99,-.019],[.978,-.012],[.949,-.003],[.91,0],[0,0]],0xfbfbfa,18,0x101624);
}
function asFigure(root,style,height,x,y,z,angle,portrait=false,inGroup=false){
  const dog=style==='honey'||style==='sunny';
  place(root,model(dog?style:style+(portrait?'-studio':'')+(inGroup?'-group':''),()=>dog?createDog(style):createFigure(style,portrait,inGroup)),height,x,y,z,angle);
  const r=height*(dog?.269:.195);
  disc(root,r,.006,r*(dog?1.13:.63),x,y+.001,z,0xcadce4);
}
function groupPortrait(portrait){
  const group=new T.Group();
  disc(group,3.22,.12,1.72,0,-.94,0,0x922837);
  disc(group,3.24,.035,1.73,0,-.863,0,0xebb755);
  disc(group,3.21,.105,1.70,0,-.794,0,0xf5fcff);
  disc(group,2.37,.84,.72,0,-.32,-.64,0xc4e8ed);
  disc(group,2.39,.07,.74,0,.135,-.64,0xf8feff);
  for(const [style,x,y,z,height,angle] of [
    ['blue',-1.58,.17,-.57,1.994,.107],['pine',0,.17,-.79,2.01,-.068],['curls',1.58,.17,-.57,1.94,-.21],
    ['braid',-1.433,-.74,.66,1.706,.064],['berry',0,-.74,.88,1.79,-.082],['blonde',1.433,-.74,.66,1.732,-.18],
    ['sunny',-2.53,-.74,.31,1.44,.24],['honey',2.54,-.74,.31,1.41,-.26]
  ]){
    asFigure(group,style,height,x,y,z,angle,portrait,true);
  }
  return group;
}
export function makePortrait(key,portrait=false){
  if(key==='family')return groupPortrait(portrait);
  const root=new T.Group();
  const dog=key==='sunny'||key==='honey';
  asFigure(root,key,1.79,0,-.88,0,dog?(key==='sunny'?.29:-.19):0);
  const radius=dog?.83:.64;
  keepsakeBase(root,radius,dog);
  return root;
}
// The worker sends the underlying buffers by transfer. Reconnect the textures here.
export function assemble(parts){
  const model=new T.Group();
  for(const {position,normal,color,uv,index,matrix,basic,finish,tone,specular,shininess,side} of parts){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(position,3));
    geo.setAttribute('normal',new T.BufferAttribute(normal,3,normal instanceof Int16Array));
    if(color)geo.setAttribute('color',new T.BufferAttribute(color,3,color instanceof Uint8Array));
    if(uv)geo.setAttribute('uv',new T.BufferAttribute(uv,2));
    if(index)geo.setIndex(new T.BufferAttribute(index,1));
    const params={name:finish,color:new T.Color(...tone),map:finishMaps.get(finish)||null,side,vertexColors:!!color};
    const paint=basic?new T.MeshBasicMaterial(params):new T.MeshPhongMaterial({...params,shininess,specular:new T.Color(...specular)});
    const mesh=new T.Mesh(geo,paint);
    mesh.matrixAutoUpdate=false;mesh.matrix.fromArray(matrix);model.add(mesh);
  }
  return model;
}
