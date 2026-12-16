import{r as b,j as he}from"./index-CjLAk3uT.js";const Xe=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,pe=`
uniform vec2 uView;
uniform float uScale;
uniform float uRotation;
uniform float uTime;
uniform float uWave;
uniform float uRipple;
uniform float uFold;
uniform vec2 uShift;
uniform vec4 uPointer;
uniform vec2 uDrag;
uniform vec4 uWaves[4];

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

vec2 bend(vec2 uv) {
  vec2 aspect = vec2(uView.x / uView.y, 1.0);
  vec2 offset = (uv - uPointer.xy) * aspect;
  float touch = uPointer.z * exp(-dot(offset, offset) / (uPointer.w * uPointer.w));
  uv -= uDrag * touch;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uWaves[i];
    if (wave.w <= 0.0) continue;
    vec2 q = (uv - wave.xy) * aspect;
    float dist = length(q);
    float front = dist - wave.z;
    float ring = exp(-front * front * 60.0) * wave.w;
    uv += q / max(dist, 0.0001) / aspect * ring * 0.034 * sin(front * 34.0);
  }
  return uv;
}

float silk(vec2 vUv) {
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale + uShift;
  float tOffset = uTime;
  tex.y += 0.03 * uWave * sin(8.0 * tex.x - tOffset);
  return 0.6 + 0.4 * uFold * sin(5.0 * (tex.x + tex.y + cos(3.0 * tex.x + 5.0 * tex.y) + 0.02 * tOffset) + uRipple * sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));
}
`,Be=`#version 300 es
precision highp float;
${pe}
out vec4 outColor;

void main() {
  vec2 vUv = gl_FragCoord.xy / uView;
  float pattern = silk(bend(vUv));
  float n = clamp((pattern - 0.2) / 0.8, 0.0, 1.0);
  outColor = vec4(pow(n, 6.0), 0.0, 0.0, 1.0);
}`,Ne=`#version 300 es
precision highp float;
${pe}
uniform sampler2D uBloom;
uniform vec3 uColor;
uniform vec3 uSheenColor;
uniform float uNoiseIntensity;
uniform float uDepth;
uniform float uSheen;
uniform float uGlow;
uniform float uLightMode;
uniform vec3 uLight;
uniform vec2 uStep;
uniform float uPresence;
uniform float uFade;
out vec4 outColor;

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 softClip(vec3 c) {
  vec3 over = max(c - 0.75, 0.0);
  return min(c, 0.75) + 0.25 * (1.0 - exp(-over * 4.0));
}

void main() {
  vec2 vUv = gl_FragCoord.xy / uView;
  vec2 coord = bend(vUv);
  float pattern = silk(coord);
  float rnd = noise(gl_FragCoord.xy);
  float n = clamp((pattern - 0.2) / 0.8, 0.0, 1.0);

  float gx = silk(coord + vec2(uStep.x, 0.0)) - pattern;
  float gy = silk(coord + vec2(0.0, uStep.y)) - pattern;
  vec3 normal = normalize(vec3(-gx * 26.0, -gy * 26.0, 1.0));
  vec3 toLight = normalize(vec3(uLight.xy, 0.85));
  float relief = 1.0 + (dot(normal, toLight) - toLight.z) * 1.8 * uDepth;
  vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
  float gloss = pow(max(dot(normal, halfway), 0.0), 48.0) * smoothstep(0.25, 0.85, n);
  float crest = pow(n, 5.0);
  float shine = (gloss * 0.85 + crest * 0.4) * uSheen * (1.0 + uLight.z * 0.6);

  float bloom = 0.0;
  if (uGlow > 0.0) {
    bloom += textureLod(uBloom, vUv, 1.0).r * 0.35;
    bloom += textureLod(uBloom, vUv, 2.0).r * 0.3;
    bloom += textureLod(uBloom, vUv, 3.0).r * 0.2;
    bloom += textureLod(uBloom, vUv, 4.0).r * 0.15;
  }

  vec3 result;
  if (uLightMode > 0.5) {
    float fold = smoothstep(0.28, 0.9, pattern);
    float specular = smoothstep(0.72, 0.98, pattern);
    vec3 shadowColor = uColor * (0.72 - 0.12 * uDepth);
    vec3 bodyColor = min(uColor * 1.18, vec3(1.0));
    vec3 lightBase = mix(shadowColor, bodyColor, fold) * mix(1.0, relief, 0.6);
    lightBase = mix(lightBase, vec3(1.0), clamp(specular * 0.92 + shine * 0.22 + bloom * uGlow * 0.2, 0.0, 1.0));
    float fineNoise = noise(gl_FragCoord.xy * 0.63 + vec2(17.0, 41.0));
    float grainSignal = (rnd + fineNoise - 1.0);
    float grainStrength = clamp(uNoiseIntensity * 0.038, 0.0, 0.16);
    result = clamp(lightBase + grainSignal * grainStrength, 0.0, 1.0);
  } else {
    float grain = rnd / 15.0 * uNoiseIntensity;
    float floorValue = mix(0.2, 0.03, uDepth);
    float curve = uDepth > 0.0 ? pow(n, 1.0 + 1.4 * uDepth) : n;
    float shade = uDepth > 0.0 ? floorValue + (1.0 - floorValue) * curve : pattern;
    vec3 tone = mix(uColor, pow(uColor, vec3(1.45)), (1.0 - n) * uDepth);
    vec3 lit = tone * shade * relief - vec3(grain);
    vec3 tint = mix(uColor, uSheenColor, 0.8);
    vec3 extra = tint * (shine + bloom * uGlow * 0.55);
    float blend = clamp((uSheen + uGlow) * 4.0, 0.0, 1.0);
    result = mix(clamp(lit, 0.0, 1.0), clamp(softClip(lit + extra), 0.0, 1.0), blend);
  }

  float edge = uFade * 0.5;
  float mask = 1.0;
  if (edge > 0.0) {
    mask = smootherstep01(vUv.x / edge) * smootherstep01((1.0 - vUv.x) / edge);
    mask *= smootherstep01(vUv.y / edge) * smootherstep01((1.0 - vUv.y) / edge);
  }
  float alpha = uPresence * mask;
  outColor = vec4(result * alpha, alpha);
}`,Ge=2.2,Ye=1.6,me=1.6,S=[-.55,.7],de=Math.hypot(S[0],S[1]),N=(r,d,m)=>Math.min(m,Math.max(d,r)),Oe=r=>r*r*r*(r*(r*6-15)+10),Ve=r=>{const d=Number(r)||0;if(!d)return[0,0];const m=f=>{const s=Math.sin(d*12.9898+f*78.233)*43758.5453;return s-Math.floor(s)-.5};return[m(1)*6,m(2)*6]},ve=(r,d,m)=>{const f=r.createShader(d);return f?(r.shaderSource(f,m),r.compileShader(f),r.getShaderParameter(f,r.COMPILE_STATUS)?f:(r.deleteShader(f),null)):null},ge=(r,d)=>{const m=ve(r,r.VERTEX_SHADER,Xe),f=ve(r,r.FRAGMENT_SHADER,d),s=r.createProgram();if(!m||!f||!s)return null;if(r.attachShader(s,m),r.attachShader(s,f),r.bindAttribLocation(s,0,"aPosition"),r.linkProgram(s),r.deleteShader(m),r.deleteShader(f),!r.getProgramParameter(s,r.LINK_STATUS))return r.deleteProgram(s),null;const U={},G=r.getProgramParameter(s,r.ACTIVE_UNIFORMS);for(let A=0;A<G;A++){const L=r.getActiveUniform(s,A);L&&(U[L.name.replace(/\[0\]$/,"")]=r.getUniformLocation(s,L.name))}return{program:s,uniforms:U}},We=({speed:r=5,scale:d=1,color:m="#7B7481",sheenColor:f="#ffffff",noiseIntensity:s=1.5,rotation:U=0,sheen:G=.5,depth:A=.5,glow:L=.3,ripple:xe=1,wave:we=1,variation:Ee=0,mouseInteraction:Re=!0,interactionStrength:Te=1,clickRipple:ye=!0,intro:Me=!0,fade:be=0,lightMode:Se=!1,paused:Ae=!1,dpr:Le,className:Fe="",style:_e})=>{const j=b.useRef(null),$=b.useRef(null),F=b.useRef(null),p=b.useRef(null);return p.current={speed:r,scale:d,color:String(m),sheenColor:String(f),noiseIntensity:Math.max(0,s),rotation:U,sheen:Math.max(0,G),depth:N(A,0,1),glow:Math.max(0,L),ripple:Math.max(0,xe),wave:Math.max(0,we),variation:Ee,mouseInteraction:Re,interactionStrength:Math.max(0,Te),clickRipple:ye,intro:Me,fade:N(be,0,1),lightMode:Se,paused:Ae,dpr:Le},b.useEffect(()=>{var le;const v=j.current,l=$.current,e=l==null?void 0:l.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!v||!l||!e)return;const C=ge(e,Be),D=ge(e,Ne);if(!C||!D)return;const K=e.createBuffer(),Y=e.createVertexArray();e.bindVertexArray(Y),e.bindBuffer(e.ARRAY_BUFFER,K),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const _=e.createTexture(),O=e.createFramebuffer(),x={width:0,height:0},Pe=(t,n)=>{x.width===t&&x.height===n||(x.width=t,x.height=n,e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,n,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,O),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,_,0))},R=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),V=new Map,J=t=>{if(V.has(t))return V.get(t);let n=[1,1,1];if(R){R.clearRect(0,0,1,1),R.fillStyle="#ffffff",R.fillStyle=t,R.fillRect(0,0,1,1);const[a,i,u]=R.getImageData(0,0,1,1).data;n=[a/255,i/255,u/255]}return V.set(t,n),n},P=((le=window.matchMedia)==null?void 0:le.call(window,"(prefers-reduced-motion: reduce)").matches)??!1,c={width:1,height:1,ratio:1},h={x:0,y:0,inside:!1},g=[],k=new Float32Array(16),o={flow:0,intro:p.current.intro&&!P?0:1,touch:0,x:0,y:0,dragX:0,dragY:0,lightX:S[0],lightY:S[1]};let T=0,y=0,I=!0;const Q=(t,n,a,i,u)=>{const[M,H]=Ve(i.variation);e.uniform2f(t.uView,n,a),e.uniform1f(t.uScale,i.scale),e.uniform1f(t.uRotation,i.rotation),e.uniform1f(t.uTime,o.flow-Ye*(1-u)),e.uniform1f(t.uWave,i.wave),e.uniform1f(t.uRipple,i.ripple),e.uniform1f(t.uFold,.25+.75*u),e.uniform2f(t.uShift,M,H),e.uniform4f(t.uPointer,o.x/c.width,1-o.y/c.height,o.touch*i.interactionStrength,.32),e.uniform2f(t.uDrag,o.dragX,o.dragY),e.uniform4fv(t.uWaves,k)},W=()=>{const t=p.current,n=Oe(o.intro),a=1-Math.pow(1-o.intro,3);e.bindVertexArray(Y),k.fill(0),g.slice(-4).forEach((u,M)=>{k.set([u.x,u.y,u.age*.6,Math.exp(-u.age/(me*.45))],M*4)}),t.glow>0&&(Pe(Math.max(1,Math.round(l.width/4)),Math.max(1,Math.round(l.height/4))),e.bindFramebuffer(e.FRAMEBUFFER,O),e.viewport(0,0,x.width,x.height),e.useProgram(C.program),Q(C.uniforms,x.width,x.height,t,n),e.drawArrays(e.TRIANGLES,0,3),e.bindTexture(e.TEXTURE_2D,_),e.generateMipmap(e.TEXTURE_2D));const i=D.uniforms;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,l.width,l.height),e.useProgram(D.program),Q(i,l.width,l.height,t,n),e.uniform3fv(i.uColor,J(t.color)),e.uniform3fv(i.uSheenColor,J(t.sheenColor)),e.uniform1f(i.uNoiseIntensity,t.noiseIntensity),e.uniform1f(i.uDepth,t.depth),e.uniform1f(i.uSheen,t.sheen),e.uniform1f(i.uGlow,t.glow),e.uniform1f(i.uLightMode,t.lightMode?1:0),e.uniform3f(i.uLight,o.lightX,o.lightY,o.touch*t.interactionStrength),e.uniform2f(i.uStep,c.ratio/l.width,c.ratio/l.height),e.uniform1f(i.uPresence,a),e.uniform1f(i.uFade,t.fade),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_),e.uniform1i(i.uBloom,0),e.drawArrays(e.TRIANGLES,0,3)},Z=t=>{if(T=0,!I||document.hidden)return;const n=p.current,a=y?Math.min(.05,(t-y)/1e3):1/60;y=t;const i=!n.paused&&!P&&n.speed!==0;i&&(o.flow+=a*.1*n.speed),!n.intro||P?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+a/Ge));const u=n.mouseInteraction&&h.inside&&!P;u&&o.touch<.01&&(o.x=h.x,o.y=h.y);const M=1-Math.exp(-a*10),H=o.x,Ue=o.y;o.x+=(h.x-o.x)*M,o.y+=(h.y-o.y)*M;const Ce=(o.x-H)/Math.max(a,.001)/c.height,De=(o.y-Ue)/Math.max(a,.001)/c.height,ce=1-Math.exp(-a*4);o.dragX+=(N(Ce*.03,-.06,.06)-o.dragX)*ce,o.dragY+=(N(-De*.03,-.06,.06)-o.dragY)*ce,o.touch+=((u?1:0)-o.touch)*(1-Math.exp(-a*(u?3.5:1.4)));let X=S[0],B=S[1];if(u){const w=(h.x/c.width-.5)*(c.width/c.height),fe=.5-h.y/c.height,q=Math.hypot(w,fe);q>.04?(X=w/q*de,B=fe/q*de):(X=o.lightX,B=o.lightY)}const ue=1-Math.exp(-a*3);o.lightX+=(X-o.lightX)*ue,o.lightY+=(B-o.lightY)*ue;for(let w=g.length-1;w>=0;w--)g[w].age+=a,g[w].age>me*2.5&&g.splice(w,1);W();const Ie=o.intro<1||g.length>0||Math.abs((u?1:0)-o.touch)>.002||Math.abs(o.dragX)+Math.abs(o.dragY)>2e-4||Math.abs(h.x-o.x)+Math.abs(h.y-o.y)>.3||Math.abs(X-o.lightX)+Math.abs(B-o.lightY)>.001;i||Ie?T=requestAnimationFrame(Z):y=0},E=()=>{!T&&I&&!document.hidden&&(T=requestAnimationFrame(Z))},z=()=>{const t=p.current,n=Math.max(1,v.clientWidth),a=Math.max(1,v.clientHeight),i=Math.min(t.dpr||window.devicePixelRatio||1,2);c.width=n,c.height=a,c.ratio=i,l.width=Math.max(1,Math.round(n*i)),l.height=Math.max(1,Math.round(a*i)),W(),E()},ee=t=>{const n=v.getBoundingClientRect(),a=t.clientX-n.left,i=t.clientY-n.top;return{x:a,y:i,inside:a>=0&&i>=0&&a<=n.width&&i<=n.height}},te=t=>{const n=ee(t);h.x=n.x,h.y=n.y,h.inside=n.inside,E()},oe=t=>{if(!p.current.clickRipple||P)return;const a=ee(t);a.inside&&(g.push({x:a.x/c.width,y:1-a.y/c.height,age:0}),g.length>4&&g.shift(),E())},re=()=>{h.inside=!1,E()},ne=()=>{y=0,E()},ie=new ResizeObserver(z);ie.observe(v);const ae=new IntersectionObserver(t=>{I=t.some(n=>n.isIntersecting),I&&(y=0,E())});ae.observe(v),window.addEventListener("pointermove",te,{passive:!0}),window.addEventListener("pointerdown",oe,{passive:!0}),document.documentElement.addEventListener("pointerleave",re),document.addEventListener("visibilitychange",ne),z();let se=p.current.dpr;return F.current=()=>{const t=p.current;if(t.dpr!==se){se=t.dpr,z();return}T||W(),E()},()=>{var t;cancelAnimationFrame(T),F.current=null,ie.disconnect(),ae.disconnect(),window.removeEventListener("pointermove",te),window.removeEventListener("pointerdown",oe),document.documentElement.removeEventListener("pointerleave",re),document.removeEventListener("visibilitychange",ne),e.deleteTexture(_),e.deleteFramebuffer(O),e.deleteProgram(C.program),e.deleteProgram(D.program),e.deleteBuffer(K),e.deleteVertexArray(Y),l.isConnected||(t=e.getExtension("WEBGL_lose_context"))==null||t.loseContext()}},[]),b.useEffect(()=>{var v;(v=F.current)==null||v.call(F)}),he.jsx("div",{ref:j,className:`relative w-full h-full overflow-hidden ${Fe}`,style:_e,children:he.jsx("canvas",{ref:$,className:"absolute inset-0 block w-full h-full","aria-hidden":"true"})})};export{We as default};
