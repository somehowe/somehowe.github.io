import * as T from './three.module.min.js';
import {createFigure} from './figures.js';
import {createMiniature} from './miniatures.js';

// Match the six existing lists without copying names or contents into the source.
const styles=new Map([[1709618922,"pine"],[3289445171,"berry"],[3679585744,"blonde"],[769886431,"braid"],[173842116,"blue"],[3603569176,"curls"]]);
export function styleFor(id){
  if(!id)return '';
  const key=Array.from(id).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  return styles.get(key)||'';
}
const painted=new Map();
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
function groupPortrait(){
  const group=new T.Group();
  disc(group,3.09,.105,1.62,0,-.93,0,0x922837);
  disc(group,3.105,.035,1.63,0,-.861,0,0xe6ad42);
  disc(group,3.075,.105,1.60,0,-.794,0,0xf5fcff);
  disc(group,2.43,.24,.77,0,-.645,-.6,0xc4e8ed);
  disc(group,2.45,.06,.79,0,-.498,-.6,0xf8feff);
  for(const [style,x,y,z,height,angle] of [
    ['blue',-1.56,-.47,-.58,1.98,.21],['pine',0,-.47,-.87,2.06,.04],['curls',1.56,-.47,-.58,1.91,-.19],
    ['braid',-1.82,-.74,.55,1.62,.18],['berry',-.12,-.74,.88,1.58,-.05],['blonde',1.61,-.74,.57,1.62,-.2]
  ]){
    place(group,model(style,()=>createFigure(style)),height,x,y,z,angle);
  }
  for(const [kind,x,z,h] of [['gift',-2.53,.36,.51],['puppy',.79,1,.74],['coffee',-1,.97,.47],['gift',2.42,.37,.61]]){
    place(group,model(kind,()=>createMiniature(kind)),h,x,-.74,z,x>0?-.2:.24);
  }
  return group;
}
export function makePortrait(key){
  if(key==='family')return groupPortrait();
  const [style,gift]=key.split('/');
  const root=new T.Group();
  place(root,model(style,()=>createFigure(style)),1.79,-.27,-.89,0,.14);
  place(root,model(gift,()=>createMiniature(gift)),.76,.59,-.88,.24,-.15);
  disc(root,.98,.05,.54,.04,-.91,.08,0xf5faff);
  disc(root,.97,.026,.53,.04,-.948,.08,0xe0ae64);
  return root;
}
