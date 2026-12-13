import * as THREE from 'three';
import { leasePlanet } from './planet-renderer.js';

export function initNeptune(canvas) {
  const renderer = leasePlanet(canvas, 'neptune');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 120);
  camera.position.z = 30;
  const material = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){
        vN=normalize(mat3(modelMatrix)*normal);
        vP=normalize(position);
        vec4 w=modelMatrix*vec4(position,1.);
        vV=normalize(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV; uniform float uT;
      float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
      float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
      float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
      void main(){
        vec3 N=normalize(vN), P=normalize(vP);
        vec3 L=normalize(vec3(-.72,.46,.56));
        float band=sin(P.y*34.+sin(P.x*5.)*2.+uT*.08)*.045;
        float grain=sin(P.x*48.+sin(P.z*29.))*sin(P.y*38.+P.z*17.)*.035;
        float lum=clamp(dot(N,L)*.78+.17+band+grain,0.,1.);
        float storm=1.-smoothstep(.075,.16,length(P.xz-vec2(.24,-.34)));
        lum-=storm*.48;
        vec3 paper=vec3(.961,.961,.941), ink=vec3(.027,.027,.04);
        vec3 col=lum>b8(gl_FragCoord.xy)*.96?paper:ink;
        float nv=dot(N,normalize(vV));
        if(nv<.13) col=paper;
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), material);
  globe.rotation.set(.16, .42, -.1);
  scene.add(globe);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = true, raf, last = performance.now(), time = 0;
  function layout() {
    const r = canvas.parentElement.getBoundingClientRect();
    const W = Math.max(1, r.width), H = Math.max(1, r.height);
    const unit = Math.min(W / 3.2, H / 2.8);
    const px = Math.max(2, Math.min(5, Math.round(unit / 45)));
    renderer.setSize(Math.ceil(W / px), Math.ceil(H / px));
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    camera.fov = 2 * Math.atan(H / (2 * unit * 30)) * 180 / Math.PI;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!reduced.matches) time += dt;
    globe.rotation.y = .42 + time * .065;
    material.uniforms.uT.value = time;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const observer = new ResizeObserver(layout);
  observer.observe(canvas.parentElement);
  layout();
  raf = requestAnimationFrame(frame);
  return () => {
    running = false;
    cancelAnimationFrame(raf);
    observer.disconnect();
    renderer.release();
    scene.traverse(object => {
      object.geometry?.dispose();
      if (object.material) object.material.dispose();
    });
  };
}
