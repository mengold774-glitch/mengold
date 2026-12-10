import * as THREE from 'three';
// Пиксельная 3D-Земля в стиле Сатурна: дизеринг Байера, бумага/чернила, лайм на ночной стороне.
const PAPER = 'vec3(0.961,0.961,0.941)';
const COMMON = `
float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float b4(vec2 a){ return b2(.5*a)*.25+b2(a); }
float b8(vec2 a){ return b4(.5*a)*.25+b2(a); }
const vec3 L = normalize(vec3(-0.7,0.42,0.58));
`;
export function initEarth(canvas, base = './') {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 100); camera.position.set(0, 0, 30);
  const land = new THREE.TextureLoader().load(base + 'earth-land.png');
  land.colorSpace = THREE.NoColorSpace; land.magFilter = THREE.LinearFilter;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLand: { value: land }, uT: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec2 vUv; varying vec3 vV;
      void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal);
        vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN; varying vec2 vUv; varying vec3 vV; uniform sampler2D uLand; uniform float uT; ${COMMON}
      void main(){
        vec3 N=normalize(vN); float l=dot(N,L);
        float land=texture2D(uLand,vUv).r;
        float coast=abs(texture2D(uLand,vUv+vec2(.004,0.)).r-texture2D(uLand,vUv-vec2(.004,0.)).r)+abs(texture2D(uLand,vUv+vec2(0.,.006)).r-texture2D(uLand,vUv-vec2(0.,.006)).r);
        float lat=vUv.y, lon=vUv.x;
        float cloud=smoothstep(.62,.9,.5+.5*sin(lon*38.+sin(lat*20.+uT*.3)*2.)*sin(lat*24.+lon*9.));
        float day=clamp(l*1.05+.08,0.,1.);
        float lum = land>.5 ? day*.95+.05 : day*.32;
        lum=max(lum,cloud*day*.85);
        vec3 col = lum>b8(gl_FragCoord.xy)*.96 ? ${PAPER} : vec3(.027,.027,.04);
        if(coast>.5 && l<.05) col=vec3(.776,1.,.239);               // огни побережья ночью
        float grid=step(.985,fract(lon*24.))+step(.985,fract(lat*12.));
        if(grid>0. && land<.5 && l<.25 && l>-.6) col=vec3(.17,.17,.21);
        float nv=dot(N,normalize(vV));
        if(nv<.16) col=${PAPER};
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const tiltG = new THREE.Group(); tiltG.rotation.z = 0.41; scene.add(tiltG);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mat); tiltG.add(earth);
  // орбита и спутник-Луна
  const orbit = new THREE.Group(); orbit.rotation.set(1.18, 0, -0.32); scene.add(orbit);
  const ringPts = []; for (let i = 0; i < 160; i++) { if (i % 4 > 1) continue; const a = (i / 160) * Math.PI * 2; ringPts.push(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0); }
  const ringGeo = new THREE.BufferGeometry(); ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPts, 3));
  orbit.add(new THREE.Points(ringGeo, new THREE.PointsMaterial({ color: 0x8d8d98, size: 1.5, sizeAttenuation: false })));
  const moonMat = new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vN; void main(){ vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vN; ${COMMON} void main(){ float l=clamp(dot(normalize(vN),L)*1.1,0.,1.); gl_FragColor=vec4(l>b8(gl_FragCoord.xy)*.96?${PAPER}:vec3(.027,.027,.04),1.); }`,
  });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), moonMat); orbit.add(moon);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = true, raf, last = performance.now(), t = 0;
  function layout() {
    const r = canvas.parentElement.getBoundingClientRect(); const W = Math.max(1, r.width), H = Math.max(1, r.height);
    const unit = Math.min(W / 4, H / 3.3);
    const pxs = Math.max(2, Math.min(5, Math.round(unit / 45)));
    renderer.setSize(Math.ceil(W / pxs), Math.ceil(H / pxs), false);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    camera.fov = 2 * Math.atan(H / (2 * unit * 30)) * 180 / Math.PI; camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += reduce ? 0 : dt;
    earth.rotation.y = t * 0.18 + 2.2; mat.uniforms.uT.value = t;
    moon.position.set(Math.cos(t * 0.35) * 1.75, Math.sin(t * 0.35) * 1.75, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(layout); ro.observe(canvas.parentElement);
  layout(); raf = requestAnimationFrame(frame);
  return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); mat.dispose(); land.dispose(); };
}
