import * as THREE from 'three';
import { leasePlanet } from './planet-renderer.js';

const PAPER = 'vec3(0.961,0.961,0.941)';
const COMMON = `
float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float b4(vec2 a){ return b2(.5*a)*.25+b2(a); }
float b8(vec2 a){ return b4(.5*a)*.25+b2(a); }
const vec3 L = normalize(vec3(-0.62,0.48,0.62));
`;
const planetMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying vec3 vO; varying vec3 vV;
    void main(){ vO=position; vN=normalize(mat3(modelMatrix)*normal);
      vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz);
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vO; varying vec3 vV; uniform float uHover; ${COMMON}
    void main(){
      vec3 N=normalize(vN); float l=dot(N,L);
      float lat=vO.y, lon=atan(vO.z,vO.x);
      float band=.5+.5*sin(lat*15.+sin(lon*2.+lat*3.)*.35+sin(lat*41.)*.12);
      float storm=smoothstep(.28,.0,length(vec2((lon-1.1)*.6,(lat+.38)*1.5)));
      float lum=clamp(l*.95+.1+uHover*.08,0.,1.);
      lum*=.5+.5*band; lum-=storm*.3;
      float nv=dot(N,normalize(vV));
      vec3 col = lum>b8(gl_FragCoord.xy)*.96 ? ${PAPER} : vec3(.027,.027,.04);
      if(nv<.17) col=${PAPER};
      gl_FragColor=vec4(col,1.);
    }`,
  uniforms: { uHover: { value: 0 } },
});
const ringMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: `varying vec3 vW; varying vec3 vO;
    void main(){ vO=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vW; varying vec3 vO; ${COMMON}
    void main(){
      float r=length(vO.xy);
      if(r>1.93&&r<2.03) discard;
      float b=.5+.5*sin(r*40.+sin(r*9.)*1.6);
      float lum=.3+.65*b; if(r<1.6) lum*=.45;
      float d=dot(vW,L);
      if(d<0.&&length(vW-L*d)<1.02) lum=0.;
      bool edge = r<1.43||r>2.37||(r>1.93&&r<2.06)||(r>1.9&&r<1.93);
      if(edge) { gl_FragColor=vec4(${PAPER},1.); return; }
      if(lum<=b8(gl_FragCoord.xy)) discard;
      gl_FragColor=vec4(${PAPER},1.);
    }`,
});

export function initSaturn({ stage, canvas, back, front, items, onHover }) {
  const renderer = leasePlanet(canvas, 'saturn');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(14, 1, 1, 100); camera.position.set(0, 0, 30);
  const system = new THREE.Group(); scene.add(system);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), planetMat);
  const ringGroup = new THREE.Group(); ringGroup.rotation.set(-1.02, 0, -0.34);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.4, 160, 1), ringMat);
  ring.scale.setScalar(0.86); ringGroup.add(ring); system.add(planet, ringGroup);

  let ROLL = 0.34;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 1, H = 1, unit = 150, R = 3.5, tilt = 0.38, rx = 1, ry = 1, cw = 150, ch = 70;
  let speed = reduce.matches ? 0 : 0.13, speedTarget = speed, phase = 0, hoverCard = false, running = true, raf, last = performance.now();
  let mx = 0, my = 0, smx = 0, smy = 0;
  let introTarget = 0, introMix = 0, introFlight = null;
  function setIntro(value, immediate = false) {
    introTarget = value ? 1 : 0;
    if (immediate || reduce.matches) { introMix = introTarget; introFlight = null; }
    else introFlight = { from: introMix, start: performance.now() };
    layout();
  }
  let state = [];
  function setItems(next) {
  state.forEach(s => s.el.remove());
  hoverCard = false;
  state = next.map((it, i) => ({ ...it, a: (i / next.length) * Math.PI * 2, front: null }));
  state.forEach((s) => {
    s.el.addEventListener('pointerenter', () => { hoverCard = true; onHover?.(s.id); });
    s.el.addEventListener('pointerleave', () => { hoverCard = false; onHover?.(null); });
    s.el.addEventListener('focus', () => { hoverCard = true; });
    s.el.addEventListener('blur', () => { hoverCard = false; });
  });
  }
  setItems(items);

  function layout() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
    const narrow = W < 640;
    tilt = narrow ? 1.05 : 0.4; R = narrow ? 3.4 : 3.7;
    rx = narrow ? 2.2 : R; ry = R * Math.sin(tilt) + R * Math.sin(ROLL);
    const c = state[0]?.el; cw = c ? c.offsetWidth : 150; ch = c ? c.offsetHeight : 70;
    const uw = (W / 2 - cw / 2 - 8) / rx, uh = (H / 2 - ch / 2 - 6) / (ry + 0.25);
    unit = Math.max(40, Math.min(uw, uh, narrow ? 90 : 230));
    const pxs = Math.max(3, Math.min(8, Math.round((unit * 2.4) / 84)));
    renderer.setSize(Math.ceil(W / pxs), Math.ceil(H / pxs), false);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    camera.fov = 2 * Math.atan(H / (2 * unit * 30)) * 180 / Math.PI; camera.aspect = W / H; camera.updateProjectionMatrix();
    const hit = document.getElementById('saturnHit');
    if (hit) { const d = unit * 2.1; hit.style.cssText = `width:${d}px;height:${d}px;left:${W / 2}px;top:${H / 2}px`; }
  }

  function place(s, ang) {
    const x = Math.cos(ang) * rx, z = Math.sin(ang) * R;           // z>0 toward camera
    const dx = x * unit, dy = z * Math.sin(tilt) * unit, c = Math.cos(ROLL), sn = Math.sin(ROLL);
    const px = W / 2 + dx * c - dy * sn, py = H / 2 + dx * sn + dy * c;
    const depth = z / R;                                              // -1 back .. 1 front
    const sc = 0.86 + 0.14 * depth;
    const isFront = z > 0.0;
    if (s.front !== isFront) { (isFront ? front : back).appendChild(s.el); s.front = isFront; }
    s.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
    s.el.style.zIndex = String(10 + Math.round(depth * 5));
    s.el.style.setProperty('--depth', (0.5 + 0.5 * depth).toFixed(3));
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (reduce.matches) { introMix = introTarget; introFlight = null; }
    else if (introFlight) {
      const p = Math.min(1, (now - introFlight.start) / 1100);
      const ease = p * p * (3 - 2 * p);
      introMix = introFlight.from + (introTarget - introFlight.from) * ease;
      if (p === 1) introFlight = null;
    }
    speedTarget = reduce.matches ? 0 : hoverCard ? 0 : 0.13;
    speed += (speedTarget - speed) * Math.min(1, dt * 4);
    phase += speed * dt;
    smx += (mx - smx) * Math.min(1, dt * 3); smy += (my - smy) * Math.min(1, dt * 3);
    planet.rotation.y += dt * (reduce.matches ? 0 : 0.22); planet.rotation.z = 0.2;
    system.rotation.y = reduce.matches ? 0 : smx * 0.35 * (1 - introMix);
    system.rotation.x = reduce.matches ? 0 : smy * 0.18 * (1 - introMix);
    // A low, off-axis view across the rings, then a real camera flight home.
    // View offset places Saturn in the scene's open right side on desktop.
    const narrow = W < 900;
    const drift = reduce.matches ? 0 : Math.sin(now * .00025) * .5;
    camera.position.set(introMix * (6 + drift), introMix * -6, 30 - introMix * 7);
    camera.lookAt(0, 0, 0);
    const zoom = 1 + introMix * (narrow ? .6 : .8);
    camera.zoom = zoom;
    camera.setViewOffset(W, H, -W * (narrow ? .04 : .25) * introMix, 0, W, H);
    camera.updateProjectionMatrix();
    canvas.dataset.introMix = introMix.toFixed(3);
    planetMat.uniforms.uHover.value += ((hoverCard ? 1 : 0) - planetMat.uniforms.uHover.value) * Math.min(1, dt * 5);
    renderer.render(scene, camera);
    state.forEach((s) => place(s, s.a + phase));
    raf = requestAnimationFrame(frame);
  }
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  new ResizeObserver(layout).observe(stage);
  layout(); raf = requestAnimationFrame(frame);
  return {
    setItems,
    setIntro,
    relayout: layout,
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() { renderer.activate(); layout(); if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } },
  };
}
