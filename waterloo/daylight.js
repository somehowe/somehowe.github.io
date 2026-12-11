// NOAA fractional-year solar approximation, in the campus's east/up/south axes.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
window.WaterlooDaylight = (() => {
  const rad = Math.PI / 180, tau = Math.PI * 2;
  const fixed = { morning: 13, afternoon: 19.25, golden: 23, night: 3 };
  function position(date, origin) {
    const year = date.getUTCFullYear();
    const start = Date.UTC(year, 0, 1);
    const day = (date.getTime() - start) / 86400000;
    const days = (Date.UTC(year + 1, 0, 1) - start) / 86400000;
    const f = tau * (day - .5) / days;
    const eq = 229.18 * (.000075 + .001868*Math.cos(f) - .032077*Math.sin(f)
      - .014615*Math.cos(2*f) - .040849*Math.sin(2*f));
    const dec = .006918 - .399912*Math.cos(f) + .070257*Math.sin(f)
      - .006758*Math.cos(2*f) + .000907*Math.sin(2*f)
      - .002697*Math.cos(3*f) + .00148*Math.sin(3*f);
    const ha = ((day % 1)*360 + eq/4 + origin.lon - 180)*rad;
    const phi = origin.lat*rad;
    const cos = Math.cos(dec)*Math.cos(ha);
    const east = -Math.cos(dec)*Math.sin(ha);
    const up = Math.sin(phi)*Math.sin(dec) + Math.cos(phi)*cos;
    const south = Math.sin(phi)*cos - Math.cos(phi)*Math.sin(dec);
    return [east,up,south];
  }
  function sample(mode, origin, now = new Date()) {
    // Keep presets reproducible in the leaf-on scene. The real-time option
    // uses the current instant in UTC, independent of the viewer's time zone.
    const live=mode==="live";
    const date=live ? now : new Date(Date.UTC(2026,8,8)+(fixed[mode]??fixed.afternoon)*3600000);
    const direction=position(date,origin);
    const altitude=Math.asin(direction[1])/rad;
    const key=live ? (altitude < -5 ? "night" : altitude<10 ? "golden" :
      direction[0]>0 ? "morning" : "afternoon") : mode;
    return {direction,altitude,key,date};
  }

  // Tileable layered noise on a projected cloud deck. Bakes once, so lower
  // quality modes pay only one texture sample per visible sky pixel.
  function clouds(T){
    const side=512, data=new Uint8Array(side*side*4);
    let seed=641;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const noise=Float32Array.from({length:256*256},rand);
    const lerp=(a,b,f)=>a+(b-a)*f;
    const smooth=t=>t*t*(3-2*t);
    function field(x,y,n){
      const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
      const a=i&(n-1),b=(i+1)&(n-1),c=(j&(n-1))*256,d=((j+1)&(n-1))*256;
      return lerp(lerp(noise[c+a],noise[c+b],u),lerp(noise[d+a],noise[d+b],u),v);
    }
    const f=new Float32Array(side*side);
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      let value=0,amp=.485;
      for(let n=4;n<=256;n*=2){
        value+=field(x*n/side+3.71*n,y*n/side+7.13*n,n)*amp;
        amp*=.535;
      }
      f[y*side+x]=value;
    }
    for(let j=0;j<f.length;j++){
      const diff=f[j]-f[(j+side*5+3)%f.length];
      const luminance=Math.max(.08,Math.min(1,.75+diff*2.7-(f[j]-.56)*1.65));
      data[j*4]=data[j*4+1]=data[j*4+2]=Math.round(luminance*255);
      data[j*4+3]=Math.round(255*smooth(Math.max(0,Math.min(1,(f[j]-.504)*6.5))));
    }
    const tex=new T.DataTexture(data,side,side);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    return tex;
  }
  function animateLeaves(material,clock) {
    material.customProgramCacheKey=()=>"waterloo-leaf-wind-1";
    material.onBeforeCompile=shader=>{
      shader.uniforms.uCampusTime=clock;
      shader.vertexShader="uniform float uCampusTime;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n"+
        "float windPhase=dot(instanceMatrix[3].xz,vec2(.29,.12))+uCampusTime*1.36;"+
        "float flutter=sin(position.y*6.3+position.z*4.0+windPhase*2.8);"+
        "transformed.xz+=smoothstep(1.,9.,position.y)*vec2(.064,.031)*(sin(windPhase)+.29*flutter);"
      );
    };
  }
  return { sample, position, clouds, animateLeaves };
})();
