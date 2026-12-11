// Finishes for the general building stock. District models carry their own
// facade UVs, material masks and finishes.
window.WaterlooSurfaces = (() => {
  const stockFinish = `
    #ifdef USE_COLOR
    vec3 face=inverseTransformDirection(normal,viewMatrix);
    vec3 point=vGlassPosition;
    float fade=1.-smoothstep(48.,135.,distance(cameraPosition,point));
    float wall=1.-smoothstep(.15,.87,abs(face.y));
    // Project along the tangent to keep the courses horizontal on rotated walls.
    vec2 tile=wall<.01?point.xz:vec2(dot(point.xz,vec2(face.z,-face.x)),point.y);
    float red=smoothstep(.065,.21,vColor.r-vColor.b)*wall;
    float grain=texture2D(uFinish,tile*.33).r-.5;
    float rough=texture2D(uFinish,tile*.037).r-.5;
    float streak=texture2D(uFinish,tile*vec2(.022,.0021)).r-.5;
    vec2 brick=tile/vec2(.218,.076);
    vec2 footprint=max(fwidth(brick),vec2(.001));
    brick.x+=mod(floor(brick.y),2.)*.5;
    vec2 centre=floor(brick);
    float blend=1.-smoothstep(.45,1.35,footprint.y);
    vec2 joint=abs(fract(brick)-.5);
    vec2 mortar=smoothstep(.5-vec2(.04,.081)-.5*footprint,.5-vec2(.04,.081)+.5*footprint,joint);
    float edge=max(mortar.x,mortar.y)*blend;
    float variation=textureLod(uFinish,(mod(centre,128.)+.5)/128.,0.).r-.5;
    vec3 cladding=mix(vec3(.92,.91,.87),vec3(.73,.64,.58),red);
    diffuseColor.rgb*=cladding*(1.+fade*(.24*grain+.16*rough+.13*streak+red*variation*.28*blend));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.295,.24),red*edge*.58*fade);
    #endif
  `;
  function stock(shader,texture) {
    shader.uniforms.uFinish={value:texture};
    shader.fragmentShader='uniform sampler2D uFinish;\n'+shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\n'+stockFinish);
  }
  function wood(material,texture){
    material.customProgramCacheKey=()=>'tree-bark-v1';
    material.onBeforeCompile=shader=>{
      shader.uniforms.uBark={value:texture};
      shader.vertexShader='varying vec3 vBark;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nvBark=position;');
      shader.fragmentShader='varying vec3 vBark; uniform sampler2D uBark;\n'+
        shader.fragmentShader.replace('#include <color_fragment>',[
          '#include <color_fragment>',
          'vec2 bark=vec2(vBark.x+vBark.z*.79,vBark.y*.104);',
          'float grain=texture2D(uBark,bark*.37).r-.5;',
          'float mottling=texture2D(uBark,vBark.xy*.031).r-.5;',
          'diffuseColor.rgb*=vec3(.77,.86,.84)*(.76+.25*smoothstep(.02,1.3,vBark.y)+.58*grain+.36*mottling);'
        ].join('\n'));
    };
  }
  return {stock,wood};
})();
