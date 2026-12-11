import * as THREE from 'three';
import { leasePlanet } from './planet-renderer.js';

// The reference is a conjunction: nearly edge-on Saturn before Earth's night side.
// A single low-resolution shader leases the site's existing WebGL context.
export function initEntryPlanet(canvas) {
  const renderer = leasePlanet(canvas, 'entry');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
  camera.position.z = 10;
  let renderLoaded = () => {};
  const land = new THREE.TextureLoader().load('./earth-land.png',()=>renderLoaded());
  land.colorSpace = THREE.NoColorSpace;
  land.wrapS = THREE.RepeatWrapping;
  land.magFilter = THREE.NearestFilter;
  const material = new THREE.ShaderMaterial({
    uniforms: { aspect: { value: 1 }, tick: { value: 0 }, landMap: { value: land } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 vUv; uniform float aspect; uniform float tick;
      uniform sampler2D landMap;
      const vec3 ink=vec3(.027,.027,.04);
      const vec3 paper=vec3(.961,.961,.941);
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float b2(vec2 p){p=floor(p);return fract(p.x/2.+p.y*p.y*.75);}
      float b4(vec2 p){return b2(.5*p)*.25+b2(p);}
      float b8(vec2 p){return b4(.5*p)*.25+b2(p);}
      vec3 ringColor(vec2 q,float rho,float dither){
        float sunward=clamp(q.x*.6+.62,.16,1.);
        float bands=.78+.16*sin(rho*130.);
        float shimmer=.035*sin(rho*93.+tick*1.4+q.x*8.);
        float light=sunward*bands+shimmer;
        return mix(ink,paper,light>dither*.86?.95:.22);
      }
      void main(){
        vec2 p=vec2(vUv.x*aspect,vUv.y);
        bool mobile=aspect<1.;
        float dither=b8(gl_FragCoord.xy);
        vec3 col=ink;

        // Sparse, fixed pixel stars; only their exposure twinkles.
        vec2 starCell=floor(p*185.);
        float star=hash(starCell);
        if(star>.9982){
          float pulse=.48+.34*sin(tick*.8+star*4200.);
          col=mix(ink,paper,pulse);
        }

        vec2 center=mobile?vec2(aspect*.98,.72):vec2(aspect*.99,.48);
        float radius=mobile?.32:.51;
        vec2 e=(p-center)/radius;
        float d=length(e);
        float limb=exp(-abs(d-1.)*120.);
        float litEdge=pow(max(0.,dot(normalize(e+vec2(.00001)),normalize(vec2(-1.,.4)))),5.);
        if(d<1.){
          // Spherical map projection makes real coastlines and city pixels rotate.
          vec3 n=vec3(e,sqrt(max(0.,1.-dot(e,e))));
          float lon=atan(n.x,n.z)/6.283185+.5+tick*.005;
          float lat=asin(clamp(n.y,-1.,1.))/3.141593+.5;
          vec2 uv=vec2(fract(lon+.22),lat);
          float continent=texture2D(landMap,uv).r;
          float coast=abs(texture2D(landMap,uv+vec2(.003,0.)).r-texture2D(landMap,uv-vec2(.003,0.)).r);
          float cloud=.5+.5*sin(lon*43.+sin(lat*28.+tick*.017)*2.)*sin(lat*35.+lon*11.);
          cloud=smoothstep(.7,.94,cloud);
          float day=max(0.,dot(n,normalize(vec3(-.88,.35,-.64))));
          float exposure=continent*(.065+day*.42)+cloud*(.025+day*.28);
          col=ink+continent*vec3(.024,.03,.035);
          if(exposure>dither)col=mix(ink,paper,.17+day*.65);
          if(coast>.42 && day<.14)col=max(col,paper*.105);
          // Night-side settlements are attached to land, not screen-space noise.
          float city=hash(floor(vec2(fract(lon+.22)*220.,lat*110.)));
          if(continent>.5 && city>.985 && day<.12 && (coast>.12 || city>.997))
            col=mix(paper,vec3(.776,1.,.239),.24)*(.4+city*.15);
        }else{
          float atmosphere=exp(-max(0.,d-1.)*48.)*(.1+litEdge*.6);
          col+=vec3(.22,.36,.52)*atmosphere;
        }
        col+=paper*limb*(.08+litEdge*.48)*step(dither,.72);

        // Small foreground Saturn: globe + tilted, almost edge-on annulus.
        // A mild bob keeps the conjunction alive without moving the reading surface.
        vec2 saturn=mobile?vec2(aspect*.34,.82):vec2(aspect*.55,.74);
        saturn+=vec2(sin(tick*.11)*.006,cos(tick*.09)*.003);
        float r=mobile?.027:.038;
        vec2 q=p-saturn;
        float angle=.34+sin(tick*.07)*.018;
        float c=cos(angle),s=sin(angle);
        vec2 local=vec2(q.x*c+q.y*s,-q.x*s+q.y*c)/r;
        float rho=length(vec2(local.x/4.6,local.y/.34));
        bool ring=rho>.37 && rho<1. && !(rho>.72 && rho<.77);
        if(ring && local.y>=0.)col=ringColor(local,rho,dither);
        float globe=length(q)/r;
        if(globe<1.){
          vec3 n=vec3(q/r,sqrt(max(0.,1.-globe*globe)));
          float light=clamp(dot(n,normalize(vec3(.72,.35,.62))),0.,1.);
          float stripes=.82+.12*sin(n.y*38.+sin(n.x*5.+tick*.09));
          float exposure=light*stripes;
          col=exposure>dither*.94?paper:mix(ink,paper,.09);
          if(globe>.93 && n.x>0.)col=paper;
        }
        if(ring && local.y<0.)col=ringColor(local,rho,dither);
        // A tiny white sunlit ring tip, not a jet or an orange smear.
        float tip=exp(-length(local-vec2(4.5,0.))*13.);
        col+=paper*tip*.35;

        // Stable chunky raster / CRT exposure; never permit NaN-black strips.
        col=max(ink,col);
        col*=.94+.06*step(.5,fract(gl_FragCoord.y*.5));
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.Mesh(geo, material);
  scene.add(mesh);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  canvas.dataset.scene = 'saturn-earth';
  let raf, last = performance.now(), lastRender = 0, time = 0, disposed = false;
  function layout() {
    const { width: w, height: h } = canvas.parentElement.getBoundingClientRect();
    const aspect = Math.max(1, w) / Math.max(1, h);
    renderer.setSize(Math.ceil(w / 3), Math.ceil(h / 3));
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const height = 20 * Math.tan(25 * Math.PI / 180);
    mesh.scale.set(height * aspect, height, 1);
    material.uniforms.aspect.value = aspect;
    renderer.render(scene,camera);
  }
  function frame(now) {
    if(disposed)return;
    if(!reduced.matches && !document.hidden)time+=Math.min(.05,(now-last)/1000);
    last=now;
    if(now-lastRender>=32 || reduced.matches){
      material.uniforms.tick.value=time;
      renderer.render(scene,camera);
      lastRender=now;
    }
    canvas.dataset.motion=reduced.matches?'still':'animated';
    if(!reduced.matches)raf=requestAnimationFrame(frame);
  }
  function motionChanged(){
    cancelAnimationFrame(raf);last=performance.now();frame(last);
  }
  reduced.addEventListener('change',motionChanged);
  const ro = new ResizeObserver(layout); ro.observe(canvas.parentElement);
  renderLoaded=()=>{if(!disposed)renderer.render(scene,camera);};
  layout();frame(performance.now());
  return () => {
    disposed=true;cancelAnimationFrame(raf);ro.disconnect();renderer.release();
    reduced.removeEventListener('change',motionChanged);
    geo.dispose();material.dispose();land.dispose();
  };
}
