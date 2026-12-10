import * as THREE from 'three';
import { leasePlanet } from './planet-renderer.js';

// Cratered Mercury: the same 1-bit Bayer paper/ink treatment as Saturn and Earth.
export function initMercury(canvas) {
  const renderer = leasePlanet(canvas, 'mercury');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 150);
  camera.position.z = 30;
  const craters = Array.from({ length: 32 }, (_, i) => {
    const y = 1 - (i + .5) / 16, a = i * 2.399963;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector4(Math.cos(a) * r, y, Math.sin(a) * r, .075 + ((i * 7) % 9) * .018);
  });
  const material = new THREE.ShaderMaterial({
    uniforms: { uCraters: { value: craters } },
    vertexShader: `varying vec3 vO; varying vec3 vN; varying vec3 vV;
      void main(){
        vO=normalize(position); vN=normalize(mat3(modelMatrix)*normal);
        vec4 w=modelMatrix*vec4(position,1.);
        vV=normalize(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `varying vec3 vO; varying vec3 vN; varying vec3 vV;
      uniform vec4 uCraters[32];
      float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
      float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
      float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
      void main(){
        vec3 P=normalize(vO), N=normalize(vN);
        vec3 L=normalize(vec3(-.72,.46,.56));
        float light=dot(N,L);
        float rock=sin(P.x*46.+sin(P.y*33.))*sin(P.z*39.+P.y*18.);
        float lum=clamp(light*.76+.12+rock*.075,0.,1.);
        for(int i=0;i<32;i++){
          vec4 c=uCraters[i];
          float d=length(P-c.xyz)/c.w;
          // Dark basin, sunlit raised rim and an inner wall casting a crescent.
          float bowl=1.-smoothstep(.62,.91,d);
          float rim=smoothstep(.76,.9,d)*(1.-smoothstep(1.,1.18,d));
          float wall=dot(normalize(P-c.xyz+vec3(.0001)),vec3(-.72,.46,.56));
          lum-=bowl*(.23+max(0.,-wall)*.34)*max(.15,light);
          lum+=rim*(.39+wall*.28)*max(.12,light);
          lum+=(1.-smoothstep(0.,.28,d))*.13*max(0.,light);
        }
        vec3 paper=vec3(.961,.961,.941), ink=vec3(.027,.027,.04);
        vec3 col=lum>b8(gl_FragCoord.xy)*.96?paper:ink;
        if(dot(N,normalize(vV))<.11) col=paper;
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), material);
  globe.rotation.set(.18, .38, -.12); scene.add(globe);
  // A broken sunward arc, not a Saturn ring: Mercury's harsh solar exposure.
  const points = [];
  for (let i = 0; i < 58; i++) {
    if (i % 5 === 0) continue;
    const a = 1.1 + i / 57 * 2.15;
    points.push(Math.cos(a) * 1.23, Math.sin(a) * 1.23, -.15);
  }
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const arcMat = new THREE.PointsMaterial({ color: 0x8d8d98, size: 1, sizeAttenuation: false });
  scene.add(new THREE.Points(arcGeo, arcMat));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf, running = true, last = performance.now(), time = 0;
  function layout() {
    const r = canvas.parentElement.getBoundingClientRect();
    const W = Math.max(1, r.width), H = Math.max(1, r.height);
    const unit = Math.min(W / 2.8, H / 2.6);
    const px = W < 450 ? 3 : 4;
    renderer.setSize(Math.ceil(W / px), Math.ceil(H / px));
    camera.fov = 2 * Math.atan(H / (2 * unit * 30)) * 180 / Math.PI;
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduced.matches) time += dt;
    globe.rotation.y = .38 + time * .075;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(layout); ro.observe(canvas.parentElement);
  layout(); raf = requestAnimationFrame(frame);
  return () => {
    running = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.release();
    globe.geometry.dispose(); material.dispose(); arcGeo.dispose(); arcMat.dispose();
  };
}
