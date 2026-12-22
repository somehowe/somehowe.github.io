import * as T from './three.module.min.js';
import {createFigure} from './figures.js?v=5';
import {createDog} from './dogs.js?v=5';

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
function asFigure(root,style,height,x,y,z,angle,portrait=false,inGroup=false){
  const dog=style==='honey'||style==='sunny';
  place(root,model(style+(portrait?'-studio':'')+(inGroup?'-group':''),()=>dog?createDog(style):createFigure(style,portrait,inGroup)),height,x,y,z,angle);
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
  // In the rotating view the dogs swing toward the camera. Fit the full
  // turn, including the paws and curled tail, inside the studio frame.
  if(!portrait){
    group.scale.setScalar(.84);
    group.position.y=.155;
  }
  return group;
}
export function makePortrait(key,portrait=false){
  if(key==='family')return groupPortrait(portrait);
  const root=new T.Group();
  const dog=key==='sunny'||key==='honey';
  asFigure(root,key,1.79,0,-.88,0,dog?(key==='sunny'?.29:-.19):0);
  const radius=dog?.83:.64;
  disc(root,radius,.05,radius,0,-.905,0,0xf5faff);
  disc(root,radius,.028,radius,0,-.943,0,0xe0ae64);
  return root;
}
