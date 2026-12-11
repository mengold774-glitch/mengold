import * as THREE from 'three';
import { leasePlanet } from './planet-renderer.js';

// A pixel-exposure study: dark planetary limb, white-hot ejecta, CRT grain.
// Leases the same context as Saturn / Earth / Mercury; never a second renderer.
export function initEntryPlanet(canvas) {
  const renderer = leasePlanet(canvas, 'entry');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
  camera.position.z = 10;
  const material = new THREE.ShaderMaterial({
    uniforms: { aspect: { value: 1 }, tick: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 vUv; uniform float aspect; uniform float tick;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec2 p=vec2(vUv.x*aspect,vUv.y);
        bool mobile=aspect<1.;
        vec2 center=mobile?vec2(aspect*.98,.72):vec2(aspect*.99,.48);
        float radius=mobile?.32:.51;
        float d=length(p-center);
        float angle=atan(p.y-center.y,p.x-center.x);
        float grain=hash(floor(p*370.));
        float rim=exp(-abs(d-radius)*160.);
        float sun=pow(max(0.,dot(normalize(p-center),normalize(vec2(-1.,.48)))),7.);
        float halo=exp(-abs(d-radius)*29.)*.18;
        vec3 col=vec3(.027,.027,.04);
        float rock=hash(floor(p*140.));
        if(d<radius) col+=vec3(.018)*step(.72,rock);
        else col+=vec3(.33,.28,.25)*halo;
        col+=vec3(.96,.96,.94)*rim*(.06+sun*.7)*step(grain,.65);
        vec2 origin=center+normalize(vec2(-1.,.48))*radius;
        vec2 q=p-origin;
        float along=-q.x;
        float axis=q.y-along*.19;
        float lengthJet=mobile?.31:.67;
        float reach=(1.-smoothstep(0.,lengthJet,along))*step(0.,along);
        // Keep the falloff denominator positive behind the ejecta origin too.
        // A negative width made exp overflow there: Infinity * zero reach = NaN,
        // which WebGL displayed as a sharp black band across the planetary limb.
        float width=.008+max(0.,along)*.07;
        float rough=.7+hash(floor(vec2(along*280.,axis*370.)))*.6;
        float jet=exp(-abs(axis)/(width*rough))*reach;
        jet*=.93+.07*sin(along*180.+axis*60.+tick*.3);
        col+=vec3(1.,.29,.10)*jet*.9;
        col+=vec3(1.,.67,.4)*pow(jet,2.)*1.5;
        col+=vec3(1.)*pow(jet,4.)*2.;
        float flare=exp(-length(q*vec2(.8,1.4))*130.);
        col+=vec3(1.,.8,.55)*flare*2.;
        if(d>radius && grain>.9985) col+=vec3(.45)*hash(p);
        col=max(vec3(.027,.027,.04),floor(col*8.+grain*.65)/8.);
        col*=.93+.07*step(.5,fract(gl_FragCoord.y*.5));
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.Mesh(geo, material);
  scene.add(mesh);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function layout() {
    const { width: w, height: h } = canvas.parentElement.getBoundingClientRect();
    const aspect = Math.max(1, w) / Math.max(1, h);
    renderer.setSize(Math.ceil(w / 3), Math.ceil(h / 3));
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const height = 20 * Math.tan(25 * Math.PI / 180);
    mesh.scale.set(height * aspect, height, 1);
    material.uniforms.aspect.value = aspect;
  }
  let raf;
  function frame(now) {
    material.uniforms.tick.value = reduced.matches ? 0 : now / 1000;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(layout); ro.observe(canvas.parentElement);
  layout(); raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); renderer.release();
    geo.dispose(); material.dispose();
  };
}
